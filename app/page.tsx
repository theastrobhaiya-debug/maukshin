"use client";

import { useEffect, useMemo, useRef, useState } from "react";

/* =========================================================================
   TYPES & CONSTANTS
   ========================================================================= */

type MainTab =
  | "Basic"
  | "Charts"
  | "KP"
  | "Ashtakvarga"
  | "Shadbala"
  | "Bhav Bala"
  | "Dasha"
  | "Report";
type ChartSubTab = "Lagna" | "Moon" | "Navamsa" | "Transit" | "Divisional";
type LagnaMode = "Lagna" | "Chalit";
type KPLabelMode = "Sign" | "Cusps";
type PlanetView = "Sign" | "Nakshatra";
type AshtakKey =
  | "Sav"
  | "Asc"
  | "Jupiter"
  | "Mars"
  | "Mercury"
  | "Moon"
  | "Sun"
  | "Venus"
  | "Saturn";

type DivKey =
  | "D1" | "D2" | "D3" | "D4" | "D7" | "D9" | "D10" | "D12"
  | "D16" | "D20" | "D24" | "D27" | "D30" | "D40" | "D45" | "D60";

type CityRecord = {
  name: string;
  country: string;
  lat: number;
  lng: number;
  tz: number;
};

type SavedBirthProfile = {
  id: string;
  savedAt: string;
  name: string;
  dob: string;
  tobHour: string;
  tobMin: string;
  tobSec: string;
  tobAmPm: "AM" | "PM";
  placeQuery: string;
  lat: number;
  lng: number;
  tz: number;
  ayanamsa: string;
  kpCuspOffsetDeg?: number;
};

type PlanetRow = {
  key: string;
  name: string;
  abbr: string;
  color: string;
  lon: number;
  signIdx: number;
  signName: string;
  signLord: string;
  signLordAbbr: string;
  degInSign: number;
  nakshatraIdx: number;
  nakshatraName: string;
  nakshatraLord: string;
  nakshatraLordAbbr: string;
  pada: number;
  d9SignIdx: number;
  d9SignName: string;
  speed: number;
  isRetro: boolean;
  dignity: string;
  house: number;
  chalitHouse: number;
  kpCusp: number;
  subLord: string;
  subLordAbbr: string;
};

type CuspRow = {
  cusp: number;
  degree: number;
  signIdx: number;
  signName: string;
  signLordAbbr: string;
  starLordAbbr: string;
  subLordAbbr: string;
};

type RulingPlanetsInfo = {
  mo: { signLord: string; starLord: string; subLord: string };
  asc: { signLord: string; starLord: string; subLord: string };
  dayLord: string;
};

type ShadbalaRow = {
  name: string;
  abbr: string;
  color: string;
  sthana: number;
  dig: number;
  kala: number;
  chesta: number;
  naisargika: number;
  drik: number;
  totalRupas: number;
  minRupas: number;
  ratio: number;
  isStrong: boolean;
};

type BhavBalaRow = {
  house: number;
  signName: string;
  lord: string;
  bhavadhipati: number;
  digBala: number;
  drishtiBala: number;
  totalRupas: number;
  strengthLabel: "Strong" | "Moderate" | "Needs Care";
};

type DashaNode = {
  lord: string;
  start: Date;
  end: Date;
  years: number;
  isCurrent: boolean;
};

type KundaliResult = {
  name: string;
  dob: string;
  tobDisplay: string;
  utcIso: string;
  placeName: string;
  lat: number;
  lng: number;
  tz: number;
  ayanamsaName: string;
  ayanamsaVal: number;
  lagnaTropLon: number;
  lagnaLon: number;
  lagnaSignIdx: number;
  lagnaSignName: string;
  lagnaSignLord: string;
  lagnaDegInSign: number;
  lagnaD9SignIdx: number;
  lagnaD9SignName: string;
  moonLon: number;
  moonSignIdx: number;
  moonNakshatra: string;
  moonPada: number;
  birthLocal: Date;
  vara: string;
  tithi: string;
  yoga: string;
  karana: string;
  planets: PlanetRow[];
  kpLagnaSignIdx: number;
  kpAscLon: number;
  rawKpCusps: number[];
  kpCusps: number[];
  kpCuspRows: CuspRow[];
  kpPlanets: PlanetRow[];
  rulingPlanets: RulingPlanetsInfo;
  transitPlanets: PlanetRow[];
  dashas: DashaNode[];
  ashtakSets: Record<AshtakKey, number[]>;
  shadbala: ShadbalaRow[];
  bhavBala: BhavBalaRow[];
};

const LOCAL_STORAGE_KEY = "mauksh_kundali_saved_v1";

const LORD_ABBR: Record<string, string> = {
  Sun: "Su", Moon: "Mo", Mars: "Ma", Mercury: "Me", Jupiter: "Ju",
  Venus: "Ve", Saturn: "Sa", Rahu: "Ra", Ketu: "Ke",
};

const VARA_LORDS = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];

const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const DIV_OPTIONS: { key: DivKey; label: string }[] = [
  { key: "D1", label: "D1 — Rashi (Lagna)" },
  { key: "D2", label: "D2 — Hora (Wealth)" },
  { key: "D3", label: "D3 — Drekkana (Siblings)" },
  { key: "D4", label: "D4 — Chaturthamsa (Property)" },
  { key: "D7", label: "D7 — Saptamsa (Children)" },
  { key: "D9", label: "D9 — Navamsa (Marriage/Dharma)" },
  { key: "D10", label: "D10 — Dashamsa (Career)" },
  { key: "D12", label: "D12 — Dwadasamsa (Parents)" },
  { key: "D16", label: "D16 — Shodashamsa (Vehicles)" },
  { key: "D20", label: "D20 — Vimsamsa (Spirituality)" },
  { key: "D24", label: "D24 — Chaturvimsamsa (Education)" },
  { key: "D27", label: "D27 — Saptavimsamsa (Strength)" },
  { key: "D30", label: "D30 — Trimsamsa (Misfortunes)" },
  { key: "D40", label: "D40 — Khavedamsa (Auspiciousness)" },
  { key: "D45", label: "D45 — Akshavedamsa (General)" },
  { key: "D60", label: "D60 — Shashtiamsa (Karma)" },
];

const ASHTAK_TABS: AshtakKey[] = [
  "Sav", "Asc", "Jupiter", "Mars", "Mercury", "Moon", "Sun", "Venus", "Saturn",
];

const SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
];

const SIGN_ABBR = [
  "Ar", "Ta", "Ge", "Cn", "Le", "Vi", "Li", "Sc", "Sg", "Cp", "Aq", "Pi",
];

const SIGN_LORDS = [
  "Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury",
  "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter",
];

const NAKSHATRAS = [
  "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra",
  "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni",
  "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha",
  "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha",
  "Purva Bhadrapada", "Uttara Bhadrapada", "Revati",
];

const DASHA_LORDS = [
  "Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury",
];
const DASHA_YEARS = [7, 20, 6, 10, 7, 18, 16, 19, 17];

const MOVABLE_KARANAS = [
  "Bava", "Balava", "Kaulava", "Taitila", "Gara", "Vanija", "Vishti",
];

const TITHIS = [
  "Shukla Pratipada", "Shukla Dwitiya", "Shukla Tritiya", "Shukla Chaturthi", "Shukla Panchami",
  "Shukla Shashthi", "Shukla Saptami", "Shukla Ashtami", "Shukla Navami", "Shukla Dashami",
  "Shukla Ekadashi", "Shukla Dwadashi", "Shukla Trayodashi", "Shukla Chaturdashi", "Purnima",
  "Krishna Pratipada", "Krishna Dwitiya", "Krishna Tritiya", "Krishna Chaturthi", "Krishna Panchami",
  "Krishna Shashthi", "Krishna Saptami", "Krishna Ashtami", "Krishna Navami", "Krishna Dashami",
  "Krishna Ekadashi", "Krishna Dwadashi", "Krishna Trayodashi", "Krishna Chaturdashi", "Amavasya",
];

const YOGAS = [
  "Vishkambha", "Priti", "Ayushman", "Saubhagya", "Shobhana", "Atiganda", "Sukarma", "Dhriti", "Shula",
  "Ganda", "Vriddhi", "Dhruva", "Vyaghata", "Harshana", "Vajra", "Siddhi", "Vyatipata", "Variyana",
  "Parigha", "Shiva", "Siddha", "Sadhya", "Shubha", "Shukla", "Brahma", "Indra", "Vaidhriti",
];

const VARAS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const EXALTATION: Record<string, number> = {
  Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6,
};
const DEBILITATION: Record<string, number> = {
  Sun: 6, Moon: 7, Mars: 3, Mercury: 11, Jupiter: 9, Venus: 5, Saturn: 0,
};
const OWN_SIGNS: Record<string, number[]> = {
  Sun: [4], Moon: [3], Mars: [0, 7], Mercury: [2, 5],
  Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10],
};

const SHADBALA_MIN_RUPAS: Record<string, number> = {
  Sun: 5.0, Moon: 6.0, Mars: 5.0, Mercury: 7.0, Jupiter: 6.5, Venus: 5.5, Saturn: 5.0,
};

const NAISARGIKA_RUPAS: Record<string, number> = {
  Sun: 1.0, Moon: 0.857, Mars: 0.286, Mercury: 0.429, Jupiter: 0.571, Venus: 0.714, Saturn: 0.143,
};

const DIG_BALA_BEST_HOUSE: Record<string, number> = {
  Jupiter: 1, Mercury: 1, Sun: 10, Mars: 10, Saturn: 7, Moon: 4, Venus: 4,
};

const PLANET_COLORS: Record<string, string> = {
  Sun: "#D46A00", Moon: "#3D4F63", Mars: "#C23616", Mercury: "#1E7A50",
  Jupiter: "#B37700", Venus: "#8A4F7D", Saturn: "#2B5B7A", Rahu: "#4A2E14", Ketu: "#8C4A12",
};

const BAV_RULES: Record<Exclude<AshtakKey, "Sav">, Record<string, number[]>> = {
  Sun: {
    Sun: [1, 2, 4, 7, 8, 9, 10, 11], Moon: [3, 6, 10, 11], Mars: [1, 2, 4, 7, 8, 9, 10, 11],
    Mercury: [3, 5, 6, 9, 10, 11, 12], Jupiter: [5, 6, 9, 11], Venus: [6, 7, 12],
    Saturn: [1, 2, 4, 7, 8, 9, 10, 11], Asc: [3, 4, 6, 10, 11, 12],
  },
  Moon: {
    Sun: [3, 6, 7, 8, 10, 11], Moon: [1, 3, 6, 7, 10, 11], Mars: [2, 3, 5, 6, 9, 10, 11],
    Mercury: [1, 3, 4, 5, 7, 8, 10, 11], Jupiter: [1, 4, 7, 8, 10, 11, 12], Venus: [3, 4, 5, 7, 9, 10, 11],
    Saturn: [3, 5, 6, 11], Asc: [3, 6, 10, 11],
  },
  Mars: {
    Sun: [3, 5, 6, 10, 11], Moon: [3, 6, 11], Mars: [1, 2, 4, 7, 8, 10, 11],
    Mercury: [3, 5, 6, 11], Jupiter: [6, 10, 11, 12], Venus: [6, 8, 11, 12],
    Saturn: [1, 4, 7, 8, 9, 10, 11], Asc: [1, 3, 6, 10, 11],
  },
  Mercury: {
    Sun: [5, 6, 9, 11, 12], Moon: [2, 4, 6, 8, 10, 11], Mars: [1, 2, 4, 7, 8, 9, 10, 11],
    Mercury: [1, 3, 5, 6, 9, 10, 11, 12], Jupiter: [6, 8, 11, 12], Venus: [1, 2, 3, 4, 5, 8, 9, 11],
    Saturn: [1, 2, 4, 7, 8, 9, 10, 11], Asc: [1, 2, 4, 6, 8, 10, 11],
  },
  Jupiter: {
    Sun: [1, 2, 3, 4, 7, 8, 9, 10, 11], Moon: [2, 5, 7, 9, 11], Mars: [1, 2, 4, 7, 8, 10, 11],
    Mercury: [1, 2, 4, 5, 6, 9, 10, 11], Jupiter: [1, 2, 3, 4, 7, 8, 10, 11], Venus: [2, 5, 6, 9, 10, 11],
    Saturn: [3, 5, 6, 12], Asc: [1, 2, 4, 5, 6, 7, 9, 10, 11],
  },
  Venus: {
    Sun: [8, 11, 12], Moon: [1, 2, 3, 4, 5, 8, 9, 11, 12], Mars: [3, 4, 6, 9, 11, 12],
    Mercury: [3, 5, 6, 9, 11], Jupiter: [5, 8, 9, 10, 11], Venus: [1, 2, 3, 4, 5, 8, 9, 10, 11],
    Saturn: [3, 4, 5, 8, 9, 10, 11], Asc: [1, 2, 3, 4, 5, 8, 9, 11],
  },
  Saturn: {
    Sun: [1, 2, 4, 7, 8, 10, 11], Moon: [3, 6, 11], Mars: [3, 5, 6, 10, 11, 12],
    Mercury: [6, 8, 9, 10, 11, 12], Jupiter: [5, 6, 11, 12], Venus: [6, 11, 12],
    Saturn: [3, 5, 6, 11], Asc: [1, 3, 4, 6, 10, 11],
  },
  Asc: {
    Sun: [3, 4, 6, 10, 11, 12], Moon: [3, 6, 10, 11, 12], Mars: [1, 3, 6, 10, 11],
    Mercury: [1, 2, 4, 6, 8, 10, 11], Jupiter: [1, 2, 4, 5, 6, 7, 9, 10, 11], Venus: [1, 2, 3, 4, 5, 8, 9],
    Saturn: [1, 3, 4, 6, 10, 11], Asc: [3, 6, 10, 11],
  },
};

const BUILTIN_CITIES: CityRecord[] = [
  { name: "New Delhi", country: "India", lat: 28.6139, lng: 77.2090, tz: 5.5 },
  { name: "Delhi", country: "India", lat: 28.7041, lng: 77.1025, tz: 5.5 },
  { name: "Mumbai", country: "India", lat: 19.0760, lng: 72.8777, tz: 5.5 },
  { name: "Bengaluru", country: "India", lat: 12.9716, lng: 77.5946, tz: 5.5 },
  { name: "Kolkata", country: "India", lat: 22.5726, lng: 88.3639, tz: 5.5 },
  { name: "Chennai", country: "India", lat: 13.0827, lng: 80.2707, tz: 5.5 },
  { name: "Hyderabad", country: "India", lat: 17.3850, lng: 78.4867, tz: 5.5 },
  { name: "Pune", country: "India", lat: 18.5204, lng: 73.8567, tz: 5.5 },
  { name: "Ahmedabad", country: "India", lat: 23.0225, lng: 72.5714, tz: 5.5 },
  { name: "Jaipur", country: "India", lat: 26.9124, lng: 75.7873, tz: 5.5 },
  { name: "Lucknow", country: "India", lat: 26.8467, lng: 80.9462, tz: 5.5 },
  { name: "Kanpur", country: "India", lat: 26.4499, lng: 80.3319, tz: 5.5 },
  { name: "Varanasi", country: "India", lat: 25.3176, lng: 82.9739, tz: 5.5 },
  { name: "Prayagraj", country: "India", lat: 25.4358, lng: 81.8463, tz: 5.5 },
  { name: "Agra", country: "India", lat: 27.1767, lng: 78.0081, tz: 5.5 },
  { name: "Noida", country: "India", lat: 28.5355, lng: 77.3910, tz: 5.5 },
  { name: "Gurugram", country: "India", lat: 28.4595, lng: 77.0266, tz: 5.5 },
  { name: "Dehradun", country: "India", lat: 30.3165, lng: 78.0322, tz: 5.5 },
  { name: "Haridwar", country: "India", lat: 29.9457, lng: 78.1642, tz: 5.5 },
  { name: "Rishikesh", country: "India", lat: 30.0869, lng: 78.2676, tz: 5.5 },
  { name: "Haldwani", country: "India", lat: 29.2183, lng: 79.5130, tz: 5.5 },
  { name: "Rudrapur", country: "India", lat: 28.9790, lng: 79.3999, tz: 5.5 },
  { name: "Nainital", country: "India", lat: 29.3919, lng: 79.4542, tz: 5.5 },
  { name: "Chandigarh", country: "India", lat: 30.7333, lng: 76.7794, tz: 5.5 },
  { name: "Amritsar", country: "India", lat: 31.6340, lng: 74.8723, tz: 5.5 },
  { name: "Indore", country: "India", lat: 22.7196, lng: 75.8577, tz: 5.5 },
  { name: "Bhopal", country: "India", lat: 23.2599, lng: 77.4126, tz: 5.5 },
  { name: "Ujjain", country: "India", lat: 23.1765, lng: 75.7885, tz: 5.5 },
  { name: "Surat", country: "India", lat: 21.1702, lng: 72.8311, tz: 5.5 },
  { name: "Nagpur", country: "India", lat: 21.1458, lng: 79.0882, tz: 5.5 },
  { name: "Patna", country: "India", lat: 25.5941, lng: 85.1376, tz: 5.5 },
  { name: "Kochi", country: "India", lat: 9.9312, lng: 76.2673, tz: 5.5 },
  { name: "Ayodhya", country: "India", lat: 26.7922, lng: 82.1998, tz: 5.5 },
  { name: "Mathura", country: "India", lat: 27.4924, lng: 77.6737, tz: 5.5 },
  { name: "London", country: "United Kingdom", lat: 51.5072, lng: -0.1276, tz: 0 },
  { name: "New York", country: "United States", lat: 40.7128, lng: -74.0060, tz: -5 },
  { name: "Toronto", country: "Canada", lat: 43.6532, lng: -79.3832, tz: -5 },
  { name: "Dubai", country: "UAE", lat: 25.2048, lng: 55.2708, tz: 4 },
  { name: "Singapore", country: "Singapore", lat: 1.3521, lng: 103.8198, tz: 8 },
  { name: "Sydney", country: "Australia", lat: -33.8688, lng: 151.2093, tz: 10 },
  { name: "Kathmandu", country: "Nepal", lat: 27.7172, lng: 85.3240, tz: 5.75 },
];

/* =========================================================================
   ASTRONOMICAL ENGINE (J2000 KEPLERIAN + NUTATION + PLACIDUS KP + BALAS)
   ========================================================================= */

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

function norm360(deg: number): number {
  let x = deg % 360;
  if (x < 0) x += 360;
  return x;
}

function normalizeTzOffset(tz: number, placeName?: string): number {
  if (!Number.isFinite(tz) || tz < -14 || tz > 14.5) {
    return placeName?.toLowerCase().includes("india") ? 5.5 : 0;
  }
  return tz;
}

function daysInMonth(year: number, month1to12: number): number {
  return new Date(year, month1to12, 0).getDate();
}

function shortestAngleDiff(b: number, a: number): number {
  let d = (b - a) % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
}

function computeJD(
  year: number, month: number, day: number,
  hour24: number, min: number, sec: number, tzOffsetHours: number
): number {
  const safeTz = normalizeTzOffset(tzOffsetHours);
  const utcHours = hour24 + min / 60 + sec / 3600 - safeTz;
  let y = year;
  let m = month;
  if (m <= 2) { y -= 1; m += 12; }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return (
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day + utcHours / 24 + B - 1524.5
  );
}

function getNutation(jd: number): { dPsi: number; dEps: number } {
  const T = (jd - 2451545.0) / 36525.0;
  const omega = norm360(125.04452 - 1934.136261 * T) * DEG2RAD;
  const L = norm360(280.4665 + 36000.7698 * T) * DEG2RAD;
  const Lp = norm360(218.3165 + 481267.8813 * T) * DEG2RAD;

  const dPsiArcSec =
    -17.20 * Math.sin(omega) - 1.32 * Math.sin(2 * L) -
    0.23 * Math.sin(2 * Lp) + 0.21 * Math.sin(2 * omega);
  const dEpsArcSec =
    9.20 * Math.cos(omega) + 0.57 * Math.cos(2 * L) +
    0.10 * Math.cos(2 * Lp) - 0.09 * Math.cos(2 * omega);

  return { dPsi: dPsiArcSec / 3600, dEps: dEpsArcSec / 3600 };
}

function getAyanamsa(jd: number, system: string): number {
  const T = (jd - 2451545.0) / 36525.0;
  const { dPsi } = getNutation(jd);
  const lahiri = 23.85709 + 1.3969713 * T + 0.0003088 * T * T + dPsi;
  if (system === "Raman") return lahiri - 1.448;
  if (system === "KP") return lahiri - 0.097;
  return lahiri;
}

function getObliquity(jd: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  const { dEps } = getNutation(jd);
  return 23.4392911 - 0.0130042 * T - 0.00000016 * T * T + dEps;
}

function getLST(jd: number, lngDeg: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  const { dPsi } = getNutation(jd);
  const eps = getObliquity(jd) * DEG2RAD;
  const gmst =
    280.46061837 + 360.98564736629 * (jd - 2451545.0) +
    0.000387933 * T * T - (T * T * T) / 38710000.0;
  return norm360(gmst + dPsi * Math.cos(eps) + lngDeg);
}

function getAscendantTropical(jd: number, latDeg: number, lngDeg: number): number {
  const lst = getLST(jd, lngDeg) * DEG2RAD;
  const eps = getObliquity(jd) * DEG2RAD;
  const phi = latDeg * DEG2RAD;
  return norm360(
    Math.atan2(Math.cos(lst), -Math.sin(lst) * Math.cos(eps) - Math.tan(phi) * Math.sin(eps)) * RAD2DEG
  );
}

function getMCTropical(jd: number, lngDeg: number): number {
  const lst = getLST(jd, lngDeg) * DEG2RAD;
  const eps = getObliquity(jd) * DEG2RAD;
  return norm360(Math.atan2(Math.sin(lst), Math.cos(lst) * Math.cos(eps)) * RAD2DEG);
}

function raToTropicalLon(raDeg: number, epsDeg: number): number {
  const ra = norm360(raDeg) * DEG2RAD;
  const eps = epsDeg * DEG2RAD;
  return norm360(Math.atan2(Math.sin(ra) * Math.cos(eps), Math.cos(ra)) * RAD2DEG);
}

function solvePlacidusCuspSafe(
  ramcDeg: number, latDeg: number, epsDeg: number, frac: number, isNight: boolean
): number {
  const phi = latDeg * DEG2RAD;
  const eps = epsDeg * DEG2RAD;
  let lon = norm360(ramcDeg + (isNight ? 180 : 0) + (frac - 0.5) * 60);

  for (let i = 0; i < 24; i++) {
    const decl = Math.asin(Math.max(-0.999, Math.min(0.999, Math.sin(eps) * Math.sin(lon * DEG2RAD))));
    const tanProd = Math.max(-0.995, Math.min(0.995, Math.tan(phi) * Math.tan(decl)));
    const ad = Math.acos(tanProd) * RAD2DEG;
    const dsa = isNight ? 180 - ad : ad;
    const targetRa = isNight
      ? norm360(ramcDeg + 180 - (1 - frac) * dsa)
      : norm360(ramcDeg + frac * dsa);
    const nextLon = raToTropicalLon(targetRa, epsDeg);
    const delta = shortestAngleDiff(nextLon, lon);
    lon = norm360(lon + delta * 0.85);
    if (Math.abs(delta) < 1e-5) break;
  }
  return lon;
}

function computeKPCuspsSidereal(jd: number, latDeg: number, lngDeg: number, ayanDeg: number): number[] {
  const ramc = getLST(jd, lngDeg);
  const eps = getObliquity(jd);
  const asc = norm360(getAscendantTropical(jd, latDeg, lngDeg) - ayanDeg);
  const mc = norm360(getMCTropical(jd, lngDeg) - ayanDeg);
  const desc = norm360(asc + 180);
  const ic = norm360(mc + 180);

  const c11 = norm360(solvePlacidusCuspSafe(ramc, latDeg, eps, 1 / 3, false) - ayanDeg);
  const c12 = norm360(solvePlacidusCuspSafe(ramc, latDeg, eps, 2 / 3, false) - ayanDeg);
  const c2 = norm360(solvePlacidusCuspSafe(ramc, latDeg, eps, 1 / 3, true) - ayanDeg);
  const c3 = norm360(solvePlacidusCuspSafe(ramc, latDeg, eps, 2 / 3, true) - ayanDeg);

  return [
    asc, c2, c3, ic,
    norm360(c11 + 180), norm360(c12 + 180),
    desc,
    norm360(c2 + 180), norm360(c3 + 180),
    mc, c11, c12,
  ];
}

function getKPSubLord(lon: number): string {
  const nakSpan = 360 / 27;
  const normLon = norm360(lon);
  const nakIdx = Math.floor(normLon / nakSpan);
  const fracInNak = (normLon % nakSpan) / nakSpan;
  const startIdx = nakIdx % 9;
  let acc = 0;
  for (let i = 0; i < 9; i++) {
    const idx = (startIdx + i) % 9;
    acc += DASHA_YEARS[idx] / 120;
    if (fracInNak < acc - 1e-12 || i === 8) return DASHA_LORDS[idx];
  }
  return DASHA_LORDS[startIdx];
}

function buildCuspRows(cusps: number[]): CuspRow[] {
  return cusps.map((deg, i) => {
    const sIdx = Math.floor(deg / 30);
    const nakIdx = Math.floor(deg / (360 / 27));
    const starLord = DASHA_LORDS[nakIdx % 9];
    const subLord = getKPSubLord(deg);
    return {
      cusp: i + 1, degree: Number(deg.toFixed(2)),
      signIdx: sIdx, signName: SIGNS[sIdx],
      signLordAbbr: LORD_ABBR[SIGN_LORDS[sIdx]],
      starLordAbbr: LORD_ABBR[starLord],
      subLordAbbr: LORD_ABBR[subLord],
    };
  });
}

function getKPHouseForLon(lon: number, cusps: number[]): number {
  const x = norm360(lon);
  for (let i = 0; i < 12; i++) {
    const start = cusps[i];
    const end = cusps[(i + 1) % 12];
    const span = norm360(end - start) || 30;
    const offset = norm360(x - start);
    if (offset < span) return i + 1;
  }
  return 1;
}

function solveKepler(Mrad: number, e: number): number {
  let E = Mrad;
  for (let i = 0; i < 8; i++) {
    E -= (E - e * Math.sin(E) - Mrad) / (1 - e * Math.cos(E));
  }
  return E;
}

type OrbitalElement = {
  a: number; e: number; eDot: number; i: number; iDot: number;
  L: number; LDot: number; wBar: number; wBarDot: number; O: number; ODot: number;
};

const J2000_ELEMENTS: Record<string, OrbitalElement> = {
  Earth: { a: 1.00000261, e: 0.01671123, eDot: -0.00004392, i: -0.00001531, iDot: -0.01294668, L: 100.46457166, LDot: 35999.37244981, wBar: 102.93768193, wBarDot: 0.32327364, O: 0, ODot: 0 },
  Mercury: { a: 0.38709927, e: 0.20563593, eDot: 0.00001906, i: 7.00497902, iDot: -0.00594749, L: 252.25032350, LDot: 149472.67411175, wBar: 77.45779628, wBarDot: 0.16047689, O: 48.33076593, ODot: -0.12534081 },
  Venus: { a: 0.72333566, e: 0.00677672, eDot: -0.00004107, i: 3.39467605, iDot: -0.00078890, L: 181.97909950, LDot: 58517.81538729, wBar: 131.60246718, wBarDot: 0.00268329, O: 76.67984255, ODot: -0.27769418 },
  Mars: { a: 1.52371034, e: 0.09339410, eDot: 0.00007882, i: 1.84969142, iDot: -0.00813131, L: -4.55343205, LDot: 19140.30268499, wBar: -23.94362959, wBarDot: 0.44441088, O: 49.55953891, ODot: -0.29257343 },
  Jupiter: { a: 5.20288700, e: 0.04838624, eDot: -0.00013253, i: 1.30439695, iDot: -0.00183714, L: 34.39644051, LDot: 3034.74612775, wBar: 14.72847983, wBarDot: 0.21252668, O: 100.47390909, ODot: 0.20469106 },
  Saturn: { a: 9.53667594, e: 0.05386179, eDot: -0.00050991, i: 2.48599187, iDot: 0.00193609, L: 49.95424423, LDot: 1222.49362201, wBar: 92.59887831, wBarDot: -0.41897216, O: 113.66242448, ODot: -0.28867794 },
};

function heliocentricXYZ(el: OrbitalElement, T: number): [number, number, number] {
  const e = el.e + el.eDot * T;
  const inc = (el.i + el.iDot * T) * DEG2RAD;
  const L = norm360(el.L + el.LDot * T);
  const wBar = norm360(el.wBar + el.wBarDot * T);
  const O = norm360(el.O + el.ODot * T);
  const w = norm360(wBar - O) * DEG2RAD;
  const Orad = O * DEG2RAD;

  let Mdeg = (L - wBar) % 360;
  if (Mdeg > 180) Mdeg -= 360;
  if (Mdeg < -180) Mdeg += 360;
  const E = solveKepler(Mdeg * DEG2RAD, e);

  const xp = el.a * (Math.cos(E) - e);
  const yp = el.a * Math.sqrt(1 - e * e) * Math.sin(E);

  const cosW = Math.cos(w), sinW = Math.sin(w);
  const cosO = Math.cos(Orad), sinO = Math.sin(Orad);
  const cosI = Math.cos(inc), sinI = Math.sin(inc);

  return [
    (cosW * cosO - sinW * sinO * cosI) * xp + (-sinW * cosO - cosW * sinO * cosI) * yp,
    (cosW * sinO + sinW * cosO * cosI) * xp + (-sinW * sinO + cosW * cosO * cosI) * yp,
    sinW * sinI * xp + cosW * sinI * yp,
  ];
}

function getTropicalLongitudes(jd: number): Record<string, number> {
  const T = (jd - 2451545.0) / 36525.0;
  const [xe, ye] = heliocentricXYZ(J2000_ELEMENTS.Earth, T);

  const out: Record<string, number> = {};
  out.Sun = norm360(Math.atan2(-ye, -xe) * RAD2DEG);

  const Lp = norm360(218.3164477 + 481267.88123421 * T);
  const D = norm360(297.8501921 + 445267.1114034 * T) * DEG2RAD;
  const M = norm360(357.5291092 + 35999.0502909 * T) * DEG2RAD;
  const Mp = norm360(134.9633964 + 477198.8675055 * T) * DEG2RAD;
  const F = norm360(93.2720950 + 483202.0175233 * T) * DEG2RAD;

  out.Moon = norm360(
    Lp +
    6.288774 * Math.sin(Mp) +
    1.274027 * Math.sin(2 * D - Mp) +
    0.658314 * Math.sin(2 * D) +
    0.213618 * Math.sin(2 * Mp) -
    0.185116 * Math.sin(M) -
    0.114332 * Math.sin(2 * F) +
    0.058793 * Math.sin(2 * D - 2 * Mp) +
    0.057066 * Math.sin(2 * D - M - Mp) +
    0.053322 * Math.sin(2 * D + Mp) +
    0.045758 * Math.sin(2 * D - M)
  );

  const rahu = norm360(125.04452 - 1934.136261 * T + 0.0020708 * T * T + (T * T * T) / 450000);
  out.Rahu = rahu;
  out.Ketu = norm360(rahu + 180);

  for (const name of ["Mercury", "Venus", "Mars", "Jupiter", "Saturn"]) {
    const [xh, yh] = heliocentricXYZ(J2000_ELEMENTS[name], T);
    out[name] = norm360(Math.atan2(yh - ye, xh - xe) * RAD2DEG);
  }
  return out;
}

function getKaranaName(moonLon: number, sunLon: number): string {
  const diff = norm360(moonLon - sunLon);
  const slot = Math.floor(diff / 6);
  if (slot === 0) return "Kimstughna";
  if (slot === 57) return "Shakuni";
  if (slot === 58) return "Chatushpada";
  if (slot === 59) return "Naga";
  return MOVABLE_KARANAS[(slot - 1) % 7];
}

function getVargaSignIndex(lon: number, div: DivKey): number {
  const totalArcSec = Math.floor(norm360(lon) * 3600);
  const signArcSec = 30 * 3600;
  const signIdx = Math.floor(totalArcSec / signArcSec);
  const deg = (totalArcSec % signArcSec) / 3600;
  const isOdd = signIdx % 2 === 0;
  const mod3 = signIdx % 3;
  const mod4 = signIdx % 4;

  switch (div) {
    case "D1": return signIdx;
    case "D2": return isOdd ? (deg < 15 ? 4 : 3) : (deg < 15 ? 3 : 4);
    case "D3": return (signIdx + Math.min(2, Math.floor(deg / 10)) * 4) % 12;
    case "D4": return (signIdx + Math.min(3, Math.floor(deg / 7.5)) * 3) % 12;
    case "D7": return ((isOdd ? signIdx : signIdx + 6) + Math.min(6, Math.floor(deg / (30 / 7)))) % 12;
    case "D9": return ([0, 9, 6, 3][mod4] + Math.min(8, Math.floor((totalArcSec % signArcSec) / (signArcSec / 9)))) % 12;
    case "D10": return ((isOdd ? signIdx : signIdx + 8) + Math.min(9, Math.floor(deg / 3))) % 12;
    case "D12": return (signIdx + Math.min(11, Math.floor(deg / 2.5))) % 12;
    case "D16": return ((mod3 === 0 ? 0 : mod3 === 1 ? 4 : 8) + Math.min(15, Math.floor(deg / (30 / 16)))) % 12;
    case "D20": return ((mod3 === 0 ? 0 : mod3 === 1 ? 8 : 4) + Math.min(19, Math.floor(deg / 1.5))) % 12;
    case "D24": return ((isOdd ? 4 : 3) + Math.min(23, Math.floor(deg / 1.25))) % 12;
    case "D27": return ([0, 3, 6, 9][mod4] + Math.min(26, Math.floor(deg / (30 / 27)))) % 12;
    case "D30": {
      if (isOdd) {
        if (deg < 5) return 0;
        if (deg < 10) return 10;
        if (deg < 18) return 8;
        if (deg < 25) return 2;
        return 6;
      }
      if (deg < 5) return 1;
      if (deg < 12) return 5;
      if (deg < 20) return 11;
      if (deg < 25) return 9;
      return 7;
    }
    case "D40": return ((isOdd ? 0 : 6) + Math.min(39, Math.floor(deg / 0.75))) % 12;
    case "D45": return ((mod3 === 0 ? 0 : mod3 === 1 ? 4 : 8) + Math.min(44, Math.floor(deg / (30 / 45)))) % 12;
    case "D60": return (signIdx + Math.min(59, Math.floor(deg / 0.5))) % 12;
    default: return signIdx;
  }
}

function getDignity(name: string, signIdx: number): string {
  if (EXALTATION[name] === signIdx) return "Exalted";
  if (DEBILITATION[name] === signIdx) return "Debilitated";
  if (OWN_SIGNS[name]?.includes(signIdx)) return "Own Sign";
  return "Neutral";
}

function formatDMS(deg: number): string {
  const d = Math.floor(deg);
  const mFloat = (deg - d) * 60;
  const m = Math.floor(mFloat);
  const s = Math.round((mFloat - m) * 60);
  return `${d}°${String(m).padStart(2, "0")}'${String(s === 60 ? 0 : s).padStart(2, "0")}"`;
}

function computePlanetsForJD(
  jd: number, ayanSystem: string, lagnaSignIdx: number, kpCusps?: number[]
): PlanetRow[] {
  const ayan = getAyanamsa(jd, ayanSystem);
  const dt = 0.05;
  const tropNow = getTropicalLongitudes(jd);
  const tropPrev = getTropicalLongitudes(jd - dt);
  const tropNext = getTropicalLongitudes(jd + dt);

  const order = [
    { name: "Sun", abbr: "Su" }, { name: "Moon", abbr: "Mo" }, { name: "Mars", abbr: "Ma" },
    { name: "Mercury", abbr: "Me" }, { name: "Jupiter", abbr: "Ju" }, { name: "Venus", abbr: "Ve" },
    { name: "Saturn", abbr: "Sa" }, { name: "Rahu", abbr: "Ra" }, { name: "Ketu", abbr: "Ke" },
  ];

  return order.map(({ name, abbr }) => {
    const lon = norm360(tropNow[name] - ayan);
    const speed = shortestAngleDiff(tropNext[name], tropPrev[name]) / (2 * dt);
    const isRetro =
      name === "Sun" || name === "Moon"
        ? false
        : name === "Rahu" || name === "Ketu"
          ? true
          : speed < 0;

    const signIdx = Math.floor(lon / 30);
    const nakSpan = 360 / 27;
    const nakshatraIdx = Math.floor(lon / nakSpan);
    const nakshatraLord = DASHA_LORDS[nakshatraIdx % 9];
    const subLord = getKPSubLord(lon);
    const pada = Math.floor((lon % nakSpan) / (nakSpan / 4)) + 1;
    const d9SignIdx = getVargaSignIndex(lon, "D9");
    const kpCusp = kpCusps ? getKPHouseForLon(lon, kpCusps) : ((signIdx - lagnaSignIdx + 12) % 12) + 1;

    return {
      key: name, name, abbr, color: PLANET_COLORS[name] || "#4A2E14",
      lon, signIdx, signName: SIGNS[signIdx],
      signLord: SIGN_LORDS[signIdx], signLordAbbr: LORD_ABBR[SIGN_LORDS[signIdx]],
      degInSign: lon % 30, nakshatraIdx, nakshatraName: NAKSHATRAS[nakshatraIdx],
      nakshatraLord, nakshatraLordAbbr: LORD_ABBR[nakshatraLord],
      pada, d9SignIdx, d9SignName: SIGNS[d9SignIdx], speed, isRetro,
      dignity: getDignity(name, signIdx),
      house: ((signIdx - lagnaSignIdx + 12) % 12) + 1,
      chalitHouse: kpCusp, kpCusp, subLord, subLordAbbr: LORD_ABBR[subLord],
    };
  });
}

function computeMahadashas(moonLon: number, birthDate: Date): DashaNode[] {
  const nakSpan = 360 / 27;
  const nakIdx = Math.floor(moonLon / nakSpan);
  const fracRemaining = 1 - (moonLon % nakSpan) / nakSpan;
  const startLordIdx = nakIdx % 9;
  const nowMs = Date.now();
  const rows: DashaNode[] = [];
  let cursor = birthDate.getTime();

  for (let i = 0; i < 9; i++) {
    const idx = (startLordIdx + i) % 9;
    const yrs = i === 0 ? DASHA_YEARS[idx] * fracRemaining : DASHA_YEARS[idx];
    const endMs = cursor + yrs * 365.2425 * 24 * 3600 * 1000;
    rows.push({
      lord: DASHA_LORDS[idx], start: new Date(cursor), end: new Date(endMs),
      years: Number(yrs.toFixed(2)), isCurrent: nowMs >= cursor && nowMs < endMs,
    });
    cursor = endMs;
  }
  return rows;
}

function computeSubDashas(parent: DashaNode): DashaNode[] {
  const totalMs = parent.end.getTime() - parent.start.getTime();
  const startIdx = DASHA_LORDS.indexOf(parent.lord);
  const nowMs = Date.now();
  const rows: DashaNode[] = [];
  let cursor = parent.start.getTime();

  for (let i = 0; i < 9; i++) {
    const idx = (startIdx + i) % 9;
    const spanMs = totalMs * (DASHA_YEARS[idx] / 120);
    const endMs = cursor + spanMs;
    rows.push({
      lord: DASHA_LORDS[idx], start: new Date(cursor), end: new Date(endMs),
      years: Number((spanMs / (365.2425 * 24 * 3600 * 1000)).toFixed(3)),
      isCurrent: nowMs >= cursor && nowMs < endMs,
    });
    cursor = endMs;
  }
  return rows;
}

function computeAshtakvargaSets(
  planets: PlanetRow[], lagnaSignIdx: number
): Record<AshtakKey, number[]> {
  const signMap: Record<string, number> = { Asc: lagnaSignIdx };
  for (const p of planets) {
    if (["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"].includes(p.name)) {
      signMap[p.name] = p.signIdx;
    }
  }

  const sources = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Asc"];
  const sets = {} as Record<AshtakKey, number[]>;
  const sav = Array.from({ length: 12 }, () => 0);

  for (const target of Object.keys(BAV_RULES) as Exclude<AshtakKey, "Sav">[]) {
    const counts = Array.from({ length: 12 }, () => 0);
    const rules = BAV_RULES[target];
    for (const src of sources) {
      const srcSign = signMap[src];
      const offsets = rules[src] || [];
      for (const h of offsets) {
        const idx = (srcSign + h - 1) % 12;
        counts[idx] += 1;
      }
    }
    sets[target] = counts;
    if (target !== "Asc") {
      for (let i = 0; i < 12; i++) sav[i] += counts[i];
    }
  }

  sets.Sav = sav;
  return sets;
}

function computeShadbala(planets: PlanetRow[], hour24: number): ShadbalaRow[] {
  const seven = planets.filter((p) =>
    ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"].includes(p.name)
  );
  const isDay = hour24 >= 6 && hour24 < 18;

  return seven.map((p) => {
    const dignityBonus =
      p.dignity === "Exalted" ? 1.5 : p.dignity === "Own Sign" ? 1.0 : p.dignity === "Debilitated" ? 0.25 : 0.65;
    const sthana = Number((1.4 + dignityBonus + (p.d9SignIdx === p.signIdx ? 0.45 : 0.15)).toFixed(2));
    const bestH = DIG_BALA_BEST_HOUSE[p.name] || 1;
    const dist = Math.min(Math.abs(p.house - bestH), 12 - Math.abs(p.house - bestH));
    const dig = Number(((1 - dist / 6) * 1.0).toFixed(2));
    const kala = Number(
      (p.name === "Sun" || p.name === "Jupiter"
        ? isDay ? 1.35 : 0.55
        : p.name === "Moon" || p.name === "Mars"
          ? !isDay ? 1.35 : 0.55
          : p.name === "Saturn" ? 0.95 : 1.0).toFixed(2)
    );
    const chesta = Number((p.isRetro ? 1.45 : Math.max(0.45, Math.min(1.2, Math.abs(p.speed) * 0.85))).toFixed(2));
    const naisargika = NAISARGIKA_RUPAS[p.name] || 0.5;
    const aspectedByBenefic = seven.some(
      (o) => (o.name === "Jupiter" || o.name === "Venus") && ((o.house + 6) % 12 === p.house % 12 || (o.house + 4) % 12 === p.house % 12)
    );
    const drik = Number((aspectedByBenefic ? 0.65 : 0.25).toFixed(2));
    const totalRupas = Number((sthana + dig + kala + chesta + naisargika + drik).toFixed(2));
    const minRupas = SHADBALA_MIN_RUPAS[p.name] || 5.0;

    return {
      name: p.name, abbr: p.abbr, color: p.color, sthana, dig, kala, chesta, naisargika, drik,
      totalRupas, minRupas, ratio: Number((totalRupas / minRupas).toFixed(2)), isStrong: totalRupas >= minRupas,
    };
  });
}

function computeBhavBala(planets: PlanetRow[], lagnaSignIdx: number, shadbala: ShadbalaRow[]): BhavBalaRow[] {
  const balaMap = new Map(shadbala.map((s) => [s.name, s.totalRupas]));

  return Array.from({ length: 12 }, (_, idx) => {
    const house = idx + 1;
    const signIdx = (lagnaSignIdx + idx) % 12;
    const lord = SIGN_LORDS[signIdx];
    const bhavadhipati = Number(((balaMap.get(lord) || 5.2) * 0.65).toFixed(2));
    const digBala = Number((house === 1 || house === 10 ? 1.0 : house === 4 || house === 7 ? 0.8 : 0.45).toFixed(2));

    let drishtiScore = 0.35;
    for (const p of planets) {
      const diff = (house - p.house + 12) % 12;
      if (diff === 6) drishtiScore += p.name === "Saturn" ? -0.15 : 0.35;
      if (p.name === "Jupiter" && (diff === 4 || diff === 8)) drishtiScore += 0.45;
      if (p.name === "Mars" && (diff === 3 || diff === 7)) drishtiScore += 0.2;
      if (p.name === "Saturn" && (diff === 2 || diff === 9)) drishtiScore -= 0.15;
    }
    const drishtiBala = Number(Math.max(0.1, drishtiScore).toFixed(2));
    const totalRupas = Number((bhavadhipati + digBala + drishtiBala).toFixed(2));

    return {
      house, signName: SIGNS[signIdx], lord, bhavadhipati, digBala, drishtiBala, totalRupas,
      strengthLabel: totalRupas >= 5.2 ? "Strong" : totalRupas >= 3.8 ? "Moderate" : "Needs Care",
    };
  });
}

/* =========================================================================
   SVG CHART COMPONENTS
   ========================================================================= */

type ChartToken = { label: string; color: string; retro?: boolean };

function NorthIndianChart({
  lagnaSignIdx, buckets, houseLabels,
}: {
  lagnaSignIdx: number; buckets: ChartToken[][]; houseLabels?: string[];
}) {
  const houses = [
    { x: 150, y: 82, sx: 150, sy: 126 }, { x: 75, y: 34, sx: 84, sy: 56 },
    { x: 32, y: 76, sx: 56, sy: 84 },  { x: 74, y: 150, sx: 122, sy: 150 },
    { x: 32, y: 224, sx: 56, sy: 216 }, { x: 75, y: 266, sx: 84, sy: 244 },
    { x: 150, y: 218, sx: 150, sy: 174 }, { x: 225, y: 266, sx: 216, sy: 244 },
    { x: 268, y: 224, sx: 244, sy: 216 }, { x: 226, y: 150, sx: 178, sy: 150 },
    { x: 268, y: 76, sx: 244, sy: 84 },  { x: 225, y: 34, sx: 216, sy: 56 },
  ];

  return (
    <svg viewBox="0 0 300 300" className="chartSvg" aria-label="North Indian Kundli Chart">
      <rect x="3" y="3" width="294" height="294" fill="#FFFDF6" stroke="#4A2E14" strokeWidth="1.4" />
      <line x1="3" y1="3" x2="297" y2="297" stroke="#E5C068" strokeWidth="1" />
      <line x1="297" y1="3" x2="3" y2="297" stroke="#E5C068" strokeWidth="1" />
      <polygon points="150,3 297,150 150,297 3,150" fill="none" stroke="#E88A1A" strokeWidth="1.15" />
      {houses.map((pos, hIdx) => {
        const signIdx = (lagnaSignIdx + hIdx) % 12;
        const items = buckets[hIdx] || [];
        const rows: ChartToken[][] = [];
        for (let i = 0; i < items.length; i += 3) rows.push(items.slice(i, i + 3));
        const label = houseLabels ? houseLabels[hIdx] : String(signIdx + 1);
        return (
          <g key={hIdx}>
            <text
              x={pos.sx} y={pos.sy} textAnchor="middle" dominantBaseline="middle"
              fontSize={houseLabels ? "9.5" : "11"} fontWeight="700" fill="#A65300"
            >
              {label}
            </text>
            {rows.map((row, rIdx) => (
              <text key={rIdx} x={pos.x} y={pos.y - (rows.length - 1) * 6 + rIdx * 13} textAnchor="middle" dominantBaseline="middle" fontSize="11" fontWeight="700">
                {row.map((tok, tIdx) => (
                  <tspan key={tIdx} fill={tok.color}>
                    {tIdx > 0 ? " " : ""}{tok.label}{tok.retro ? "®" : ""}
                  </tspan>
                ))}
              </text>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

function SouthIndianChart({ buckets }: { buckets: ChartToken[][] }) {
  const cells = [
    { s: 11, r: 0, c: 0 }, { s: 0, r: 0, c: 1 }, { s: 1, r: 0, c: 2 }, { s: 2, r: 0, c: 3 },
    { s: 10, r: 1, c: 0 }, { s: 3, r: 1, c: 3 }, { s: 9, r: 2, c: 0 }, { s: 4, r: 2, c: 3 },
    { s: 8, r: 3, c: 0 }, { s: 7, r: 3, c: 1 }, { s: 6, r: 3, c: 2 }, { s: 5, r: 3, c: 3 },
  ];
  const size = 73.5;

  return (
    <svg viewBox="0 0 300 300" className="chartSvg" aria-label="South Indian Kundli Chart">
      <rect x="3" y="3" width="294" height="294" fill="#FFFDF6" stroke="#4A2E14" strokeWidth="1.4" />
      {cells.map(({ s, r, c }) => {
        const x = 3 + c * size, y = 3 + r * size;
        const items = buckets[s] || [];
        const rows: ChartToken[][] = [];
        for (let i = 0; i < items.length; i += 2) rows.push(items.slice(i, i + 2));
        return (
          <g key={s}>
            <rect x={x} y={y} width={size} height={size} fill="none" stroke="#E88A1A" strokeWidth="1" />
            <text x={x + 6} y={y + 13} fontSize="9.5" fontWeight="700" fill="#A65300">{SIGN_ABBR[s]}</text>
            {rows.map((row, rIdx) => (
              <text key={rIdx} x={x + size / 2} y={y + 34 + rIdx * 13} textAnchor="middle" fontSize="10.5" fontWeight="700">
                {row.map((tok, tIdx) => (
                  <tspan key={tIdx} fill={tok.color}>
                    {tIdx > 0 ? " " : ""}{tok.label}{tok.retro ? "®" : ""}
                  </tspan>
                ))}
              </text>
            ))}
          </g>
        );
      })}
      <text x="150" y="145" textAnchor="middle" fontSize="12" fontWeight="800" fill="#C97400" letterSpacing="2">MAUKSH</text>
      <text x="150" y="161" textAnchor="middle" fontSize="9" fill="#7A4B1A">SOUTH INDIAN</text>
    </svg>
  );
}

function AshtakvargaDiamondChart({ lagnaSignIdx, bindusBySign }: { lagnaSignIdx: number; bindusBySign: number[] }) {
  const houses = [
    { x: 150, y: 106 }, { x: 75, y: 46 }, { x: 42, y: 84 }, { x: 96, y: 150 },
    { x: 42, y: 218 }, { x: 75, y: 256 }, { x: 150, y: 196 }, { x: 225, y: 256 },
    { x: 258, y: 218 }, { x: 204, y: 150 }, { x: 258, y: 84 }, { x: 225, y: 46 },
  ];

  return (
    <svg viewBox="0 0 300 300" className="chartSvg" aria-label="Ashtakvarga Diamond Chart">
      <rect x="3" y="3" width="294" height="294" fill="#FFFDF6" stroke="#4A2E14" strokeWidth="1.4" />
      <line x1="3" y1="3" x2="297" y2="297" stroke="#E5C068" strokeWidth="1" />
      <line x1="297" y1="3" x2="3" y2="297" stroke="#E5C068" strokeWidth="1" />
      <polygon points="150,3 297,150 150,297 3,150" fill="none" stroke="#E88A1A" strokeWidth="1.15" />
      {houses.map((pos, hIdx) => {
        const signIdx = (lagnaSignIdx + hIdx) % 12;
        return (
          <text key={hIdx} x={pos.x} y={pos.y} textAnchor="middle" dominantBaseline="middle" fontSize="14" fontWeight="700" fill="#4A2E14">
            {bindusBySign[signIdx]}
          </text>
        );
      })}
    </svg>
  );
}

/* =========================================================================
   MAIN PAGE COMPONENT
   ========================================================================= */

export default function Home() {
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [tobHour, setTobHour] = useState("09");
  const [tobMin, setTobMin] = useState("30");
  const [tobSec, setTobSec] = useState("00");
  const [tobAmPm, setTobAmPm] = useState<"AM" | "PM">("AM");

  const [placeQuery, setPlaceQuery] = useState("New Delhi, India");
  const [selectedLat, setSelectedLat] = useState(28.6139);
  const [selectedLng, setSelectedLng] = useState(77.2090);
  const [selectedTz, setSelectedTz] = useState(5.5);
  const [showCoords, setShowCoords] = useState(false);

  const [suggestions, setSuggestions] = useState<CityRecord[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const [ayanamsa, setAyanamsa] = useState("Lahiri");
  const [kpCuspOffsetDeg, setKpCuspOffsetDeg] = useState(0);

  const [savedProfiles, setSavedProfiles] = useState<SavedBirthProfile[]>([]);
  const [showSavedDrawer, setShowSavedDrawer] = useState(false);
  const [saveToast, setSaveToast] = useState("");

  const [result, setResult] = useState<KundaliResult | null>(null);
  const [mainTab, setMainTab] = useState<MainTab>("Charts");
  const [chartSubTab, setChartSubTab] = useState<ChartSubTab>("Lagna");
  const [lagnaMode, setLagnaMode] = useState<LagnaMode>("Lagna");
  const [kpLabelMode, setKpLabelMode] = useState<KPLabelMode>("Sign");
  const [chartStyle, setChartStyle] = useState<"north" | "south">("north");
  const [planetView, setPlanetView] = useState<PlanetView>("Sign");
  const [selectedDiv, setSelectedDiv] = useState<DivKey>("D9");
  const [ashtakTab, setAshtakTab] = useState<AshtakKey>("Sav");
  const [shadbalaUnit, setShadbalaUnit] = useState<"Rupas" | "Virupas">("Virupas");

  const [selMD, setSelMD] = useState<number | null>(null);
  const [selAD, setSelAD] = useState<number | null>(null);
  const [selPD, setSelPD] = useState<number | null>(null);

  const [error, setError] = useState("");

  const dobParts = useMemo(() => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dob);
    if (!match) return { day: "", month: "", year: "" };
    return { year: match[1], month: match[2], day: match[3] };
  }, [dob]);

  function setDobPart(part: "day" | "month" | "year", value: string) {
    const y = part === "year" ? value : dobParts.year || "1995";
    const m = part === "month" ? value : dobParts.month || "01";
    const rawD = part === "day" ? value : dobParts.day || "01";
    const maxD = daysInMonth(Number(y) || 2000, Number(m) || 1);
    const clampedD = String(Math.min(Number(rawD) || 1, maxD)).padStart(2, "0");
    if (!value) {
      setDob("");
      return;
    }
    setDob(`${y}-${m}-${clampedD}`);
  }

  function setTodayDob() {
    const now = new Date();
    const y = String(now.getFullYear());
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    setDob(`${y}-${m}-${d}`);
  }

  const hour24 = useMemo(() => {
    const h = Number(tobHour);
    if (tobAmPm === "AM") return h === 12 ? 0 : h;
    return h === 12 ? 12 : h + 12;
  }, [tobHour, tobAmPm]);

  const isValid = name.trim().length > 0 && /^\d{4}-\d{2}-\d{2}$/.test(dob);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSavedProfiles(parsed);
      }
    } catch {
      // Ignore storage errors
    }
    return () => abortRef.current?.abort();
  }, []);

  function persistProfiles(next: SavedBirthProfile[]) {
    setSavedProfiles(next);
    try {
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(next));
    } catch {
      setSaveToast("Browser storage unavailable.");
    }
  }

  function saveCurrentLocally() {
    if (!isValid) {
      setError("Enter name and date of birth before saving locally.");
      return;
    }
    const safeTz = normalizeTzOffset(selectedTz, placeQuery);
    const entry: SavedBirthProfile = {
      id: `${Date.now()}`,
      savedAt: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
      name: name.trim(),
      dob, tobHour, tobMin, tobSec, tobAmPm,
      placeQuery, lat: selectedLat, lng: selectedLng, tz: safeTz,
      ayanamsa, kpCuspOffsetDeg,
    };
    const next = [entry, ...savedProfiles.filter((p) => !(p.name === entry.name && p.dob === entry.dob))].slice(0, 20);
    persistProfiles(next);
    setSaveToast("Saved locally in this browser.");
    setTimeout(() => setSaveToast(""), 2800);
  }

  function loadSavedProfile(p: SavedBirthProfile) {
    setName(p.name); setDob(p.dob);
    setTobHour(p.tobHour); setTobMin(p.tobMin); setTobSec(p.tobSec); setTobAmPm(p.tobAmPm);
    setPlaceQuery(p.placeQuery); setSelectedLat(p.lat); setSelectedLng(p.lng);
    setSelectedTz(normalizeTzOffset(p.tz, p.placeQuery));
    setAyanamsa(p.ayanamsa);
    setKpCuspOffsetDeg(p.kpCuspOffsetDeg ?? 0);
    setShowSavedDrawer(false); setError("");
  }

  function deleteSavedProfile(id: string) {
    persistProfiles(savedProfiles.filter((p) => p.id !== id));
  }

  function clearAllSaved() {
    persistProfiles([]);
  }

  function handlePlaceInput(val: string) {
    setPlaceQuery(val);
    const q = val.trim().toLowerCase();
    if (!q) {
      setSuggestions([]); setDropdownOpen(false); return;
    }

    const localMatches = BUILTIN_CITIES.filter(
      (c) => c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q)
    ).slice(0, 6);
    setSuggestions(localMatches);
    setDropdownOpen(true);

    if (q.length < 3) return;
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const timer = setTimeout(() => ctrl.abort(), 4000);
    setIsSearching(true);

    fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(val)}`,
      { signal: ctrl.signal }
    )
      .then((res) => res.json())
      .then((data: Array<{ display_name: string; lat: string; lon: string }>) => {
        clearTimeout(timer);
        if (!Array.isArray(data)) return;
        const remote: CityRecord[] = data.map((item) => {
          const lat = parseFloat(item.lat);
          const lng = parseFloat(item.lon);
          const parts = item.display_name.split(",").map((s) => s.trim());
          const approxTz = Math.round((lng / 15) * 2) / 2;
          return {
            name: parts.slice(0, 2).join(", "),
            country: parts[parts.length - 1] || "",
            lat: Number(lat.toFixed(4)), lng: Number(lng.toFixed(4)),
            tz: item.display_name.toLowerCase().includes("india") ? 5.5 : approxTz,
          };
        });
        const merged = [...localMatches];
        for (const r of remote) {
          if (!merged.some((m) => m.name.toLowerCase() === r.name.toLowerCase())) merged.push(r);
        }
        setSuggestions(merged.slice(0, 8));
      })
      .catch(() => clearTimeout(timer))
      .finally(() => setIsSearching(false));
  }

  function applyPlace(c: CityRecord) {
    setPlaceQuery(c.country ? `${c.name}, ${c.country}` : c.name);
    setSelectedLat(c.lat); setSelectedLng(c.lng);
    setSelectedTz(normalizeTzOffset(c.tz, c.country));
    setDropdownOpen(false);
  }

  function buildResultWithOffset(
    base: Omit<KundaliResult, "kpCusps" | "kpCuspRows" | "kpPlanets" | "planets" | "transitPlanets">,
    jd: number,
    nowJD: number,
    offsetDeg: number
  ): KundaliResult {
    const kpCusps = base.rawKpCusps.map((c) => norm360(c + offsetDeg));
    const kpCuspRows = buildCuspRows(kpCusps);
    const planets = computePlanetsForJD(jd, base.ayanamsaName, base.lagnaSignIdx, kpCusps);
    const kpPlanets = computePlanetsForJD(jd, "KP", base.kpLagnaSignIdx, kpCusps);
    const transitPlanets = computePlanetsForJD(nowJD, base.ayanamsaName, base.lagnaSignIdx, kpCusps);

    return { ...base, kpCusps, kpCuspRows, planets, kpPlanets, transitPlanets };
  }

  function generate() {
    setError("");
    try {
      if (!isValid) {
        setError("Please enter your name and date of birth.");
        return;
      }
      const [yStr, mStr, dStr] = dob.split("-");
      const year = Number(yStr), month = Number(mStr), day = Number(dStr);
      const min = Number(tobMin), sec = Number(tobSec);
      const safeTz = normalizeTzOffset(selectedTz, placeQuery);

      const jd = computeJD(year, month, day, hour24, min, sec, safeTz);
      const ayan = getAyanamsa(jd, ayanamsa);
      const lagnaTropLon = getAscendantTropical(jd, selectedLat, selectedLng);
      const lagnaLon = norm360(lagnaTropLon - ayan);
      const lagnaSignIdx = Math.floor(lagnaLon / 30);
      const lagnaD9SignIdx = getVargaSignIndex(lagnaLon, "D9");

      const kpAyan = getAyanamsa(jd, "KP");
      const kpAscLon = norm360(lagnaTropLon - kpAyan);
      const kpLagnaSignIdx = Math.floor(kpAscLon / 30);
      const rawKpCusps = computeKPCuspsSidereal(jd, selectedLat, selectedLng, kpAyan);
      const kpCusps = rawKpCusps.map((c) => norm360(c + kpCuspOffsetDeg));

      const planets = computePlanetsForJD(jd, ayanamsa, lagnaSignIdx, kpCusps);
      const kpPlanets = computePlanetsForJD(jd, "KP", kpLagnaSignIdx, kpCusps);

      const sun = planets[0];
      const moon = planets[1];
      const diff = norm360(moon.lon - sun.lon);
      const tithiIdx = Math.floor(diff / 12);
      const yogaIdx = Math.floor(norm360(moon.lon + sun.lon) / (360 / 27));
      const karana = getKaranaName(moon.lon, sun.lon);

      const birthLocal = new Date(year, month - 1, day, hour24, min, sec);
      const birthUtc = new Date(birthLocal.getTime() - safeTz * 3600 * 1000);
      const dashas = computeMahadashas(moon.lon, birthLocal);

      const now = new Date();
      const nowJD = computeJD(
        now.getUTCFullYear(), now.getUTCMonth() + 1, now.getUTCDate(),
        now.getUTCHours(), now.getUTCMinutes(), now.getUTCSeconds(), 0
      );
      const transitPlanets = computePlanetsForJD(nowJD, ayanamsa, lagnaSignIdx, kpCusps);

      const shadbala = computeShadbala(planets, hour24);
      const bhavBala = computeBhavBala(planets, lagnaSignIdx, shadbala);

      const ascNakIdx = Math.floor(kpAscLon / (360 / 27));
      const ascSub = getKPSubLord(kpAscLon);
      const dayLord = VARA_LORDS[birthLocal.getDay()];

      const rulingPlanets: RulingPlanetsInfo = {
        mo: { signLord: moon.signLord, starLord: moon.nakshatraLord, subLord: moon.subLord },
        asc: { signLord: SIGN_LORDS[kpLagnaSignIdx], starLord: DASHA_LORDS[ascNakIdx % 9], subLord: ascSub },
        dayLord,
      };

      setResult({
        name: name.trim(), dob: `${dStr}/${mStr}/${yStr}`,
        tobDisplay: `${tobHour}:${tobMin}:${tobSec} ${tobAmPm}`,
        utcIso: birthUtc.toISOString().replace("T", " ").slice(0, 19) + " UTC",
        placeName: placeQuery, lat: selectedLat, lng: selectedLng, tz: safeTz,
        ayanamsaName: ayanamsa, ayanamsaVal: ayan,
        lagnaTropLon, lagnaLon, lagnaSignIdx, lagnaSignName: SIGNS[lagnaSignIdx],
        lagnaSignLord: SIGN_LORDS[lagnaSignIdx], lagnaDegInSign: lagnaLon % 30,
        lagnaD9SignIdx, lagnaD9SignName: SIGNS[lagnaD9SignIdx],
        moonLon: moon.lon, moonSignIdx: moon.signIdx,
        moonNakshatra: moon.nakshatraName, moonPada: moon.pada,
        birthLocal, vara: VARAS[birthLocal.getDay()],
        tithi: TITHIS[tithiIdx] || TITHIS[0], yoga: YOGAS[yogaIdx] || YOGAS[0], karana,
        planets, kpLagnaSignIdx, kpAscLon, rawKpCusps, kpCusps,
        kpCuspRows: buildCuspRows(kpCusps),
        kpPlanets, rulingPlanets, transitPlanets, dashas,
        ashtakSets: computeAshtakvargaSets(planets, lagnaSignIdx),
        shadbala, bhavBala,
      });
      setSelMD(null); setSelAD(null); setSelPD(null);
      setMainTab("Charts"); setChartSubTab("Lagna"); setLagnaMode("Lagna");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not calculate Kundli.");
    }
  }

  function applyKpOffset(nextOffset: number) {
    setKpCuspOffsetDeg(nextOffset);
    if (!result) return;
    const jd = computeJD(
      result.birthLocal.getFullYear(), result.birthLocal.getMonth() + 1, result.birthLocal.getDate(),
      result.birthLocal.getHours(), result.birthLocal.getMinutes(), result.birthLocal.getSeconds(), result.tz
    );
    const now = new Date();
    const nowJD = computeJD(
      now.getUTCFullYear(), now.getUTCMonth() + 1, now.getUTCDate(),
      now.getUTCHours(), now.getUTCMinutes(), now.getUTCSeconds(), 0
    );
    setResult(buildResultWithOffset(result, jd, nowJD, nextOffset));
  }

  function loadSample() {
    setName("Aarav Sharma"); setDob("1995-08-15");
    setTobHour("09"); setTobMin("30"); setTobSec("00"); setTobAmPm("AM");
    applyPlace(BUILTIN_CITIES[0]); setError("");
  }

  function buildChartData(r: KundaliResult): { lagnaIdx: number; buckets: ChartToken[][]; title: string } {
    const buckets: ChartToken[][] = Array.from({ length: 12 }, () => []);

    if (chartSubTab === "Lagna") {
      if (lagnaMode === "Chalit") {
        r.kpPlanets.forEach((p) => {
          buckets[p.chalitHouse - 1].push({
            label: p.abbr, color: p.color,
            retro: p.isRetro && p.name !== "Sun" && p.name !== "Moon",
          });
        });
        buckets[0].unshift({ label: "Asc", color: "#4A2E14" });
        return { lagnaIdx: r.kpLagnaSignIdx, buckets, title: "Bhav Chalit Chart" };
      }
      r.planets.forEach((p) => {
        const hIdx = (p.signIdx - r.lagnaSignIdx + 12) % 12;
        buckets[hIdx].push({ label: p.abbr, color: p.color, retro: p.isRetro && p.name !== "Sun" && p.name !== "Moon" });
      });
      buckets[0].unshift({ label: "Asc", color: "#4A2E14" });
      return { lagnaIdx: r.lagnaSignIdx, buckets, title: "Lagna Chart (D1)" };
    }

    if (chartSubTab === "Moon") {
      r.planets.forEach((p) => {
        const hIdx = (p.signIdx - r.moonSignIdx + 12) % 12;
        buckets[hIdx].push({ label: p.abbr, color: p.color, retro: p.isRetro && p.name !== "Sun" && p.name !== "Moon" });
      });
      return { lagnaIdx: r.moonSignIdx, buckets, title: "Moon Chart (Chandra)" };
    }

    if (chartSubTab === "Navamsa") {
      r.planets.forEach((p) => {
        const hIdx = (p.d9SignIdx - r.lagnaD9SignIdx + 12) % 12;
        buckets[hIdx].push({ label: p.abbr, color: p.color, retro: p.isRetro && p.name !== "Sun" && p.name !== "Moon" });
      });
      buckets[0].unshift({ label: "Asc", color: "#4A2E14" });
      return { lagnaIdx: r.lagnaD9SignIdx, buckets, title: "Navamsa Chart (D9)" };
    }

    if (chartSubTab === "Transit") {
      r.transitPlanets.forEach((p) => {
        const hIdx = (p.signIdx - r.lagnaSignIdx + 12) % 12;
        buckets[hIdx].push({ label: p.abbr, color: p.color, retro: p.isRetro && p.name !== "Sun" && p.name !== "Moon" });
      });
      buckets[0].unshift({ label: "Asc", color: "#4A2E14" });
      return { lagnaIdx: r.lagnaSignIdx, buckets, title: "Transit Chart (Gochar)" };
    }

    const divLagnaIdx = getVargaSignIndex(r.lagnaLon, selectedDiv);
    r.planets.forEach((p) => {
      const sIdx = getVargaSignIndex(p.lon, selectedDiv);
      const hIdx = (sIdx - divLagnaIdx + 12) % 12;
      buckets[hIdx].push({ label: p.abbr, color: p.color, retro: p.isRetro && p.name !== "Sun" && p.name !== "Moon" });
    });
    buckets[0].unshift({ label: "Asc", color: "#4A2E14" });
    const divMeta = DIV_OPTIONS.find((d) => d.key === selectedDiv);
    return { lagnaIdx: divLagnaIdx, buckets, title: divMeta ? divMeta.label : selectedDiv };
  }

  function buildKPChartData(r: KundaliResult): {
    northSignBuckets: ChartToken[][];
    northCuspBuckets: ChartToken[][];
    southSignBuckets: ChartToken[][];
    southCuspBuckets: ChartToken[][];
  } {
    const northCuspBuckets: ChartToken[][] = Array.from({ length: 12 }, () => []);
    const southSignBuckets: ChartToken[][] = Array.from({ length: 12 }, () => []);
    const southCuspBuckets: ChartToken[][] = Array.from({ length: 12 }, () => []);

    southSignBuckets[r.kpLagnaSignIdx].push({ label: "Asc", color: "#4A2E14" });
    const ascCuspSignIdx = Math.floor((r.kpCusps[0] ?? 0) / 30);
    southCuspBuckets[ascCuspSignIdx].push({ label: "C1", color: "#4A2E14" });

    r.kpPlanets.forEach((p) => {
      const token: ChartToken = {
        label: p.abbr, color: p.color,
        retro: p.isRetro && p.name !== "Sun" && p.name !== "Moon",
      };
      southSignBuckets[p.signIdx].push(token);

      const cuspSlot = Math.max(0, Math.min(11, p.kpCusp - 1));
      northCuspBuckets[cuspSlot].push(token);

      const cuspSignIdx = Math.floor((r.kpCusps[cuspSlot] ?? p.lon) / 30);
      southCuspBuckets[cuspSignIdx].push(token);
    });

    const northSignBuckets: ChartToken[][] = Array.from({ length: 12 }, (_, hIdx) => {
      const sIdx = (r.kpLagnaSignIdx + hIdx) % 12;
      return southSignBuckets[sIdx];
    });

    return { northSignBuckets, northCuspBuckets, southSignBuckets, southCuspBuckets };
  }

  function fmtDate(d: Date): string {
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  }

  const pdfCharts = useMemo(() => {
    if (!result) return null;
    const d1Buckets: ChartToken[][] = Array.from({ length: 12 }, () => []);
    result.planets.forEach((p) => {
      const hIdx = (p.signIdx - result.lagnaSignIdx + 12) % 12;
      d1Buckets[hIdx].push({ label: p.abbr, color: p.color, retro: p.isRetro && p.name !== "Sun" && p.name !== "Moon" });
    });
    d1Buckets[0].unshift({ label: "Asc", color: "#4A2E14" });

    const d9Buckets: ChartToken[][] = Array.from({ length: 12 }, () => []);
    result.planets.forEach((p) => {
      const hIdx = (p.d9SignIdx - result.lagnaD9SignIdx + 12) % 12;
      d9Buckets[hIdx].push({ label: p.abbr, color: p.color, retro: p.isRetro && p.name !== "Sun" && p.name !== "Moon" });
    });
    d9Buckets[0].unshift({ label: "Asc", color: "#4A2E14" });

    const kp = buildKPChartData(result);
    return { d1Buckets, d9Buckets, kpCuspBuckets: kp.northCuspBuckets };
  }, [result]);

  return (
    <div className="shell">
      <div className="appFrame">
        {/* ================= HEADER ================= */}
        <header className="topHeader">
          {result ? (
            <button type="button" className="circleBtn" onClick={() => setResult(null)} aria-label="Back to birth details">
              ‹
            </button>
          ) : (
            <div className="headerSpacer" aria-hidden="true" />
          )}

          <div className="headerTitleWrap">
            <strong>{result ? "Kundli" : "MAUKSH Kundli"}</strong>
            {result && <span className="subName">{result.name}</span>}
          </div>

          <button type="button" className="circleBtn" onClick={() => window.print()} aria-label="Download PDF" title="Download PDF">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 6 2 18 2 18 9" />
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <rect x="6" y="14" width="12" height="8" />
            </svg>
          </button>
        </header>

        {/* ================= PRIVACY STRIP ================= */}
        <div className="privacyBanner" role="note">
          <strong>Local-only</strong> · Calculations run in browser; nothing stored on servers.
        </div>

        {/* ================= INPUT VIEW ================= */}
        {!result ? (
          <main className="formBody">
            <div className="heroBadge">MAUKSH · VEDIC KUNDLI</div>
            <h1>Generate Janam Kundli</h1>
            <p className="lead">
              D1–D60, KP, Ashtakvarga, Shadbala, Bhav Bala &amp; Dasha.
            </p>

            <div className="field">
              <label htmlFor="name">FULL NAME</label>
              <input id="name" type="text" value={name} placeholder="Enter full name" onChange={(e) => setName(e.target.value)} />
            </div>

            <div className="field">
              <div className="rowBetween">
                <label htmlFor="dob-day">DATE OF BIRTH</label>
                <div className="dobActions">
                  <button type="button" className="linkBtn" onClick={setTodayDob}>Today</button>
                  {dob && (
                    <button type="button" className="linkBtn" onClick={() => setDob("")}>Clear</button>
                  )}
                </div>
              </div>
              <div className="dobRow">
                <select
                  id="dob-day" aria-label="Birth day"
                  value={dobParts.day} onChange={(e) => setDobPart("day", e.target.value)}
                >
                  <option value="">DD</option>
                  {Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, "0")).map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <select
                  aria-label="Birth month"
                  value={dobParts.month} onChange={(e) => setDobPart("month", e.target.value)}
                >
                  <option value="">Month</option>
                  {MONTHS_SHORT.map((mLabel, i) => {
                    const mVal = String(i + 1).padStart(2, "0");
                    return <option key={mVal} value={mVal}>{mLabel}</option>;
                  })}
                </select>
                <select
                  aria-label="Birth year"
                  value={dobParts.year} onChange={(e) => setDobPart("year", e.target.value)}
                >
                  <option value="">YYYY</option>
                  {Array.from({ length: 127 }, (_, i) => String(2026 - i)).map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field">
              <div className="rowBetween">
                <label>TIME OF BIRTH</label>
                <span className="miniPill">{String(hour24).padStart(2, "0")}:{tobMin}:{tobSec}</span>
              </div>
              <div className="timeRow">
                <select value={tobHour} onChange={(e) => setTobHour(e.target.value)}>
                  {Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0")).map((h) => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
                <select value={tobMin} onChange={(e) => setTobMin(e.target.value)}>
                  {Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0")).map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
                <select value={tobSec} onChange={(e) => setTobSec(e.target.value)}>
                  {Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0")).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <select value={tobAmPm} onChange={(e) => setTobAmPm(e.target.value as "AM" | "PM")}>
                  <option value="AM">AM</option>
                  <option value="PM">PM</option>
                </select>
              </div>
            </div>

            <div className="field placeField">
              <div className="rowBetween">
                <label htmlFor="place">PLACE OF BIRTH</label>
                <button type="button" className="linkBtn" onClick={() => setShowCoords((v) => !v)}>
                  {showCoords ? "Hide" : "Lat/Lng/TZ"}
                </button>
              </div>
              <input
                id="place" type="text" value={placeQuery}
                onChange={(e) => handlePlaceInput(e.target.value)}
                onFocus={() => suggestions.length > 0 && setDropdownOpen(true)}
                placeholder="City (e.g. Rudrapur, Delhi, Mumbai)" autoComplete="off"
              />
              {dropdownOpen && (suggestions.length > 0 || isSearching) && (
                <div className="dropdown">
                  {suggestions.map((c, idx) => (
                    <button key={idx} type="button" onClick={() => applyPlace(c)}>
                      <span>{c.name}{c.country ? `, ${c.country}` : ""}</span>
                      <small>{c.lat.toFixed(2)}°, {c.lng.toFixed(2)}°</small>
                    </button>
                  ))}
                  {isSearching && <div className="searching">Searching…</div>}
                </div>
              )}
              <small className="coordText">
                {selectedLat.toFixed(4)}° N, {selectedLng.toFixed(4)}° E · UTC{selectedTz >= 0 ? "+" : ""}{selectedTz}
              </small>
              {showCoords && (
                <div className="coordsRow">
                  <input type="number" step="0.0001" value={selectedLat} onChange={(e) => setSelectedLat(Number(e.target.value))} />
                  <input type="number" step="0.0001" value={selectedLng} onChange={(e) => setSelectedLng(Number(e.target.value))} />
                  <input type="number" step="0.25" value={selectedTz} onChange={(e) => setSelectedTz(Number(e.target.value))} />
                </div>
              )}
            </div>

            <div className="field">
              <label htmlFor="ayanamsa">AYANAMSA</label>
              <select id="ayanamsa" value={ayanamsa} onChange={(e) => setAyanamsa(e.target.value)}>
                <option value="Lahiri">Lahiri (Chitrapaksha)</option>
                <option value="Raman">B.V. Raman</option>
                <option value="KP">KP (Krishnamurti)</option>
              </select>
            </div>

            {error && <div className="error">{error}</div>}
            {saveToast && <div className="saveToast">{saveToast}</div>}

            <button type="button" className="primaryBtn" onClick={generate} disabled={!isValid}>
              Generate Kundli
            </button>

            <div className="actionRow">
              <button type="button" className="ghostSampleBtn" onClick={saveCurrentLocally}>Save Locally</button>
              <button type="button" className="ghostSampleBtn" onClick={() => setShowSavedDrawer((v) => !v)}>Saved ({savedProfiles.length})</button>
            </div>

            <button type="button" className="ghostSampleBtn fullWidth" onClick={loadSample}>Load Sample</button>

            {showSavedDrawer && (
              <div className="savedDrawer">
                <div className="rowBetween" style={{ marginBottom: 8 }}>
                  <strong>Saved Locally</strong>
                  {savedProfiles.length > 0 && (
                    <button type="button" className="linkBtn" onClick={clearAllSaved}>Clear All</button>
                  )}
                </div>
                {savedProfiles.length === 0 ? (
                  <p className="mutedNote">No saved charts yet.</p>
                ) : (
                  savedProfiles.map((p) => (
                    <div key={p.id} className="savedItem">
                      <button type="button" className="savedLoadBtn" onClick={() => loadSavedProfile(p)}>
                        <strong>{p.name}</strong>
                        <span>{p.dob} · {p.placeQuery}</span>
                      </button>
                      <button type="button" className="delBtn" onClick={() => deleteSavedProfile(p.id)} aria-label="Delete saved chart">×</button>
                    </div>
                  ))
                )}
              </div>
            )}
          </main>
        ) : (
          /* ================= KUNDLI DASHBOARD ================= */
          <main className="dashboard">
            <div className="localSaveBar">
              <button type="button" className="smallGoldBtn" onClick={saveCurrentLocally}>Save Locally</button>
              <button type="button" className="smallGoldBtn" onClick={() => window.print()}>Download PDF</button>
              {saveToast && <span className="saveInlineMsg">{saveToast}</span>}
            </div>

            <nav className="segmentedBar" aria-label="Kundli sections">
              {(
                ["Basic", "Charts", "KP", "Ashtakvarga", "Shadbala", "Bhav Bala", "Dasha", "Report"] as MainTab[]
              ).map((tab) => (
                <button key={tab} type="button" className={mainTab === tab ? "segActive" : ""} onClick={() => setMainTab(tab)}>
                  {tab}
                </button>
              ))}
            </nav>

            {mainTab === "Charts" && (() => {
              const chartData = buildChartData(result);
              return (
                <section className="tabContent">
                  <div className="subTabs">
                    {(["Lagna", "Moon", "Navamsa", "Transit", "Divisional"] as ChartSubTab[]).map((st) => (
                      <button key={st} type="button" className={chartSubTab === st ? "subActive" : ""} onClick={() => setChartSubTab(st)}>
                        {st}
                      </button>
                    ))}
                  </div>

                  {chartSubTab === "Lagna" && (
                    <div className="modeToggleBar">
                      <button type="button" className={lagnaMode === "Lagna" ? "modeActive" : "modeBtn"} onClick={() => setLagnaMode("Lagna")}>
                        Lagna
                      </button>
                      <button type="button" className={lagnaMode === "Chalit" ? "modeActive" : "modeBtn"} onClick={() => setLagnaMode("Chalit")}>
                        Chalit
                      </button>
                    </div>
                  )}

                  {chartSubTab === "Divisional" && (
                    <div className="divSelectorWrap">
                      <select className="divSelect" value={selectedDiv} onChange={(e) => setSelectedDiv(e.target.value as DivKey)} aria-label="Select Divisional Chart">
                        {DIV_OPTIONS.map((opt) => (
                          <option key={opt.key} value={opt.key}>{opt.label}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="sectionRow">
                    <h2 className="chartTitle">{chartData.title}</h2>
                    <div className="divMiniToggle">
                      <button type="button" className={chartStyle === "north" ? "active" : ""} onClick={() => setChartStyle("north")}>North</button>
                      <button type="button" className={chartStyle === "south" ? "active" : ""} onClick={() => setChartStyle("south")}>South</button>
                    </div>
                  </div>

                  <div className="chartWrap">
                    {chartStyle === "north" ? (
                      <NorthIndianChart
                        lagnaSignIdx={chartData.lagnaIdx}
                        buckets={chartData.buckets}
                        houseLabels={
                          chartSubTab === "Lagna" && lagnaMode === "Chalit"
                            ? Array.from({ length: 12 }, (_, i) => `H${i + 1}`)
                            : undefined
                        }
                      />
                    ) : (
                      <SouthIndianChart buckets={chartData.buckets} />
                    )}
                  </div>

                  <div className="planetsSection">
                    <div className="rowBetween" style={{ marginBottom: 10 }}>
                      <h3 className="planetsHeading" style={{ margin: 0 }}>Planets</h3>
                      <div className="divMiniToggle">
                        <button type="button" className={planetView === "Sign" ? "active" : ""} onClick={() => setPlanetView("Sign")}>Sign</button>
                        <button type="button" className={planetView === "Nakshatra" ? "active" : ""} onClick={() => setPlanetView("Nakshatra")}>Nakshatra</button>
                      </div>
                    </div>

                    <div className="tableWrap">
                      <table className="kTable">
                        <thead>
                          {planetView === "Sign" ? (
                            <tr><th>Planet</th><th>Sign</th><th>Lord</th><th>Degree</th><th>House</th></tr>
                          ) : (
                            <tr><th>Planet</th><th>Nakshatra</th><th>Lord</th><th>Pada</th><th>D9</th></tr>
                          )}
                        </thead>
                        <tbody>
                          {planetView === "Sign" && (
                            <tr>
                              <td><strong>Ascendant</strong></td>
                              <td>{result.lagnaSignName}</td>
                              <td>{result.lagnaSignLord}</td>
                              <td>{formatDMS(result.lagnaDegInSign)}</td>
                              <td>1</td>
                            </tr>
                          )}
                          {(chartSubTab === "Transit" ? result.transitPlanets : result.planets).map((p) =>
                            planetView === "Sign" ? (
                              <tr key={p.key}>
                                <td>
                                  <strong style={{ color: p.color }}>{p.name}</strong>
                                  {p.isRetro && p.name !== "Sun" && p.name !== "Moon" && <span className="rDot">®</span>}
                                </td>
                                <td>{p.signName}</td>
                                <td>{p.signLord}</td>
                                <td>{formatDMS(p.degInSign)}</td>
                                <td>{chartSubTab === "Lagna" && lagnaMode === "Chalit" ? p.chalitHouse : p.house}</td>
                              </tr>
                            ) : (
                              <tr key={p.key}>
                                <td><strong style={{ color: p.color }}>{p.name}</strong></td>
                                <td>{p.nakshatraName}</td>
                                <td>{p.nakshatraLord}</td>
                                <td>{p.pada}</td>
                                <td>{p.d9SignName}</td>
                              </tr>
                            )
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </section>
              );
            })()}

            {mainTab === "Basic" && (
              <section className="tabContent pad">
                <h2 className="chartTitle" style={{ marginBottom: 12 }}>Birth &amp; Panchang</h2>
                <div className="infoGrid">
                  <div className="infoCard"><span>Date</span><strong>{result.dob}</strong></div>
                  <div className="infoCard"><span>Time</span><strong>{result.tobDisplay}</strong></div>
                  <div className="infoCard"><span>Place</span><strong>{result.placeName}</strong></div>
                  <div className="infoCard"><span>Vara</span><strong>{result.vara}</strong></div>
                  <div className="infoCard"><span>Tithi</span><strong>{result.tithi}</strong></div>
                  <div className="infoCard"><span>Yoga</span><strong>{result.yoga}</strong></div>
                  <div className="infoCard"><span>Karana</span><strong>{result.karana}</strong></div>
                  <div className="infoCard"><span>Nakshatra</span><strong>{result.moonNakshatra} ({result.moonPada})</strong></div>
                </div>
                <div className="diagBox">
                  <strong>Diagnostics</strong>
                  <p>TZ: UTC{result.tz >= 0 ? "+" : ""}{result.tz} · UTC: {result.utcIso}</p>
                  <p>Ayanamsa ({result.ayanamsaName}): {formatDMS(result.ayanamsaVal)}</p>
                  <p>Lagna: {result.lagnaSignName} {formatDMS(result.lagnaDegInSign)}</p>
                </div>
              </section>
            )}

            {mainTab === "KP" && (() => {
              const kpData = buildKPChartData(result);
              const isCuspsMode = kpLabelMode === "Cusps";
              return (
                <section className="tabContent pad">
                  <div className="rowBetween" style={{ marginBottom: 10 }}>
                    <h2 className="chartTitle">Bhav Chalit Chart</h2>
                    <div className="divMiniToggle">
                      <button type="button" className={chartStyle === "north" ? "active" : ""} onClick={() => setChartStyle("north")}>North</button>
                      <button type="button" className={chartStyle === "south" ? "active" : ""} onClick={() => setChartStyle("south")}>South</button>
                    </div>
                  </div>

                  <div className="kpToolbar">
                    <div className="divMiniToggle">
                      <button type="button" className={!isCuspsMode ? "active" : ""} onClick={() => setKpLabelMode("Sign")}>Sign #</button>
                      <button type="button" className={isCuspsMode ? "active" : ""} onClick={() => setKpLabelMode("Cusps")}>Cusps</button>
                    </div>
                    <div className="divMiniToggle">
                      <button type="button" onClick={() => applyKpOffset(Number((kpCuspOffsetDeg - 1).toFixed(2)))}>-1°</button>
                      <button type="button" onClick={() => applyKpOffset(0)}>{kpCuspOffsetDeg === 0 ? "0°" : `${kpCuspOffsetDeg > 0 ? "+" : ""}${kpCuspOffsetDeg}°`}</button>
                      <button type="button" onClick={() => applyKpOffset(Number((kpCuspOffsetDeg + 1).toFixed(2)))}>+1°</button>
                    </div>
                  </div>

                  <div className="chartWrap" style={{ marginBottom: 18 }}>
                    {chartStyle === "north" ? (
                      <NorthIndianChart
                        lagnaSignIdx={result.kpLagnaSignIdx}
                        buckets={isCuspsMode ? kpData.northCuspBuckets : kpData.northSignBuckets}
                        houseLabels={
                          isCuspsMode
                            ? result.kpCuspRows.map((c) => `C${c.cusp}`)
                            : result.kpCuspRows.map((c) => String(c.signIdx + 1))
                        }
                      />
                    ) : (
                      <SouthIndianChart
                        buckets={isCuspsMode ? kpData.southCuspBuckets : kpData.southSignBuckets}
                      />
                    )}
                  </div>

                  <h3 className="planetsHeading">Ruling Planets</h3>
                  <div className="tableWrap" style={{ marginBottom: 18 }}>
                    <table className="kTable">
                      <thead>
                        <tr><th>--</th><th>Sign Lord</th><th>Star Lord</th><th>Sub Lord</th></tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td><strong>MO</strong></td>
                          <td>{result.rulingPlanets.mo.signLord}</td>
                          <td>{result.rulingPlanets.mo.starLord}</td>
                          <td>{result.rulingPlanets.mo.subLord}</td>
                        </tr>
                        <tr>
                          <td><strong>ASC</strong></td>
                          <td>{result.rulingPlanets.asc.signLord}</td>
                          <td>{result.rulingPlanets.asc.starLord}</td>
                          <td>{result.rulingPlanets.asc.subLord}</td>
                        </tr>
                        <tr>
                          <td><strong>Day Lord</strong></td>
                          <td colSpan={3}><strong>{result.rulingPlanets.dayLord}</strong></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <h3 className="planetsHeading">Planets</h3>
                  <div className="tableWrap" style={{ marginBottom: 18 }}>
                    <table className="kTable">
                      <thead>
                        <tr><th>Planet</th><th>Cusp</th><th>Sign</th><th>Sign</th><th>Star</th><th>Sub</th></tr>
                      </thead>
                      <tbody>
                        {result.kpPlanets.map((p) => (
                          <tr key={p.key}>
                            <td>
                              <strong style={{ color: p.color }}>{p.name.toUpperCase()}</strong>
                              {p.isRetro && p.name !== "Sun" && p.name !== "Moon" && <span className="rDot">®</span>}
                            </td>
                            <td>{p.kpCusp}</td>
                            <td>{p.signName}</td>
                            <td>{p.signLordAbbr}</td>
                            <td>{p.nakshatraLordAbbr}</td>
                            <td>{p.subLordAbbr}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <h3 className="planetsHeading">Cusps</h3>
                  <div className="tableWrap">
                    <table className="kTable">
                      <thead>
                        <tr><th>Cusp</th><th>Degree</th><th>Sign</th><th>Sign</th><th>Star</th><th>Sub</th></tr>
                      </thead>
                      <tbody>
                        {result.kpCuspRows.map((c) => (
                          <tr key={c.cusp}>
                            <td>{c.cusp}</td>
                            <td>{c.degree.toFixed(2)}</td>
                            <td>{c.signName}</td>
                            <td>{c.signLordAbbr}</td>
                            <td>{c.starLordAbbr}</td>
                            <td>{c.subLordAbbr}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              );
            })()}

            {mainTab === "Ashtakvarga" && (() => {
              const activeScores = result.ashtakSets[ashtakTab];
              const total = activeScores.reduce((a, b) => a + b, 0);
              return (
                <section className="tabContent pad">
                  <h2 className="chartTitle">Ashtakvarga</h2>
                  <p className="ashtakDesc">
                    Bindu distribution across the 12 signs. Sarvashtakvarga (SAV) totals 337.
                  </p>
                  <div className="ashtakPills" role="tablist" aria-label="Ashtakvarga selector">
                    {ASHTAK_TABS.map((key) => (
                      <button
                        key={key} type="button"
                        className={ashtakTab === key ? "ashtakPillActive" : "ashtakPill"}
                        onClick={() => setAshtakTab(key)}
                      >
                        {key}
                      </button>
                    ))}
                  </div>
                  <div className="chartWrap">
                    <AshtakvargaDiamondChart lagnaSignIdx={result.lagnaSignIdx} bindusBySign={activeScores} />
                  </div>
                  <div className="ashtakFooterRow">
                    <span>{ashtakTab === "Sav" ? "Sarvashtakvarga (SAV)" : `${ashtakTab} BAV`}</span>
                    <strong>Total: {total}</strong>
                  </div>
                </section>
              );
            })()}

            {mainTab === "Shadbala" && (() => {
              const isVirupas = shadbalaUnit === "Virupas";
              const maxVal = Math.max(
                ...result.shadbala.map((s) => (isVirupas ? Math.round(s.totalRupas * 60) : s.totalRupas)),
                1
              );

              return (
                <section className="tabContent pad">
                  <div className="rowBetween" style={{ marginBottom: 10 }}>
                    <h2 className="chartTitle">Shadbala</h2>
                    <div className="divMiniToggle">
                      <button type="button" className={shadbalaUnit === "Virupas" ? "active" : ""} onClick={() => setShadbalaUnit("Virupas")}>Virupas</button>
                      <button type="button" className={shadbalaUnit === "Rupas" ? "active" : ""} onClick={() => setShadbalaUnit("Rupas")}>Rupas</button>
                    </div>
                  </div>

                  <div className="shadBarCard">
                    <div className="shadBarHeader">Shad Bala ({shadbalaUnit})</div>
                    <div className="shadBarList">
                      {result.shadbala.map((s) => {
                        const val = isVirupas ? Math.round(s.totalRupas * 60) : Number(s.totalRupas.toFixed(2));
                        const minVal = isVirupas ? Math.round(s.minRupas * 60) : s.minRupas;
                        const widthPct = Math.min(100, Math.max(24, (val / maxVal) * 100));
                        return (
                          <div key={s.name} className="shadBarRow">
                            <div className="shadBarLabel">
                              <strong style={{ color: s.color }}>{s.name.toUpperCase()}</strong>
                              <span>Min {minVal}</span>
                            </div>
                            <div className="shadBarTrack">
                              <div className="shadBarFill" style={{ width: `${widthPct}%` }}>
                                <strong>{val}</strong>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="tableWrap" style={{ marginTop: 14 }}>
                    <table className="kTable">
                      <thead>
                        <tr><th>Graha</th><th>Sthana</th><th>Dig</th><th>Kala</th><th>Chesta</th><th>Total</th><th>Ratio</th></tr>
                      </thead>
                      <tbody>
                        {result.shadbala.map((s) => (
                          <tr key={s.name}>
                            <td><strong style={{ color: s.color }}>{s.abbr}</strong></td>
                            <td>{s.sthana.toFixed(2)}</td>
                            <td>{s.dig.toFixed(2)}</td>
                            <td>{s.kala.toFixed(2)}</td>
                            <td>{s.chesta.toFixed(2)}</td>
                            <td><strong>{isVirupas ? Math.round(s.totalRupas * 60) : s.totalRupas.toFixed(2)}</strong></td>
                            <td><span className={s.isStrong ? "badgeStrong" : "badgeSoft"}>{s.ratio.toFixed(2)}x</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              );
            })()}

            {mainTab === "Bhav Bala" && (
              <section className="tabContent pad">
                <h2 className="chartTitle" style={{ marginBottom: 10 }}>Bhav Bala</h2>
                <div className="tableWrap">
                  <table className="kTable">
                    <thead>
                      <tr><th>House</th><th>Sign</th><th>Lord</th><th>Dig</th><th>Drishti</th><th>Total</th><th>State</th></tr>
                    </thead>
                    <tbody>
                      {result.bhavBala.map((b) => (
                        <tr key={b.house}>
                          <td><strong>H{b.house}</strong></td>
                          <td>{b.signName}</td>
                          <td>{b.lord}</td>
                          <td>{b.digBala.toFixed(2)}</td>
                          <td>{b.drishtiBala.toFixed(2)}</td>
                          <td><strong>{b.totalRupas.toFixed(2)}</strong></td>
                          <td><span className={b.strengthLabel === "Strong" ? "badgeStrong" : "badgeSoft"}>{b.strengthLabel}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {mainTab === "Dasha" && (() => {
              const mdList = result.dashas;
              const activeMD = selMD !== null ? mdList[selMD] : null;
              const adList = activeMD ? computeSubDashas(activeMD) : [];
              const activeAD = selAD !== null && adList[selAD] ? adList[selAD] : null;
              const pdList = activeAD ? computeSubDashas(activeAD) : [];
              const activePD = selPD !== null && pdList[selPD] ? pdList[selPD] : null;
              const sdList = activePD ? computeSubDashas(activePD) : [];

              return (
                <section className="tabContent pad">
                  <div className="rowBetween" style={{ marginBottom: 10 }}>
                    <h2 className="chartTitle">
                      {!activeMD && "Mahadasha"}
                      {activeMD && !activeAD && `${activeMD.lord} — Antardasha`}
                      {activeMD && activeAD && !activePD && `${activeMD.lord} › ${activeAD.lord} — Pratyantar`}
                      {activeMD && activeAD && activePD && `${activeMD.lord} › ${activeAD.lord} › ${activePD.lord} — Sookshma`}
                    </h2>
                    {activeMD && (
                      <button type="button" className="linkBtn" onClick={() => {
                        if (selPD !== null) setSelPD(null);
                        else if (selAD !== null) setSelAD(null);
                        else setSelMD(null);
                      }}>
                        ‹ Back
                      </button>
                    )}
                  </div>

                  <div className="dashaList">
                    {!activeMD && mdList.map((d, i) => (
                      <button key={d.lord} type="button" className={`dashaRowBtn ${d.isCurrent ? "dashaActive" : ""}`} onClick={() => setSelMD(i)}>
                        <div><strong>{d.lord}</strong>{d.isCurrent && <span className="currentTag">ACTIVE</span>}</div>
                        <span className="dashaDates">{fmtDate(d.start)} – {fmtDate(d.end)} ›</span>
                      </button>
                    ))}
                    {activeMD && !activeAD && adList.map((d, i) => (
                      <button key={d.lord} type="button" className={`dashaRowBtn ${d.isCurrent ? "dashaActive" : ""}`} onClick={() => setSelAD(i)}>
                        <div><strong>{activeMD.lord} / {d.lord}</strong>{d.isCurrent && <span className="currentTag">ACTIVE</span>}</div>
                        <span className="dashaDates">{fmtDate(d.start)} – {fmtDate(d.end)} ›</span>
                      </button>
                    ))}
                    {activeMD && activeAD && !activePD && pdList.map((d, i) => (
                      <button key={d.lord} type="button" className={`dashaRowBtn ${d.isCurrent ? "dashaActive" : ""}`} onClick={() => setSelPD(i)}>
                        <div><strong>{activeMD.lord} / {activeAD.lord} / {d.lord}</strong>{d.isCurrent && <span className="currentTag">ACTIVE</span>}</div>
                        <span className="dashaDates">{fmtDate(d.start)} – {fmtDate(d.end)} ›</span>
                      </button>
                    ))}
                    {activeMD && activeAD && activePD && sdList.map((d) => (
                      <div key={d.lord} className={`dashaRowBtn ${d.isCurrent ? "dashaActive" : ""}`}>
                        <div><strong>{activeMD.lord} / {activeAD.lord} / {activePD.lord} / {d.lord}</strong>{d.isCurrent && <span className="currentTag">ACTIVE</span>}</div>
                        <span className="dashaDates">{fmtDate(d.start)} – {fmtDate(d.end)}</span>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })()}

            {mainTab === "Report" && (
              <section className="tabContent pad">
                <h2 className="chartTitle">Summary</h2>
                <div className="reportCard">
                  <p>
                    <strong>{result.name}</strong> has a <strong>{result.lagnaSignName}</strong> Ascendant
                    ({formatDMS(result.lagnaDegInSign)}) and Moon in <strong>{result.moonNakshatra}</strong> (Pada {result.moonPada}).
                  </p>
                  <p>
                    Navamsa (D9) Lagna falls in <strong>{result.lagnaD9SignName}</strong>, and the current
                    Vimshottari period is <strong>{result.dashas.find((d) => d.isCurrent)?.lord || result.dashas[0]?.lord}</strong> Mahadasha.
                  </p>
                  <p className="mutedNote">
                    Jyotish serves as a mirror for self-awareness rather than fatalistic prediction.
                  </p>
                </div>
              </section>
            )}
          </main>
        )}

        {/* ================= MAUKSH BRANDED PRINT / PDF SHEET ================= */}
        {result && pdfCharts && (
          <section className="maukshPrintSheet" aria-hidden="true">
            <div className="pdfHeader">
              <div>
                <div className="pdfBrand">MAUKSH</div>
                <div className="pdfSub">mauksh.com · @maukshdotcom · Janam Kundli Report</div>
              </div>
              <div className="pdfMeta">
                <strong>{result.name}</strong>
                <div>{result.dob} · {result.tobDisplay}</div>
                <div>{result.placeName} · {result.ayanamsaName}</div>
              </div>
            </div>

            <div className="pdfSection">
              <div className="pdfSectionTitle">Panchang &amp; Diagnostics</div>
              <div className="pdfInfoStrip">
                <span>Vara: <strong>{result.vara}</strong></span>
                <span>Tithi: <strong>{result.tithi}</strong></span>
                <span>Yoga: <strong>{result.yoga}</strong></span>
                <span>Karana: <strong>{result.karana}</strong></span>
                <span>Nakshatra: <strong>{result.moonNakshatra} ({result.moonPada})</strong></span>
                <span>UTC: <strong>{result.utcIso}</strong></span>
              </div>
            </div>

            <div className="pdfSection">
              <div className="pdfSectionTitle">Core Charts</div>
              <div className="pdfChartsGrid">
                <div>
                  <div className="pdfChartCaption">Lagna (D1)</div>
                  <NorthIndianChart lagnaSignIdx={result.lagnaSignIdx} buckets={pdfCharts.d1Buckets} />
                </div>
                <div>
                  <div className="pdfChartCaption">Navamsa (D9)</div>
                  <NorthIndianChart lagnaSignIdx={result.lagnaD9SignIdx} buckets={pdfCharts.d9Buckets} />
                </div>
                <div>
                  <div className="pdfChartCaption">KP Bhav Chalit</div>
                  <NorthIndianChart
                    lagnaSignIdx={result.kpLagnaSignIdx}
                    buckets={pdfCharts.kpCuspBuckets}
                    houseLabels={result.kpCuspRows.map((c) => `C${c.cusp}`)}
                  />
                </div>
              </div>
            </div>

            <div className="pdfSection">
              <div className="pdfSectionTitle">Planets &amp; KP Significators</div>
              <table className="pdfTable">
                <thead>
                  <tr><th>Graha</th><th>Sign</th><th>Deg</th><th>House</th><th>Cusp</th><th>Star</th><th>Sub</th></tr>
                </thead>
                <tbody>
                  {result.kpPlanets.map((p) => (
                    <tr key={p.key}>
                      <td>{p.name}</td>
                      <td>{p.signName}</td>
                      <td>{formatDMS(p.degInSign)}</td>
                      <td>{p.house}</td>
                      <td>{p.kpCusp}</td>
                      <td>{p.nakshatraLordAbbr}</td>
                      <td>{p.subLordAbbr}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pdfSection pdfTwoCol">
              <div>
                <div className="pdfSectionTitle">Shadbala (Virupas)</div>
                <table className="pdfTable">
                  <thead>
                    <tr><th>Graha</th><th>Total</th><th>Ratio</th></tr>
                  </thead>
                  <tbody>
                    {result.shadbala.map((s) => (
                      <tr key={s.name}>
                        <td>{s.name}</td>
                        <td>{Math.round(s.totalRupas * 60)}</td>
                        <td>{s.ratio.toFixed(2)}x</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div>
                <div className="pdfSectionTitle">Mahadasha Timeline</div>
                <table className="pdfTable">
                  <thead>
                    <tr><th>Lord</th><th>End</th></tr>
                  </thead>
                  <tbody>
                    {result.dashas.slice(0, 7).map((d) => (
                      <tr key={d.lord}>
                        <td>{d.lord}</td>
                        <td>{fmtDate(d.end)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="pdfFooter">
              100% Browser-Side · Zero Server Storage · SAV Total: {result.ashtakSets.Sav.reduce((a, b) => a + b, 0)} · Jyotish for self-awareness.
            </div>
          </section>
        )}
      </div>

      <style jsx>{`
        .shell {
          min-height: 100vh;
          background: #faf3e0;
          display: flex; justify-content: center;
          font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          color: #4a2e14;
        }
        .shell *, .shell *::before, .shell *::after { box-sizing: border-box; }
        .appFrame {
          width: 100%; max-width: 460px; min-height: 100vh;
          background: #fffdf8; border-left: 1px solid #f0dca9; border-right: 1px solid #f0dca9;
          padding-bottom: 36px;
        }
        .topHeader {
          position: sticky; top: 0; z-index: 40;
          background: rgba(255, 250, 238, 0.94); backdrop-filter: blur(8px);
          border-bottom: 1px solid #f0dca9;
          padding: 12px 16px; display: flex; align-items: center; justify-content: space-between;
        }
        .headerSpacer { width: 38px; height: 38px; }
        .circleBtn {
          width: 38px; height: 38px; border-radius: 50%;
          border: 1px solid #e8c776; background: #fffdf8; color: #4a2e14;
          font-size: 19px; display: grid; place-items: center; cursor: pointer;
        }
        .headerTitleWrap { text-align: center; display: flex; flex-direction: column; }
        .headerTitleWrap strong { font-size: 17px; font-weight: 800; color: #3d2208; letter-spacing: -0.01em; }
        .subName { font-size: 11px; color: #8c5200; }

        .privacyBanner {
          background: #fff6dc; border-bottom: 1px solid #f2dfb0;
          padding: 6px 14px; font-size: 11px; color: #6e4514; text-align: center;
        }

        .localSaveBar {
          display: flex; align-items: center; gap: 8px;
          padding: 10px 14px 0; flex-wrap: wrap;
        }
        .smallGoldBtn {
          padding: 5px 12px; border-radius: 999px; border: 1px solid #e5bd5d;
          background: #fff3cf; color: #3d2208; font-size: 11.5px; font-weight: 700; cursor: pointer;
        }
        .saveInlineMsg { font-size: 11.5px; color: #7a4b1a; }

        .formBody { padding: 24px 18px; }
        .heroBadge {
          display: inline-block; background: #ffedb3; border: 1px solid #e8c266;
          color: #5c3206; font-size: 10px; font-weight: 800; letter-spacing: 0.12em;
          padding: 4px 10px; border-radius: 999px; margin-bottom: 10px;
        }
        h1 { font-size: 25px; margin: 0 0 6px; letter-spacing: -0.03em; color: #3d2208; }
        .lead { margin: 0 0 22px; font-size: 13px; color: #7a5226; line-height: 1.5; }
        .field { margin-bottom: 16px; position: relative; }
        .field label { display: block; font-size: 10px; font-weight: 700; letter-spacing: 0.1em; color: #8c5a21; margin-bottom: 6px; }
        .rowBetween { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
        .rowBetween label { margin-bottom: 0; }
        .dobActions { display: flex; gap: 10px; align-items: center; }
        .dobRow { display: grid; grid-template-columns: 76px 1fr 96px; gap: 8px; }
        .miniPill { font-size: 10.5px; font-weight: 700; background: #fff1c4; color: #6e3b00; padding: 2px 8px; border-radius: 999px; }
        .linkBtn { border: 0; background: none; color: #b85600; font-size: 12px; font-weight: 700; cursor: pointer; padding: 0; }
        .field input, .field select, .divSelect {
          width: 100%; height: 44px; border: 1px solid #e6c87c; border-radius: 11px;
          background: #ffffff; color: #3d2208; padding: 0 12px; font-size: 14px; outline: none;
        }
        .field input:focus, .field select:focus, .divSelect:focus {
          border-color: #e89b14; box-shadow: 0 0 0 3px rgba(232, 155, 20, 0.16);
        }
        .timeRow { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
        .coordsRow { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 8px; }
        .coordText { display: block; margin-top: 5px; font-size: 11px; color: #8c5a21; }
        .dropdown {
          position: absolute; left: 0; right: 0; top: 68px; background: #fffdf8;
          border: 1px solid #e6c87c; border-radius: 11px; z-index: 30; max-height: 220px; overflow-y: auto;
        }
        .dropdown button {
          width: 100%; padding: 10px 12px; border: 0; border-bottom: 1px solid #f7ebd0;
          background: transparent; display: flex; justify-content: space-between;
          font-size: 13px; color: #3d2208; cursor: pointer; text-align: left;
        }
        .dropdown button:hover { background: #fff5d6; }
        .dropdown small { color: #8c5a21; font-size: 11px; }
        .searching { padding: 10px 12px; font-size: 12px; color: #b85600; }
        .error { background: #fff2ef; border: 1px solid #f0bdb2; color: #9c3d2c; padding: 10px 12px; border-radius: 10px; font-size: 12px; margin-bottom: 12px; }
        .saveToast { background: #fff5d6; border: 1px solid #e5bd5d; color: #4a2e14; padding: 9px 12px; border-radius: 10px; font-size: 12px; margin-bottom: 12px; font-weight: 600; }
        .primaryBtn {
          width: 100%; height: 48px; border: 0; border-radius: 12px;
          background: linear-gradient(90deg, #ffd426, #ff9900); color: #2d1704;
          font-size: 15px; font-weight: 800; cursor: pointer;
        }
        .primaryBtn:disabled { opacity: 0.45; cursor: not-allowed; }
        .actionRow { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 10px; }
        .ghostSampleBtn {
          height: 40px; border: 1px solid #e8c776; border-radius: 11px;
          background: #fffaf0; color: #6e4514; font-size: 13px; font-weight: 600; cursor: pointer;
        }
        .fullWidth { width: 100%; margin-top: 8px; }

        .savedDrawer {
          margin-top: 14px; padding: 12px; border: 1px solid #e8c776;
          border-radius: 12px; background: #fffaf0;
        }
        .savedItem {
          display: flex; align-items: center; gap: 8px;
          padding: 8px 0; border-bottom: 1px solid #f2dfb0;
        }
        .savedItem:last-child { border-bottom: 0; }
        .savedLoadBtn {
          flex: 1; display: flex; flex-direction: column; align-items: flex-start;
          border: 0; background: transparent; color: #3d2208; cursor: pointer; text-align: left;
        }
        .savedLoadBtn span { font-size: 11px; color: #7a5226; }
        .delBtn {
          width: 28px; height: 28px; border-radius: 50%; border: 1px solid #e8c776;
          background: #fffdf8; color: #9c3d2c; font-weight: 700; cursor: pointer;
        }

        .segmentedBar {
          display: flex; overflow-x: auto; margin: 10px 14px 0;
          border: 1px solid #e8c776; border-radius: 10px; background: #fffaf0;
          scrollbar-width: none;
        }
        .segmentedBar::-webkit-scrollbar { display: none; }
        .segmentedBar button {
          flex: 1 0 auto; padding: 9px 11px; border: 0; border-right: 1px solid #f2dfb0;
          background: transparent; color: #5c3708; font-size: 12px; font-weight: 600; cursor: pointer; white-space: nowrap;
        }
        .segmentedBar button:last-child { border-right: 0; }
        .segActive { background: linear-gradient(90deg, #ffd426, #ff9900) !important; color: #2d1704 !important; font-weight: 800 !important; }

        .subTabs { display: flex; border-bottom: 1px solid #f2dfb0; margin-top: 10px; }
        .subTabs button {
          flex: 1; padding: 11px 4px; border: 0; border-bottom: 2px solid transparent;
          background: transparent; color: #8c5a21; font-size: 13px; font-weight: 600; cursor: pointer;
        }
        .subActive { color: #3d2208 !important; border-bottom-color: #ff9900 !important; font-weight: 800 !important; }

        .modeToggleBar { display: flex; gap: 8px; padding: 12px 14px 0; }
        .modeBtn, .modeActive {
          flex: 1; padding: 7px 10px; border-radius: 9px; font-size: 12.5px; font-weight: 700; cursor: pointer;
          border: 1px solid #e8c776;
        }
        .modeBtn { background: #fffdf8; color: #6e4514; }
        .modeActive { background: #fff1c4; color: #3d2208; border-color: #e89b14; }

        .kpToolbar {
          display: flex; justify-content: space-between; align-items: center;
          gap: 8px; flex-wrap: wrap; margin-bottom: 12px;
        }

        .divSelectorWrap { padding: 12px 14px 0; }
        .divMiniToggle { display: flex; gap: 4px; flex-wrap: wrap; }
        .divMiniToggle button {
          border: 1px solid #e8c776; background: #fffdf8; color: #5c3708;
          padding: 4px 9px; border-radius: 7px; font-size: 11px; font-weight: 700; cursor: pointer;
        }
        .divMiniToggle button.active { background: linear-gradient(90deg, #ffd426, #ff9900); color: #2d1704; border-color: #e89b14; }
        .sectionRow { padding: 14px 14px 10px; display: flex; justify-content: space-between; align-items: center; gap: 8px; }
        .chartTitle { margin: 0; font-size: 16.5px; font-weight: 800; color: #3d2208; letter-spacing: -0.01em; }

        .chartWrap { padding: 0 12px; }
        .chartSvg { width: 100%; height: auto; display: block; border-radius: 8px; }

        .planetsSection { padding: 20px 14px 0; }
        .planetsHeading { margin: 16px 0 9px; font-size: 15.5px; font-weight: 800; color: #3d2208; }

        .tableWrap { border: 1px solid #e8c776; border-radius: 11px; overflow-x: auto; background: #ffffff; }
        .kTable { width: 100%; border-collapse: collapse; font-size: 12.5px; }
        .kTable thead tr { background: #fff2c7; }
        .kTable th { padding: 9px 7px; font-size: 11px; font-weight: 800; color: #4a2e14; text-align: center; border-bottom: 1px solid #e8c776; white-space: nowrap; }
        .kTable td { padding: 9.5px 7px; text-align: center; border-bottom: 1px solid #faf0d7; color: #3d2208; white-space: nowrap; }
        .kTable tr:last-child td { border-bottom: 0; }
        .rDot { font-size: 9px; margin-left: 2px; color: #c23616; font-weight: 800; }

        .badgeStrong { display: inline-block; padding: 2px 8px; border-radius: 999px; background: #fff0bd; color: #3d2208; font-size: 10.5px; font-weight: 800; }
        .badgeSoft { display: inline-block; padding: 2px 8px; border-radius: 999px; background: #f5ede0; color: #7a5226; font-size: 10.5px; font-weight: 700; }

        .shadBarCard { border: 1px solid #e8c776; border-radius: 12px; overflow: hidden; background: #ffffff; }
        .shadBarHeader { background: #fff2c7; border-bottom: 1px solid #e8c776; color: #3d2208; font-weight: 800; font-size: 13px; text-align: center; padding: 9px 12px; }
        .shadBarList { padding: 12px; display: flex; flex-direction: column; gap: 9px; }
        .shadBarRow { display: grid; grid-template-columns: 90px 1fr; align-items: center; gap: 10px; }
        .shadBarLabel { display: flex; flex-direction: column; font-size: 11.5px; }
        .shadBarLabel span { font-size: 10px; color: #8c5a21; }
        .shadBarTrack { background: #fff8e3; border-radius: 8px; overflow: hidden; border: 1px solid #f2dfb0; }
        .shadBarFill { background: linear-gradient(90deg, #ffe385, #ffb829); padding: 8px 11px; display: flex; justify-content: flex-end; align-items: center; color: #2d1704; font-size: 12.5px; transition: width 0.25s ease; }

        .pad { padding: 16px 14px; }
        .infoGrid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 9px; }
        .infoCard { background: #fffaf0; border: 1px solid #edd28c; border-radius: 11px; padding: 11px 12px; display: flex; flex-direction: column; gap: 3px; }
        .infoCard span { font-size: 10px; text-transform: uppercase; color: #8c5a21; font-weight: 700; letter-spacing: 0.08em; }
        .infoCard strong { font-size: 13.5px; color: #3d2208; }
        .diagBox { margin-top: 12px; padding: 12px; border-radius: 11px; background: #fff6dc; border: 1px solid #edd28c; font-size: 12px; color: #4a2e14; }
        .diagBox p { margin: 4px 0 0; }

        .ashtakDesc { margin: 6px 0 12px; font-size: 13px; line-height: 1.5; color: #6e4514; }
        .ashtakPills { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 12px; scrollbar-width: none; }
        .ashtakPills::-webkit-scrollbar { display: none; }
        .ashtakPill, .ashtakPillActive {
          flex: 0 0 auto; padding: 7px 15px; border-radius: 999px; font-size: 12.5px; font-weight: 700;
          cursor: pointer; border: 1px solid #e8c776; background: #ffffff; color: #4a2e14;
        }
        .ashtakPillActive { background: linear-gradient(90deg, #ffd426, #ff9900); border-color: #e89b14; color: #2d1704; }
        .ashtakFooterRow {
          margin-top: 12px; padding: 10px 14px; border-radius: 10px;
          background: #fff6dc; border: 1px solid #edd28c; display: flex; justify-content: space-between; font-size: 13px; color: #3d2208;
        }

        .mutedNote { font-size: 12px; color: #7a5226; margin-top: 10px; }
        .dashaList { display: flex; flex-direction: column; gap: 7px; }
        .dashaRowBtn {
          width: 100%; display: flex; justify-content: space-between; align-items: center;
          padding: 11px 13px; border: 1px solid #edd28c; border-radius: 11px;
          background: #fffaf0; font-size: 13px; color: #3d2208; cursor: pointer; text-align: left;
        }
        .dashaActive { border-color: #e89b14; background: #fff0c2; }
        .currentTag { margin-left: 8px; font-size: 9px; font-weight: 800; background: #b85600; color: #fffdf8; padding: 2px 6px; border-radius: 999px; }
        .dashaDates { font-size: 11.5px; color: #7a5226; }
        .reportCard { margin-top: 10px; padding: 15px; border: 1px solid #edd28c; border-radius: 12px; background: #fffaf0; font-size: 14px; line-height: 1.6; }

        .maukshPrintSheet { display: none; }

        @media print {
          body {
            background: #fffdf8 !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .topHeader, .privacyBanner, .localSaveBar, .segmentedBar, .tabContent, .formBody {
            display: none !important;
          }
          .shell { background: #fff !important; }
          .appFrame { max-width: 100% !important; border: 0 !important; box-shadow: none !important; }
          .maukshPrintSheet {
            display: block !important;
            padding: 16px;
            color: #3d2208;
            background: #fffdf8;
          }
          .pdfHeader {
            display: flex; justify-content: space-between; align-items: center;
            border-bottom: 2px solid #e5bd5d; padding-bottom: 10px; margin-bottom: 12px;
          }
          .pdfBrand { font-size: 20px; font-weight: 800; letter-spacing: 0.08em; color: #3d2208; }
          .pdfSub { font-size: 10.5px; color: #7a5226; }
          .pdfMeta { font-size: 11px; color: #5c3708; text-align: right; }
          .pdfSection { margin-top: 12px; break-inside: avoid; }
          .pdfSectionTitle { font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: #8c5200; margin-bottom: 6px; }
          .pdfInfoStrip { display: flex; flex-wrap: wrap; gap: 10px; font-size: 11px; background: #fff6dc; border: 1px solid #edd28c; border-radius: 8px; padding: 8px 10px; }
          .pdfChartsGrid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
          .pdfChartCaption { font-size: 10.5px; font-weight: 700; text-align: center; margin-bottom: 4px; color: #3d2208; }
          .pdfTable { width: 100%; border-collapse: collapse; font-size: 10.5px; }
          .pdfTable th { background: #fff2c7; border: 1px solid #e8c776; padding: 5px; text-align: center; }
          .pdfTable td { border: 1px solid #f2dfb0; padding: 4.5px; text-align: center; }
          .pdfTwoCol { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
          .pdfFooter { margin-top: 14px; padding-top: 8px; border-top: 1px solid #edd28c; font-size: 10px; color: #7a5226; text-align: center; }
        }
      `}</style>
    </div>
  );
}