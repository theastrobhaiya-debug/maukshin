"use client";

import React, { useEffect, useState } from "react";

interface CityPreset {
  id: string;
  en: string;
  hi: string;
  lat: number;
  lon: number;
  tzOffset: number;
}

interface PlaceResult {
  label: string;
  lat: number;
  lon: number;
  tzOffset: number;
}

const CITY_PRESETS: CityPreset[] = [
  { id: "delhi", en: "New Delhi, India", hi: "नई दिल्ली, भारत", lat: 28.6139, lon: 77.209, tzOffset: 5.5 },
  { id: "mumbai", en: "Mumbai, India", hi: "मुंबई, भारत", lat: 19.076, lon: 72.8777, tzOffset: 5.5 },
  { id: "bengaluru", en: "Bengaluru, India", hi: "बेंगलुरु, भारत", lat: 12.9716, lon: 77.5946, tzOffset: 5.5 },
  { id: "jaipur", en: "Jaipur, India", hi: "जयपुर, भारत", lat: 26.9124, lon: 75.7873, tzOffset: 5.5 },
  { id: "dehradun", en: "Dehradun, India", hi: "देहरादून, भारत", lat: 30.3165, lon: 78.0322, tzOffset: 5.5 },
  { id: "kolkata", en: "Kolkata, India", hi: "कोलकाता, भारत", lat: 22.5726, lon: 88.3639, tzOffset: 5.5 },
  { id: "chennai", en: "Chennai, India", hi: "चेन्नई, भारत", lat: 13.0827, lon: 80.2707, tzOffset: 5.5 },
  { id: "hyderabad", en: "Hyderabad, India", hi: "हैदराबाद, भारत", lat: 17.385, lon: 78.4867, tzOffset: 5.5 },
  { id: "pune", en: "Pune, India", hi: "पुणे, भारत", lat: 18.5204, lon: 73.8567, tzOffset: 5.5 },
  { id: "london", en: "London, UK", hi: "लंदन, यूके", lat: 51.5072, lon: -0.1276, tzOffset: 0 },
  { id: "nyc", en: "New York, USA", hi: "न्यूयॉर्क, अमेरिका", lat: 40.7128, lon: -74.006, tzOffset: -5 },
];

const RASHIS = [
  { en: "Aries (Mesha)", hi: "मेष" },
  { en: "Taurus (Vrishabha)", hi: "वृषभ" },
  { en: "Gemini (Mithuna)", hi: "मिथुन" },
  { en: "Cancer (Karka)", hi: "कर्क" },
  { en: "Leo (Simha)", hi: "सिंह" },
  { en: "Virgo (Kanya)", hi: "कन्या" },
  { en: "Libra (Tula)", hi: "तुला" },
  { en: "Scorpio (Vrishchika)", hi: "वृश्चिक" },
  { en: "Sagittarius (Dhanu)", hi: "धनु" },
  { en: "Capricorn (Makara)", hi: "मकर" },
  { en: "Aquarius (Kumbha)", hi: "कुंभ" },
  { en: "Pisces (Meena)", hi: "मीन" },
];

const NAKSHATRAS = [
  { en: "Ashwini", hi: "अश्विनी", gana: "Deva", nadi: "Adi", yoni: "Horse" },
  { en: "Bharani", hi: "भरणी", gana: "Manushya", nadi: "Madhya", yoni: "Elephant" },
  { en: "Krittika", hi: "कृत्तिका", gana: "Rakshasa", nadi: "Antya", yoni: "Sheep" },
  { en: "Rohini", hi: "रोहिणी", gana: "Manushya", nadi: "Antya", yoni: "Serpent" },
  { en: "Mrigashira", hi: "मृगशिरा", gana: "Deva", nadi: "Madhya", yoni: "Serpent" },
  { en: "Ardra", hi: "आर्द्रा", gana: "Manushya", nadi: "Adi", yoni: "Dog" },
  { en: "Punarvasu", hi: "पुनर्वसु", gana: "Deva", nadi: "Adi", yoni: "Cat" },
  { en: "Pushya", hi: "पुष्य", gana: "Deva", nadi: "Madhya", yoni: "Sheep" },
  { en: "Ashlesha", hi: "अश्लेषा", gana: "Rakshasa", nadi: "Antya", yoni: "Cat" },
  { en: "Magha", hi: "मघा", gana: "Rakshasa", nadi: "Antya", yoni: "Rat" },
  { en: "Purva Phalguni", hi: "पूर्वा फाल्गुनी", gana: "Manushya", nadi: "Madhya", yoni: "Rat" },
  { en: "Uttara Phalguni", hi: "उत्तरा फाल्गुनी", gana: "Manushya", nadi: "Adi", yoni: "Cow" },
  { en: "Hasta", hi: "हस्त", gana: "Deva", nadi: "Adi", yoni: "Buffalo" },
  { en: "Chitra", hi: "चित्रा", gana: "Rakshasa", nadi: "Madhya", yoni: "Tiger" },
  { en: "Swati", hi: "स्वाती", gana: "Deva", nadi: "Antya", yoni: "Buffalo" },
  { en: "Vishakha", hi: "विशाखा", gana: "Rakshasa", nadi: "Antya", yoni: "Tiger" },
  { en: "Anuradha", hi: "अनुराधा", gana: "Deva", nadi: "Madhya", yoni: "Deer" },
  { en: "Jyeshtha", hi: "ज्येष्ठा", gana: "Rakshasa", nadi: "Adi", yoni: "Deer" },
  { en: "Mula", hi: "मूल", gana: "Rakshasa", nadi: "Adi", yoni: "Dog" },
  { en: "Purva Ashadha", hi: "पूर्वाषाढ़ा", gana: "Manushya", nadi: "Madhya", yoni: "Monkey" },
  { en: "Uttara Ashadha", hi: "उत्तराषाढ़ा", gana: "Manushya", nadi: "Antya", yoni: "Mongoose" },
  { en: "Shravana", hi: "श्रवण", gana: "Deva", nadi: "Antya", yoni: "Monkey" },
  { en: "Dhanishta", hi: "धनिष्ठा", gana: "Rakshasa", nadi: "Madhya", yoni: "Lion" },
  { en: "Shatabhisha", hi: "शतभिषा", gana: "Rakshasa", nadi: "Adi", yoni: "Horse" },
  { en: "Purva Bhadrapada", hi: "पूर्वा भाद्रपद", gana: "Manushya", nadi: "Adi", yoni: "Lion" },
  { en: "Uttara Bhadrapada", hi: "उत्तरा भाद्रपद", gana: "Manushya", nadi: "Madhya", yoni: "Cow" },
  { en: "Revati", hi: "रेवती", gana: "Deva", nadi: "Antya", yoni: "Elephant" },
];

const RASHI_LORDS = [
  "Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury",
  "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter",
];
const RASHI_VARNA = [3, 2, 1, 4, 3, 2, 1, 4, 3, 2, 1, 4];
const VARNA_NAMES: Record<number, { en: string; hi: string }> = {
  4: { en: "Brahmin", hi: "ब्राह्मण" },
  3: { en: "Kshatriya", hi: "क्षत्रिय" },
  2: { en: "Vaishya", hi: "वैश्य" },
  1: { en: "Shudra", hi: "शूद्र" },
};
const RASHI_VASHYA = [
  "Chatushpada", "Chatushpada", "Dwipada", "Jalachara", "Vanachara", "Dwipada",
  "Dwipada", "Keeta", "Dwipada", "Chatushpada", "Dwipada", "Jalachara",
];
const PLANET_REL: Record<string, Record<string, number>> = {
  Sun:     { Sun: 2, Moon: 2, Mars: 2, Mercury: 1, Jupiter: 2, Venus: 0, Saturn: 0 },
  Moon:    { Sun: 2, Moon: 2, Mars: 1, Mercury: 2, Jupiter: 1, Venus: 1, Saturn: 1 },
  Mars:    { Sun: 2, Moon: 2, Mars: 2, Mercury: 0, Jupiter: 2, Venus: 1, Saturn: 1 },
  Mercury: { Sun: 2, Moon: 0, Mars: 1, Mercury: 2, Jupiter: 1, Venus: 2, Saturn: 1 },
  Jupiter: { Sun: 2, Moon: 2, Mars: 2, Mercury: 0, Jupiter: 2, Venus: 0, Saturn: 1 },
  Venus:   { Sun: 0, Moon: 0, Mars: 1, Mercury: 2, Jupiter: 1, Venus: 2, Saturn: 2 },
  Saturn:  { Sun: 0, Moon: 0, Mars: 0, Mercury: 2, Jupiter: 1, Venus: 2, Saturn: 2 },
};
const YONI_ENEMIES: [string, string][] = [
  ["Horse", "Buffalo"],
  ["Elephant", "Lion"],
  ["Sheep", "Monkey"],
  ["Serpent", "Mongoose"],
  ["Dog", "Deer"],
  ["Cat", "Rat"],
  ["Cow", "Tiger"],
];

interface PersonBirth {
  name: string;
  dob: string;
  time: string;
  place: string;
  lat: number;
  lon: number;
  tzOffset: number;
  showCoords: boolean;
}

const norm360 = (deg: number) => ((deg % 360) + 360) % 360;
const deg2rad = (d: number) => (d * Math.PI) / 180;
const rad2deg = (r: number) => (r * 180) / Math.PI;

function toJulianDay(dob: string, time: string, tzOffset: number): number {
  const [y, m, d] = dob.split("-").map(Number);
  const [hh, mm] = (time || "12:00").split(":").map(Number);
  const utHours = hh + (mm || 0) / 60 - tzOffset;

  let year = y;
  let month = m;
  if (month <= 2) {
    year -= 1;
    month += 12;
  }
  const A = Math.floor(year / 100);
  const B = 2 - A + Math.floor(A / 4);
  return (
    Math.floor(365.25 * (year + 4716)) +
    Math.floor(30.6001 * (month + 1)) +
    d +
    utHours / 24 +
    B -
    1524.5
  );
}

function computeChart(p: PersonBirth) {
  const jd = toJulianDay(p.dob || "2000-01-01", p.time || "12:00", p.tzOffset);
  const T = (jd - 2451545.0) / 36525.0;
  const yearsFrom2000 = (jd - 2451545.0) / 365.25;
  const ayanamsa = 23.85 + yearsFrom2000 * (50.29 / 3600);

  const L0 = norm360(218.3164477 + 481267.88123421 * T);
  const M = norm360(134.9633964 + 477198.8675055 * T);
  const Ms = norm360(357.5291092 + 35999.0502909 * T);
  const F = norm360(93.272095 + 483202.0175233 * T);
  const D = norm360(297.8501921 + 445267.1114034 * T);

  const tropMoon =
    L0 +
    6.288774 * Math.sin(deg2rad(M)) +
    1.274027 * Math.sin(deg2rad(2 * D - M)) +
    0.658314 * Math.sin(deg2rad(2 * D)) +
    0.213618 * Math.sin(deg2rad(2 * M)) -
    0.185116 * Math.sin(deg2rad(Ms)) -
    0.114332 * Math.sin(deg2rad(2 * F));

  const sidMoon = norm360(tropMoon - ayanamsa);
  const rashiIndex = Math.floor(sidMoon / 30);
  const nakshatraIndex = Math.floor((sidMoon / 360) * 27);

  const marsM = norm360(355.433 + 19140.2993 * T);
  const tropMars = marsM + 10.691 * Math.sin(deg2rad(marsM)) + 0.623 * Math.sin(deg2rad(2 * marsM));
  const sidMars = norm360(tropMars - ayanamsa);
  const marsRashi = Math.floor(sidMars / 30);

  const gmst = norm360(280.46061837 + 360.98564736629 * (jd - 2451545.0));
  const lst = deg2rad(norm360(gmst + p.lon));
  const eps = deg2rad(23.439291 - 0.0130042 * T);
  const latRad = deg2rad(p.lat);

  const ascRad = Math.atan2(
    Math.cos(lst),
    -(Math.sin(lst) * Math.cos(eps) + Math.tan(latRad) * Math.sin(eps))
  );
  const sidAsc = norm360(rad2deg(ascRad) - ayanamsa);
  const lagnaRashi = Math.floor(sidAsc / 30);

  const marsHouseFromLagna = ((marsRashi - lagnaRashi + 12) % 12) + 1;
  const marsHouseFromMoon = ((marsRashi - rashiIndex + 12) % 12) + 1;
  const manglikHouses = [1, 2, 4, 7, 8, 12];
  const isL = manglikHouses.includes(marsHouseFromLagna);
  const isM = manglikHouses.includes(marsHouseFromMoon);
  const manglik: "no" | "anshik" | "yes" = isL && isM ? "yes" : isL || isM ? "anshik" : "no";

  return { sidMoon, rashiIndex, nakshatraIndex, lagnaRashi, marsHouseFromLagna, manglik };
}

function calculateAshtakoota(
  boyChart: ReturnType<typeof computeChart>,
  girlChart: ReturnType<typeof computeChart>,
  lang: "en" | "hi"
) {
  const bNak = NAKSHATRAS[boyChart.nakshatraIndex];
  const gNak = NAKSHATRAS[girlChart.nakshatraIndex];

  const bVarna = RASHI_VARNA[boyChart.rashiIndex];
  const gVarna = RASHI_VARNA[girlChart.rashiIndex];
  const varnaScore = bVarna >= gVarna ? 1 : 0;

  const vashyaScore = RASHI_VASHYA[boyChart.rashiIndex] === RASHI_VASHYA[girlChart.rashiIndex] ? 2 : 1;

  const d1 = (((girlChart.nakshatraIndex - boyChart.nakshatraIndex + 27) % 27) % 9) + 1;
  const d2 = (((boyChart.nakshatraIndex - girlChart.nakshatraIndex + 27) % 27) % 9) + 1;
  const badT = (t: number) => [3, 5, 7].includes(t);
  const taraScore = !badT(d1) && !badT(d2) ? 3 : !badT(d1) || !badT(d2) ? 1.5 : 0;

  let yoniScore = 2;
  if (bNak.yoni === gNak.yoni) yoniScore = 4;
  else if (
    YONI_ENEMIES.some(
      ([a, b]) => (a === bNak.yoni && b === gNak.yoni) || (b === bNak.yoni && a === gNak.yoni)
    )
  )
    yoniScore = 0;

  const bLord = RASHI_LORDS[boyChart.rashiIndex];
  const gLord = RASHI_LORDS[girlChart.rashiIndex];
  const sum = PLANET_REL[bLord][gLord] + PLANET_REL[gLord][bLord];
  const maitriScore = sum >= 4 ? 5 : sum === 3 ? 4 : sum === 2 ? 2.5 : sum === 1 ? 0.5 : 0;

  let ganaScore = 1;
  if (bNak.gana === gNak.gana) ganaScore = 6;
  else if (
    (bNak.gana === "Deva" && gNak.gana === "Manushya") ||
    (bNak.gana === "Manushya" && gNak.gana === "Deva")
  )
    ganaScore = 5;
  else if (
    (bNak.gana === "Rakshasa" && gNak.gana === "Manushya") ||
    (bNak.gana === "Manushya" && gNak.gana === "Rakshasa")
  )
    ganaScore = 0;

  const rDiff = ((girlChart.rashiIndex - boyChart.rashiIndex + 12) % 12) + 1;
  const bhakootScore = [2, 12, 5, 9, 6, 8].includes(rDiff) ? 0 : 7;
  const nadiScore = bNak.nadi === gNak.nadi ? 0 : 8;

  const rows = [
    { name: lang === "hi" ? "वर्ण" : "Varna", b: VARNA_NAMES[bVarna][lang], g: VARNA_NAMES[gVarna][lang], s: varnaScore, max: 1 },
    { name: lang === "hi" ? "वश्य" : "Vashya", b: RASHI_VASHYA[boyChart.rashiIndex], g: RASHI_VASHYA[girlChart.rashiIndex], s: vashyaScore, max: 2 },
    { name: lang === "hi" ? "तारा" : "Tara", b: bNak[lang], g: gNak[lang], s: taraScore, max: 3 },
    { name: lang === "hi" ? "योनि" : "Yoni", b: bNak.yoni, g: gNak.yoni, s: yoniScore, max: 4 },
    { name: lang === "hi" ? "ग्रह मैत्री" : "Maitri", b: bLord, g: gLord, s: maitriScore, max: 5 },
    { name: lang === "hi" ? "गण" : "Gana", b: bNak.gana, g: gNak.gana, s: ganaScore, max: 6 },
    { name: lang === "hi" ? "भकूट" : "Bhakoot", b: RASHIS[boyChart.rashiIndex][lang], g: RASHIS[girlChart.rashiIndex][lang], s: bhakootScore, max: 7 },
    { name: lang === "hi" ? "नाड़ी" : "Nadi", b: bNak.nadi, g: gNak.nadi, s: nadiScore, max: 8 },
  ];

  const total = rows.reduce((acc, r) => acc + r.s, 0);
  return { rows, total, nadiDosha: nadiScore === 0, bhakootDosha: bhakootScore === 0 };
}

// Inline live city search using OpenStreetMap Nominatim + preset fallback
function PlaceSearchInput({
  value,
  lang,
  placeholder,
  inputStyle,
  onChangeText,
  onSelectPlace,
}: {
  value: string;
  lang: "en" | "hi";
  placeholder: string;
  inputStyle: React.CSSProperties;
  onChangeText: (text: string) => void;
  onSelectPlace: (place: PlaceResult) => void;
}) {
  const [results, setResults] = useState<PlaceResult[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const trimmed = value.trim();
    if (trimmed.length < 2) {
      setResults([]);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        const url = `https://nominatim.openstreetmap.org/search?format=json&limit=6&q=${encodeURIComponent(
          trimmed
        )}`;
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error("lookup failed");
        const raw: Array<{ display_name: string; lat: string; lon: string }> = await res.json();
        const mapped: PlaceResult[] = raw.map((item) => {
          const lon = Number(item.lon);
          const tzOffset = item.display_name.includes("India") ? 5.5 : Math.round(lon / 15);
          return {
            label: item.display_name,
            lat: Number(item.lat),
            lon,
            tzOffset,
          };
        });
        setResults(mapped);
      } catch {
        // Offline / rate-limit fallback to local city presets
        const fallback = CITY_PRESETS.filter(
          (c) =>
            c.en.toLowerCase().includes(trimmed.toLowerCase()) ||
            c.hi.toLowerCase().includes(trimmed.toLowerCase())
        ).map((c) => ({
          label: c[lang],
          lat: c.lat,
          lon: c.lon,
          tzOffset: c.tzOffset,
        }));
        setResults(fallback);
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value, lang]);

  return (
    <div style={{ position: "relative" }}>
      <input
        style={inputStyle}
        value={value}
        placeholder={placeholder}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 200)}
        onChange={(e) => {
          onChangeText(e.target.value);
          setOpen(true);
        }}
      />
      {loading && (
        <div style={{ fontSize: 11, color: "#8A6A41", marginTop: 4 }}>
          {lang === "hi" ? "शहर खोज रहे हैं..." : "Searching city..."}
        </div>
      )}
      {open && results.length > 0 && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 4px)",
            left: 0,
            right: 0,
            zIndex: 40,
            backgroundColor: "#FFFFFF",
            border: "1px solid #DFC07E",
            borderRadius: 12,
            boxShadow: "0 14px 28px rgba(44, 29, 17, 0.16)",
            maxHeight: 220,
            overflowY: "auto",
          }}
        >
          {results.map((item) => (
            <button
              key={`${item.label}-${item.lat}-${item.lon}`}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                onSelectPlace(item);
                setOpen(false);
              }}
              style={{
                display: "block",
                width: "100%",
                textAlign: "left",
                padding: "10px 12px",
                border: "none",
                borderBottom: "1px solid #F4E6C3",
                backgroundColor: "transparent",
                color: "#2C1D11",
                fontSize: 12.5,
                lineHeight: 1.35,
                cursor: "pointer",
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const S: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    background: "radial-gradient(circle at top, #FFF8E3 0%, #FBF1D8 65%, #F5E6C4 100%)",
    color: "#2C1D11",
    padding: "16px 12px 64px",
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    overflowX: "clip",
  },
  wrap: { maxWidth: 920, margin: "0 auto", width: "100%" },
  topBar: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 14,
    padding: "14px 16px",
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    border: "1px solid #EBD094",
    boxShadow: "0 10px 28px rgba(86, 52, 14, 0.07)",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))",
    gap: 14,
  },
  card: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #EBD094",
    borderRadius: 20,
    padding: 16,
    boxShadow: "0 10px 26px rgba(86, 52, 14, 0.06)",
    minWidth: 0,
    overflow: "visible",
  },
  dtRow: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1.15fr) minmax(0, 0.85fr)",
    columnGap: 12,
    rowGap: 10,
    marginBottom: 12,
    alignItems: "start",
  },
  dtCol: { minWidth: 0, width: "100%", overflow: "hidden" },
  input: {
    width: "100%",
    maxWidth: "100%",
    boxSizing: "border-box",
    minWidth: 0,
    height: 44,
    borderRadius: 12,
    border: "1px solid #DFC07E",
    backgroundColor: "#FCF8EE",
    padding: "0 12px",
    fontSize: 13.5,
    fontWeight: 500,
    color: "#2C1D11",
    outline: "none",
  },
  dtInput: {
    width: "100%",
    maxWidth: "100%",
    boxSizing: "border-box",
    minWidth: 0,
    height: 44,
    borderRadius: 12,
    border: "1px solid #DFC07E",
    backgroundColor: "#FCF8EE",
    padding: "0 8px",
    fontSize: 12.5,
    fontWeight: 600,
    color: "#2C1D11",
    outline: "none",
  },
  label: {
    display: "block",
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: "0.03em",
    color: "#765328",
    marginBottom: 5,
  },
  btn: {
    width: "100%",
    maxWidth: 420,
    height: 48,
    borderRadius: 14,
    border: "none",
    background: "linear-gradient(135deg, #E2A833 0%, #B45309 100%)",
    color: "#FFFDF7",
    fontSize: 15,
    fontWeight: 800,
    letterSpacing: "0.02em",
    cursor: "pointer",
    boxShadow: "0 10px 22px rgba(180, 83, 9, 0.25)",
  },
};

export default function KundaliMatchingPage() {
  const [lang, setLang] = useState<"en" | "hi">("hi");
  const [boy, setBoy] = useState<PersonBirth>({
    name: "",
    dob: "1996-05-14",
    time: "10:30",
    place: "New Delhi, India",
    lat: 28.6139,
    lon: 77.209,
    tzOffset: 5.5,
    showCoords: false,
  });
  const [girl, setGirl] = useState<PersonBirth>({
    name: "",
    dob: "1998-09-22",
    time: "16:15",
    place: "New Delhi, India",
    lat: 28.6139,
    lon: 77.209,
    tzOffset: 5.5,
    showCoords: false,
  });
  const [report, setReport] = useState<{
    boyChart: ReturnType<typeof computeChart>;
    girlChart: ReturnType<typeof computeChart>;
    milan: ReturnType<typeof calculateAshtakoota>;
  } | null>(null);

  const runMatch = (e: React.FormEvent) => {
    e.preventDefault();
    const boyChart = computeChart(boy);
    const girlChart = computeChart(girl);
    setReport({ boyChart, girlChart, milan: calculateAshtakoota(boyChart, girlChart, lang) });
  };

  const renderPersonForm = (
    accent: string,
    badge: string,
    title: string,
    data: PersonBirth,
    setData: React.Dispatch<React.SetStateAction<PersonBirth>>
  ) => (
    <div style={S.card}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 14,
          paddingBottom: 10,
          borderBottom: "1px solid #F4E6C3",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <span style={{ width: 4, height: 20, borderRadius: 99, backgroundColor: accent }} />
          <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: "#3A2310" }}>{title}</h2>
        </div>
        <span
          style={{
            fontSize: 11,
            fontWeight: 800,
            padding: "4px 10px",
            borderRadius: 999,
            backgroundColor: "#3A2310",
            color: "#FDE68A",
          }}
        >
          {badge}
        </span>
      </div>

      <div style={{ marginBottom: 12 }}>
        <label style={S.label}>{lang === "hi" ? "पूरा नाम" : "Full Name"}</label>
        <input
          style={S.input}
          value={data.name}
          onChange={(e) => setData({ ...data, name: e.target.value })}
          placeholder={lang === "hi" ? "नाम दर्ज करें" : "Enter full name"}
        />
      </div>

      <div style={S.dtRow}>
        <div style={S.dtCol}>
          <label style={S.label}>{lang === "hi" ? "जन्म तिथि" : "Date of Birth"}</label>
          <input
            type="date"
            style={S.dtInput}
            value={data.dob}
            onChange={(e) => setData({ ...data, dob: e.target.value })}
          />
        </div>
        <div style={S.dtCol}>
          <label style={S.label}>{lang === "hi" ? "जन्म समय" : "Time of Birth"}</label>
          <input
            type="time"
            style={S.dtInput}
            value={data.time}
            onChange={(e) => setData({ ...data, time: e.target.value })}
          />
        </div>
      </div>

      <div style={{ marginBottom: 8 }}>
        <label style={S.label}>{lang === "hi" ? "जन्म स्थान" : "Place of Birth"}</label>
        <PlaceSearchInput
          value={data.place}
          lang={lang}
          inputStyle={S.input}
          placeholder={lang === "hi" ? "शहर खोजें (जैसे जयपुर, देहरादून)" : "Search city (e.g. Jaipur, Dehradun)"}
          onChangeText={(text) => setData({ ...data, place: text })}
          onSelectPlace={(item) =>
            setData({
              ...data,
              place: item.label,
              lat: item.lat,
              lon: item.lon,
              tzOffset: item.tzOffset,
            })
          }
        />
        <div style={{ fontSize: 11, color: "#8A6A41", marginTop: 5 }}>
          UTC{data.tzOffset >= 0 ? `+${data.tzOffset}` : data.tzOffset} · {data.lat.toFixed(2)}°N, {data.lon.toFixed(2)}°E
        </div>
      </div>

      <button
        type="button"
        onClick={() => setData({ ...data, showCoords: !data.showCoords })}
        style={{
          background: "none",
          border: "none",
          padding: 0,
          fontSize: 11.5,
          fontWeight: 700,
          color: "#9A4A0B",
          cursor: "pointer",
          textDecoration: "underline",
        }}
      >
        {data.showCoords
          ? lang === "hi" ? "निर्देशांक छिपाएं" : "Hide coordinates"
          : lang === "hi" ? "अक्षांश, देशांतर व समय क्षेत्र बदलें" : "Edit lat, lon & timezone"}
      </button>

      {data.showCoords && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: 8,
            marginTop: 10,
            paddingTop: 10,
            borderTop: "1px dashed #E5C88B",
          }}
        >
          <div style={{ minWidth: 0 }}>
            <label style={S.label}>Lat</label>
            <input type="number" step="0.0001" style={S.input} value={data.lat} onChange={(e) => setData({ ...data, lat: Number(e.target.value) })} />
          </div>
          <div style={{ minWidth: 0 }}>
            <label style={S.label}>Lon</label>
            <input type="number" step="0.0001" style={S.input} value={data.lon} onChange={(e) => setData({ ...data, lon: Number(e.target.value) })} />
          </div>
          <div style={{ minWidth: 0 }}>
            <label style={S.label}>TZ (hrs)</label>
            <input type="number" step="0.5" style={S.input} value={data.tzOffset} onChange={(e) => setData({ ...data, tzOffset: Number(e.target.value) })} />
          </div>
        </div>
      )}
    </div>
  );

  const verdict = report
    ? report.milan.total >= 28
      ? lang === "hi" ? "उत्तम मिलान" : "Excellent Match"
      : report.milan.total >= 24
      ? lang === "hi" ? "बहुत अच्छा मिलान" : "Very Good Match"
      : report.milan.total >= 18
      ? lang === "hi" ? "सामान्य / स्वीकार्य" : "Average Match"
      : lang === "hi" ? "कम अंक — विस्तृत जांच करें" : "Low Score"
    : "";

  return (
    <main style={S.page}>
      <div style={S.wrap}>
        <div style={S.topBar}>
          <div style={{ minWidth: 0, flex: "1 1 200px" }}>
            <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.14em", color: "#B45309" }}>
              {lang === "hi" ? "मौक्ष · अष्टकूट मिलान" : "MAUKSH · ASHTAKOOTA MILAN"}
            </div>
            <h1 style={{ margin: "2px 0 0", fontSize: 23, lineHeight: 1.2, fontWeight: 900, color: "#2C1D11" }}>
              {lang === "hi" ? "कुंडली मिलान" : "Kundali Matching"}
            </h1>
          </div>

          <div
            style={{
              display: "inline-flex",
              padding: 3,
              borderRadius: 12,
              backgroundColor: "#F5E9CE",
              border: "1px solid #E2C382",
              flexShrink: 0,
            }}
          >
            <button
              type="button"
              onClick={() => setLang("en")}
              style={{
                padding: "6px 13px",
                borderRadius: 9,
                border: "none",
                cursor: "pointer",
                background: lang === "en" ? "#3A2310" : "transparent",
                color: lang === "en" ? "#FDE68A" : "#6B4E2E",
                fontWeight: 700,
                fontSize: 12,
              }}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang("hi")}
              style={{
                padding: "6px 13px",
                borderRadius: 9,
                border: "none",
                cursor: "pointer",
                background: lang === "hi" ? "#3A2310" : "transparent",
                color: lang === "hi" ? "#FDE68A" : "#6B4E2E",
                fontWeight: 700,
                fontSize: 12,
              }}
            >
              हिन्दी
            </button>
          </div>
        </div>

        <form onSubmit={runMatch}>
          <div style={S.grid}>
            {renderPersonForm("#D99B26", "P1", lang === "hi" ? "वर (लड़का)" : "Partner 1 (Boy)", boy, setBoy)}
            {renderPersonForm("#C2410C", "P2", lang === "hi" ? "वधू (लड़की)" : "Partner 2 (Girl)", girl, setGirl)}
          </div>
          <div style={{ textAlign: "center", marginTop: 16 }}>
            <button type="submit" style={S.btn}>
              {lang === "hi" ? "कुंडली व गुण मिलान करें" : "Calculate Kundali & Milan"}
            </button>
          </div>
        </form>

        {report && (
          <section style={{ ...S.card, marginTop: 20 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 12,
                borderBottom: "1px solid #F1DEC0",
                paddingBottom: 14,
                marginBottom: 14,
              }}
            >
              <div style={{ minWidth: 0 }}>
                <h2 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>
                  {boy.name || (lang === "hi" ? "वर" : "Boy")} &amp; {girl.name || (lang === "hi" ? "वधू" : "Girl")}
                </h2>
                <div style={{ fontSize: 12.5, color: "#6B4E2E", marginTop: 6, lineHeight: 1.55 }}>
                  <div>
                    <strong>{lang === "hi" ? "वर" : "Boy"}:</strong> {RASHIS[report.boyChart.rashiIndex][lang]} · {NAKSHATRAS[report.boyChart.nakshatraIndex][lang]} · Mangal: {report.boyChart.manglik}
                  </div>
                  <div>
                    <strong>{lang === "hi" ? "वधू" : "Girl"}:</strong> {RASHIS[report.girlChart.rashiIndex][lang]} · {NAKSHATRAS[report.girlChart.nakshatraIndex][lang]} · Mangal: {report.girlChart.manglik}
                  </div>
                </div>
              </div>

              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 36, fontWeight: 900, color: "#B45309", lineHeight: 1 }}>
                  {report.milan.total} <span style={{ fontSize: 15, fontWeight: 600, color: "#6B4E2E" }}>/ 36</span>
                </div>
                <div
                  style={{
                    display: "inline-block",
                    marginTop: 6,
                    padding: "4px 12px",
                    borderRadius: 999,
                    backgroundColor: "#3A2310",
                    color: "#FDE68A",
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  {verdict}
                </div>
              </div>
            </div>

            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
                <thead>
                  <tr style={{ backgroundColor: "#F9EBC8", color: "#3A2310" }}>
                    <th style={{ padding: "10px 8px", textAlign: "left" }}>{lang === "hi" ? "कूट" : "Koota"}</th>
                    <th style={{ padding: "10px 8px", textAlign: "left" }}>{lang === "hi" ? "वर" : "Boy"}</th>
                    <th style={{ padding: "10px 8px", textAlign: "left" }}>{lang === "hi" ? "वधू" : "Girl"}</th>
                    <th style={{ padding: "10px 8px", textAlign: "center" }}>{lang === "hi" ? "अंक" : "Score"}</th>
                  </tr>
                </thead>
                <tbody>
                  {report.milan.rows.map((r) => (
                    <tr key={r.name} style={{ borderBottom: "1px solid #F4E6C3" }}>
                      <td style={{ padding: "9px 8px", fontWeight: 700 }}>{r.name}</td>
                      <td style={{ padding: "9px 8px" }}>{r.b}</td>
                      <td style={{ padding: "9px 8px" }}>{r.g}</td>
                      <td style={{ padding: "9px 8px", textAlign: "center", fontWeight: 800, color: "#B45309" }}>
                        {r.s} / {r.max}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}