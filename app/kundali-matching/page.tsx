"use client";

import React, { useState } from "react";

// --- DATA TABLES (Standard North Indian Ashtakoota) ---
const RASHIS = [
  "Aries (Mesha)",
  "Taurus (Vrishabha)",
  "Gemini (Mithuna)",
  "Cancer (Karka)",
  "Leo (Simha)",
  "Virgo (Kanya)",
  "Libra (Tula)",
  "Scorpio (Vrishchika)",
  "Sagittarius (Dhanu)",
  "Capricorn (Makara)",
  "Aquarius (Kumbha)",
  "Pisces (Meena)",
];

// Index 0..26 (Ashwini to Revati)
const NAKSHATRAS = [
  { name: "Ashwini", gana: "Deva", nadi: "Adi", yoni: "Horse", lord: "Ketu" },
  { name: "Bharani", gana: "Manushya", nadi: "Madhya", yoni: "Elephant", lord: "Venus" },
  { name: "Krittika", gana: "Rakshasa", nadi: "Antya", yoni: "Sheep", lord: "Sun" },
  { name: "Rohini", gana: "Manushya", nadi: "Antya", yoni: "Serpent", lord: "Moon" },
  { name: "Mrigashira", gana: "Deva", nadi: "Madhya", yoni: "Serpent", lord: "Mars" },
  { name: "Ardra", gana: "Manushya", nadi: "Adi", yoni: "Dog", lord: "Rahu" },
  { name: "Punarvasu", gana: "Deva", nadi: "Adi", yoni: "Cat", lord: "Jupiter" },
  { name: "Pushya", gana: "Deva", nadi: "Madhya", yoni: "Sheep", lord: "Saturn" },
  { name: "Ashlesha", gana: "Rakshasa", nadi: "Antya", yoni: "Cat", lord: "Mercury" },
  { name: "Magha", gana: "Rakshasa", nadi: "Antya", yoni: "Rat", lord: "Ketu" },
  { name: "Purva Phalguni", gana: "Manushya", nadi: "Madhya", yoni: "Rat", lord: "Venus" },
  { name: "Uttara Phalguni", gana: "Manushya", nadi: "Adi", yoni: "Cow", lord: "Sun" },
  { name: "Hasta", gana: "Deva", nadi: "Adi", yoni: "Buffalo", lord: "Moon" },
  { name: "Chitra", gana: "Rakshasa", nadi: "Madhya", yoni: "Tiger", lord: "Mars" },
  { name: "Swati", gana: "Deva", nadi: "Antya", yoni: "Buffalo", lord: "Rahu" },
  { name: "Vishakha", gana: "Rakshasa", nadi: "Antya", yoni: "Tiger", lord: "Jupiter" },
  { name: "Anuradha", gana: "Deva", nadi: "Madhya", yoni: "Deer", lord: "Saturn" },
  { name: "Jyeshtha", gana: "Rakshasa", nadi: "Adi", yoni: "Deer", lord: "Mercury" },
  { name: "Mula", gana: "Rakshasa", nadi: "Adi", yoni: "Dog", lord: "Ketu" },
  { name: "Purva Ashadha", gana: "Manushya", nadi: "Madhya", yoni: "Monkey", lord: "Venus" },
  { name: "Uttara Ashadha", gana: "Manushya", nadi: "Antya", yoni: "Mongoose", lord: "Sun" },
  { name: "Shravana", gana: "Deva", nadi: "Antya", yoni: "Monkey", lord: "Moon" },
  { name: "Dhanishta", gana: "Rakshasa", nadi: "Madhya", yoni: "Lion", lord: "Mars" },
  { name: "Shatabhisha", gana: "Rakshasa", nadi: "Adi", yoni: "Horse", lord: "Rahu" },
  { name: "Purva Bhadrapada", gana: "Manushya", nadi: "Adi", yoni: "Lion", lord: "Jupiter" },
  { name: "Uttara Bhadrapada", gana: "Manushya", nadi: "Madhya", yoni: "Cow", lord: "Saturn" },
  { name: "Revati", gana: "Deva", nadi: "Antya", yoni: "Elephant", lord: "Mercury" },
];

// Rashi Lords (0=Aries .. 11=Pisces)
const RASHI_LORDS = [
  "Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury",
  "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter",
];

// Varna hierarchy: Brahmin(4) > Kshatriya(3) > Vaishya(2) > Shudra(1)
const RASHI_VARNA = [3, 2, 1, 4, 3, 2, 1, 4, 3, 2, 1, 4];
const VARNA_NAMES: Record<number, string> = {
  4: "Brahmin",
  3: "Kshatriya",
  2: "Vaishya",
  1: "Shudra",
};

// Vashya types simplified by Rashi
const RASHI_VASHYA = [
  "Chatushpada", "Chatushpada", "Dwipada", "Jalachara", "Vanachara", "Dwipada",
  "Dwipada", "Keeta", "Dwipada", "Chatushpada", "Dwipada", "Jalachara",
];

// Planetary friendship for Graha Maitri (simplified standard matrix)
const PLANET_REL: Record<string, Record<string, number>> = {
  Sun:     { Sun: 2, Moon: 2, Mars: 2, Mercury: 1, Jupiter: 2, Venus: 0, Saturn: 0 },
  Moon:    { Sun: 2, Moon: 2, Mars: 1, Mercury: 2, Jupiter: 1, Venus: 1, Saturn: 1 },
  Mars:    { Sun: 2, Moon: 2, Mars: 2, Mercury: 0, Jupiter: 2, Venus: 1, Saturn: 1 },
  Mercury: { Sun: 2, Moon: 0, Mars: 1, Mercury: 2, Jupiter: 1, Venus: 2, Saturn: 1 },
  Jupiter: { Sun: 2, Moon: 2, Mars: 2, Mercury: 0, Jupiter: 2, Venus: 0, Saturn: 1 },
  Venus:   { Sun: 0, Moon: 0, Mars: 1, Mercury: 2, Jupiter: 1, Venus: 2, Saturn: 2 },
  Saturn:  { Sun: 0, Moon: 0, Mars: 0, Mercury: 2, Jupiter: 1, Venus: 2, Saturn: 2 },
};

// Yoni Enemy pairs (0 score if enemy, 4 if same, 2 otherwise for compact lookup)
const YONI_ENEMIES: [string, string][] = [
  ["Horse", "Buffalo"],
  ["Elephant", "Lion"],
  ["Sheep", "Monkey"],
  ["Serpent", "Mongoose"],
  ["Dog", "Deer"],
  ["Cat", "Rat"],
  ["Cow", "Tiger"],
];

interface PersonInput {
  name: string;
  dob: string;
  time: string;
  place: string;
  rashiIndex: number;
  nakshatraIndex: number;
  manglik: "no" | "yes" | "anshik";
}

interface KootaRow {
  name: string;
  boyAttr: string;
  girlAttr: string;
  score: number;
  max: number;
  note: string;
}

function calculateAshtakoota(boy: PersonInput, girl: PersonInput) {
  const bNak = NAKSHATRAS[boy.nakshatraIndex];
  const gNak = NAKSHATRAS[girl.nakshatraIndex];

  // 1. Varna (1 pt)
  const bVarna = RASHI_VARNA[boy.rashiIndex];
  const gVarna = RASHI_VARNA[girl.rashiIndex];
  const varnaScore = bVarna >= gVarna ? 1 : 0;

  // 2. Vashya (2 pts)
  const bVashya = RASHI_VASHYA[boy.rashiIndex];
  const gVashya = RASHI_VASHYA[girl.rashiIndex];
  const vashyaScore = bVashya === gVashya ? 2 : 1;

  // 3. Tara (3 pts)
  const distBtoG = ((girl.nakshatraIndex - boy.nakshatraIndex + 27) % 27) % 9 + 1;
  const distGtoB = ((boy.nakshatraIndex - girl.nakshatraIndex + 27) % 27) % 9 + 1;
  const isBadTara = (t: number) => [3, 5, 7].includes(t);
  let taraScore = 0;
  if (!isBadTara(distBtoG) && !isBadTara(distGtoB)) taraScore = 3;
  else if (!isBadTara(distBtoG) || !isBadTara(distGtoB)) taraScore = 1.5;

  // 4. Yoni (4 pts)
  let yoniScore = 2;
  if (bNak.yoni === gNak.yoni) yoniScore = 4;
  else if (
    YONI_ENEMIES.some(
      ([a, b]) => (a === bNak.yoni && b === gNak.yoni) || (b === bNak.yoni && a === gNak.yoni)
    )
  ) {
    yoniScore = 0;
  }

  // 5. Graha Maitri (5 pts)
  const bLord = RASHI_LORDS[boy.rashiIndex];
  const gLord = RASHI_LORDS[girl.rashiIndex];
  const r1 = PLANET_REL[bLord][gLord];
  const r2 = PLANET_REL[gLord][bLord];
  let maitriScore = 0;
  const sum = r1 + r2;
  if (sum === 4) maitriScore = 5;
  else if (sum === 3) maitriScore = 4;
  else if (sum === 2) maitriScore = r1 === 1 ? 3 : 1;
  else if (sum === 1) maitriScore = 0.5;
  else maitriScore = 0;

  // 6. Gana (6 pts)
  let ganaScore = 0;
  if (bNak.gana === gNak.gana) ganaScore = 6;
  else if (
    (bNak.gana === "Deva" && gNak.gana === "Manushya") ||
    (bNak.gana === "Manushya" && gNak.gana === "Deva")
  )
    ganaScore = 5;
  else if (bNak.gana === "Rakshasa" && gNak.gana === "Manushya") ganaScore = 0;
  else if (bNak.gana === "Manushya" && gNak.gana === "Rakshasa") ganaScore = 0;
  else ganaScore = 1;

  // 7. Bhakoot (7 pts)
  const rashiDiff = ((girl.rashiIndex - boy.rashiIndex + 12) % 12) + 1;
  const badBhakoot = [2, 12, 5, 9, 6, 8].includes(rashiDiff);
  const bhakootScore = badBhakoot ? 0 : 7;

  // 8. Nadi (8 pts)
  const nadiScore = bNak.nadi === gNak.nadi ? 0 : 8;

  const kootas: KootaRow[] = [
    { name: "Varna", boyAttr: VARNA_NAMES[bVarna], girlAttr: VARNA_NAMES[gVarna], score: varnaScore, max: 1, note: "Spiritual & work compatibility" },
    { name: "Vashya", boyAttr: bVashya, girlAttr: gVashya, score: vashyaScore, max: 2, note: "Mutual attraction & influence" },
    { name: "Tara", boyAttr: bNak.name, girlAttr: gNak.name, score: taraScore, max: 3, note: "Health, luck & longevity" },
    { name: "Yoni", boyAttr: bNak.yoni, girlAttr: gNak.yoni, score: yoniScore, max: 4, note: "Physical & intimate harmony" },
    { name: "Graha Maitri", boyAttr: bLord, girlAttr: gLord, score: maitriScore, max: 5, note: "Mental & friendship bond" },
    { name: "Gana", boyAttr: bNak.gana, girlAttr: gNak.gana, score: ganaScore, max: 6, note: "Temperament & nature" },
    { name: "Bhakoot", boyAttr: RASHIS[boy.rashiIndex].split(" ")[0], girlAttr: RASHIS[girl.rashiIndex].split(" ")[0], score: bhakootScore, max: 7, note: "Emotional & financial flow" },
    { name: "Nadi", boyAttr: bNak.nadi, girlAttr: gNak.nadi, score: nadiScore, max: 8, note: "Health, genetics & energy" },
  ];

  const total = kootas.reduce((acc, k) => acc + k.score, 0);

  // Dosha flags
  const nadiDosha = nadiScore === 0;
  const bhakootDosha = bhakootScore === 0;
  const mangalNote =
    boy.manglik === girl.manglik
      ? "Balanced (Both match — no mismatch)"
      : "Different Mangal status (Manual chart check recommended)";

  return { kootas, total, nadiDosha, bhakootDosha, mangalNote };
}

export default function KundaliMatchingPage() {
  const [boy, setBoy] = useState<PersonInput>({
    name: "",
    dob: "",
    time: "",
    place: "",
    rashiIndex: 0,
    nakshatraIndex: 0,
    manglik: "no",
  });

  const [girl, setGirl] = useState<PersonInput>({
    name: "",
    dob: "",
    time: "",
    place: "",
    rashiIndex: 3,
    nakshatraIndex: 7,
    manglik: "no",
  });

  const [result, setResult] = useState<ReturnType<typeof calculateAshtakoota> | null>(null);

  const handleMatch = (e: React.FormEvent) => {
    e.preventDefault();
    setResult(calculateAshtakoota(boy, girl));
  };

  const getVerdict = (score: number) => {
    if (score >= 28) return { label: "Excellent Match", color: "text-emerald-700 bg-emerald-50 border-emerald-200" };
    if (score >= 24) return { label: "Very Good Match", color: "text-amber-800 bg-amber-50 border-amber-300" };
    if (score >= 18) return { label: "Average / Acceptable", color: "text-orange-800 bg-orange-50 border-orange-200" };
    return { label: "Low Score — Detailed Review Advised", color: "text-rose-800 bg-rose-50 border-rose-200" };
  };

  return (
    <main className="min-h-screen bg-[#FFFDF7] text-[#3B2A1A] py-10 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="text-center mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700 mb-2">
            Vedic Ashtakoota Milan
          </p>
          <h1 className="text-3xl md:text-4xl font-bold text-[#2C1E12] mb-3">
            Free Kundali Matching
          </h1>
          <p className="text-sm md:text-base text-[#6B533B] max-w-xl mx-auto">
            Check 36-Guna compatibility, Nadi Dosha, Bhakoot Dosha, and Mangal balance
            using Moon Sign (Rashi) and Janma Nakshatra.
          </p>
        </header>

        {/* Form */}
        <form onSubmit={handleMatch} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Boy Card */}
            <div className="bg-white border border-amber-200/80 rounded-2xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-amber-900 mb-4 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                Partner 1 (Boy)
              </h2>
              <div className="space-y-3.5 text-sm">
                <input
                  type="text"
                  placeholder="Full Name"
                  value={boy.name}
                  onChange={(e) => setBoy({ ...boy, name: e.target.value })}
                  className="w-full rounded-lg border border-amber-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="date"
                    value={boy.dob}
                    onChange={(e) => setBoy({ ...boy, dob: e.target.value })}
                    className="w-full rounded-lg border border-amber-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                  <input
                    type="time"
                    value={boy.time}
                    onChange={(e) => setBoy({ ...boy, time: e.target.value })}
                    className="w-full rounded-lg border border-amber-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6B533B] mb-1">
                    Moon Sign (Rashi)
                  </label>
                  <select
                    value={boy.rashiIndex}
                    onChange={(e) => setBoy({ ...boy, rashiIndex: Number(e.target.value) })}
                    className="w-full rounded-lg border border-amber-200 bg-[#FFFDF9] px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  >
                    {RASHIS.map((r, i) => (
                      <option key={r} value={i}>{r}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6B533B] mb-1">
                    Janma Nakshatra
                  </label>
                  <select
                    value={boy.nakshatraIndex}
                    onChange={(e) => setBoy({ ...boy, nakshatraIndex: Number(e.target.value) })}
                    className="w-full rounded-lg border border-amber-200 bg-[#FFFDF9] px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  >
                    {NAKSHATRAS.map((n, i) => (
                      <option key={n.name} value={i}>{n.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6B533B] mb-1">
                    Manglik Status
                  </label>
                  <select
                    value={boy.manglik}
                    onChange={(e) =>
                      setBoy({ ...boy, manglik: e.target.value as PersonInput["manglik"] })
                    }
                    className="w-full rounded-lg border border-amber-200 bg-[#FFFDF9] px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  >
                    <option value="no">Non-Manglik</option>
                    <option value="anshik">Anshik Manglik</option>
                    <option value="yes">Manglik</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Girl Card */}
            <div className="bg-white border border-orange-200/80 rounded-2xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-orange-900 mb-4 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-orange-500" />
                Partner 2 (Girl)
              </h2>
              <div className="space-y-3.5 text-sm">
                <input
                  type="text"
                  placeholder="Full Name"
                  value={girl.name}
                  onChange={(e) => setGirl({ ...girl, name: e.target.value })}
                  className="w-full rounded-lg border border-orange-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="date"
                    value={girl.dob}
                    onChange={(e) => setGirl({ ...girl, dob: e.target.value })}
                    className="w-full rounded-lg border border-orange-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
                  />
                  <input
                    type="time"
                    value={girl.time}
                    onChange={(e) => setGirl({ ...girl, time: e.target.value })}
                    className="w-full rounded-lg border border-orange-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6B533B] mb-1">
                    Moon Sign (Rashi)
                  </label>
                  <select
                    value={girl.rashiIndex}
                    onChange={(e) => setGirl({ ...girl, rashiIndex: Number(e.target.value) })}
                    className="w-full rounded-lg border border-orange-200 bg-[#FFFDF9] px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
                  >
                    {RASHIS.map((r, i) => (
                      <option key={r} value={i}>{r}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6B533B] mb-1">
                    Janma Nakshatra
                  </label>
                  <select
                    value={girl.nakshatraIndex}
                    onChange={(e) => setGirl({ ...girl, nakshatraIndex: Number(e.target.value) })}
                    className="w-full rounded-lg border border-orange-200 bg-[#FFFDF9] px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
                  >
                    {NAKSHATRAS.map((n, i) => (
                      <option key={n.name} value={i}>{n.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6B533B] mb-1">
                    Manglik Status
                  </label>
                  <select
                    value={girl.manglik}
                    onChange={(e) =>
                      setGirl({ ...girl, manglik: e.target.value as PersonInput["manglik"] })
                    }
                    className="w-full rounded-lg border border-orange-200 bg-[#FFFDF9] px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
                  >
                    <option value="no">Non-Manglik</option>
                    <option value="anshik">Anshik Manglik</option>
                    <option value="yes">Manglik</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center">
            <button
              type="submit"
              className="px-8 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold shadow-md hover:from-amber-600 hover:to-orange-600 transition cursor-pointer"
            >
              Calculate Guna Milan
            </button>
          </div>
        </form>

        {/* Results */}
        {result && (
          <section className="mt-10 bg-white border border-amber-200 rounded-2xl p-6 md:p-8 shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-amber-100 pb-6">
              <div>
                <p className="text-xs uppercase tracking-wider text-amber-700 font-semibold">
                  Compatibility Score
                </p>
                <h3 className="text-2xl font-bold text-[#2C1E12]">
                  {boy.name || "Boy"} &amp; {girl.name || "Girl"}
                </h3>
              </div>
              <div className="text-center md:text-right">
                <div className="text-4xl font-extrabold text-amber-600">
                  {result.total} <span className="text-lg font-medium text-[#6B533B]">/ 36</span>
                </div>
                <span
                  className={`inline-block mt-1 px-3 py-1 text-xs font-semibold rounded-full border ${
                    getVerdict(result.total).color
                  }`}
                >
                  {getVerdict(result.total).label}
                </span>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="bg-amber-50 text-amber-900 border-b border-amber-200">
                    <th className="py-2.5 px-3 font-semibold">Koota</th>
                    <th className="py-2.5 px-3 font-semibold">Boy</th>
                    <th className="py-2.5 px-3 font-semibold">Girl</th>
                    <th className="py-2.5 px-3 font-semibold text-center">Score</th>
                    <th className="py-2.5 px-3 font-semibold">Signification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-100">
                  {result.kootas.map((row) => (
                    <tr key={row.name} className="hover:bg-amber-50/40">
                      <td className="py-2.5 px-3 font-medium text-[#2C1E12]">{row.name}</td>
                      <td className="py-2.5 px-3">{row.boyAttr}</td>
                      <td className="py-2.5 px-3">{row.girlAttr}</td>
                      <td className="py-2.5 px-3 text-center font-semibold text-amber-700">
                        {row.score} / {row.max}
                      </td>
                      <td className="py-2.5 px-3 text-[#6B533B]">{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Dosha Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-[#FFFDF7] border border-amber-200">
                <p className="text-xs font-semibold text-amber-800 uppercase">Nadi Dosha</p>
                <p className="text-sm mt-1 font-medium">
                  {result.nadiDosha ? "Present (Check cancellation rules)" : "Not Present"}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#FFFDF7] border border-amber-200">
                <p className="text-xs font-semibold text-amber-800 uppercase">Bhakoot Dosha</p>
                <p className="text-sm mt-1 font-medium">
                  {result.bhakootDosha ? "Present (Check Rashi lord friendship)" : "Not Present"}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#FFFDF7] border border-amber-200">
                <p className="text-xs font-semibold text-amber-800 uppercase">Mangal Check</p>
                <p className="text-sm mt-1 font-medium">{result.mangalNote}</p>
              </div>
            </div>
            <p className="text-xs text-[#6B533B]">
              Note: Guna Milan reflects broad Moon-sign and Nakshatra patterns. A complete marriage
              reading also considers the 7th house, Venus/Jupiter strength, Navamsha (D9), and Dasha.
            </p>
          </section>
        )}
      </div>
    </main>
  );
}