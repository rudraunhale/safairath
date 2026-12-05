export type LanguageCode = 'mr' | 'hi' | 'en';
export type UserRole = 'citizen' | 'driver';
export type BinType = 'general' | 'e-waste' | 'dry' | 'wet';
export type ReportStatus = 'pending' | 'in_progress' | 'resolved';
export type ReportCategory =
  | 'mixed_dump'
  | 'construction'
  | 'ewaste'
  | 'blocked_drain'
  | 'overflowing_bin';

export interface PuneStop {
  id: string;
  name: string;
  area: string;
  lat: number;
  lng: number;
  order: number;
  scheduleLabel: string;
}

export interface WasteBin {
  id: string;
  name: string;
  area: string;
  type: BinType;
  lat: number;
  lng: number;
  landmark: string;
  hours: string;
}

export interface DelayNote {
  originalText: string;
  mr: string;
  hi: string;
  en: string;
  createdAt: number;
  author: string;
}

export interface VanState {
  vanId: string;
  driverId?: string | null;
  driverName?: string | null;
  lat: number;
  lng: number;
  heading: number;
  speedKmh: number;
  isLive: boolean;
  mode: 'idle' | 'driver' | 'demo';
  currentStopIndex: number;
  nextStopId: string;
  updatedAt: number;
  delayNote: DelayNote | null;
}

export interface InitiativeItem {
  title: string;
  summary: string;
  run_by: string;
  what_you_can_do: string;
  how_to_join?: string;
  source_url: string;
}

export type EventCategory =
  | 'neighborhood'
  | 'river_cleanup'
  | 'hill_plogging'
  | 'ewaste_drive'
  | 'awareness';

export interface CleanlinessEvent {
  id: string;
  title: string;
  organizer: string;
  category: EventCategory;
  area: string;
  dateLabel: string;
  meetingPoint: string;
  lat: number;
  lng: number;
  whatToBring: string;
  howToJoin: string;
  sourceUrl: string;
  joinedCount: number;
  isGovtBacked: boolean;
}

export interface DemoReportSample {
  id: string;
  reporterName: string;
  area: string;
  description: string;
  category: ReportCategory;
  lat: number;
  lng: number;
  status: ReportStatus;
  adminNote: string;
  createdAtMs: number;
}

export const PUNE_CENTER = { lat: 18.5113, lng: 73.8318 };

export const PUNE_STOPS: PuneStop[] = [
  {
    id: 'karve-statue',
    name: 'Karve Statue, Kothrud',
    area: 'Kothrud',
    lat: 18.5018,
    lng: 73.8112,
    order: 1,
    scheduleLabel: '07:30 AM',
  },
  {
    id: 'nal-stop',
    name: 'Nal Stop Metro',
    area: 'Erandwane',
    lat: 18.5082,
    lng: 73.8295,
    order: 2,
    scheduleLabel: '07:45 AM',
  },
  {
    id: 'garware-college',
    name: 'Garware College Gate',
    area: 'Deccan Gymkhana',
    lat: 18.5142,
    lng: 73.8386,
    order: 3,
    scheduleLabel: '08:00 AM',
  },
  {
    id: 'goodluck-chowk',
    name: 'Goodluck Chowk, FC Road',
    area: 'Deccan / FC Road',
    lat: 18.5177,
    lng: 73.8415,
    order: 4,
    scheduleLabel: '08:15 AM',
  },
  {
    id: 'bhandarkar-road',
    name: 'Bhandarkar Road, Lane 4',
    area: 'Deccan Gymkhana',
    lat: 18.5149,
    lng: 73.8339,
    order: 5,
    scheduleLabel: '08:30 AM',
  },
  {
    id: 'prabhat-road',
    name: 'Prabhat Road Corner',
    area: 'Prabhat Road',
    lat: 18.5113,
    lng: 73.8318,
    order: 6,
    scheduleLabel: '08:45 AM',
  },
];

export const SEEDED_BINS: WasteBin[] = [
  {
    id: 'bin-kothrud-karve',
    name: 'Karve Statue Community Bin',
    area: 'Kothrud',
    type: 'general',
    lat: 18.5024,
    lng: 73.8124,
    landmark: 'Near Karve Statue Bus Shelter',
    hours: 'Open 24 hours',
  },
  {
    id: 'bin-paud-wet',
    name: 'Paud Phata Compost Kiosk',
    area: 'Erandwane',
    type: 'wet',
    lat: 18.5061,
    lng: 73.8235,
    landmark: 'Opposite Paud Phata Garden Gate',
    hours: '06:00 AM – 09:00 PM',
  },
  {
    id: 'bin-nalstop-dry',
    name: 'Nal Stop Dry Recyclables Hub',
    area: 'Nal Stop',
    type: 'dry',
    lat: 18.5088,
    lng: 73.8298,
    landmark: 'Beside Nal Stop Metro East Exit',
    hours: '07:00 AM – 08:00 PM',
  },
  {
    id: 'bin-garware-ewaste',
    name: 'Deccan Gymkhana E-Waste Drop',
    area: 'Deccan Gymkhana',
    type: 'e-waste',
    lat: 18.5146,
    lng: 73.8394,
    landmark: 'Outside Garware College Metro Entry',
    hours: '09:00 AM – 07:00 PM',
  },
  {
    id: 'bin-fc-general',
    name: 'FC Road Smart Twin Bin',
    area: 'Shivajinagar',
    type: 'general',
    lat: 18.5184,
    lng: 73.8419,
    landmark: 'Near Goodluck Cafe Corner',
    hours: 'Open 24 hours',
  },
  {
    id: 'bin-bhandarkar-wet',
    name: 'Bhandarkar Lane Green Compost Bin',
    area: 'Deccan Gymkhana',
    type: 'wet',
    lat: 18.5152,
    lng: 73.8332,
    landmark: 'Bhandarkar Road Lane 4 Junction',
    hours: '06:00 AM – 08:30 PM',
  },
  {
    id: 'bin-prabhat-dry',
    name: 'Prabhat Road Paper & Plastic Point',
    area: 'Prabhat Road',
    type: 'dry',
    lat: 18.5116,
    lng: 73.8314,
    landmark: 'Near Kamala Nehru Park Gate',
    hours: '07:00 AM – 08:00 PM',
  },
  {
    id: 'bin-lawcollege-ewaste',
    name: 'Law College Road E-Waste Box',
    area: 'Erandwane',
    type: 'e-waste',
    lat: 18.5122,
    lng: 73.8286,
    landmark: 'Opposite Film Institute Main Gate',
    hours: '09:00 AM – 06:30 PM',
  },
  {
    id: 'bin-sbroad-general',
    name: 'Senapati Bapat Road Civic Bin',
    area: 'Shivajinagar',
    type: 'general',
    lat: 18.5245,
    lng: 73.8301,
    landmark: 'Near Symbiosis Corner Bus Stop',
    hours: 'Open 24 hours',
  },
];

export const DEMO_ADMIN_SAMPLE_REPORTS: DemoReportSample[] = [
  {
    id: 'demo-rpt-1',
    reporterName: 'Sneha Kulkarni',
    area: 'Bhandarkar Road, Lane 4',
    description: 'Mixed garden trimmings and plastic bags left beside transformer box near Lane 4 corner.',
    category: 'mixed_dump',
    lat: 18.515,
    lng: 73.8342,
    status: 'in_progress',
    adminNote: 'Ward 14 morning ghantagadi crew dispatched for clearance.',
    createdAtMs: Date.now() - 1000 * 60 * 95,
  },
  {
    id: 'demo-rpt-2',
    reporterName: 'Rohan Deshmukh',
    area: 'Nal Stop Metro East',
    description: 'Discarded tube lights and old computer power supplies placed outside shop shutter.',
    category: 'ewaste',
    lat: 18.5084,
    lng: 73.8299,
    status: 'pending',
    adminNote: '',
    createdAtMs: Date.now() - 1000 * 60 * 42,
  },
  {
    id: 'demo-rpt-3',
    reporterName: 'Meera Joshi',
    area: 'Karve Statue, Kothrud',
    description: 'Overflowing community twin bin after weekend market cleanup.',
    category: 'overflowing_bin',
    lat: 18.5021,
    lng: 73.8118,
    status: 'resolved',
    adminNote: 'Bin emptied and sanitized at 08:10 AM.',
    createdAtMs: Date.now() - 1000 * 60 * 240,
  },
];

export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function estimateHaversineEtaMinutes(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
  speedKmh = 18
): number {
  const distKm = haversineDistanceKm(lat1, lng1, lat2, lng2);
  if (distKm < 0.08) return 1;
  return Math.max(1, Math.round((distKm / speedKmh) * 60));
}

export function findNearestBin(
  lat: number,
  lng: number,
  type?: BinType | 'all',
  bins: WasteBin[] = SEEDED_BINS
): { bin: WasteBin; distanceKm: number; distanceMeters: number } | null {
  const filtered =
    !type || type === 'all' ? bins : bins.filter((b) => b.type === type);
  if (filtered.length === 0) return null;

  let best = filtered[0];
  let bestDist = haversineDistanceKm(lat, lng, best.lat, best.lng);

  for (let i = 1; i < filtered.length; i++) {
    const d = haversineDistanceKm(lat, lng, filtered[i].lat, filtered[i].lng);
    if (d < bestDist) {
      bestDist = d;
      best = filtered[i];
    }
  }

  return {
    bin: best,
    distanceKm: Number(bestDist.toFixed(2)),
    distanceMeters: Math.round(bestDist * 1000),
  };
}
