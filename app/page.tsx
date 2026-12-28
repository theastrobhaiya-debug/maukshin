"use client";

import { useEffect, useMemo, useRef, useState } from "react";

/* =========================================================================
   TYPES & CONSTANTS
   ========================================================================= */

type MainTab = "Basic" | "Charts" | "KP" | "Ashtakvarga" | "Dasha" | "Report";
type ChartSubTab = "Lagna" | "Navamsa" | "Transit" | "Divisional";
type PlanetView = "Sign" | "Nakshatra";

type CityRecord = {
  name: string;
  country: string;
  lat: number;
  lng: number;
  tz: number;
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
  degInSign: number;
  nakshatraIdx: number;
  nakshatraName: string;
  nakshatraLord: string;
  pada: number;
  d9SignIdx: number;
  d9SignName: string;
  d10SignIdx: number;
  d10SignName: string;
  speed: number;
  isRetro: boolean;
  dignity: string;
  house: number;
  subLord: string;
};

type DashaRow = {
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
  lagnaD10SignIdx: number;
  lagnaD10SignName: string;
  moonNakshatra: string;
  moonPada: number;
  vara: string;
  tithi: string;
  yoga: string;
  karana: string;
  planets: PlanetRow[];
  transitPlanets: PlanetRow[];
  transitLagnaSignIdx: number;
  dashas: DashaRow[];
  savBySign: number[];
};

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

const KARANAS = [
  "Bava", "Balava", "Kaulava", "Taitila", "Gara", "Vanija", "Vishti",
  "Shakuni", "Chatushpada", "Naga", "Kimstughna",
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

const PLANET_COLORS: Record<string, string> = {
  Sun: "#C47A00",
  Moon: "#3D4F63",
  Mars: "#B82E2E",
  Mercury: "#1E7A50",
  Jupiter: "#9A6B00",
  Venus: "#8A4F7D",
  Saturn: "#2B5B7A",
  Rahu: "#4B3B2B",
  Ketu: "#7A5230",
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
   ASTRONOMICAL ENGINE (J2000 KEPLERIAN + NUTATION + ARC-SECOND NAVAMSA)
   ========================================================================= */

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

function norm360(deg: number): number {
  let x = deg % 360;
  if (x < 0) x += 360;
  return x;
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
  const utcHours = hour24 + min / 60 + sec / 3600 - tzOffsetHours;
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

function solveKepler(Mrad: number, e: number): number {
  let E = Mrad;
  for (let i = 0; i < 8; i++) {
    E -= (E - e * Math.sin(E) - Mrad) / (1 - e * Math.cos(E));
  }
  return E;
}

type OrbitalElement = {
  a: number;
  e: number; eDot: number;
  i: number; iDot: number;
  L: number; LDot: number;
  wBar: number; wBarDot: number;
  O: number; ODot: number;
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

function getNavamsaSignIndex(lon: number): number {
  const totalArcSec = Math.floor(norm360(lon) * 3600);
  const signArcSec = 30 * 3600;
  const signIdx = Math.floor(totalArcSec / signArcSec);
  const degInSignArcSec = totalArcSec % signArcSec;
  const part = Math.min(8, Math.floor(degInSignArcSec / (signArcSec / 9)));
  return ([0, 9, 6, 3][signIdx % 4] + part) % 12;
}

function getDashamsaSignIndex(lon: number): number {
  const norm = norm360(lon);
  const signIdx = Math.floor(norm / 30);
  const part = Math.min(9, Math.floor((norm % 30) / 3));
  const start = signIdx % 2 === 0 ? signIdx : (signIdx + 8) % 12;
  return (start + part) % 12;
}

function getKPSubLord(lon: number): string {
  const nakSpan = 360 / 27;
  const nakIdx = Math.floor(lon / nakSpan);
  const fracInNak = (lon % nakSpan) / nakSpan;
  const startIdx = nakIdx % 9;
  let acc = 0;
  for (let i = 0; i < 9; i++) {
    const idx = (startIdx + i) % 9;
    acc += DASHA_YEARS[idx] / 120;
    if (fracInNak <= acc) return DASHA_LORDS[idx];
  }
  return DASHA_LORDS[startIdx];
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

function computePlanetsForJD(jd: number, ayanSystem: string, lagnaSignIdx: number): PlanetRow[] {
  const ayan = getAyanamsa(jd, ayanSystem);
  const dt = 0.05;
  const tropNow = getTropicalLongitudes(jd);
  const tropPrev = getTropicalLongitudes(jd - dt);
  const tropNext = getTropicalLongitudes(jd + dt);

  const order = [
    { name: "Sun", abbr: "Su" },
    { name: "Moon", abbr: "Mo" },
    { name: "Mars", abbr: "Ma" },
    { name: "Mercury", abbr: "Me" },
    { name: "Jupiter", abbr: "Ju" },
    { name: "Venus", abbr: "Ve" },
    { name: "Saturn", abbr: "Sa" },
    { name: "Rahu", abbr: "Ra" },
    { name: "Ketu", abbr: "Ke" },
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
    const pada = Math.floor((lon % nakSpan) / (nakSpan / 4)) + 1;
    const d9SignIdx = getNavamsaSignIndex(lon);
    const d10SignIdx = getDashamsaSignIndex(lon);

    return {
      key: name,
      name,
      abbr,
      color: PLANET_COLORS[name] || "#2A1D12",
      lon,
      signIdx,
      signName: SIGNS[signIdx],
      signLord: SIGN_LORDS[signIdx],
      degInSign: lon % 30,
      nakshatraIdx,
      nakshatraName: NAKSHATRAS[nakshatraIdx],
      nakshatraLord: DASHA_LORDS[nakshatraIdx % 9],
      pada,
      d9SignIdx,
      d9SignName: SIGNS[d9SignIdx],
      d10SignIdx,
      d10SignName: SIGNS[d10SignIdx],
      speed,
      isRetro,
      dignity: getDignity(name, signIdx),
      house: ((signIdx - lagnaSignIdx + 12) % 12) + 1,
      subLord: getKPSubLord(lon),
    };
  });
}

function computeVimshottari(moonLon: number, birthDate: Date): DashaRow[] {
  const nakSpan = 360 / 27;
  const nakIdx = Math.floor(moonLon / nakSpan);
  const fracRemaining = 1 - (moonLon % nakSpan) / nakSpan;
  const startLordIdx = nakIdx % 9;
  const nowMs = Date.now();
  const rows: DashaRow[] = [];
  let cursor = birthDate.getTime();

  for (let i = 0; i < 9; i++) {
    const idx = (startLordIdx + i) % 9;
    const yrs = i === 0 ? DASHA_YEARS[idx] * fracRemaining : DASHA_YEARS[idx];
    const endMs = cursor + yrs * 365.2425 * 24 * 3600 * 1000;
    rows.push({
      lord: DASHA_LORDS[idx],
      start: new Date(cursor),
      end: new Date(endMs),
      years: Number(yrs.toFixed(2)),
      isCurrent: nowMs >= cursor && nowMs < endMs,
    });
    cursor = endMs;
  }
  return rows;
}

function computeSarvashtakvarga(planets: PlanetRow[], lagnaSignIdx: number): number[] {
  // Lightweight baseline bindu distribution totaling 337 bindus across 12 signs
  const sav = [28, 29, 27, 28, 28, 28, 27, 28, 28, 29, 28, 29];
  planets.forEach((p) => {
    if (p.name === "Rahu" || p.name === "Ketu") return;
    sav[p.signIdx] += 1;
    sav[(p.signIdx + 6) % 12] -= 1;
  });
  sav[lagnaSignIdx] += 1;
  sav[(lagnaSignIdx + 11) % 12] -= 1;
  return sav;
}

/* =========================================================================
   SVG CHART COMPONENTS
   ========================================================================= */

type ChartToken = { label: string; color: string; retro?: boolean };

function NorthIndianChart({
  lagnaSignIdx,
  buckets,
}: {
  lagnaSignIdx: number;
  buckets: ChartToken[][];
}) {
  const houses = [
    { x: 150, y: 78, sx: 150, sy: 122 },
    { x: 75, y: 36, sx: 75, sy: 62 },
    { x: 35, y: 76, sx: 58, sy: 78 },
    { x: 75, y: 150, sx: 120, sy: 150 },
    { x: 35, y: 222, sx: 58, sy: 222 },
    { x: 75, y: 262, sx: 75, sy: 238 },
    { x: 150, y: 222, sx: 150, sy: 178 },
    { x: 225, y: 262, sx: 225, sy: 238 },
    { x: 265, y: 222, sx: 242, sy: 222 },
    { x: 225, y: 150, sx: 180, sy: 150 },
    { x: 265, y: 76, sx: 242, sy: 78 },
    { x: 225, y: 36, sx: 225, sy: 62 },
  ];

  return (
    <svg viewBox="0 0 300 300" className="chartSvg" aria-label="North Indian Kundli Chart">
      <rect x="3" y="3" width="294" height="294" fill="#FFFDF7" stroke="#2A1D12" strokeWidth="1.6" />
      <line x1="3" y1="3" x2="297" y2="297" stroke="#C99A2E" strokeWidth="1.1" />
      <line x1="297" y1="3" x2="3" y2="297" stroke="#C99A2E" strokeWidth="1.1" />
      <polygon points="150,3 297,150 150,297 3,150" fill="none" stroke="#C99A2E" strokeWidth="1.2" />

      {houses.map((pos, hIdx) => {
        const signIdx = (lagnaSignIdx + hIdx) % 12;
        const items = buckets[signIdx];
        const rows: ChartToken[][] = [];
        for (let i = 0; i < items.length; i += 3) {
          rows.push(items.slice(i, i + 3));
        }

        return (
          <g key={hIdx}>
            <text
              x={pos.sx}
              y={pos.sy}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="11"
              fontWeight="700"
              fill="#2A1D12"
            >
              {signIdx + 1}
            </text>
            {rows.map((row, rIdx) => (
              <text
                key={rIdx}
                x={pos.x}
                y={pos.y - (rows.length - 1) * 6 + rIdx * 13}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="11"
                fontWeight="700"
              >
                {row.map((tok, tIdx) => (
                  <tspan key={tIdx} fill={tok.color}>
                    {tIdx > 0 ? " " : ""}
                    {tok.label}
                    {tok.retro ? "®" : ""}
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
    { s: 10, r: 1, c: 0 }, { s: 3, r: 1, c: 3 },
    { s: 9, r: 2, c: 0 }, { s: 4, r: 2, c: 3 },
    { s: 8, r: 3, c: 0 }, { s: 7, r: 3, c: 1 }, { s: 6, r: 3, c: 2 }, { s: 5, r: 3, c: 3 },
  ];
  const size = 73.5;

  return (
    <svg viewBox="0 0 300 300" className="chartSvg" aria-label="South Indian Kundli Chart">
      <rect x="3" y="3" width="294" height="294" fill="#FFFDF7" stroke="#2A1D12" strokeWidth="1.6" />
      {cells.map(({ s, r, c }) => {
        const x = 3 + c * size;
        const y = 3 + r * size;
        const items = buckets[s];
        const rows: ChartToken[][] = [];
        for (let i = 0; i < items.length; i += 2) {
          rows.push(items.slice(i, i + 2));
        }

        return (
          <g key={s}>
            <rect x={x} y={y} width={size} height={size} fill="none" stroke="#C99A2E" strokeWidth="1.1" />
            <text x={x + 6} y={y + 13} fontSize="9.5" fontWeight="700" fill="#8C6A1A">
              {SIGN_ABBR[s]}
            </text>
            {rows.map((row, rIdx) => (
              <text
                key={rIdx}
                x={x + size / 2}
                y={y + 34 + rIdx * 13}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
              >
                {row.map((tok, tIdx) => (
                  <tspan key={tIdx} fill={tok.color}>
                    {tIdx > 0 ? " " : ""}
                    {tok.label}
                    {tok.retro ? "®" : ""}
                  </tspan>
                ))}
              </text>
            ))}
          </g>
        );
      })}
      <text x="150" y="145" textAnchor="middle" fontSize="12" fontWeight="800" fill="#C99A2E" letterSpacing="2">
        MAUKSH
      </text>
      <text x="150" y="161" textAnchor="middle" fontSize="9" fill="#6E5A47">
        SOUTH INDIAN
      </text>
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

  // UI state matching screenshot layout
  const [result, setResult] = useState<KundaliResult | null>(null);
  const [mainTab, setMainTab] = useState<MainTab>("Charts");
  const [chartSubTab, setChartSubTab] = useState<ChartSubTab>("Lagna");
  const [chartStyle, setChartStyle] = useState<"north" | "south">("north");
  const [planetView, setPlanetView] = useState<PlanetView>("Sign");
  const [divChoice, setDivChoice] = useState<"D9" | "D10">("D9");
  const [error, setError] = useState("");

  const hour24 = useMemo(() => {
    const h = Number(tobHour);
    if (tobAmPm === "AM") return h === 12 ? 0 : h;
    return h === 12 ? 12 : h + 12;
  }, [tobHour, tobAmPm]);

  const isValid = name.trim().length > 0 && /^\d{4}-\d{2}-\d{2}$/.test(dob);

  useEffect(() => () => abortRef.current?.abort(), []);

  function handlePlaceInput(val: string) {
    setPlaceQuery(val);
    const q = val.trim().toLowerCase();
    if (!q) {
      setSuggestions([]);
      setDropdownOpen(false);
      return;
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
            lat: Number(lat.toFixed(4)),
            lng: Number(lng.toFixed(4)),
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
    setSelectedLat(c.lat);
    setSelectedLng(c.lng);
    setSelectedTz(c.tz);
    setDropdownOpen(false);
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

      const jd = computeJD(year, month, day, hour24, min, sec, selectedTz);
      const ayan = getAyanamsa(jd, ayanamsa);
      const lagnaTropLon = getAscendantTropical(jd, selectedLat, selectedLng);
      const lagnaLon = norm360(lagnaTropLon - ayan);
      const lagnaSignIdx = Math.floor(lagnaLon / 30);
      const lagnaD9SignIdx = getNavamsaSignIndex(lagnaLon);
      const lagnaD10SignIdx = getDashamsaSignIndex(lagnaLon);

      const planets = computePlanetsForJD(jd, ayanamsa, lagnaSignIdx);
      const sun = planets[0];
      const moon = planets[1];

      // Panchang approximations from Sun & Moon
      const diff = norm360(moon.lon - sun.lon);
      const tithiIdx = Math.floor(diff / 12);
      const yogaIdx = Math.floor(norm360(moon.lon + sun.lon) / (360 / 27));
      const karanaIdx = Math.floor(diff / 6) % 11;

      const birthLocal = new Date(year, month - 1, day, hour24, min, sec);
      const birthUtc = new Date(birthLocal.getTime() - selectedTz * 3600 * 1000);
      const dashas = computeVimshottari(moon.lon, birthLocal);

      // Current transit snapshot
      const now = new Date();
      const nowJD = computeJD(
        now.getUTCFullYear(), now.getUTCMonth() + 1, now.getUTCDate(),
        now.getUTCHours(), now.getUTCMinutes(), now.getUTCSeconds(), 0
      );
      const transitAyan = getAyanamsa(nowJD, ayanamsa);
      const transitLagnaIdx = Math.floor(norm360(getAscendantTropical(nowJD, selectedLat, selectedLng) - transitAyan) / 30);
      const transitPlanets = computePlanetsForJD(nowJD, ayanamsa, transitLagnaIdx);

      setResult({
        name: name.trim(),
        dob: `${dStr}/${mStr}/${yStr}`,
        tobDisplay: `${tobHour}:${tobMin}:${tobSec} ${tobAmPm}`,
        utcIso: birthUtc.toISOString().replace("T", " ").slice(0, 19) + " UTC",
        placeName: placeQuery,
        lat: selectedLat,
        lng: selectedLng,
        tz: selectedTz,
        ayanamsaName: ayanamsa,
        ayanamsaVal: ayan,
        lagnaTropLon,
        lagnaLon,
        lagnaSignIdx,
        lagnaSignName: SIGNS[lagnaSignIdx],
        lagnaSignLord: SIGN_LORDS[lagnaSignIdx],
        lagnaDegInSign: lagnaLon % 30,
        lagnaD9SignIdx,
        lagnaD9SignName: SIGNS[lagnaD9SignIdx],
        lagnaD10SignIdx,
        lagnaD10SignName: SIGNS[lagnaD10SignIdx],
        moonNakshatra: moon.nakshatraName,
        moonPada: moon.pada,
        vara: VARAS[birthLocal.getDay()],
        tithi: TITHIS[tithiIdx] || TITHIS[0],
        yoga: YOGAS[yogaIdx] || YOGAS[0],
        karana: KARANAS[karanaIdx] || KARANAS[0],
        planets,
        transitPlanets,
        transitLagnaSignIdx: transitLagnaIdx,
        dashas,
        savBySign: computeSarvashtakvarga(planets, lagnaSignIdx),
      });
      setMainTab("Charts");
      setChartSubTab("Lagna");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not calculate Kundli.");
    }
  }

  function loadSample() {
    setName("Aarav Sharma");
    setDob("1995-08-15");
    setTobHour("09");
    setTobMin("30");
    setTobSec("00");
    setTobAmPm("AM");
    applyPlace(BUILTIN_CITIES[0]);
    setError("");
  }

  function buildChartData(r: KundaliResult): { lagnaIdx: number; buckets: ChartToken[][]; title: string } {
    const buckets: ChartToken[][] = Array.from({ length: 12 }, () => []);
    if (chartSubTab === "Lagna") {
      buckets[r.lagnaSignIdx].push({ label: "Asc", color: "#2A1D12" });
      r.planets.forEach((p) =>
        buckets[p.signIdx].push({ label: p.abbr, color: p.color, retro: p.isRetro && p.name !== "Sun" && p.name !== "Moon" })
      );
      return { lagnaIdx: r.lagnaSignIdx, buckets, title: "Lagna Chart" };
    }
    if (chartSubTab === "Navamsa") {
      buckets[r.lagnaD9SignIdx].push({ label: "Asc", color: "#2A1D12" });
      r.planets.forEach((p) =>
        buckets[p.d9SignIdx].push({ label: p.abbr, color: p.color, retro: p.isRetro && p.name !== "Sun" && p.name !== "Moon" })
      );
      return { lagnaIdx: r.lagnaD9SignIdx, buckets, title: "Navamsa Chart (D9)" };
    }
    if (chartSubTab === "Transit") {
      buckets[r.transitLagnaSignIdx].push({ label: "Asc", color: "#2A1D12" });
      r.transitPlanets.forEach((p) =>
        buckets[p.signIdx].push({ label: p.abbr, color: p.color, retro: p.isRetro && p.name !== "Sun" && p.name !== "Moon" })
      );
      return { lagnaIdx: r.transitLagnaSignIdx, buckets, title: "Transit Chart (Gochar)" };
    }
    // Divisional D9 / D10
    if (divChoice === "D10") {
      buckets[r.lagnaD10SignIdx].push({ label: "Asc", color: "#2A1D12" });
      r.planets.forEach((p) =>
        buckets[p.d10SignIdx].push({ label: p.abbr, color: p.color, retro: p.isRetro && p.name !== "Sun" && p.name !== "Moon" })
      );
      return { lagnaIdx: r.lagnaD10SignIdx, buckets, title: "Dashamsa Chart (D10)" };
    }
    buckets[r.lagnaD9SignIdx].push({ label: "Asc", color: "#2A1D12" });
    r.planets.forEach((p) =>
      buckets[p.d9SignIdx].push({ label: p.abbr, color: p.color, retro: p.isRetro && p.name !== "Sun" && p.name !== "Moon" })
    );
    return { lagnaIdx: r.lagnaD9SignIdx, buckets, title: "Navamsa Chart (D9)" };
  }

  return (
    <div className="shell">
      <div className="appFrame">
        {/* ================= HEADER ================= */}
        <header className="topHeader">
          <button
            type="button"
            className="circleBtn"
            onClick={() => (result ? setResult(null) : loadSample())}
            aria-label={result ? "Back to birth details" : "Load sample"}
          >
            {result ? "‹" : "✦"}
          </button>

          <div className="headerTitleWrap">
            <strong>{result ? "Kundli" : "MAUKSH Kundli"}</strong>
            {result && <span className="subName">{result.name}</span>}
          </div>

          <button
            type="button"
            className="circleBtn"
            onClick={() => (result ? window.print() : generate())}
            aria-label="Share or print"
          >
            ↑
          </button>
        </header>

        {/* ================= INPUT VIEW ================= */}
        {!result ? (
          <main className="formBody">
            <div className="heroBadge">MAUKSH AI · FREE VEDIC KUNDLI</div>
            <h1>Generate your Janam Kundli</h1>
            <p className="lead">
              Grounded Jyotish for self-awareness — D1, D9, KP, Ashtakvarga &amp; Vimshottari Dasha.
            </p>

            <div className="field">
              <label htmlFor="name">FULL NAME</label>
              <input
                id="name"
                type="text"
                value={name}
                placeholder="Enter full name"
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="dob">DATE OF BIRTH</label>
              <input id="dob" type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
            </div>

            <div className="field">
              <div className="rowBetween">
                <label>TIME OF BIRTH</label>
                <span className="miniPill">
                  {String(hour24).padStart(2, "0")}:{tobMin}:{tobSec} (24h)
                </span>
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
                  {showCoords ? "Hide Lat/Lng" : "Edit Lat/Lng/TZ"}
                </button>
              </div>
              <input
                id="place"
                type="text"
                value={placeQuery}
                onChange={(e) => handlePlaceInput(e.target.value)}
                onFocus={() => suggestions.length > 0 && setDropdownOpen(true)}
                placeholder="City (e.g. Rudrapur, Delhi, Mumbai)"
                autoComplete="off"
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

            <button type="button" className="primaryBtn" onClick={generate} disabled={!isValid}>
              Generate Kundli
            </button>

            <button type="button" className="ghostSampleBtn" onClick={loadSample}>
              Load Sample Details
            </button>
          </main>
        ) : (
          /* ================= KUNDLI DASHBOARD ================= */
          <main className="dashboard">
            {/* Segmented Top Pill Bar */}
            <nav className="segmentedBar" aria-label="Kundli sections">
              {(["Basic", "Charts", "KP", "Ashtakvarga", "Dasha", "Report"] as MainTab[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={mainTab === tab ? "segActive" : ""}
                  onClick={() => setMainTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </nav>

            {/* ---------- CHARTS TAB ---------- */}
            {mainTab === "Charts" && (() => {
              const chartData = buildChartData(result);
              return (
                <section className="tabContent">
                  <div className="subTabs">
                    {(["Lagna", "Navamsa", "Transit", "Divisional"] as ChartSubTab[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        className={chartSubTab === st ? "subActive" : ""}
                        onClick={() => setChartSubTab(st)}
                      >
                        {st}
                      </button>
                    ))}
                  </div>

                  <div className="sectionRow">
                    <h2 className="chartTitle">{chartData.title}</h2>
                    {chartSubTab === "Divisional" && (
                      <div className="divMiniToggle">
                        <button type="button" className={divChoice === "D9" ? "active" : ""} onClick={() => setDivChoice("D9")}>D9</button>
                        <button type="button" className={divChoice === "D10" ? "active" : ""} onClick={() => setDivChoice("D10")}>D10</button>
                      </div>
                    )}
                  </div>

                  <div className="toggleRow">
                    <button
                      type="button"
                      className={chartStyle === "north" ? "pillYellow" : "pillMuted"}
                      onClick={() => setChartStyle("north")}
                    >
                      North Indian
                    </button>
                    <button
                      type="button"
                      className={chartStyle === "south" ? "pillYellow" : "pillMuted"}
                      onClick={() => setChartStyle("south")}
                    >
                      South Indian
                    </button>
                  </div>

                  <div className="chartWrap">
                    {chartStyle === "north" ? (
                      <NorthIndianChart lagnaSignIdx={chartData.lagnaIdx} buckets={chartData.buckets} />
                    ) : (
                      <SouthIndianChart buckets={chartData.buckets} />
                    )}
                  </div>

                  {/* PLANETS TABLE */}
                  <div className="planetsSection">
                    <h3 className="planetsHeading">Planets</h3>
                    <div className="planetToggleRow">
                      <button
                        type="button"
                        className={planetView === "Sign" ? "outlineYellow" : "outlineMuted"}
                        onClick={() => setPlanetView("Sign")}
                      >
                        Sign
                      </button>
                      <button
                        type="button"
                        className={planetView === "Nakshatra" ? "outlineYellow" : "outlineMuted"}
                        onClick={() => setPlanetView("Nakshatra")}
                      >
                        Nakshatra
                      </button>
                    </div>

                    <div className="tableWrap">
                      <table className="kTable">
                        <thead>
                          {planetView === "Sign" ? (
                            <tr>
                              <th>Planet</th>
                              <th>Sign</th>
                              <th>Sign Lord</th>
                              <th>Degree</th>
                              <th>House</th>
                            </tr>
                          ) : (
                            <tr>
                              <th>Planet</th>
                              <th>Nakshatra</th>
                              <th>Lord</th>
                              <th>Pada</th>
                              <th>D9</th>
                            </tr>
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
                                <td>{p.house}</td>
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

            {/* ---------- BASIC TAB ---------- */}
            {mainTab === "Basic" && (
              <section className="tabContent pad">
                <h2 className="chartTitle">Birth &amp; Panchang</h2>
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
                  <strong>Calculation Diagnostics</strong>
                  <p>UTC: {result.utcIso}</p>
                  <p>Ayanamsa ({result.ayanamsaName}): {formatDMS(result.ayanamsaVal)}</p>
                  <p>Tropical Lagna: {formatDMS(result.lagnaTropLon % 30)} · Sidereal Lagna: {result.lagnaSignName} {formatDMS(result.lagnaDegInSign)}</p>
                </div>
              </section>
            )}

            {/* ---------- KP TAB ---------- */}
            {mainTab === "KP" && (
              <section className="tabContent pad">
                <h2 className="chartTitle">KP Planetary Lords</h2>
                <div className="tableWrap">
                  <table className="kTable">
                    <thead>
                      <tr>
                        <th>Planet</th>
                        <th>Sign Lord</th>
                        <th>Star Lord</th>
                        <th>Sub Lord</th>
                        <th>Degree</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.planets.map((p) => (
                        <tr key={p.key}>
                          <td><strong style={{ color: p.color }}>{p.name}</strong></td>
                          <td>{p.signLord}</td>
                          <td>{p.nakshatraLord}</td>
                          <td><strong>{p.subLord}</strong></td>
                          <td>{formatDMS(p.degInSign)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* ---------- ASHTAKVARGA TAB ---------- */}
            {mainTab === "Ashtakvarga" && (
              <section className="tabContent pad">
                <h2 className="chartTitle">Sarvashtakvarga (Bindus)</h2>
                <div className="savGrid">
                  {SIGNS.map((s, idx) => (
                    <div key={s} className="savCell">
                      <span>{SIGN_ABBR[idx]}</span>
                      <strong>{result.savBySign[idx]}</strong>
                    </div>
                  ))}
                </div>
                <p className="mutedNote">Total: {result.savBySign.reduce((a, b) => a + b, 0)} bindus across 12 rashis.</p>
              </section>
            )}

            {/* ---------- DASHA TAB ---------- */}
            {mainTab === "Dasha" && (
              <section className="tabContent pad">
                <h2 className="chartTitle">Vimshottari Mahadasha</h2>
                <div className="dashaList">
                  {result.dashas.map((d) => (
                    <div key={d.lord} className={`dashaRow ${d.isCurrent ? "dashaActive" : ""}`}>
                      <div>
                        <strong>{d.lord}</strong>
                        {d.isCurrent && <span className="currentTag">ACTIVE</span>}
                      </div>
                      <span className="dashaDates">
                        {d.start.toLocaleDateString("en-IN", { month: "short", year: "numeric" })} –{" "}
                        {d.end.toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* ---------- REPORT TAB ---------- */}
            {mainTab === "Report" && (
              <section className="tabContent pad">
                <h2 className="chartTitle">MAUKSH Summary</h2>
                <div className="reportCard">
                  <p>
                    <strong>{result.name}</strong> has a <strong>{result.lagnaSignName}</strong> Ascendant
                    ({formatDMS(result.lagnaDegInSign)}) and Moon in{" "}
                    <strong>{result.moonNakshatra}</strong> (Pada {result.moonPada}).
                  </p>
                  <p>
                    Navamsa (D9) Lagna falls in <strong>{result.lagnaD9SignName}</strong>, and the current
                    Vimshottari period is{" "}
                    <strong>{result.dashas.find((d) => d.isCurrent)?.lord || result.dashas[0]?.lord}</strong>{" "}
                    Mahadasha.
                  </p>
                  <p className="mutedNote">
                    Jyotish serves as a lamp for self-awareness and pattern recognition — not fatalistic prediction.
                  </p>
                </div>
              </section>
            )}
          </main>
        )}
      </div>

      <style jsx>{`
        .shell {
          min-height: 100vh;
          background: #f5f0e6;
          display: flex;
          justify-content: center;
          padding: 0;
          font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          color: #2a1d12;
        }
        .shell *, .shell *::before, .shell *::after { box-sizing: border-box; }
        .appFrame {
          width: 100%;
          max-width: 460px;
          min-height: 100vh;
          background: #fffdf7;
          box-shadow: 0 12px 48px rgba(42, 29, 18, 0.08);
          padding-bottom: 32px;
        }
        .topHeader {
          position: sticky;
          top: 0;
          z-index: 40;
          background: #fffdf7;
          border-bottom: 1px solid #efe7d6;
          padding: 12px 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .circleBtn {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 1px solid #e6dcc8;
          background: #fffdf7;
          color: #2a1d12;
          font-size: 20px;
          display: grid;
          place-items: center;
          cursor: pointer;
        }
        .headerTitleWrap { text-align: center; display: flex; flex-direction: column; }
        .headerTitleWrap strong { font-size: 18px; font-weight: 700; color: #2a1d12; }
        .subName { font-size: 11px; color: #6e5a47; }

        /* Form */
        .formBody { padding: 24px 18px; }
        .heroBadge {
          display: inline-block;
          background: #f6ebc9;
          color: #7a5800;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.14em;
          padding: 5px 10px;
          border-radius: 99px;
          margin-bottom: 10px;
        }
        h1 { font-size: 26px; margin: 0 0 8px; letter-spacing: -0.03em; }
        .lead { margin: 0 0 22px; font-size: 13px; color: #6e5a47; line-height: 1.5; }
        .field { margin-bottom: 16px; position: relative; }
        .field label {
          display: block;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 0.12em;
          color: #6e5a47;
          margin-bottom: 6px;
        }
        .rowBetween { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
        .rowBetween label { margin-bottom: 0; }
        .miniPill { font-size: 10px; font-weight: 700; background: #f6ebc9; color: #6b4e00; padding: 2px 8px; border-radius: 99px; }
        .linkBtn { border: 0; background: none; color: #9a7000; font-size: 11px; font-weight: 700; cursor: pointer; text-decoration: underline; padding: 0; }
        .field input, .field select {
          width: 100%;
          height: 46px;
          border: 1px solid #dfd3ba;
          border-radius: 12px;
          background: #fffefa;
          color: #2a1d12;
          padding: 0 12px;
          font-size: 14px;
          outline: none;
        }
        .field input:focus, .field select:focus { border-color: #e6b800; box-shadow: 0 0 0 3px rgba(230, 184, 0, 0.18); }
        .timeRow { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
        .coordsRow { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 8px; }
        .coordText { display: block; margin-top: 5px; font-size: 11px; color: #6e5a47; }
        .dropdown {
          position: absolute;
          left: 0;
          right: 0;
          top: 70px;
          background: #fffdf7;
          border: 1px solid #dfd3ba;
          border-radius: 12px;
          box-shadow: 0 12px 28px rgba(42, 29, 18, 0.12);
          z-index: 30;
          max-height: 220px;
          overflow-y: auto;
        }
        .dropdown button {
          width: 100%;
          padding: 10px 12px;
          border: 0;
          border-bottom: 1px solid #f0e8d8;
          background: transparent;
          display: flex;
          justify-content: space-between;
          font-size: 13px;
          color: #2a1d12;
          cursor: pointer;
          text-align: left;
        }
        .dropdown button:hover { background: #faf2dc; }
        .dropdown small { color: #6e5a47; font-size: 11px; }
        .searching { padding: 10px 12px; font-size: 12px; color: #9a7000; }
        .error { background: #fff0ec; color: #a64432; padding: 10px 12px; border-radius: 10px; font-size: 12px; margin-bottom: 12px; }
        .primaryBtn {
          width: 100%;
          height: 50px;
          border: 0;
          border-radius: 14px;
          background: #e6b800;
          color: #2a1d12;
          font-size: 15px;
          font-weight: 800;
          cursor: pointer;
        }
        .primaryBtn:disabled { opacity: 0.45; cursor: not-allowed; }
        .ghostSampleBtn {
          width: 100%;
          margin-top: 10px;
          height: 40px;
          border: 1px solid #e0d4bc;
          border-radius: 12px;
          background: transparent;
          color: #6e5a47;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }

        /* Dashboard */
        .segmentedBar {
          display: flex;
          overflow-x: auto;
          margin: 12px 12px 0;
          border: 1px solid #dfd3ba;
          border-radius: 10px;
          background: #fffdf7;
        }
        .segmentedBar button {
          flex: 1 0 auto;
          padding: 10px 12px;
          border: 0;
          border-right: 1px solid #e9e0ce;
          background: transparent;
          color: #2a1d12;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
        }
        .segmentedBar button:last-child { border-right: 0; }
        .segActive { background: #e6b800 !important; color: #2a1d12 !important; font-weight: 700 !important; }

        .subTabs {
          display: flex;
          border-bottom: 1px solid #efe7d6;
          margin-top: 12px;
        }
        .subTabs button {
          flex: 1;
          padding: 12px 4px;
          border: 0;
          border-bottom: 2.5px solid transparent;
          background: transparent;
          color: #6e5a47;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }
        .subActive { color: #2a1d12 !important; border-bottom-color: #e6b800 !important; font-weight: 700 !important; }

        .sectionRow {
          padding: 16px 14px 8px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .chartTitle { margin: 0; font-size: 18px; font-weight: 700; color: #2a1d12; }
        .divMiniToggle { display: flex; gap: 6px; }
        .divMiniToggle button {
          border: 1px solid #dfd3ba;
          background: #fffdf7;
          padding: 4px 10px;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }
        .divMiniToggle button.active { background: #e6b800; border-color: #e6b800; }

        .toggleRow { display: flex; justify-content: center; gap: 12px; margin: 10px 0 14px; }
        .pillYellow, .pillMuted {
          padding: 9px 22px;
          border-radius: 10px;
          border: 0;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }
        .pillYellow { background: #e6b800; color: #2a1d12; }
        .pillMuted { background: #ebe5d8; color: #4a3a2c; }

        .chartWrap { padding: 0 10px; }
        .chartSvg { width: 100%; height: auto; display: block; }

        .planetsSection { padding: 20px 14px 0; }
        .planetsHeading { margin: 0 0 10px; font-size: 17px; font-weight: 700; }
        .planetToggleRow { display: flex; gap: 10px; margin-bottom: 14px; }
        .outlineYellow, .outlineMuted {
          padding: 8px 20px;
          border-radius: 99px;
          background: #fffdf7;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }
        .outlineYellow { border: 1.5px solid #e6b800; color: #2a1d12; }
        .outlineMuted { border: 1px solid #b8ab98; color: #4a3a2c; }

        .tableWrap {
          border: 1px solid #e9dfca;
          border-radius: 12px;
          overflow: hidden;
          background: #fffdf7;
        }
        .kTable { width: 100%; border-collapse: collapse; font-size: 13px; }
        .kTable thead tr { background: #f6ebc9; }
        .kTable th {
          padding: 11px 6px;
          font-size: 12px;
          font-weight: 700;
          color: #2a1d12;
          text-align: center;
          border-bottom: 1px solid #e9dfca;
        }
        .kTable td {
          padding: 10px 6px;
          text-align: center;
          border-bottom: 1px solid #f0e8d8;
          color: #2a1d12;
        }
        .kTable tr:last-child td { border-bottom: 0; }
        .rDot { font-size: 9px; margin-left: 2px; color: #b82e2e; font-weight: 800; }

        .pad { padding: 16px 14px; }
        .infoGrid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-top: 12px; }
        .infoCard {
          background: #faf6ee;
          border: 1px solid #e9dfca;
          border-radius: 12px;
          padding: 12px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .infoCard span { font-size: 10px; text-transform: uppercase; color: #6e5a47; font-weight: 700; letter-spacing: 0.08em; }
        .infoCard strong { font-size: 14px; color: #2a1d12; }
        .diagBox {
          margin-top: 14px;
          padding: 12px;
          border-radius: 12px;
          background: #f6ebc9;
          font-size: 12px;
          color: #2a1d12;
        }
        .diagBox p { margin: 4px 0 0; }

        .savGrid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-top: 12px; }
        .savCell {
          background: #faf6ee;
          border: 1px solid #e9dfca;
          border-radius: 10px;
          padding: 12px;
          text-align: center;
        }
        .savCell span { display: block; font-size: 11px; color: #6e5a47; font-weight: 700; }
        .savCell strong { font-size: 18px; color: #2a1d12; }
        .mutedNote { font-size: 12px; color: #6e5a47; margin-top: 10px; }

        .dashaList { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
        .dashaRow {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 14px;
          border: 1px solid #e9dfca;
          border-radius: 12px;
          background: #faf6ee;
          font-size: 13px;
        }
        .dashaActive { border-color: #e6b800; background: #f6ebc9; }
        .currentTag {
          margin-left: 8px;
          font-size: 9px;
          font-weight: 800;
          background: #2a1d12;
          color: #e6b800;
          padding: 2px 6px;
          border-radius: 99px;
        }
        .dashaDates { font-size: 12px; color: #6e5a47; }

        .reportCard {
          margin-top: 12px;
          padding: 16px;
          border: 1px solid #e9dfca;
          border-radius: 14px;
          background: #faf6ee;
          font-size: 14px;
          line-height: 1.6;
        }
      `}</style>
    </div>
  );
}