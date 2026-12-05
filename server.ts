import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, type FunctionDeclaration } from '@google/genai';
import {
  PUNE_STOPS,
  SEEDED_BINS,
  estimateHaversineEtaMinutes,
  findNearestBin,
  haversineDistanceKm,
  type BinType,
  type DelayNote,
  type InitiativeItem,
  type LanguageCode,
  type VanState,
} from './src/data/puneSeed.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const GEMINI_FLASH_MODEL = 'gemini-4-hydrogen';
const GEMINI_TTS_MODEL = 'gemini-3.8-flash-lite-tts';

const ADMIN_EMAILS = (
  process.env.ADMIN_EMAILS || 'rudra.p.unhale@gmail.com'
)
  .split(',')
  .map((s) => s.trim().toLowerCase())
  .filter(Boolean);

let firebaseWebApiKey = '';
try {
  const fbConfigPath = path.resolve(__dirname, 'firebase-applet-config.json');
  if (fs.existsSync(fbConfigPath)) {
    const parsed = JSON.parse(fs.readFileSync(fbConfigPath, 'utf-8'));
    firebaseWebApiKey = typeof parsed.apiKey === 'string' ? parsed.apiKey : '';
  }
} catch {
  firebaseWebApiKey = '';
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getTtsClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const DRIVER_TOKEN_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface DriverClaims {
  driverId: string;
  driverName: string;
  exp: number;
}

function signDriverToken(claims: DriverClaims): string {
  const payload = Buffer.from(JSON.stringify(claims)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', DRIVER_TOKEN_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyDriverToken(authHeader: string | undefined): DriverClaims | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto
    .createHmac('sha256', DRIVER_TOKEN_SECRET)
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (
    sigBuf.length !== expBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expBuf)
  ) {
    return null;
  }
  try {
    const parsed = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf-8')
    ) as DriverClaims;
    if (
      !parsed.driverId ||
      typeof parsed.exp !== 'number' ||
      Date.now() > parsed.exp
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

// --- Live Van & Demo Simulation State ---
let vanState: VanState = {
  vanId: 'rath-pune-04',
  driverId: null,
  driverName: null,
  lat: PUNE_STOPS[0].lat,
  lng: PUNE_STOPS[0].lng,
  heading: 62,
  speedKmh: 18,
  isLive: false,
  mode: 'idle',
  currentStopIndex: 0,
  nextStopId: PUNE_STOPS[1].id,
  updatedAt: Date.now(),
  delayNote: null,
};

let demoStepProgress = 0; // continuous progress 0..(PUNE_STOPS.length)
let lastDemoTickAt = Date.now();

function advanceDemoIfRunning(): void {
  if (vanState.mode !== 'demo') return;
  const now = Date.now();
  const elapsedSec = Math.min(10, Math.max(0.2, (now - lastDemoTickAt) / 1000));
  lastDemoTickAt = now;

  // Traverse one full segment in ~24 seconds for smooth visible live tracking
  demoStepProgress = (demoStepProgress + elapsedSec / 24) % PUNE_STOPS.length;
  const fromIdx = Math.floor(demoStepProgress);
  const toIdx = (fromIdx + 1) % PUNE_STOPS.length;
  const t = demoStepProgress - fromIdx;

  const fromStop = PUNE_STOPS[fromIdx];
  const toStop = PUNE_STOPS[toIdx];

  const lat = fromStop.lat + (toStop.lat - fromStop.lat) * t;
  const lng = fromStop.lng + (toStop.lng - fromStop.lng) * t;
  const dLat = toStop.lat - fromStop.lat;
  const dLng = toStop.lng - fromStop.lng;
  const heading = (Math.atan2(dLng, dLat) * 180) / Math.PI;

  vanState = {
    ...vanState,
    lat: Number(lat.toFixed(6)),
    lng: Number(lng.toFixed(6)),
    heading: Number(((heading + 360) % 360).toFixed(1)),
    speedKmh: 18,
    isLive: true,
    currentStopIndex: fromIdx,
    nextStopId: toStop.id,
    updatedAt: now,
  };
}

function computeStopEtas() {
  return PUNE_STOPS.map((stop) => {
    const distanceKm = Number(
      haversineDistanceKm(vanState.lat, vanState.lng, stop.lat, stop.lng).toFixed(2)
    );
    const etaMinutes = estimateHaversineEtaMinutes(
      vanState.lat,
      vanState.lng,
      stop.lat,
      stop.lng,
      vanState.speedKmh || 18
    );
    return {
      stopId: stop.id,
      name: stop.name,
      area: stop.area,
      distanceKm,
      etaMinutes,
      scheduleLabel: stop.scheduleLabel,
    };
  });
}

// --- Initiatives 24h Cache & 1h Cooldown ---
const INITIATIVES_TTL_MS = 24 * 60 * 60 * 1000;
const MANUAL_REFRESH_COOLDOWN_MS = 60 * 60 * 1000;

interface CachedInitiatives {
  lang: LanguageCode;
  items: InitiativeItem[];
  disclaimer: string;
  fetchedAt: number;
  lastManualRefreshAt: number;
}

const initiativesCache: Partial<Record<LanguageCode, CachedInitiatives>> = {};

const BASELINE_INITIATIVES: Record<LanguageCode, { disclaimer: string; items: InitiativeItem[] }> = {
  en: {
    disclaimer:
      'Public civic summary verified from official municipal announcements. Please check PMC or state portals for the latest ward schedules.',
    items: [
      {
        title: 'PMC Zero Waste Ward & SWaCH Door-to-Door Collection',
        summary:
          'Pune Municipal Corporation partners with SWaCH waste-picker cooperatives for daily segregated wet and dry household collection across residential wards.',
        run_by: 'Pune Municipal Corporation (PMC) & SWaCH',
        what_you_can_do:
          'Keep separate green (wet) and blue (dry) bins ready before 7:30 AM and hand over segregated waste directly to the collection cart or Safai Rath van.',
        source_url: 'https://www.pmc.gov.in/en/solid-waste-management-0',
      },
      {
        title: 'Swachh Survekshan & Red Dot Sanitary Waste Campaign',
        summary:
          'Dedicated municipal drive in Pune encouraging households to wrap sanitary and biomedical waste separately with a red dot marker for safe disposal.',
        run_by: 'PMC Solid Waste Management Department',
        what_you_can_do:
          'Wrap sanitary waste in newspaper marked with a clear red dot before placing it in the domestic hazardous waste pouch.',
        source_url: 'https://swachhbharatmission.ddws.gov.in/',
      },
      {
        title: 'PMC E-Waste Collection Centers & Ward Drop Boxes',
        summary:
          'Authorized e-waste drop-off kiosks across Kothrud, Deccan, and Aundh divert batteries, chargers, and small electronics from landfills.',
        run_by: 'PMC & Maharashtra Pollution Control Board (MPCB)',
        what_you_can_do:
          'Drop old cables, batteries, and defunct phones at your nearest e-waste bin instead of mixing them with dry household trash.',
        source_url: 'https://mpcb.gov.in/waste-management/electronic-waste',
      },
      {
        title: 'Bulk Waste Generator Wet-Waste Composting Mandate',
        summary:
          'Housing societies and commercial complexes in Pune generating over 100 kg/day process wet organic waste on-site into garden compost.',
        run_by: 'Pune Municipal Corporation (PMC)',
        what_you_can_do:
          'Join your housing society green committee to verify on-site OWC composting pits and use cured compost for terrace gardens.',
        source_url: 'https://www.pmc.gov.in/en/solid-waste-management-0',
      },
    ],
  },
  mr: {
    disclaimer:
      'अधिकृत महानगरपालिका व सरकारी घोषणांवर आधारित माहिती. अद्ययावत प्रभाग वेळापत्रकासाठी कृपया PMC संकेतस्थळ तपासा.',
    items: [
      {
        title: 'पुणे मनपा झिरो वेस्ट व स्वच्छ (SWaCH) घरोघरी संकलन',
        summary:
          'पुणे महानगरपालिका आणि स्वच्छ सहकारी संस्थेमार्फत सर्व प्रभागांत ओला व सुका कचरा वेगळा करून दररोज संकलन केले जाते.',
        run_by: 'पुणे महानगरपालिका (PMC) व स्वच्छ (SWaCH)',
        what_you_can_do:
          'सकाळी ७:३० पूर्वी हिरवा (ओला) आणि निळा (सुका) डबा तयार ठेवा व वेगळा केलेला कचरा थेट सफाई रथ गाडीत द्या.',
        source_url: 'https://www.pmc.gov.in/mr',
      },
      {
        title: 'स्वच्छ सर्वेक्षण व रेड डॉट सॅनिटरी कचरा मोहीम',
        summary:
          'घरगुती सॅनिटरी व जैव-वैद्यकीय कचरा सुरक्षितपणे वेगळा ठेवण्यासाठी पुणे मनपाची लाल ठिपका (Red Dot) जनजागृती मोहीम.',
        run_by: 'PMC घनकचरा व्यवस्थापन विभाग',
        what_you_can_do:
          'सॅनिटरी कचरा कागदात गुंडाळून त्यावर लाल ठिपका काढा आणि घरगुती घातक कचरा पिशवीत वेगळा द्या.',
        source_url: 'https://swachhbharatmission.ddws.gov.in/',
      },
      {
        title: 'ई-कचरा संकलन केंद्रे व प्रभाग ड्रॉप बॉक्सेस',
        summary:
          'कोथरूड, डेक्कन आणि औंध परिसरातील ई-कचरा केंद्रांमार्फत जुन्या बॅटऱ्या, चार्जर व इलेक्ट्रॉनिक वस्तूंचा सुरक्षित पुनर्वापर केला जातो.',
        run_by: 'पुणे महानगरपालिका व महाराष्ट्र प्रदूषण नियंत्रण मंडळ (MPCB)',
        what_you_can_do:
          'खराब केबल्स, सेल किंवा जुने फोन सुक्या कचऱ्यात न टाकता जवळच्या ई-कचरा डब्यात जमा करा.',
        source_url: 'https://mpcb.gov.in/waste-management/electronic-waste',
      },
      {
        title: 'मोठ्या सोसायट्यांसाठी ओल्या कचऱ्यापासून खत निर्मिती',
        summary:
          'दररोज १०० किलोपेक्षा जास्त कचरा निर्माण करणाऱ्या पुणे सोसायट्यांमध्ये जागेवरच ओल्या कचऱ्याचे सेंद्रिय खतात रूपांतर केले जाते.',
        run_by: 'पुणे महानगरपालिका (PMC)',
        what_you_can_do:
          'तुमच्या सोसायटीतील कंपोस्टिंग प्रकल्पात ओला कचरा स्वच्छ वेगळा करून द्या आणि तयार खत बागेसाठी वापरा.',
        source_url: 'https://www.pmc.gov.in/en/solid-waste-management-0',
      },
    ],
  },
  hi: {
    disclaimer:
      'आधिकारिक नगर निगम और सरकारी घोषणाओं पर आधारित सारांश। नवीनतम वार्ड समय-सारणी के लिए कृपया PMC पोर्टल देखें।',
    items: [
      {
        title: 'PMC ज़ीरो वेस्ट वार्ड और स्वच्छ (SWaCH) डोर-टू-डोर संग्रहण',
        summary:
          'पुणे महानगरपालिका और SWaCH सहकारी संस्था मिलकर आवासीय वार्डों से प्रतिदिन गीला और सूखा कचरा अलग-अलग एकत्र करती हैं।',
        run_by: 'पुणे महानगरपालिका (PMC) और SWaCH',
        what_you_can_do:
          'सुबह 7:30 बजे से पहले हरा (गीला) और नीला (सूखा) डिब्बा तैयार रखें और अलग किया गया कचरा सीधे सफ़ाई रथ वाहन में दें।',
        source_url: 'https://www.pmc.gov.in/en/solid-waste-management-0',
      },
      {
        title: 'स्वच्छ सर्वेक्षण और रेड डॉट सैनिटरी कचरा अभियान',
        summary:
          'पुणे में घरों से निकलने वाले सैनिटरी कचरे को सुरक्षित रूप से अलग करने के लिए लाल बिंदु (Red Dot) जागरूकता अभियान चलाया जा रहा है।',
        run_by: 'PMC ठोस अपशिष्ट प्रबंधन विभाग',
        what_you_can_do:
          'सैनिटरी कचरे को अखबार में लपेटकर उस पर स्पष्ट लाल बिंदु बनाएं और घरेलू खतरनाक कचरे के साथ अलग दें।',
        source_url: 'https://swachhbharatmission.ddws.gov.in/',
      },
      {
        title: 'PMC ई-कचरा संग्रहण केंद्र और ड्रॉप बॉक्स',
        summary:
          'कोथरूड, डेक्कन और औंध क्षेत्रों में अधिकृत ई-कचरा कियोस्क पुरानी बैटरी, चार्जर और छोटे इलेक्ट्रॉनिक्स को लैंडफिल में जाने से रोकते हैं।',
        run_by: 'PMC और महाराष्ट्र प्रदूषण नियंत्रण बोर्ड (MPCB)',
        what_you_can_do:
          'पुराने केबल, बैटरी और खराब फोन को सामान्य सूखे कचरे में मिलाने के बजाय नजदीकी ई-वेस्ट बिन में डालें।',
        source_url: 'https://mpcb.gov.in/waste-management/electronic-waste',
      },
      {
        title: 'बड़ी सोसायटियों में गीले कचरे से खाद निर्माण नियम',
        summary:
          'पुणे की बड़ी हाउसिंग सोसायटियां प्रतिदिन निकलने वाले गीले जैविक कचरे को परिसर में ही कंपोस्ट खाद में बदलती हैं।',
        run_by: 'पुणे महानगरपालिका (PMC)',
        what_you_can_do:
          'अपनी सोसायटी के ऑन-साइट कंपोस्टिंग सिस्टम में केवल साफ गीला कचरा डालें और तैयार खाद बागवानी में उपयोग करें।',
        source_url: 'https://www.pmc.gov.in/en/solid-waste-management-0',
      },
    ],
  },
};

function sanitizeUrl(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // ignore
  }
  return 'https://www.pmc.gov.in/en/solid-waste-management-0';
}

function parseJsonSafe<T>(raw: string | undefined): T | null {
  if (!raw) return null;
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    return null;
  }
}

async function generateMultilingualDelayNote(
  rawText: string,
  author = 'Driver'
): Promise<DelayNote> {
  const trimmed = rawText.trim().slice(0, 300);
  const ai = getAiClient();
  const fallback: DelayNote = {
    originalText: trimmed,
    mr: `सफ़ाई रथ सूचना: ${trimmed}`,
    hi: `सफ़ाई रथ सूचना: ${trimmed}`,
    en: `Safai Rath update: ${trimmed}`,
    createdAt: Date.now(),
    author,
  };

  if (!ai) return fallback;

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_FLASH_MODEL,
      contents: `Convert this waste collection van driver update into calm, polite, clear 1-sentence announcements for neighborhood residents in Marathi (Devanagari script), Hindi (Devanagari script), and English. Driver message: "${trimmed}"`,
      config: {
        systemInstruction:
          'You translate municipal waste-van driver updates into calm, concise 1-sentence announcements in Marathi (mr), Hindi (hi), and English (en). Keep stop names and minutes accurate.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mr: { type: Type.STRING, description: 'Calm 1-sentence Marathi announcement in Devanagari' },
            hi: { type: Type.STRING, description: 'Calm 1-sentence Hindi announcement in Devanagari' },
            en: { type: Type.STRING, description: 'Calm 1-sentence English announcement' },
          },
          required: ['mr', 'hi', 'en'],
        },
      },
    });

    const parsed = parseJsonSafe<{ mr: string; hi: string; en: string }>(response.text);
    if (parsed?.mr && parsed?.hi && parsed?.en) {
      return {
        originalText: trimmed,
        mr: parsed.mr.slice(0, 280),
        hi: parsed.hi.slice(0, 280),
        en: parsed.en.slice(0, 280),
        createdAt: Date.now(),
        author,
      };
    }
  } catch (err) {
    console.error('Gemini delay note translation failed:', err);
  }
  return fallback;
}

const findNearestBinDeclaration: FunctionDeclaration = {
  name: 'find_nearest_bin',
  description:
    'Find the nearest public waste or recycling bin in Pune given latitude, longitude, and optional bin type.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      lat: {
        type: Type.NUMBER,
        description: 'Latitude of the citizen or selected Pune stop',
      },
      lng: {
        type: Type.NUMBER,
        description: 'Longitude of the citizen or selected Pune stop',
      },
      type: {
        type: Type.STRING,
        description:
          'Optional bin type filter: general, e-waste, dry, wet, or all',
      },
    },
    required: ['lat', 'lng'],
  },
};

async function runAssistantQuery(params: {
  question: string;
  lang: LanguageCode;
  userLat?: number;
  userLng?: number;
  selectedStopId?: string;
}) {
  const ai = getAiClient();
  if (!ai) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }

  advanceDemoIfRunning();
  const selectedStop =
    PUNE_STOPS.find((s) => s.id === params.selectedStopId) ?? PUNE_STOPS[0];
  const refLat =
    typeof params.userLat === 'number' && Number.isFinite(params.userLat)
      ? params.userLat
      : selectedStop.lat;
  const refLng =
    typeof params.userLng === 'number' && Number.isFinite(params.userLng)
      ? params.userLng
      : selectedStop.lng;

  const stopEta = estimateHaversineEtaMinutes(
    vanState.lat,
    vanState.lng,
    selectedStop.lat,
    selectedStop.lng,
    vanState.speedKmh || 18
  );

  const langName =
    params.lang === 'mr' ? 'Marathi (Devanagari)' : params.lang === 'hi' ? 'Hindi (Devanagari)' : 'English';

  const systemInstruction = [
    `You are Safai Rath (सफ़ाई रथ), a helpful civic waste-collection assistant for Pune neighborhoods.`,
    `Always respond in ${langName}. Keep answers practical, warm, accurate, and concise (2-4 short sentences).`,
    `Live Van State: vanId=${vanState.vanId}, isLive=${vanState.isLive}, mode=${vanState.mode}, lat=${vanState.lat}, lng=${vanState.lng}, nextStop=${vanState.nextStopId}, delayNote=${vanState.delayNote ? vanState.delayNote[params.lang] : 'none'}.`,
    `Citizen reference location: lat=${refLat}, lng=${refLng}, selectedStop=${selectedStop.name} (scheduled ${selectedStop.scheduleLabel}, current estimated arrival ~${stopEta} min).`,
    `If the user asks where to throw waste, find a bin, e-waste drop, dry/wet bin, or nearest bin, ALWAYS call the find_nearest_bin tool using their reference coordinates (${refLat}, ${refLng}).`,
    `For waste segregation questions in Pune: Green bin = wet/organic kitchen waste; Blue bin = clean dry recyclables (paper, plastic, metal, glass); Red dot paper wrap = sanitary/domestic hazardous waste; E-waste goes only to authorized e-waste drop boxes.`,
  ].join('\n');

  const userPrompt = params.question.trim().slice(0, 600);

  const firstResponse = await ai.models.generateContent({
    model: GEMINI_FLASH_MODEL,
    contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
    config: {
      systemInstruction,
      tools: [{ functionDeclarations: [findNearestBinDeclaration] }],
    },
  });

  const candidateContent = firstResponse.candidates?.[0]?.content;
  const fnCall = firstResponse.functionCalls?.[0];

  if (fnCall && fnCall.name === 'find_nearest_bin' && candidateContent) {
    const args = (fnCall.args || {}) as Record<string, unknown>;
    const callLat = typeof args.lat === 'number' ? args.lat : refLat;
    const callLng = typeof args.lng === 'number' ? args.lng : refLng;
    const rawType = typeof args.type === 'string' ? args.type.toLowerCase() : 'all';
    const validTypes: Array<BinType | 'all'> = ['general', 'e-waste', 'dry', 'wet', 'all'];
    const binType = validTypes.includes(rawType as BinType | 'all')
      ? (rawType as BinType | 'all')
      : 'all';

    const nearest = findNearestBin(callLat, callLng, binType, SEEDED_BINS);

    const secondResponse = await ai.models.generateContent({
      model: GEMINI_FLASH_MODEL,
      contents: [
        { role: 'user', parts: [{ text: userPrompt }] },
        candidateContent,
        {
          role: 'user',
          parts: [
            {
              functionResponse: {
                id: fnCall.id,
                name: 'find_nearest_bin',
                response: nearest
                  ? {
                      bin: nearest.bin,
                      distanceMeters: nearest.distanceMeters,
                      distanceKm: nearest.distanceKm,
                    }
                  : { error: 'No matching bin found' },
              },
            },
          ],
        },
      ],
      config: {
        systemInstruction,
        tools: [{ functionDeclarations: [findNearestBinDeclaration] }],
      },
    });

    return {
      answer:
        secondResponse.text?.trim() ||
        (nearest
          ? `${nearest.bin.name} (${nearest.bin.area}) — ${nearest.distanceMeters}m away.`
          : 'Please check the Nearby Bins tab for Pune drop-off points.'),
      toolUsed: 'find_nearest_bin',
      nearestBin: nearest,
    };
  }

  return {
    answer:
      firstResponse.text?.trim() ||
      'Safai Rath is tracking your Pune route. Check the Map tab for live van arrival times.',
    toolUsed: null,
    nearestBin: null,
  };
}

async function fetchInitiativesFromGemini(lang: LanguageCode): Promise<{
  items: InitiativeItem[];
  disclaimer: string;
  groundedUrls: string[];
}> {
  const ai = getAiClient();
  if (!ai) {
    return {
      items: BASELINE_INITIATIVES[lang].items,
      disclaimer: BASELINE_INITIATIVES[lang].disclaimer,
      groundedUrls: [],
    };
  }

  const langLabel =
    lang === 'mr' ? 'Marathi (Devanagari script)' : lang === 'hi' ? 'Hindi (Devanagari script)' : 'English';

  const prompt = `Search for official Pune Municipal Corporation (PMC), Swachh Bharat Mission Maharashtra, and Pune waste-management initiatives (door-to-door SWaCH segregated collection, e-waste recycling drives, composting/zero-waste ward programs, sanitary red-dot waste disposal). Return 4 to 5 verified public civic initiatives in ${langLabel}.`;

  const response = await ai.models.generateContent({
    model: GEMINI_FLASH_MODEL,
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      systemInstruction: `Return ONLY valid JSON matching: {"disclaimer": string, "items": [{"title": string, "summary": string, "run_by": string, "what_you_can_do": string, "source_url": string}]}. Write all text fields in ${langLabel}. Keep summaries concise (1-2 sentences) and action steps practical for Pune citizens.`,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          disclaimer: { type: Type.STRING },
          items: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                summary: { type: Type.STRING },
                run_by: { type: Type.STRING },
                what_you_can_do: { type: Type.STRING },
                source_url: { type: Type.STRING },
              },
              required: ['title', 'summary', 'run_by', 'what_you_can_do', 'source_url'],
            },
          },
        },
        required: ['disclaimer', 'items'],
      },
    },
  });

  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const groundedUrls = chunks
    .map((c) => c.web?.uri)
    .filter((u): u is string => typeof u === 'string' && u.startsWith('http'));

  const parsed = parseJsonSafe<{ disclaimer: string; items: InitiativeItem[] }>(response.text);
  if (parsed?.items && Array.isArray(parsed.items) && parsed.items.length > 0) {
    const cleanItems: InitiativeItem[] = parsed.items.slice(0, 6).map((item, idx) => ({
      title: String(item.title || '').slice(0, 140),
      summary: String(item.summary || '').slice(0, 320),
      run_by: String(item.run_by || 'PMC').slice(0, 120),
      what_you_can_do: String(item.what_you_can_do || '').slice(0, 260),
      source_url: sanitizeUrl(item.source_url || groundedUrls[idx] || 'https://www.pmc.gov.in/en/solid-waste-management-0'),
    }));
    return {
      items: cleanItems,
      disclaimer:
        String(parsed.disclaimer || BASELINE_INITIATIVES[lang].disclaimer).slice(0, 280),
      groundedUrls,
    };
  }

  return {
    items: BASELINE_INITIATIVES[lang].items,
    disclaimer: BASELINE_INITIATIVES[lang].disclaimer,
    groundedUrls,
  };
}

async function verifyFirebaseIdToken(idToken: string): Promise<{
  email: string;
  emailVerified: boolean;
  uid: string;
} | null> {
  if (!firebaseWebApiKey || !idToken) return null;
  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseWebApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      users?: Array<{ email?: string; emailVerified?: boolean; localId?: string }>;
    };
    const user = data.users?.[0];
    if (!user?.email || !user?.localId) return null;
    return {
      email: user.email.toLowerCase(),
      emailVerified: Boolean(user.emailVerified),
      uid: user.localId,
    };
  } catch {
    return null;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, model: GEMINI_FLASH_MODEL });
  });

  app.post('/api/driver/login', (req, res) => {
    const body = req.body as { driverId?: unknown; driverName?: unknown };
    const rawId =
      typeof body.driverId === 'string'
        ? body.driverId.trim().toUpperCase()
        : '';
    if (!/^[A-Z0-9-]{4,24}$/.test(rawId)) {
      res.status(400).json({
        error:
          'Enter a valid Government Driver ID (4-24 uppercase letters, numbers, or hyphens).',
      });
      return;
    }
    const driverName =
      typeof body.driverName === 'string' && body.driverName.trim().length > 0
        ? body.driverName.trim().slice(0, 60)
        : `Driver (${rawId})`;
    const token = signDriverToken({
      driverId: rawId,
      driverName,
      exp: Date.now() + 24 * 60 * 60 * 1000,
    });
    res.json({
      token,
      driver: {
        driverId: rawId,
        driverName,
        vanId: 'rath-pune-04',
      },
    });
  });

  // Live van location & ETAs
  app.get('/api/van', (_req, res) => {
    advanceDemoIfRunning();
    res.json({
      van: vanState,
      stops: PUNE_STOPS,
      etas: computeStopEtas(),
    });
  });

  app.post('/api/van/location', (req, res) => {
    const verifiedDriver = verifyDriverToken(req.headers.authorization);
    const body = req.body as {
      vanId?: unknown;
      lat?: unknown;
      lng?: unknown;
      timestamp?: unknown;
      heading?: unknown;
      speedKmh?: unknown;
    };
    const lat = Number(body.lat);
    const lng = Number(body.lng);
    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      res.status(400).json({ error: 'Valid numeric lat and lng are required.' });
      return;
    }

    const vanId =
      typeof body.vanId === 'string' && body.vanId.trim().length > 0
        ? body.vanId.trim().slice(0, 64)
        : 'rath-pune-04';

    const nearestStopIdx = PUNE_STOPS.reduce((bestIdx, stop, idx) => {
      const bestDist = haversineDistanceKm(
        lat,
        lng,
        PUNE_STOPS[bestIdx].lat,
        PUNE_STOPS[bestIdx].lng
      );
      const curDist = haversineDistanceKm(lat, lng, stop.lat, stop.lng);
      return curDist < bestDist ? idx : bestIdx;
    }, 0);
    const nextIdx = (nearestStopIdx + 1) % PUNE_STOPS.length;

    vanState = {
      ...vanState,
      vanId,
      driverId: verifiedDriver ? verifiedDriver.driverId : null,
      driverName: verifiedDriver ? verifiedDriver.driverName : 'Guest Driver',
      lat: Number(lat.toFixed(6)),
      lng: Number(lng.toFixed(6)),
      heading: Number.isFinite(Number(body.heading))
        ? Number(body.heading)
        : vanState.heading,
      speedKmh:
        Number.isFinite(Number(body.speedKmh)) && Number(body.speedKmh) > 0
          ? Number(body.speedKmh)
          : 18,
      isLive: true,
      mode: 'driver',
      currentStopIndex: nearestStopIdx,
      nextStopId: PUNE_STOPS[nextIdx].id,
      updatedAt: Number.isFinite(Number(body.timestamp))
        ? Number(body.timestamp)
        : Date.now(),
    };

    res.json({ van: vanState, etas: computeStopEtas() });
  });

  app.post('/api/van/demo', (req, res) => {
    const action = (req.body as { action?: string })?.action;
    if (action === 'start') {
      lastDemoTickAt = Date.now();
      vanState = {
        ...vanState,
        mode: 'demo',
        isLive: true,
        speedKmh: 18,
        updatedAt: Date.now(),
      };
      advanceDemoIfRunning();
      res.json({ van: vanState, etas: computeStopEtas() });
      return;
    }
    vanState = {
      ...vanState,
      mode: 'idle',
      isLive: false,
      updatedAt: Date.now(),
    };
    res.json({ van: vanState, etas: computeStopEtas() });
  });

  app.post('/api/van/stop', (_req, res) => {
    vanState = {
      ...vanState,
      mode: 'idle',
      isLive: false,
      updatedAt: Date.now(),
    };
    res.json({ van: vanState, etas: computeStopEtas() });
  });

  app.post('/api/van/note', async (req, res) => {
    const verifiedDriver = verifyDriverToken(req.headers.authorization);
    const body = req.body as { text?: unknown; author?: unknown };
    if (typeof body.text !== 'string' || body.text.trim().length === 0) {
      res.status(400).json({ error: 'Note text is required.' });
      return;
    }
    const author = verifiedDriver
      ? `${verifiedDriver.driverName} (${verifiedDriver.driverId})`
      : typeof body.author === 'string' && body.author.trim()
      ? body.author.trim().slice(0, 60)
      : 'Guest Driver';
    const note = await generateMultilingualDelayNote(body.text, author);
    vanState = { ...vanState, delayNote: note };
    res.json({ delayNote: note, van: vanState });
  });

  app.post('/api/van/voice-note', async (req, res) => {
    const verifiedDriver = verifyDriverToken(req.headers.authorization);
    const body = req.body as {
      audioBase64?: unknown;
      mimeType?: unknown;
      author?: unknown;
    };
    if (
      typeof body.audioBase64 !== 'string' ||
      body.audioBase64.length < 10
    ) {
      res.status(400).json({ error: 'Audio recording is required.' });
      return;
    }
    const mimeType =
      typeof body.mimeType === 'string' && body.mimeType.startsWith('audio/')
        ? body.mimeType.split(';')[0]
        : 'audio/webm';
    const author = verifiedDriver
      ? `${verifiedDriver.driverName} (${verifiedDriver.driverId})`
      : typeof body.author === 'string' && body.author.trim()
      ? body.author.trim().slice(0, 60)
      : 'Guest Driver';

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'AI service key not configured.' });
      return;
    }

    try {
      const response = await ai.models.generateContent({
        model: GEMINI_FLASH_MODEL,
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: body.audioBase64,
              },
            },
            {
              text: 'Listen to this waste-collection van driver voice note (which may be in Marathi, Hindi, or English). Transcribe the key message and produce calm, clear 1-sentence announcements for neighborhood residents in Marathi (mr), Hindi (hi), and English (en).',
            },
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              transcript: { type: Type.STRING },
              mr: { type: Type.STRING },
              hi: { type: Type.STRING },
              en: { type: Type.STRING },
            },
            required: ['transcript', 'mr', 'hi', 'en'],
          },
        },
      });

      const parsed = parseJsonSafe<{
        transcript: string;
        mr: string;
        hi: string;
        en: string;
      }>(response.text);

      if (!parsed) {
        res.status(500).json({ error: 'Could not process voice note.' });
        return;
      }

      const note: DelayNote = {
        originalText: String(parsed.transcript || '').slice(0, 280),
        mr: String(parsed.mr || '').slice(0, 280),
        hi: String(parsed.hi || '').slice(0, 280),
        en: String(parsed.en || '').slice(0, 280),
        createdAt: Date.now(),
        author,
      };
      vanState = { ...vanState, delayNote: note };
      res.json({ delayNote: note, van: vanState });
    } catch (err) {
      console.error('Voice note Gemini error:', err);
      res.status(500).json({ error: 'Failed to process driver voice note.' });
    }
  });

  app.delete('/api/van/note', (_req, res) => {
    vanState = { ...vanState, delayNote: null };
    res.json({ van: vanState });
  });

  // Bins endpoint
  app.get('/api/bins', (req, res) => {
    const lat = req.query.lat ? Number(req.query.lat) : undefined;
    const lng = req.query.lng ? Number(req.query.lng) : undefined;
    const rawType = typeof req.query.type === 'string' ? req.query.type : 'all';
    const validTypes: Array<BinType | 'all'> = ['general', 'e-waste', 'dry', 'wet', 'all'];
    const typeFilter = validTypes.includes(rawType as BinType | 'all')
      ? (rawType as BinType | 'all')
      : 'all';

    const list =
      typeFilter === 'all'
        ? SEEDED_BINS
        : SEEDED_BINS.filter((b) => b.type === typeFilter);

    if (
      typeof lat === 'number' &&
      Number.isFinite(lat) &&
      typeof lng === 'number' &&
      Number.isFinite(lng)
    ) {
      const enriched = list
        .map((b) => {
          const km = haversineDistanceKm(lat, lng, b.lat, b.lng);
          return {
            ...b,
            distanceKm: Number(km.toFixed(2)),
            distanceMeters: Math.round(km * 1000),
          };
        })
        .sort((a, b) => a.distanceMeters - b.distanceMeters);
      res.json({ bins: enriched });
      return;
    }

    res.json({ bins: list });
  });

  // Ask Safai Rath text assistant
  app.post('/api/assistant/ask', async (req, res) => {
    const body = req.body as {
      question?: unknown;
      lang?: unknown;
      userLat?: unknown;
      userLng?: unknown;
      selectedStopId?: unknown;
    };
    if (typeof body.question !== 'string' || body.question.trim().length === 0) {
      res.status(400).json({ error: 'Question is required.' });
      return;
    }
    const lang: LanguageCode =
      body.lang === 'mr' || body.lang === 'hi' || body.lang === 'en'
        ? body.lang
        : 'en';
    const userLat =
      typeof body.userLat === 'number' && Number.isFinite(body.userLat)
        ? body.userLat
        : undefined;
    const userLng =
      typeof body.userLng === 'number' && Number.isFinite(body.userLng)
        ? body.userLng
        : undefined;
    const selectedStopId =
      typeof body.selectedStopId === 'string' ? body.selectedStopId : undefined;

    try {
      const result = await runAssistantQuery({
        question: body.question,
        lang,
        userLat,
        userLng,
        selectedStopId,
      });
      res.json(result);
    } catch (err) {
      console.error('Assistant ask error:', err);
      res.status(500).json({
        error:
          err instanceof Error
            ? err.message
            : 'Unable to reach Safai Rath AI right now.',
      });
    }
  });

  // Ask Safai Rath voice assistant (MediaRecorder -> transcription + answer)
  app.post('/api/assistant/voice', async (req, res) => {
    const body = req.body as {
      audioBase64?: unknown;
      mimeType?: unknown;
      lang?: unknown;
      userLat?: unknown;
      userLng?: unknown;
      selectedStopId?: unknown;
    };
    if (typeof body.audioBase64 !== 'string' || body.audioBase64.length < 10) {
      res.status(400).json({ error: 'Audio data is required.' });
      return;
    }
    const mimeType =
      typeof body.mimeType === 'string' && body.mimeType.startsWith('audio/')
        ? body.mimeType.split(';')[0]
        : 'audio/webm';
    const lang: LanguageCode =
      body.lang === 'mr' || body.lang === 'hi' || body.lang === 'en'
        ? body.lang
        : 'en';

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({ error: 'GEMINI_API_KEY is not configured.' });
      return;
    }

    try {
      const transcribeResp = await ai.models.generateContent({
        model: GEMINI_FLASH_MODEL,
        contents: {
          parts: [
            { inlineData: { mimeType, data: body.audioBase64 } },
            {
              text: 'Transcribe what the user asked in Marathi, Hindi, or English into plain text only (no quotes or extra labels).',
            },
          ],
        },
      });
      const transcript = (transcribeResp.text || '').trim();
      if (!transcript) {
        res.status(400).json({ error: 'Could not hear speech in recording.' });
        return;
      }

      const result = await runAssistantQuery({
        question: transcript,
        lang,
        userLat: typeof body.userLat === 'number' ? body.userLat : undefined,
        userLng: typeof body.userLng === 'number' ? body.userLng : undefined,
        selectedStopId:
          typeof body.selectedStopId === 'string' ? body.selectedStopId : undefined,
      });

      res.json({ transcript, ...result });
    } catch (err) {
      console.error('Assistant voice error:', err);
      res.status(500).json({ error: 'Voice assistant request failed.' });
    }
  });

  // Server-side Gemini TTS playback for "Listen"
  app.post('/api/assistant/tts', async (req, res) => {
    const body = req.body as { text?: unknown; speed?: unknown };
    if (typeof body.text !== 'string' || body.text.trim().length === 0) {
      res.status(400).json({ error: 'Text is required.' });
      return;
    }
    const ttsAi = getTtsClient();
    if (!ttsAi) {
      res.status(503).json({ error: 'TTS service unavailable.' });
      return;
    }
    const style =
      body.speed === 'slow'
        ? 'Speak slowly, clearly, and warmly for neighborhood residents.'
        : 'Speak clearly and warmly at a natural pace.';

    try {
      const response = await ttsAi.models.generateContent({
        model: GEMINI_TTS_MODEL,
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: body.text.trim().slice(0, 600),
                speechMetadata: { style },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        res.status(500).json({ error: 'No audio generated.' });
        return;
      }
      res.json({ audioBase64: base64Audio, mimeType: 'audio/wav' });
    } catch (err) {
      console.error('TTS error:', err);
      res.status(500).json({ error: 'Server TTS unavailable.' });
    }
  });

  // Government Initiatives with Google Search grounding + 24h cache + 1h manual cooldown
  app.get('/api/initiatives', async (req, res) => {
    const rawLang = typeof req.query.lang === 'string' ? req.query.lang : 'en';
    const lang: LanguageCode =
      rawLang === 'mr' || rawLang === 'hi' || rawLang === 'en' ? rawLang : 'en';
    const force = req.query.force === 'true';
    const now = Date.now();
    const existing = initiativesCache[lang];

    if (existing && !force && now - existing.fetchedAt < INITIATIVES_TTL_MS) {
      res.json({
        lang,
        items: existing.items,
        disclaimer: existing.disclaimer,
        fetchedAt: existing.fetchedAt,
        nextRefreshAllowedAt:
          existing.lastManualRefreshAt + MANUAL_REFRESH_COOLDOWN_MS,
        fromCache: true,
      });
      return;
    }

    if (
      existing &&
      force &&
      now - existing.lastManualRefreshAt < MANUAL_REFRESH_COOLDOWN_MS
    ) {
      res.json({
        lang,
        items: existing.items,
        disclaimer: existing.disclaimer,
        fetchedAt: existing.fetchedAt,
        nextRefreshAllowedAt:
          existing.lastManualRefreshAt + MANUAL_REFRESH_COOLDOWN_MS,
        fromCache: true,
        cooldownActive: true,
      });
      return;
    }

    try {
      const fresh = await fetchInitiativesFromGemini(lang);
      const updated: CachedInitiatives = {
        lang,
        items: fresh.items,
        disclaimer: fresh.disclaimer,
        fetchedAt: now,
        lastManualRefreshAt: force ? now : existing?.lastManualRefreshAt ?? 0,
      };
      initiativesCache[lang] = updated;
      res.json({
        lang,
        items: updated.items,
        disclaimer: updated.disclaimer,
        fetchedAt: updated.fetchedAt,
        nextRefreshAllowedAt:
          updated.lastManualRefreshAt + MANUAL_REFRESH_COOLDOWN_MS,
        fromCache: false,
      });
    } catch (err) {
      console.error('Initiatives grounding fallback:', err);
      const fallback = existing ?? {
        lang,
        items: BASELINE_INITIATIVES[lang].items,
        disclaimer: BASELINE_INITIATIVES[lang].disclaimer,
        fetchedAt: now,
        lastManualRefreshAt: 0,
      };
      initiativesCache[lang] = fallback;
      res.json({
        lang,
        items: fallback.items,
        disclaimer: fallback.disclaimer,
        fetchedAt: fallback.fetchedAt,
        nextRefreshAllowedAt:
          fallback.lastManualRefreshAt + MANUAL_REFRESH_COOLDOWN_MS,
        fromCache: true,
        fallbackUsed: true,
      });
    }
  });

  // Ward Admin allowlist verification
  app.get('/api/admin/check', async (req, res) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : '';
    if (!token) {
      res.json({ isAdmin: false, email: null });
      return;
    }
    const verified = await verifyFirebaseIdToken(token);
    if (!verified || !verified.emailVerified) {
      res.json({ isAdmin: false, email: null });
      return;
    }
    const isAdmin = ADMIN_EMAILS.includes(verified.email);
    res.json({ isAdmin, email: verified.email });
  });

  // Vite dev middleware or production static files
  if (process.env.NODE_ENV !== 'production') {
    app.use(express.static(path.resolve(__dirname, 'public')));
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Safai Rath server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
