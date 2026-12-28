"use client";

import React, { useState } from "react";

// --- DATA TABLES ---
const RASHIS = [
  { en: "Aries (Mesha)", hi: "मेष (Aries)" },
  { en: "Taurus (Vrishabha)", hi: "वृषभ (Taurus)" },
  { en: "Gemini (Mithuna)", hi: "मिथुन (Gemini)" },
  { en: "Cancer (Karka)", hi: "कर्क (Cancer)" },
  { en: "Leo (Simha)", hi: "सिंह (Leo)" },
  { en: "Virgo (Kanya)", hi: "कन्या (Virgo)" },
  { en: "Libra (Tula)", hi: "तुला (Libra)" },
  { en: "Scorpio (Vrishchika)", hi: "वृश्चिक (Scorpio)" },
  { en: "Sagittarius (Dhanu)", hi: "धनु (Sagittarius)" },
  { en: "Capricorn (Makara)", hi: "मकर (Capricorn)" },
  { en: "Aquarius (Kumbha)", hi: "कुंभ (Aquarius)" },
  { en: "Pisces (Meena)", hi: "मीन (Pisces)" },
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
  lat: number;
  lon: number;
  tzOffset: number; // hours, e.g. 5.5 for IST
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

// Inline Lahiri Ayanamsa + tropical Moon, Mars & Ascendant approximation
function computeChart(p: PersonBirth) {
  const jd = toJulianDay(p.dob || "2000-01-01", p.time || "12:00", p.tzOffset);
  const T = (jd - 2451545.0) / 36525.0;
  const yearsFrom2000 = (jd - 2451545.0) / 365.25;
  const ayanamsa = 23.85 + yearsFrom2000 * (50.29 / 3600);

  // Tropical Moon longitude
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

  // Tropical Mars longitude (mean + equation of center)
  const marsM = norm360(355.433 + 19140.2993 * T);
  const tropMars =
    marsM + 10.691 * Math.sin(deg2rad(marsM)) + 0.623 * Math.sin(deg2rad(2 * marsM));
  const sidMars = norm360(tropMars - ayanamsa);
  const marsRashi = Math.floor(sidMars / 30);

  // Ascendant (Lagna)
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
  const manglik: "no" | "anshik" | "yes" =
    isL && isM ? "yes" : isL || isM ? "anshik" : "no";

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

  const vashyaScore =
    RASHI_VASHYA[boyChart.rashiIndex] === RASHI_VASHYA[girlChart.rashiIndex] ? 2 : 1;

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

const S: Record<string, React.CSSProperties> = {
  page: { minHeight: "100vh", backgroundColor: "#FFFDF5", color: "#3B2A1A", padding: "24px 14px 56px", fontFamily: "system-ui, sans-serif" },
  wrap: { maxWidth: 880, margin: "0 auto" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: 16 },
  card: { backgroundColor: "#FFFFFF", border: "1.5px solid #FCD34D", borderRadius: 16, padding: 18, boxShadow: "0 4px 14px rgba(180,83,9,0.06)" },
  input: { width: "100%", boxSizing: "border-box", minWidth: 0, borderRadius: 10, border: "1px solid #EAB308", backgroundColor: "#FFFDF9", padding: "9px 11px", fontSize: 14, color: "#2C1E12" },
  label: { display: "block", fontSize: 12, fontWeight: 600, color: "#6B533B", marginBottom: 4 },
  btn: { padding: "13px 30px", borderRadius: 12, border: "none", background: "linear-gradient(90deg, #F59E0B, #EA580C)", color: "#FFF", fontSize: 15, fontWeight: 700, cursor: "pointer" },
};

export default function KundaliMatchingPage() {
  const [lang, setLang] = useState<"en" | "hi">("hi");
  const [boy, setBoy] = useState<PersonBirth>({ name: "", dob: "1996-05-14", time: "10:30", lat: 28.6139, lon: 77.209, tzOffset: 5.5 });
  const [girl, setGirl] = useState<PersonBirth>({ name: "", dob: "1998-09-22", time: "16:15", lat: 28.6139, lon: 77.209, tzOffset: 5.5 });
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

  const renderPersonForm = (title: string, data: PersonBirth, setData: React.Dispatch<React.SetStateAction<PersonBirth>>) => (
    <div style={S.card}>
      <h2 style={{ margin: "0 0 12px", fontSize: 18, color: "#78350F" }}>{title}</h2>
      <div style={{ marginBottom: 10 }}>
        <label style={S.label}>{lang === "hi" ? "पूरा नाम" : "Full Name"}</label>
        <input style={S.input} value={data.name} onChange={(e) => setData({ ...data, name: e.target.value })} placeholder={title} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
        <div style={{ minWidth: 0 }}>
          <label style={S.label}>{lang === "hi" ? "जन्म तिथि" : "Date of Birth"}</label>
          <input type="date" style={S.input} value={data.dob} onChange={(e) => setData({ ...data, dob: e.target.value })} />
        </div>
        <div style={{ minWidth: 0 }}>
          <label style={S.label}>{lang === "hi" ? "जन्म समय" : "Time of Birth"}</label>
          <input type="time" style={S.input} value={data.time} onChange={(e) => setData({ ...data, time: e.target.value })} />
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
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
    </div>
  );

  return (
    <main style={S.page}>
      <div style={S.wrap}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#B45309" }}>
              {lang === "hi" ? "वैदिक अष्टकूट मिलान" : "VEDIC ASHTAKOOTA MILAN"}
            </div>
            <h1 style={{ margin: 0, fontSize: 28, color: "#2C1E12" }}>
              {lang === "hi" ? "कुंडली मिलान (ऑटो गणना)" : "Kundali Matching (Auto-Calculated)"}
            </h1>
          </div>
          <div style={{ display: "inline-flex", borderRadius: 8, overflow: "hidden", border: "1px solid #F59E0B" }}>
            <button type="button" onClick={() => setLang("en")} style={{ padding: "6px 12px", border: "none", cursor: "pointer", background: lang === "en" ? "#F59E0B" : "#FFF", color: lang === "en" ? "#FFF" : "#92400E", fontWeight: 700 }}>EN</button>
            <button type="button" onClick={() => setLang("hi")} style={{ padding: "6px 12px", border: "none", cursor: "pointer", background: lang === "hi" ? "#F59E0B" : "#FFF", color: lang === "hi" ? "#FFF" : "#92400E", fontWeight: 700 }}>हिन्दी</button>
          </div>
        </div>

        <form onSubmit={runMatch}>
          <div style={S.grid}>
            {renderPersonForm(lang === "hi" ? "वर (लड़का)" : "Partner 1 (Boy)", boy, setBoy)}
            {renderPersonForm(lang === "hi" ? "वधू (लड़की)" : "Partner 2 (Girl)", girl, setGirl)}
          </div>
          <div style={{ textAlign: "center", marginTop: 20 }}>
            <button type="submit" style={S.btn}>
              {lang === "hi" ? "कुंडली व गुण मिलान करें" : "Calculate Kundali & Milan"}
            </button>
          </div>
        </form>

        {report && (
          <section style={{ ...S.card, marginTop: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12, borderBottom: "1px solid #FEF3C7", paddingBottom: 14, marginBottom: 14 }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 22 }}>
                  {boy.name || (lang === "hi" ? "वर" : "Boy")} &amp; {girl.name || (lang === "hi" ? "वधू" : "Girl")}
                </h2>
                <div style={{ fontSize: 13, color: "#6B533B", marginTop: 4 }}>
                  {lang === "hi" ? "वर" : "Boy"}: {RASHIS[report.boyChart.rashiIndex][lang]} · {NAKSHATRAS[report.boyChart.nakshatraIndex][lang]} · Mangal: {report.boyChart.manglik}
                  <br />
                  {lang === "hi" ? "वधू" : "Girl"}: {RASHIS[report.girlChart.rashiIndex][lang]} · {NAKSHATRAS[report.girlChart.nakshatraIndex][lang]} · Mangal: {report.girlChart.manglik}
                </div>
              </div>
              <div style={{ fontSize: 34, fontWeight: 800, color: "#D97706" }}>
                {report.milan.total} <span style={{ fontSize: 16, color: "#6B533B" }}>/ 36</span>
              </div>
            </div>

            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                <thead>
                  <tr style={{ backgroundColor: "#FEF3C7", color: "#78350F" }}>
                    <th style={{ padding: 8, textAlign: "left" }}>{lang === "hi" ? "कूट" : "Koota"}</th>
                    <th style={{ padding: 8, textAlign: "left" }}>{lang === "hi" ? "वर" : "Boy"}</th>
                    <th style={{ padding: 8, textAlign: "left" }}>{lang === "hi" ? "वधू" : "Girl"}</th>
                    <th style={{ padding: 8, textAlign: "center" }}>{lang === "hi" ? "अंक" : "Score"}</th>
                  </tr>
                </thead>
                <tbody>
                  {report.milan.rows.map((r) => (
                    <tr key={r.name} style={{ borderBottom: "1px solid #FEF3C7" }}>
                      <td style={{ padding: 8, fontWeight: 600 }}>{r.name}</td>
                      <td style={{ padding: 8 }}>{r.b}</td>
                      <td style={{ padding: 8 }}>{r.g}</td>
                      <td style={{ padding: 8, textAlign: "center", fontWeight: 700, color: "#B45309" }}>{r.s} / {r.max}</td>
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