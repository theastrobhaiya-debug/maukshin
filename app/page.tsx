"use client";

import { useEffect, useMemo, useRef, useState } from "react";

/* =========================================================================
   TYPES & CONSTANTS
   ========================================================================= */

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
  lon: number;
  signIdx: number;
  signName: string;
  degInSign: number;
  nakshatraIdx: number;
  nakshatraName: string;
  pada: number;
  d9SignIdx: number;
  d9SignName: string;
  speed: number;
  isRetro: boolean;
  dignity: string;
  house: number;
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
  placeName: string;
  lat: number;
  lng: number;
  tz: number;
  ayanamsaName: string;
  ayanamsaVal: number;
  lagnaLon: number;
  lagnaSignIdx: number;
  lagnaSignName: string;
  lagnaDegInSign: number;
  lagnaD9SignIdx: number;
  lagnaD9SignName: string;
  moonNakshatra: string;
  moonPada: number;
  planets: PlanetRow[];
  dashas: DashaRow[];
};

const SIGNS = [
  "Aries",
  "Taurus",
  "Gemini",
  "Cancer",
  "Leo",
  "Virgo",
  "Libra",
  "Scorpio",
  "Sagittarius",
  "Capricorn",
  "Aquarius",
  "Pisces",
];

const SIGN_ABBR = [
  "Ar", "Ta", "Ge", "Cn", "Le", "Vi", "Li", "Sc", "Sg", "Cp", "Aq", "Pi",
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

const EXALTATION: Record<string, number> = {
  Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6,
};
const DEBILITATION: Record<string, number> = {
  Sun: 6, Moon: 7, Mars: 3, Mercury: 11, Jupiter: 9, Venus: 5, Saturn: 0,
};
const OWN_SIGNS: Record<string, number[]> = {
  Sun: [4],
  Moon: [3],
  Mars: [0, 7],
  Mercury: [2, 5],
  Jupiter: [8, 11],
  Venus: [1, 6],
  Saturn: [9, 10],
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
  { name: "Ghaziabad", country: "India", lat: 28.6692, lng: 77.4538, tz: 5.5 },
  { name: "Dehradun", country: "India", lat: 30.3165, lng: 78.0322, tz: 5.5 },
  { name: "Haridwar", country: "India", lat: 29.9457, lng: 78.1642, tz: 5.5 },
  { name: "Rishikesh", country: "India", lat: 30.0869, lng: 78.2676, tz: 5.5 },
  { name: "Haldwani", country: "India", lat: 29.2183, lng: 79.5130, tz: 5.5 },
  { name: "Rudrapur", country: "India", lat: 28.9790, lng: 79.3999, tz: 5.5 },
  { name: "Nainital", country: "India", lat: 29.3919, lng: 79.4542, tz: 5.5 },
  { name: "Chandigarh", country: "India", lat: 30.7333, lng: 76.7794, tz: 5.5 },
  { name: "Amritsar", country: "India", lat: 31.6340, lng: 74.8723, tz: 5.5 },
  { name: "Ludhiana", country: "India", lat: 30.9010, lng: 75.8573, tz: 5.5 },
  { name: "Udaipur", country: "India", lat: 24.5854, lng: 73.7125, tz: 5.5 },
  { name: "Jodhpur", country: "India", lat: 26.2389, lng: 73.0243, tz: 5.5 },
  { name: "Surat", country: "India", lat: 21.1702, lng: 72.8311, tz: 5.5 },
  { name: "Vadodara", country: "India", lat: 22.3072, lng: 73.1812, tz: 5.5 },
  { name: "Indore", country: "India", lat: 22.7196, lng: 75.8577, tz: 5.5 },
  { name: "Bhopal", country: "India", lat: 23.2599, lng: 77.4126, tz: 5.5 },
  { name: "Ujjain", country: "India", lat: 23.1765, lng: 75.7885, tz: 5.5 },
  { name: "Nagpur", country: "India", lat: 21.1458, lng: 79.0882, tz: 5.5 },
  { name: "Patna", country: "India", lat: 25.5941, lng: 85.1376, tz: 5.5 },
  { name: "Ranchi", country: "India", lat: 23.3441, lng: 85.3096, tz: 5.5 },
  { name: "Bhubaneswar", country: "India", lat: 20.2961, lng: 85.8245, tz: 5.5 },
  { name: "Guwahati", country: "India", lat: 26.1445, lng: 91.7362, tz: 5.5 },
  { name: "Kochi", country: "India", lat: 9.9312, lng: 76.2673, tz: 5.5 },
  { name: "Thiruvananthapuram", country: "India", lat: 8.5241, lng: 76.9366, tz: 5.5 },
  { name: "Coimbatore", country: "India", lat: 11.0168, lng: 76.9558, tz: 5.5 },
  { name: "Madurai", country: "India", lat: 9.9252, lng: 78.1198, tz: 5.5 },
  { name: "Mysuru", country: "India", lat: 12.2958, lng: 76.6394, tz: 5.5 },
  { name: "Visakhapatnam", country: "India", lat: 17.6868, lng: 83.2185, tz: 5.5 },
  { name: "Goa (Panaji)", country: "India", lat: 15.4909, lng: 73.8278, tz: 5.5 },
  { name: "Shimla", country: "India", lat: 31.1048, lng: 77.1734, tz: 5.5 },
  { name: "Srinagar", country: "India", lat: 34.0837, lng: 74.7973, tz: 5.5 },
  { name: "Jammu", country: "India", lat: 32.7266, lng: 74.8570, tz: 5.5 },
  { name: "Ayodhya", country: "India", lat: 26.7922, lng: 82.1998, tz: 5.5 },
  { name: "Mathura", country: "India", lat: 27.4924, lng: 77.6737, tz: 5.5 },
  { name: "Vrindavan", country: "India", lat: 27.5806, lng: 77.7006, tz: 5.5 },
  { name: "London", country: "United Kingdom", lat: 51.5072, lng: -0.1276, tz: 0 },
  { name: "New York", country: "United States", lat: 40.7128, lng: -74.0060, tz: -5 },
  { name: "Los Angeles", country: "United States", lat: 34.0522, lng: -118.2437, tz: -8 },
  { name: "Chicago", country: "United States", lat: 41.8781, lng: -87.6298, tz: -6 },
  { name: "Toronto", country: "Canada", lat: 43.6532, lng: -79.3832, tz: -5 },
  { name: "Dubai", country: "UAE", lat: 25.2048, lng: 55.2708, tz: 4 },
  { name: "Singapore", country: "Singapore", lat: 1.3521, lng: 103.8198, tz: 8 },
  { name: "Sydney", country: "Australia", lat: -33.8688, lng: 151.2093, tz: 10 },
  { name: "Kathmandu", country: "Nepal", lat: 27.7172, lng: 85.3240, tz: 5.75 },
];

/* =========================================================================
   ASTRONOMICAL ENGINE (J2000 KEPLERIAN + VERIFIED LAGNA)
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
  year: number,
  month: number,
  day: number,
  hour24: number,
  min: number,
  sec: number,
  tzOffsetHours: number
): number {
  const utcHours = hour24 + min / 60 + sec / 3600 - tzOffsetHours;
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return (
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day +
    utcHours / 24 +
    B -
    1524.5
  );
}

function getAyanamsa(jd: number, system: string): number {
  const T = (jd - 2451545.0) / 36525.0;
  // Base Lahiri Chitrapaksha at J2000.0 ≈ 23.853056°
  const lahiri = 23.853056 + 1.3969713 * T + 0.0003088 * T * T;
  if (system === "Raman") return lahiri - 1.448;
  if (system === "KP") return lahiri - 0.097;
  return lahiri;
}

function getObliquity(jd: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  return 23.4392911 - 0.0130042 * T - 0.00000016 * T * T;
}

function getLST(jd: number, lngDeg: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  let gmst =
    280.46061837 +
    360.98564736629 * (jd - 2451545.0) +
    0.000387933 * T * T -
    (T * T * T) / 38710000.0;
  return norm360(gmst + lngDeg);
}

function getAscendantTropical(jd: number, latDeg: number, lngDeg: number): number {
  const lst = getLST(jd, lngDeg) * DEG2RAD;
  const eps = getObliquity(jd) * DEG2RAD;
  const phi = latDeg * DEG2RAD;
  const y = Math.cos(lst);
  const x = -Math.sin(lst) * Math.cos(eps) - Math.tan(phi) * Math.sin(eps);
  return norm360(Math.atan2(y, x) * RAD2DEG);
}

function solveKepler(Mrad: number, e: number): number {
  let E = Mrad;
  for (let i = 0; i < 8; i++) {
    const f = E - e * Math.sin(E) - Mrad;
    const fp = 1 - e * Math.cos(E);
    E -= f / fp;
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
  Earth: {
    a: 1.00000261,
    e: 0.01671123, eDot: -0.00004392,
    i: -0.00001531, iDot: -0.01294668,
    L: 100.46457166, LDot: 35999.37244981,
    wBar: 102.93768193, wBarDot: 0.32327364,
    O: 0.0, ODot: 0.0,
  },
  Mercury: {
    a: 0.38709927,
    e: 0.20563593, eDot: 0.00001906,
    i: 7.00497902, iDot: -0.00594749,
    L: 252.25032350, LDot: 149472.67411175,
    wBar: 77.45779628, wBarDot: 0.16047689,
    O: 48.33076593, ODot: -0.12534081,
  },
  Venus: {
    a: 0.72333566,
    e: 0.00677672, eDot: -0.00004107,
    i: 3.39467605, iDot: -0.00078890,
    L: 181.97909950, LDot: 58517.81538729,
    wBar: 131.60246718, wBarDot: 0.00268329,
    O: 76.67984255, ODot: -0.27769418,
  },
  Mars: {
    a: 1.52371034,
    e: 0.09339410, eDot: 0.00007882,
    i: 1.84969142, iDot: -0.00813131,
    L: -4.55343205, LDot: 19140.30268499,
    wBar: -23.94362959, wBarDot: 0.44441088,
    O: 49.55953891, ODot: -0.29257343,
  },
  Jupiter: {
    a: 5.20288700,
    e: 0.04838624, eDot: -0.00013253,
    i: 1.30439695, iDot: -0.00183714,
    L: 34.39644051, LDot: 3034.74612775,
    wBar: 14.72847983, wBarDot: 0.21252668,
    O: 100.47390909, ODot: 0.20469106,
  },
  Saturn: {
    a: 9.53667594,
    e: 0.05386179, eDot: -0.00050991,
    i: 2.48599187, iDot: 0.00193609,
    L: 49.95424423, LDot: 1222.49362201,
    wBar: 92.59887831, wBarDot: -0.41897216,
    O: 113.66242448, ODot: -0.28867794,
  },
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
  const Mrad = Mdeg * DEG2RAD;

  const E = solveKepler(Mrad, e);
  const xp = el.a * (Math.cos(E) - e);
  const yp = el.a * Math.sqrt(1 - e * e) * Math.sin(E);

  const cosW = Math.cos(w), sinW = Math.sin(w);
  const cosO = Math.cos(Orad), sinO = Math.sin(Orad);
  const cosI = Math.cos(inc), sinI = Math.sin(inc);

  const x =
    (cosW * cosO - sinW * sinO * cosI) * xp +
    (-sinW * cosO - cosW * sinO * cosI) * yp;
  const y =
    (cosW * sinO + sinW * cosO * cosI) * xp +
    (-sinW * sinO + cosW * cosO * cosI) * yp;
  const z = sinW * sinI * xp + cosW * sinI * yp;
  return [x, y, z];
}

function getTropicalLongitudes(jd: number): Record<string, number> {
  const T = (jd - 2451545.0) / 36525.0;
  const [xe, ye, ze] = heliocentricXYZ(J2000_ELEMENTS.Earth, T);

  const out: Record<string, number> = {};
  out.Sun = norm360(Math.atan2(-ye, -xe) * RAD2DEG);

  // Moon (ELP/Meeus principal terms)
  const Lp = norm360(218.3164477 + 481267.88123421 * T);
  const D = norm360(297.8501921 + 445267.1114034 * T) * DEG2RAD;
  const M = norm360(357.5291092 + 35999.0502909 * T) * DEG2RAD;
  const Mp = norm360(134.9633964 + 477198.8675055 * T) * DEG2RAD;
  const F = norm360(93.2720950 + 483202.0175233 * T) * DEG2RAD;

  const moonLon =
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
    0.045758 * Math.sin(2 * D - M);
  out.Moon = norm360(moonLon);

  // Mean Lunar Node (Rahu / Ketu)
  const rahu = norm360(
    125.04452 - 1934.136261 * T + 0.0020708 * T * T + (T * T * T) / 450000
  );
  out.Rahu = rahu;
  out.Ketu = norm360(rahu + 180);

  for (const name of ["Mercury", "Venus", "Mars", "Jupiter", "Saturn"]) {
    const [xh, yh, zh] = heliocentricXYZ(J2000_ELEMENTS[name], T);
    out[name] = norm360(Math.atan2(yh - ye, xh - xe) * RAD2DEG + (zh - ze) * 0);
  }
  return out;
}

function getNavamsaSignIndex(lon: number): number {
  const norm = norm360(lon);
  const signIdx = Math.floor(norm / 30);
  const degInSign = norm % 30;
  const part = Math.floor(degInSign / (30 / 9)); // 0..8
  const rem = signIdx % 4;
  // Fire starts Aries (0), Earth starts Capricorn (9), Air starts Libra (6), Water starts Cancer (3)
  const startMap = [0, 9, 6, 3];
  return (startMap[rem] + part) % 12;
}

function getDignity(name: string, signIdx: number): string {
  if (EXALTATION[name] === signIdx) return "Exalted";
  if (DEBILITATION[name] === signIdx) return "Debilitated";
  if (OWN_SIGNS[name]?.includes(signIdx)) return "Own Sign";
  return "Neutral";
}

function formatDeg(deg: number): string {
  const d = Math.floor(deg);
  const m = Math.floor((deg - d) * 60);
  return `${String(d).padStart(2, "0")}°${String(m).padStart(2, "0")}'`;
}

function computeVimshottari(moonLon: number, birthDate: Date): DashaRow[] {
  const nakSpan = 360 / 27;
  const nakIdx = Math.floor(moonLon / nakSpan);
  const degInNak = moonLon % nakSpan;
  const fracRemaining = 1 - degInNak / nakSpan;

  const startLordIdx = nakIdx % 9;
  const now = new Date();
  const rows: DashaRow[] = [];
  let cursor = birthDate.getTime();

  for (let i = 0; i < 9; i++) {
    const idx = (startLordIdx + i) % 9;
    const lord = DASHA_LORDS[idx];
    const yrs = i === 0 ? DASHA_YEARS[idx] * fracRemaining : DASHA_YEARS[idx];
    const endMs = cursor + yrs * 365.2425 * 24 * 3600 * 1000;
    const start = new Date(cursor);
    const end = new Date(endMs);
    rows.push({
      lord,
      start,
      end,
      years: Number(yrs.toFixed(2)),
      isCurrent: now.getTime() >= start.getTime() && now.getTime() < end.getTime(),
    });
    cursor = endMs;
  }
  return rows;
}

/* =========================================================================
   SVG CHART COMPONENTS (NORTH & SOUTH INDIAN)
   ========================================================================= */

function ChartBox({
  title,
  subtitle,
  styleType,
  lagnaSignIdx,
  planets,
  isNavamsa,
}: {
  title: string;
  subtitle: string;
  styleType: "north" | "south";
  lagnaSignIdx: number;
  planets: PlanetRow[];
  isNavamsa?: boolean;
}) {
  const signBuckets: string[][] = Array.from({ length: 12 }, () => []);
  signBuckets[lagnaSignIdx].push("La");
  for (const p of planets) {
    const targetSign = isNavamsa ? p.d9SignIdx : p.signIdx;
    const token = p.isRetro && p.name !== "Rahu" && p.name !== "Ketu"
      ? `${p.abbr}(R)`
      : p.abbr;
    signBuckets[targetSign].push(token);
  }

  return (
    <div className="chartCard">
      <div className="chartCardHeader">
        <div>
          <span className="microLabel">{subtitle}</span>
          <h3>{title}</h3>
        </div>
        <span className="chartLagBadge">
          {SIGN_ABBR[lagnaSignIdx]} Lagna
        </span>
      </div>

      {styleType === "north" ? (
        <NorthIndianSVG lagnaSignIdx={lagnaSignIdx} signBuckets={signBuckets} />
      ) : (
        <SouthIndianSVG signBuckets={signBuckets} />
      )}
    </div>
  );
}

function NorthIndianSVG({
  lagnaSignIdx,
  signBuckets,
}: {
  lagnaSignIdx: number;
  signBuckets: string[][];
}) {
  // House centers (1..12 anti-clockwise starting from top center)
  const housePos = [
    { x: 150, y: 78, sx: 150, sy: 122 },   // H1 Top diamond
    { x: 75, y: 38, sx: 75, sy: 62 },      // H2 Top-left triangle
    { x: 35, y: 78, sx: 58, sy: 78 },      // H3 Left-top triangle
    { x: 75, y: 150, sx: 120, sy: 150 },   // H4 Left diamond
    { x: 35, y: 222, sx: 58, sy: 222 },    // H5 Left-bottom triangle
    { x: 75, y: 262, sx: 75, sy: 238 },    // H6 Bottom-left triangle
    { x: 150, y: 222, sx: 150, sy: 178 },  // H7 Bottom diamond
    { x: 225, y: 262, sx: 225, sy: 238 },  // H8 Bottom-right triangle
    { x: 265, y: 222, sx: 242, sy: 222 },  // H9 Right-bottom triangle
    { x: 225, y: 150, sx: 180, sy: 150 },  // H10 Right diamond
    { x: 265, y: 78, sx: 242, sy: 78 },    // H11 Right-top triangle
    { x: 225, y: 38, sx: 225, sy: 62 },    // H12 Top-right triangle
  ];

  return (
    <svg viewBox="0 0 300 300" className="kundaliSvg" aria-label="North Indian Chart">
      <rect x="4" y="4" width="292" height="292" fill="#fffdf8" stroke="#bc8b2d" strokeWidth="2.5" rx="6" />
      <line x1="4" y1="4" x2="296" y2="296" stroke="#c9a55c" strokeWidth="1.5" />
      <line x1="296" y1="4" x2="4" y2="296" stroke="#c9a55c" strokeWidth="1.5" />
      <polygon points="150,4 296,150 150,296 4,150" fill="none" stroke="#bc8b2d" strokeWidth="1.8" />

      {housePos.map((pos, houseIdx) => {
        const signIdx = (lagnaSignIdx + houseIdx) % 12;
        const items = signBuckets[signIdx];
        const line1 = items.slice(0, 3).join(" ");
        const line2 = items.slice(3, 6).join(" ");
        const line3 = items.slice(6).join(" ");
        return (
          <g key={houseIdx}>
            <text
              x={pos.sx}
              y={pos.sy}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="11"
              fontWeight="700"
              fill="#9a711f"
            >
              {signIdx + 1}
            </text>
            <text
              x={pos.x}
              y={pos.y - (line2 ? 6 : 0)}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="10.5"
              fontWeight="700"
              fill="#171512"
            >
              {line1}
            </text>
            {line2 && (
              <text
                x={pos.x}
                y={pos.y + 8}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="10.5"
                fontWeight="700"
                fill="#171512"
              >
                {line2}
              </text>
            )}
            {line3 && (
              <text
                x={pos.x}
                y={pos.y + 21}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="10"
                fontWeight="700"
                fill="#171512"
              >
                {line3}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function SouthIndianSVG({ signBuckets }: { signBuckets: string[][] }) {
  // Fixed sign boxes (row, col) in 4x4 grid
  const signCoords = [
    { s: 11, r: 0, c: 0 }, { s: 0, r: 0, c: 1 }, { s: 1, r: 0, c: 2 }, { s: 2, r: 0, c: 3 },
    { s: 10, r: 1, c: 0 }, { s: 3, r: 1, c: 3 },
    { s: 9, r: 2, c: 0 }, { s: 4, r: 2, c: 3 },
    { s: 8, r: 3, c: 0 }, { s: 7, r: 3, c: 1 }, { s: 6, r: 3, c: 2 }, { s: 5, r: 3, c: 3 },
  ];

  const cell = 73;
  const pad = 4;

  return (
    <svg viewBox="0 0 300 300" className="kundaliSvg" aria-label="South Indian Chart">
      <rect x="4" y="4" width="292" height="292" fill="#fffdf8" stroke="#bc8b2d" strokeWidth="2.5" rx="6" />
      {signCoords.map(({ s, r, c }) => {
        const x = pad + c * cell;
        const y = pad + r * cell;
        const items = signBuckets[s];
        const line1 = items.slice(0, 2).join(" ");
        const line2 = items.slice(2, 4).join(" ");
        const line3 = items.slice(4).join(" ");
        return (
          <g key={s}>
            <rect
              x={x}
              y={y}
              width={cell}
              height={cell}
              fill="none"
              stroke="#c9a55c"
              strokeWidth="1.2"
            />
            <text
              x={x + 6}
              y={y + 13}
              fontSize="9"
              fontWeight="700"
              fill="#9a711f"
            >
              {SIGN_ABBR[s]}
            </text>
            <text
              x={x + cell / 2}
              y={y + 34}
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill="#171512"
            >
              {line1}
            </text>
            {line2 && (
              <text
                x={x + cell / 2}
                y={y + 47}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#171512"
              >
                {line2}
              </text>
            )}
            {line3 && (
              <text
                x={x + cell / 2}
                y={y + 60}
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="700"
                fill="#171512"
              >
                {line3}
              </text>
            )}
          </g>
        );
      })}
      <text x="150" y="144" textAnchor="middle" fontSize="11" fontWeight="800" fill="#9a711f" letterSpacing="2">
        MAUKSH
      </text>
      <text x="150" y="160" textAnchor="middle" fontSize="9" fill="#8d8373">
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
  const [chartStyle, setChartStyle] = useState<"north" | "south">("north");

  const [result, setResult] = useState<KundaliResult | null>(null);
  const [error, setError] = useState("");

  const hour24 = useMemo(() => {
    const h = Number(tobHour);
    if (tobAmPm === "AM") return h === 12 ? 0 : h;
    return h === 12 ? 12 : h + 12;
  }, [tobHour, tobAmPm]);

  const tobReadout = `${tobHour}:${tobMin}:${tobSec} ${tobAmPm} → ${String(hour24).padStart(2, "0")}:${tobMin}:${tobSec}`;

  const isValid = useMemo(() => {
    return name.trim().length > 0 && /^\d{4}-\d{2}-\d{2}$/.test(dob);
  }, [name, dob]);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  function handlePlaceInput(val: string) {
    setPlaceQuery(val);
    const q = val.trim().toLowerCase();
    if (!q) {
      setSuggestions([]);
      setDropdownOpen(false);
      return;
    }

    const localMatches = BUILTIN_CITIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q)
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
          const tz = item.display_name.toLowerCase().includes("india") ? 5.5 : approxTz;
          return {
            name: parts.slice(0, 2).join(", "),
            country: parts[parts.length - 1] || "",
            lat: Number(lat.toFixed(4)),
            lng: Number(lng.toFixed(4)),
            tz,
          };
        });
        const merged = [...localMatches];
        for (const r of remote) {
          if (!merged.some((m) => m.name.toLowerCase() === r.name.toLowerCase())) {
            merged.push(r);
          }
        }
        setSuggestions(merged.slice(0, 8));
      })
      .catch(() => {
        clearTimeout(timer);
      })
      .finally(() => {
        setIsSearching(false);
      });
  }

  function applyPlace(city: CityRecord) {
    setPlaceQuery(city.country ? `${city.name}, ${city.country}` : city.name);
    setSelectedLat(city.lat);
    setSelectedLng(city.lng);
    setSelectedTz(city.tz);
    setDropdownOpen(false);
  }

  function generate() {
    setError("");
    try {
      if (!name.trim()) {
        setError("Please enter your full name.");
        return;
      }
      if (!dob) {
        setError("Please select your date of birth.");
        return;
      }
      const [yStr, mStr, dStr] = dob.split("-");
      const year = Number(yStr);
      const month = Number(mStr);
      const day = Number(dStr);
      const min = Number(tobMin);
      const sec = Number(tobSec);

      const jd = computeJD(year, month, day, hour24, min, sec, selectedTz);
      const ayan = getAyanamsa(jd, ayanamsa);
      const lagnaTrop = getAscendantTropical(jd, selectedLat, selectedLng);
      const lagnaLon = norm360(lagnaTrop - ayan);
      const lagnaSignIdx = Math.floor(lagnaLon / 30);
      const lagnaD9SignIdx = getNavamsaSignIndex(lagnaLon);

      const dt = 0.05;
      const tropNow = getTropicalLongitudes(jd);
      const tropPrev = getTropicalLongitudes(jd - dt);
      const tropNext = getTropicalLongitudes(jd + dt);

      const planetOrder: Array<{ name: string; abbr: string }> = [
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

      const planets: PlanetRow[] = planetOrder.map(({ name: pName, abbr }) => {
        const lon = norm360(tropNow[pName] - ayan);
        const speed = shortestAngleDiff(tropNext[pName], tropPrev[pName]) / (2 * dt);
        const isRetro =
          pName === "Sun" || pName === "Moon"
            ? false
            : pName === "Rahu" || pName === "Ketu"
              ? true
              : speed < 0;

        const signIdx = Math.floor(lon / 30);
        const degInSign = lon % 30;
        const nakSpan = 360 / 27;
        const nakshatraIdx = Math.floor(lon / nakSpan);
        const pada = Math.floor((lon % nakSpan) / (nakSpan / 4)) + 1;
        const d9SignIdx = getNavamsaSignIndex(lon);
        const house = ((signIdx - lagnaSignIdx + 12) % 12) + 1;

        return {
          key: pName,
          name: pName,
          abbr,
          lon,
          signIdx,
          signName: SIGNS[signIdx],
          degInSign,
          nakshatraIdx,
          nakshatraName: NAKSHATRAS[nakshatraIdx],
          pada,
          d9SignIdx,
          d9SignName: SIGNS[d9SignIdx],
          speed,
          isRetro,
          dignity: getDignity(pName, signIdx),
          house,
        };
      });

      const moonRow = planets.find((p) => p.name === "Moon")!;
      const birthDateObj = new Date(year, month - 1, day, hour24, min, sec);
      const dashas = computeVimshottari(moonRow.lon, birthDateObj);

      setResult({
        name: name.trim(),
        dob: `${dStr}/${mStr}/${yStr}`,
        tobDisplay: `${tobHour}:${tobMin}:${tobSec} ${tobAmPm}`,
        placeName: placeQuery,
        lat: selectedLat,
        lng: selectedLng,
        tz: selectedTz,
        ayanamsaName: ayanamsa,
        ayanamsaVal: ayan,
        lagnaLon,
        lagnaSignIdx,
        lagnaSignName: SIGNS[lagnaSignIdx],
        lagnaDegInSign: lagnaLon % 30,
        lagnaD9SignIdx,
        lagnaD9SignName: SIGNS[lagnaD9SignIdx],
        moonNakshatra: moonRow.nakshatraName,
        moonPada: moonRow.pada,
        planets,
        dashas,
      });

      setTimeout(() => {
        document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate Kundali. Please verify inputs.");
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

  function reset() {
    setResult(null);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <main className="page">
      {/* ================= HERO ================= */}
      <section className="hero">
        <nav className="topNav">
          <div className="brand">
            <img src="/assets/mauksh-logo.jpg" alt="Mauksh" className="logo" />
            <div className="brandCopy">
              <strong>MAUKSH AI</strong>
              <span>JYOTISH &amp; KUNDALI</span>
            </div>
          </div>
          <div className="freeBadge">FREE</div>
        </nav>

        <div className="heroContent">
          <div className="eyebrow">
            <span>✦</span>
            VEDIC ASTROLOGY, MADE PERSONAL
          </div>

          <h1>
            Your chart.
            <br />
            <em>Your story.</em>
          </h1>

          <p className="heroDescription">
            Generate your accurate Vedic Janam Kundali with D1 Lagna, D9 Navamsa,
            planetary degrees, retrograde status, and Vimshottari Mahadasha.
          </p>

          <div className="calculator">
            <div className="calculatorHeading">
              <div>
                <div className="microLabel">START YOUR READING</div>
                <h2>Enter birth details</h2>
              </div>
              <div className="goldIcon">✦</div>
            </div>

            <div className="inputGroup">
              <label htmlFor="name">FULL NAME</label>
              <input
                id="name"
                type="text"
                value={name}
                placeholder="Your full name"
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
              />
            </div>

            <div className="inputGroup">
              <label htmlFor="dob">DATE OF BIRTH</label>
              <div className="dateBox">
                <input
                  id="dob"
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                />
                <span className="calendarIcon">▣</span>
              </div>
            </div>

            <div className="inputGroup">
              <div className="labelRow">
                <label>TIME OF BIRTH</label>
                <span className="tobReadout">{tobReadout}</span>
              </div>
              <div className="timeGrid">
                <select value={tobHour} onChange={(e) => setTobHour(e.target.value)} aria-label="Hour">
                  {Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0")).map((h) => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
                <select value={tobMin} onChange={(e) => setTobMin(e.target.value)} aria-label="Minute">
                  {Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0")).map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
                <select value={tobSec} onChange={(e) => setTobSec(e.target.value)} aria-label="Second">
                  {Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0")).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <select value={tobAmPm} onChange={(e) => setTobAmPm(e.target.value as "AM" | "PM")} aria-label="AM or PM">
                  <option value="AM">AM</option>
                  <option value="PM">PM</option>
                </select>
              </div>
            </div>

            <div className="inputGroup placeWrap">
              <div className="labelRow">
                <label htmlFor="place">PLACE OF BIRTH</label>
                <button
                  type="button"
                  className="textLink"
                  onClick={() => setShowCoords((v) => !v)}
                >
                  {showCoords ? "Hide coordinates" : "Edit Lat / Lng / TZ"}
                </button>
              </div>
              <input
                id="place"
                type="text"
                value={placeQuery}
                placeholder="Type city name (e.g. Rudrapur, Delhi, Mumbai)"
                onChange={(e) => handlePlaceInput(e.target.value)}
                onFocus={() => suggestions.length > 0 && setDropdownOpen(true)}
                autoComplete="off"
              />
              {dropdownOpen && (suggestions.length > 0 || isSearching) && (
                <div className="suggestionsBox">
                  {suggestions.map((c, idx) => (
                    <button
                      type="button"
                      key={`${c.name}-${idx}`}
                      className="suggestionItem"
                      onClick={() => applyPlace(c)}
                    >
                      <span>{c.name}{c.country ? `, ${c.country}` : ""}</span>
                      <small>{c.lat.toFixed(2)}°, {c.lng.toFixed(2)}°</small>
                    </button>
                  ))}
                  {isSearching && <div className="searchingRow">Searching more cities…</div>}
                </div>
              )}
              <small>
                {selectedLat.toFixed(4)}° N, {selectedLng.toFixed(4)}° E · UTC{selectedTz >= 0 ? "+" : ""}{selectedTz}
              </small>

              {showCoords && (
                <div className="coordsGrid">
                  <input
                    type="number"
                    step="0.0001"
                    value={selectedLat}
                    onChange={(e) => setSelectedLat(Number(e.target.value))}
                    placeholder="Latitude"
                  />
                  <input
                    type="number"
                    step="0.0001"
                    value={selectedLng}
                    onChange={(e) => setSelectedLng(Number(e.target.value))}
                    placeholder="Longitude"
                  />
                  <input
                    type="number"
                    step="0.25"
                    value={selectedTz}
                    onChange={(e) => setSelectedTz(Number(e.target.value))}
                    placeholder="UTC Offset"
                  />
                </div>
              )}
            </div>

            <div className="optionsRow">
              <div className="inputGroup noMargin">
                <label htmlFor="ayanamsa">AYANAMSA</label>
                <select id="ayanamsa" value={ayanamsa} onChange={(e) => setAyanamsa(e.target.value)}>
                  <option value="Lahiri">Lahiri (Chitrapaksha)</option>
                  <option value="Raman">B.V. Raman</option>
                  <option value="KP">KP (Krishnamurti)</option>
                </select>
              </div>
              <div className="inputGroup noMargin">
                <label htmlFor="chartStyle">CHART STYLE</label>
                <select
                  id="chartStyle"
                  value={chartStyle}
                  onChange={(e) => setChartStyle(e.target.value as "north" | "south")}
                >
                  <option value="north">North Indian (Diamond)</option>
                  <option value="south">South Indian (Square)</option>
                </select>
              </div>
            </div>

            {error && <div className="errorBox">{error}</div>}

            <button
              type="button"
              className="calculateButton"
              onClick={generate}
              disabled={!isValid}
            >
              <span>Generate My Kundali</span>
              <strong>→</strong>
            </button>

            <div className="formFooterActions">
              <button type="button" className="textLink" onClick={loadSample}>
                Load Sample Chart
              </button>
              <span className="secureLineInline">
                <span>✦</span> Instant · No account required
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ================= INTRO ================= */}
      <section className="introSection">
        <div className="sectionTag">THE MAUKSH METHOD</div>
        <h2>
          Precision ephemeris.
          <br />
          <span>Grounded Jyotish.</span>
        </h2>
        <div className="introCards">
          <div>
            <span>01</span>
            <strong>D1 &amp; D9 Charts</strong>
            <p>Interactive North and South Indian SVGs for Lagna and Navamsa analysis.</p>
          </div>
          <div>
            <span>02</span>
            <strong>J2000 Retrograde Engine</strong>
            <p>Iterative Keplerian solver detecting retrograde stations accurately for all Grahas.</p>
          </div>
          <div>
            <span>03</span>
            <strong>Vimshottari Dasha</strong>
            <p>Full 120-year Mahadasha timeline with your active planetary period highlighted.</p>
          </div>
        </div>
      </section>

      {/* ================= RESULTS ================= */}
      {result && (
        <section id="results" className="resultsSection">
          <div className="resultsHeader">
            <div>
              <div className="sectionTag gold">YOUR JANAM KUNDALI</div>
              <h2>
                Namaste, <span>{result.name}</span>
              </h2>
              <p>
                {result.dob} · {result.tobDisplay} · {result.placeName} · {result.ayanamsaName} Ayanamsa ({result.ayanamsaVal.toFixed(2)}°)
              </p>
            </div>
            <div className="headerBtns">
              <button type="button" className="newButton" onClick={() => window.print()}>
                Print / PDF
              </button>
              <button type="button" className="newButton" onClick={reset}>
                <span>↻</span> New chart
              </button>
            </div>
          </div>

          {/* SUMMARY CARDS */}
          <div className="coreGrid">
            <div className="coreCard">
              <div className="coreTop">
                <span>LAGNA (ASCENDANT)</span>
                <div className="miniSpark">✦</div>
              </div>
              <div className="coreValue">{result.lagnaSignName}</div>
              <p>{formatDeg(result.lagnaDegInSign)} · D9: {result.lagnaD9SignName}</p>
            </div>

            <div className="coreCard">
              <div className="coreTop">
                <span>MOON SIGN (RASHI)</span>
                <div className="miniSpark">✦</div>
              </div>
              <div className="coreValue">
                {result.planets.find((p) => p.name === "Moon")?.signName}
              </div>
              <p>{result.moonNakshatra} · Pada {result.moonPada}</p>
            </div>

            <div className="coreCard">
              <div className="coreTop">
                <span>ACTIVE MAHADASHA</span>
                <div className="miniSpark">✦</div>
              </div>
              <div className="coreValue">
                {result.dashas.find((d) => d.isCurrent)?.lord || result.dashas[0]?.lord}
              </div>
              <p>
                Until{" "}
                {(result.dashas.find((d) => d.isCurrent)?.end || result.dashas[0]?.end).getFullYear()}
              </p>
            </div>
          </div>

          {/* CHARTS */}
          <div className="chartsGrid">
            <ChartBox
              title="D1 — Lagna Chart"
              subtitle="RASHI KUNDALI"
              styleType={chartStyle}
              lagnaSignIdx={result.lagnaSignIdx}
              planets={result.planets}
            />
            <ChartBox
              title="D9 — Navamsa Chart"
              subtitle="DIVISIONAL CHART"
              styleType={chartStyle}
              lagnaSignIdx={result.lagnaD9SignIdx}
              planets={result.planets}
              isNavamsa
            />
          </div>

          {/* PLANETARY POSITIONS TABLE */}
          <div className="tableCard">
            <div className="tableHeader">
              <div>
                <div className="sectionTag light">GRAHA STHITI</div>
                <h3>Planetary Positions</h3>
              </div>
              <div className="largeGoldIcon">✦</div>
            </div>
            <div className="tableScroll">
              <table className="dataTable">
                <thead>
                  <tr>
                    <th>Planet</th>
                    <th>Sign (Rashi)</th>
                    <th>Degree</th>
                    <th>House</th>
                    <th>Nakshatra (Pada)</th>
                    <th>Motion / Speed</th>
                    <th>D9 Sign</th>
                    <th>Dignity</th>
                  </tr>
                </thead>
                <tbody>
                  {result.planets.map((p) => (
                    <tr key={p.key}>
                      <td>
                        <strong>{p.name}</strong>
                        {p.isRetro && <span className="retroBadge">(R) Retro</span>}
                      </td>
                      <td>{p.signName}</td>
                      <td>{formatDeg(p.degInSign)}</td>
                      <td>H{p.house}</td>
                      <td>{p.nakshatraName} ({p.pada})</td>
                      <td>
                        {p.name === "Sun" || p.name === "Moon"
                          ? "Direct"
                          : p.isRetro
                            ? `Retrograde (${p.speed.toFixed(2)}°/d)`
                            : `Direct (+${p.speed.toFixed(2)}°/d)`}
                      </td>
                      <td>{p.d9SignName}</td>
                      <td>{p.dignity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* VIMSHOTTARI MAHADASHA */}
          <div className="dashaCard">
            <div className="sectionTag gold">VIMSHOTTARI TIMELINE</div>
            <h3>120-Year Mahadasha Periods</h3>
            <div className="dashaGrid">
              {result.dashas.map((d) => (
                <div
                  key={d.lord}
                  className={`dashaItem ${d.isCurrent ? "dashaCurrent" : ""}`}
                >
                  <div className="dashaTop">
                    <strong>{d.lord}</strong>
                    {d.isCurrent && <span className="activePill">CURRENT</span>}
                  </div>
                  <div className="dashaDates">
                    {d.start.toLocaleDateString("en-IN", { month: "short", year: "numeric" })} —{" "}
                    {d.end.toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
                  </div>
                  <small>{d.years} years</small>
                </div>
              ))}
            </div>
          </div>

          <div className="disclaimer">
            <span>✦</span>
            <p>
              Jyotish is a tool for self-awareness and reflection, not fatalistic prediction.
              Calculations use a J2000 Keplerian solver and typically match standard Lahiri charts closely.
            </p>
          </div>
        </section>
      )}

      {/* ================= FOOTER ================= */}
      <footer>
        <div className="footerBrand">
          <img src="/assets/mauksh-logo.jpg" alt="Mauksh" />
          <div>
            <strong>MAUKSH AI</strong>
            <span>Spirituality is Personal.</span>
          </div>
        </div>
        <span className="copyright">© {new Date().getFullYear()} Mauksh</span>
      </footer>

      <style jsx>{`
        .page {
          min-height: 100vh;
          background: #f7f3eb !important;
          color: #171512 !important;
          font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }
        .page *, .page *::before, .page *::after {
          box-sizing: border-box;
        }

        .topNav {
          width: min(1160px, calc(100% - 40px));
          margin: auto;
          padding: 22px 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .brand { display: flex; align-items: center; gap: 11px; }
        .logo { width: 43px; height: 43px; border-radius: 50%; object-fit: cover; }
        .brandCopy { display: flex; flex-direction: column; gap: 4px; }
        .brandCopy strong { font-size: 13px; letter-spacing: 0.13em; line-height: 1; }
        .brandCopy span { font-size: 8px; letter-spacing: 0.2em; color: #8d8373; }
        .freeBadge {
          border: 1px solid #d9cfbf;
          border-radius: 50px;
          padding: 8px 13px;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.16em;
          color: #765b25;
        }

        .hero {
          min-height: 100vh;
          padding-bottom: 90px;
          background: radial-gradient(circle at 50% 5%, rgba(222, 177, 73, 0.16), transparent 35%), #f7f3eb;
        }
        .heroContent {
          width: min(760px, calc(100% - 40px));
          margin: auto;
          padding-top: 60px;
          text-align: center;
        }
        .eyebrow, .sectionTag, .microLabel {
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.22em;
          color: #9a711f;
        }
        .eyebrow span { margin-right: 7px; }
        h1 {
          margin: 20px 0 18px;
          font-size: clamp(46px, 8vw, 80px);
          line-height: 0.94;
          letter-spacing: -0.06em;
          font-weight: 850;
        }
        h1 em { color: #bc8b2d; font-style: normal; }
        .heroDescription {
          max-width: 560px;
          margin: auto;
          color: #766e62;
          font-size: 15px;
          line-height: 1.7;
        }

        .calculator {
          max-width: 580px;
          margin: 40px auto 0;
          padding: 29px;
          text-align: left;
          border: 1px solid #e0d6c5;
          border-radius: 26px;
          background: rgba(255, 253, 248, 0.94);
          box-shadow: 0 25px 70px rgba(54, 42, 21, 0.09);
        }
        .calculatorHeading {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 24px;
        }
        .calculatorHeading h2 { margin: 7px 0 0; font-size: 25px; letter-spacing: -0.04em; }
        .goldIcon {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: #e3bb61;
          color: #171512;
        }

        .inputGroup { margin-bottom: 18px; }
        .noMargin { margin-bottom: 0; }
        .labelRow { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
        .inputGroup label {
          display: block;
          margin-bottom: 8px;
          color: #70685c;
          font-size: 9px;
          font-weight: 850;
          letter-spacing: 0.16em;
        }
        .labelRow label { margin-bottom: 0; }
        .tobReadout {
          font-size: 10px;
          font-weight: 700;
          color: #9a711f;
          background: #f5ebd4;
          padding: 3px 8px;
          border-radius: 99px;
        }
        .inputGroup input, .inputGroup select {
          width: 100%;
          height: 52px;
          border: 1px solid #dcd1bf;
          border-radius: 13px;
          outline: none;
          background: #fffefa;
          color: #171512;
          padding: 0 14px;
          font-size: 14px;
        }
        .inputGroup input:focus, .inputGroup select:focus {
          border-color: #bd8b2c;
          box-shadow: 0 0 0 3px rgba(189, 139, 44, 0.12);
        }
        .dateBox { position: relative; }
        .dateBox input { padding-right: 40px; }
        .calendarIcon {
          position: absolute;
          right: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #a17725;
          pointer-events: none;
        }
        .timeGrid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 8px;
        }
        .optionsRow {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-bottom: 18px;
        }
        .placeWrap { position: relative; }
        .suggestionsBox {
          position: absolute;
          z-index: 30;
          left: 0;
          right: 0;
          top: 78px;
          background: #fffdf8;
          border: 1px solid #dcd1bf;
          border-radius: 13px;
          box-shadow: 0 14px 36px rgba(44, 30, 20, 0.12);
          overflow: hidden;
          max-height: 240px;
          overflow-y: auto;
        }
        .suggestionItem {
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 11px 14px;
          border: 0;
          border-bottom: 1px solid #efe7da;
          background: transparent;
          color: #171512;
          font-size: 13px;
          cursor: pointer;
          text-align: left;
        }
        .suggestionItem:hover { background: #f8f1e2; }
        .suggestionItem small { color: #8d8373; font-size: 11px; margin: 0; }
        .searchingRow { padding: 10px 14px; font-size: 12px; color: #9a711f; }

        .coordsGrid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
          margin-top: 10px;
        }
        .inputGroup small { display: block; margin-top: 7px; color: #8d8373; font-size: 11px; }
        .textLink {
          border: 0;
          background: transparent;
          color: #9a711f;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
          padding: 0;
          text-decoration: underline;
        }

        .errorBox {
          padding: 12px;
          margin-bottom: 15px;
          border-radius: 10px;
          background: #fff0ec;
          color: #a64432;
          font-size: 12px;
        }
        .calculateButton {
          width: 100%;
          height: 56px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0 20px;
          border: 0;
          border-radius: 14px;
          background: #171512;
          color: #fff;
          font-size: 14px;
          font-weight: 750;
          cursor: pointer;
        }
        .calculateButton strong { font-size: 20px; }
        .calculateButton:disabled { opacity: 0.42; cursor: not-allowed; }
        .formFooterActions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 14px;
        }
        .secureLineInline { font-size: 10px; color: #9a9081; }
        .secureLineInline span { color: #b78325; margin-right: 4px; }

        .introSection {
          padding: 96px 20px;
          background: #171512;
          color: #fff;
          text-align: center;
        }
        .introSection .sectionTag { color: #d3a84e; }
        .introSection h2 {
          margin: 16px 0 50px;
          font-size: clamp(34px, 6vw, 56px);
          line-height: 0.98;
          letter-spacing: -0.05em;
        }
        .introSection h2 span { color: #d3a84e; }
        .introCards {
          width: min(1050px, 100%);
          margin: auto;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          border-top: 1px solid #3a3731;
          border-bottom: 1px solid #3a3731;
        }
        .introCards > div { padding: 30px; text-align: left; border-right: 1px solid #3a3731; }
        .introCards > div:last-child { border-right: 0; }
        .introCards span { display: block; color: #d3a84e; font-size: 10px; font-weight: 800; letter-spacing: 0.15em; margin-bottom: 24px; }
        .introCards strong { display: block; font-size: 19px; margin-bottom: 8px; }
        .introCards p { margin: 0; color: #9f988d; font-size: 12px; line-height: 1.7; }

        .resultsSection {
          width: min(1080px, calc(100% - 40px));
          margin: auto;
          padding: 80px 0;
        }
        .resultsHeader {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 24px;
          margin-bottom: 28px;
          flex-wrap: wrap;
        }
        .sectionTag.gold { color: #9d741f; }
        .resultsHeader h2 { margin: 12px 0 8px; font-size: clamp(34px, 5vw, 52px); line-height: 0.95; letter-spacing: -0.05em; }
        .resultsHeader h2 span { color: #bc8b2d; }
        .resultsHeader p { margin: 0; color: #766e62; font-size: 13px; }
        .headerBtns { display: flex; gap: 10px; }
        .newButton {
          display: flex;
          align-items: center;
          gap: 7px;
          height: 42px;
          padding: 0 16px;
          border: 1px solid #cfc3b0;
          border-radius: 50px;
          background: transparent;
          color: #494238;
          font-size: 12px;
          font-weight: 650;
          cursor: pointer;
        }

        .coreGrid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
        .coreCard {
          padding: 22px;
          border: 1px solid #dfd5c4;
          border-radius: 20px;
          background: #fffdf8;
          box-shadow: 0 10px 30px rgba(56, 43, 23, 0.04);
        }
        .coreTop { display: flex; justify-content: space-between; align-items: center; }
        .coreTop > span { color: #997121; font-size: 9px; font-weight: 850; letter-spacing: 0.16em; }
        .miniSpark {
          width: 26px;
          height: 26px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: #f0d99e;
          color: #7c5a18;
          font-size: 11px;
        }
        .coreValue { margin-top: 18px; font-size: 28px; font-weight: 850; letter-spacing: -0.03em; }
        .coreCard p { margin: 8px 0 0; color: #837a6c; font-size: 12px; }

        .chartsGrid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
          margin-top: 16px;
        }
        .chartCard {
          padding: 22px;
          border: 1px solid #dfd5c4;
          border-radius: 22px;
          background: #fffdf8;
        }
        .chartCardHeader {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 14px;
        }
        .chartCardHeader h3 { margin: 4px 0 0; font-size: 19px; letter-spacing: -0.02em; }
        .chartLagBadge {
          font-size: 10px;
          font-weight: 800;
          color: #7c5a18;
          background: #f5ebd4;
          padding: 5px 10px;
          border-radius: 99px;
        }
        .kundaliSvg { width: 100%; max-width: 340px; height: auto; display: block; margin: auto; }

        .tableCard {
          margin-top: 16px;
          padding: 26px;
          border-radius: 22px;
          background: #171512;
          color: #fff;
        }
        .tableHeader { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
        .sectionTag.light { color: #d4aa52; }
        .tableHeader h3 { margin: 6px 0 0; font-size: 24px; }
        .largeGoldIcon {
          width: 46px;
          height: 46px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: #e3bb61;
          color: #171512;
          font-size: 19px;
        }
        .tableScroll { overflow-x: auto; }
        .dataTable { width: 100%; border-collapse: collapse; font-size: 13px; min-width: 680px; }
        .dataTable th {
          text-align: left;
          padding: 12px 10px;
          border-bottom: 1px solid #35322d;
          color: #d4aa52;
          font-size: 10px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
        }
        .dataTable td {
          padding: 12px 10px;
          border-bottom: 1px solid #262420;
          color: #f3ede2;
        }
        .retroBadge {
          margin-left: 8px;
          font-size: 10px;
          font-weight: 800;
          color: #171512;
          background: #e3bb61;
          padding: 2px 6px;
          border-radius: 6px;
        }

        .dashaCard {
          margin-top: 16px;
          padding: 26px;
          border: 1px solid #dfd5c4;
          border-radius: 22px;
          background: #fffdf8;
        }
        .dashaCard h3 { margin: 6px 0 18px; font-size: 22px; }
        .dashaGrid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
        .dashaItem {
          padding: 14px;
          border: 1px solid #e5dccd;
          border-radius: 14px;
          background: #fcf9f2;
        }
        .dashaCurrent {
          border-color: #bc8b2d;
          background: #f9eed2;
        }
        .dashaTop { display: flex; justify-content: space-between; align-items: center; }
        .activePill {
          font-size: 9px;
          font-weight: 800;
          background: #171512;
          color: #e3bb61;
          padding: 2px 7px;
          border-radius: 99px;
        }
        .dashaDates { font-size: 12px; color: #5b5347; margin: 6px 0 3px; }
        .dashaItem small { color: #8d8373; font-size: 11px; }

        .disclaimer {
          display: flex;
          gap: 10px;
          margin-top: 16px;
          padding: 15px 17px;
          border: 1px solid #dfd5c5;
          border-radius: 13px;
          color: #7f7668;
          font-size: 11px;
          line-height: 1.6;
        }
        .disclaimer span { color: #ad7e23; }
        .disclaimer p { margin: 0; }

        footer {
          width: min(1080px, calc(100% - 40px));
          margin: auto;
          padding: 30px 0;
          border-top: 1px solid #ded5c7;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
        }
        .footerBrand { display: flex; align-items: center; gap: 10px; }
        .footerBrand img { width: 35px; height: 35px; object-fit: cover; border-radius: 50%; }
        .footerBrand div { display: flex; flex-direction: column; gap: 4px; }
        .footerBrand strong { font-size: 11px; letter-spacing: 0.13em; }
        .footerBrand span, .copyright { color: #948a7b; font-size: 9px; }

        @media (max-width: 780px) {
          .chartsGrid, .coreGrid, .dashaGrid, .introCards, .optionsRow {
            grid-template-columns: 1fr;
          }
          .introCards > div { border-right: 0; border-bottom: 1px solid #35322d; }
          .introCards > div:last-child { border-bottom: 0; }
          .calculator { padding: 20px; }
          .timeGrid { grid-template-columns: repeat(2, 1fr); }
        }
      `}</style>
    </main>
  );
}