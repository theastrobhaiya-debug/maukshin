"use client";

import React, { useState } from "react";

// --- DATA TABLES (Standard North Indian Ashtakoota) ---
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
  { en: "Ashwini", hi: "अश्विनी", gana: "Deva", nadi: "Adi", yoni: "Horse", lord: "Ketu" },
  { en: "Bharani", hi: "भरणी", gana: "Manushya", nadi: "Madhya", yoni: "Elephant", lord: "Venus" },
  { en: "Krittika", hi: "कृत्तिका", gana: "Rakshasa", nadi: "Antya", yoni: "Sheep", lord: "Sun" },
  { en: "Rohini", hi: "रोहिणी", gana: "Manushya", nadi: "Antya", yoni: "Serpent", lord: "Moon" },
  { en: "Mrigashira", hi: "मृगशिरा", gana: "Deva", nadi: "Madhya", yoni: "Serpent", lord: "Mars" },
  { en: "Ardra", hi: "आर्द्रा", gana: "Manushya", nadi: "Adi", yoni: "Dog", lord: "Rahu" },
  { en: "Punarvasu", hi: "पुनर्वसु", gana: "Deva", nadi: "Adi", yoni: "Cat", lord: "Jupiter" },
  { en: "Pushya", hi: "पुष्य", gana: "Deva", nadi: "Madhya", yoni: "Sheep", lord: "Saturn" },
  { en: "Ashlesha", hi: "अश्लेषा", gana: "Rakshasa", nadi: "Antya", yoni: "Cat", lord: "Mercury" },
  { en: "Magha", hi: "मघा", gana: "Rakshasa", nadi: "Antya", yoni: "Rat", lord: "Ketu" },
  { en: "Purva Phalguni", hi: "पूर्वा फाल्गुनी", gana: "Manushya", nadi: "Madhya", yoni: "Rat", lord: "Venus" },
  { en: "Uttara Phalguni", hi: "उत्तरा फाल्गुनी", gana: "Manushya", nadi: "Adi", yoni: "Cow", lord: "Sun" },
  { en: "Hasta", hi: "हस्त", gana: "Deva", nadi: "Adi", yoni: "Buffalo", lord: "Moon" },
  { en: "Chitra", hi: "चित्रा", gana: "Rakshasa", nadi: "Madhya", yoni: "Tiger", lord: "Mars" },
  { en: "Swati", hi: "स्वाती", gana: "Deva", nadi: "Antya", yoni: "Buffalo", lord: "Rahu" },
  { en: "Vishakha", hi: "विशाखा", gana: "Rakshasa", nadi: "Antya", yoni: "Tiger", lord: "Jupiter" },
  { en: "Anuradha", hi: "अनुराधा", gana: "Deva", nadi: "Madhya", yoni: "Deer", lord: "Saturn" },
  { en: "Jyeshtha", hi: "ज्येष्ठा", gana: "Rakshasa", nadi: "Adi", yoni: "Deer", lord: "Mercury" },
  { en: "Mula", hi: "मूल", gana: "Rakshasa", nadi: "Adi", yoni: "Dog", lord: "Ketu" },
  { en: "Purva Ashadha", hi: "पूर्वाषाढ़ा", gana: "Manushya", nadi: "Madhya", yoni: "Monkey", lord: "Venus" },
  { en: "Uttara Ashadha", hi: "उत्तराषाढ़ा", gana: "Manushya", nadi: "Antya", yoni: "Mongoose", lord: "Sun" },
  { en: "Shravana", hi: "श्रवण", gana: "Deva", nadi: "Antya", yoni: "Monkey", lord: "Moon" },
  { en: "Dhanishta", hi: "धनिष्ठा", gana: "Rakshasa", nadi: "Madhya", yoni: "Lion", lord: "Mars" },
  { en: "Shatabhisha", hi: "शतभिषा", gana: "Rakshasa", nadi: "Adi", yoni: "Horse", lord: "Rahu" },
  { en: "Purva Bhadrapada", hi: "पूर्वा भाद्रपद", gana: "Manushya", nadi: "Adi", yoni: "Lion", lord: "Jupiter" },
  { en: "Uttara Bhadrapada", hi: "उत्तरा भाद्रपद", gana: "Manushya", nadi: "Madhya", yoni: "Cow", lord: "Saturn" },
  { en: "Revati", hi: "रेवती", gana: "Deva", nadi: "Antya", yoni: "Elephant", lord: "Mercury" },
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

interface PersonInput {
  name: string;
  dob: string;
  time: string;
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

const LABELS = {
  en: {
    eyebrow: "Vedic Ashtakoota Milan",
    title: "Free Kundali Matching",
    subtitle:
      "Check 36-Guna compatibility, Nadi Dosha, Bhakoot Dosha, and Mangal balance using Moon Sign (Rashi) and Janma Nakshatra.",
    boyTitle: "Partner 1 (Boy)",
    girlTitle: "Partner 2 (Girl)",
    fullName: "Full Name",
    dob: "Date of Birth",
    tob: "Time of Birth",
    rashi: "Moon Sign (Rashi)",
    nakshatra: "Janma Nakshatra",
    manglik: "Manglik Status",
    nonManglik: "Non-Manglik",
    anshikManglik: "Anshik Manglik",
    isManglik: "Manglik",
    btn: "Calculate Guna Milan",
    scoreHeading: "Compatibility Score",
    colKoota: "Koota",
    colBoy: "Boy",
    colGirl: "Girl",
    colScore: "Score",
    colNote: "Signification",
    nadiTitle: "Nadi Dosha",
    bhakootTitle: "Bhakoot Dosha",
    mangalTitle: "Mangal Check",
    present: "Present (Check cancellation rules)",
    bhakootPresent: "Present (Check Rashi lord friendship)",
    notPresent: "Not Present",
    mangalBalanced: "Balanced (Both match)",
    mangalDiff: "Different status (Manual chart check advised)",
    disclaimer:
      "Note: Guna Milan reflects broad Moon-sign and Nakshatra patterns. A complete reading also considers the 7th house, Venus/Jupiter strength, Navamsha (D9), and Dasha.",
    defaultBoy: "Boy",
    defaultGirl: "Girl",
  },
  hi: {
    eyebrow: "वैदिक अष्टकूट मिलान",
    title: "निःशुल्क कुंडली मिलान",
    subtitle:
      "चंद्र राशि और जन्म नक्षत्र के आधार पर 36 गुण मिलान, नाड़ी दोष, भकूट दोष और मांगलिक स्थिति देखें।",
    boyTitle: "वर (लड़का)",
    girlTitle: "वधू (लड़की)",
    fullName: "पूरा नाम",
    dob: "जन्म तिथि",
    tob: "जन्म समय",
    rashi: "चंद्र राशि",
    nakshatra: "जन्म नक्षत्र",
    manglik: "मांगलिक स्थिति",
    nonManglik: "अमांगलिक",
    anshikManglik: "आंशिक मांगलिक",
    isManglik: "मांगलिक",
    btn: "गुण मिलान करें",
    scoreHeading: "अनुकूलता स्कोर",
    colKoota: "कूट",
    colBoy: "वर",
    colGirl: "वधू",
    colScore: "अंक",
    colNote: "महत्व",
    nadiTitle: "नाड़ी दोष",
    bhakootTitle: "भकूट दोष",
    mangalTitle: "मंगल विचार",
    present: "उपस्थित (परिहार नियम जांचें)",
    bhakootPresent: "उपस्थित (राशि स्वामी मैत्री जांचें)",
    notPresent: "अनुपस्थित",
    mangalBalanced: "संतुलित (दोनों समान)",
    mangalDiff: "भिन्न स्थिति (कुंडली का सूक्ष्म विश्लेषण करें)",
    disclaimer:
      "नोट: गुण मिलान चंद्र राशि और नक्षत्र पर आधारित है। संपूर्ण विवाह विचार के लिए सप्तम भाव, शुक्र/गुरु बल, नवमांश (D9) और दशा भी देखी जाती है।",
    defaultBoy: "वर",
    defaultGirl: "वधू",
  },
};

function calculateAshtakoota(boy: PersonInput, girl: PersonInput, lang: "en" | "hi") {
  const bNak = NAKSHATRAS[boy.nakshatraIndex];
  const gNak = NAKSHATRAS[girl.nakshatraIndex];

  const bVarna = RASHI_VARNA[boy.rashiIndex];
  const gVarna = RASHI_VARNA[girl.rashiIndex];
  const varnaScore = bVarna >= gVarna ? 1 : 0;

  const bVashya = RASHI_VASHYA[boy.rashiIndex];
  const gVashya = RASHI_VASHYA[girl.rashiIndex];
  const vashyaScore = bVashya === gVashya ? 2 : 1;

  const distBtoG = (((girl.nakshatraIndex - boy.nakshatraIndex + 27) % 27) % 9) + 1;
  const distGtoB = (((boy.nakshatraIndex - girl.nakshatraIndex + 27) % 27) % 9) + 1;
  const isBadTara = (t: number) => [3, 5, 7].includes(t);
  let taraScore = 0;
  if (!isBadTara(distBtoG) && !isBadTara(distGtoB)) taraScore = 3;
  else if (!isBadTara(distBtoG) || !isBadTara(distGtoB)) taraScore = 1.5;

  let yoniScore = 2;
  if (bNak.yoni === gNak.yoni) yoniScore = 4;
  else if (
    YONI_ENEMIES.some(
      ([a, b]) => (a === bNak.yoni && b === gNak.yoni) || (b === bNak.yoni && a === gNak.yoni)
    )
  ) {
    yoniScore = 0;
  }

  const bLord = RASHI_LORDS[boy.rashiIndex];
  const gLord = RASHI_LORDS[girl.rashiIndex];
  const r1 = PLANET_REL[bLord][gLord];
  const r2 = PLANET_REL[gLord][bLord];
  const sum = r1 + r2;
  let maitriScore = 0;
  if (sum === 4) maitriScore = 5;
  else if (sum === 3) maitriScore = 4;
  else if (sum === 2) maitriScore = r1 === 1 ? 3 : 1;
  else if (sum === 1) maitriScore = 0.5;

  let ganaScore = 0;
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
  else ganaScore = 1;

  const rashiDiff = ((girl.rashiIndex - boy.rashiIndex + 12) % 12) + 1;
  const bhakootScore = [2, 12, 5, 9, 6, 8].includes(rashiDiff) ? 0 : 7;

  const nadiScore = bNak.nadi === gNak.nadi ? 0 : 8;

  const kootas: KootaRow[] = [
    {
      name: lang === "hi" ? "वर्ण" : "Varna",
      boyAttr: VARNA_NAMES[bVarna][lang],
      girlAttr: VARNA_NAMES[gVarna][lang],
      score: varnaScore,
      max: 1,
      note: lang === "hi" ? "आध्यात्मिक व कार्य सामंजस्य" : "Spiritual & work compatibility",
    },
    {
      name: lang === "hi" ? "वश्य" : "Vashya",
      boyAttr: bVashya,
      girlAttr: gVashya,
      score: vashyaScore,
      max: 2,
      note: lang === "hi" ? "आपसी आकर्षण व प्रभाव" : "Mutual attraction & influence",
    },
    {
      name: lang === "hi" ? "तारा" : "Tara",
      boyAttr: bNak[lang],
      girlAttr: gNak[lang],
      score: taraScore,
      max: 3,
      note: lang === "hi" ? "स्वास्थ्य, भाग्य व आयु" : "Health, luck & longevity",
    },
    {
      name: lang === "hi" ? "योनि" : "Yoni",
      boyAttr: bNak.yoni,
      girlAttr: gNak.yoni,
      score: yoniScore,
      max: 4,
      note: lang === "hi" ? "शारीरिक व अंतरंग सामंजस्य" : "Physical & intimate harmony",
    },
    {
      name: lang === "hi" ? "ग्रह मैत्री" : "Graha Maitri",
      boyAttr: bLord,
      girlAttr: gLord,
      score: maitriScore,
      max: 5,
      note: lang === "hi" ? "मानसिक व मित्रता संबंध" : "Mental & friendship bond",
    },
    {
      name: lang === "hi" ? "गण" : "Gana",
      boyAttr: bNak.gana,
      girlAttr: gNak.gana,
      score: ganaScore,
      max: 6,
      note: lang === "hi" ? "स्वभाव व व्यवहार" : "Temperament & nature",
    },
    {
      name: lang === "hi" ? "भकूट" : "Bhakoot",
      boyAttr: RASHIS[boy.rashiIndex][lang],
      girlAttr: RASHIS[girl.rashiIndex][lang],
      score: bhakootScore,
      max: 7,
      note: lang === "hi" ? "भावनात्मक व आर्थिक प्रवाह" : "Emotional & financial flow",
    },
    {
      name: lang === "hi" ? "नाड़ी" : "Nadi",
      boyAttr: bNak.nadi,
      girlAttr: gNak.nadi,
      score: nadiScore,
      max: 8,
      note: lang === "hi" ? "स्वास्थ्य व ऊर्जा संतुलन" : "Health, genetics & energy",
    },
  ];

  const total = kootas.reduce((acc, k) => acc + k.score, 0);
  const t = LABELS[lang];

  return {
    kootas,
    total,
    nadiDosha: nadiScore === 0,
    bhakootDosha: bhakootScore === 0,
    mangalNote: boy.manglik === girl.manglik ? t.mangalBalanced : t.mangalDiff,
  };
}

// Inline styles so the page looks crisp even without Tailwind
const S = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#FFFDF5",
    color: "#3B2A1A",
    padding: "28px 16px 56px",
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  } as React.CSSProperties,
  container: { maxWidth: 880, margin: "0 auto" } as React.CSSProperties,
  langWrap: { display: "flex", justifyContent: "flex-end", marginBottom: 14 } as React.CSSProperties,
  langBtn: (active: boolean): React.CSSProperties => ({
    padding: "6px 14px",
    fontSize: 13,
    fontWeight: 600,
    border: "1px solid #F59E0B",
    backgroundColor: active ? "#F59E0B" : "#FFFFFF",
    color: active ? "#FFFFFF" : "#92400E",
    cursor: "pointer",
  }),
  header: { textAlign: "center", marginBottom: 28 } as React.CSSProperties,
  eyebrow: {
    fontSize: 12,
    fontWeight: 700,
    letterSpacing: "0.14em",
    textTransform: "uppercase",
    color: "#B45309",
    marginBottom: 8,
  } as React.CSSProperties,
  h1: { fontSize: 30, fontWeight: 800, color: "#2C1E12", margin: "0 0 10px" } as React.CSSProperties,
  subtitle: {
    fontSize: 15,
    lineHeight: 1.55,
    color: "#6B533B",
    maxWidth: 600,
    margin: "0 auto",
  } as React.CSSProperties,
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
    gap: 18,
  } as React.CSSProperties,
  card: (accent: string): React.CSSProperties => ({
    backgroundColor: "#FFFFFF",
    border: `1.5px solid ${accent}`,
    borderRadius: 16,
    padding: 20,
    boxShadow: "0 4px 14px rgba(180, 83, 9, 0.06)",
  }),
  cardTitle: (color: string): React.CSSProperties => ({
    fontSize: 18,
    fontWeight: 700,
    color,
    margin: "0 0 16px",
    display: "flex",
    alignItems: "center",
    gap: 8,
  }),
  dot: (bg: string): React.CSSProperties => ({
    width: 10,
    height: 10,
    borderRadius: "50%",
    backgroundColor: bg,
    display: "inline-block",
  }),
  field: { marginBottom: 14 } as React.CSSProperties,
  label: {
    display: "block",
    fontSize: 12,
    fontWeight: 600,
    color: "#6B533B",
    marginBottom: 5,
  } as React.CSSProperties,
  input: {
    width: "100%",
    boxSizing: "border-box",
    minWidth: 0,
    appearance: "none",
    WebkitAppearance: "none",
    borderRadius: 10,
    border: "1px solid #EAB308",
    backgroundColor: "#FFFDF9",
    padding: "10px 12px",
    fontSize: 14,
    color: "#2C1E12",
    outline: "none",
  } as React.CSSProperties,
  twoCol: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 10,
    marginBottom: 14,
  } as React.CSSProperties,
  selectWrap: { position: "relative" } as React.CSSProperties,
  chevron: {
    position: "absolute",
    right: 12,
    top: "50%",
    transform: "translateY(-50%)",
    pointerEvents: "none",
    color: "#B45309",
    fontSize: 12,
  } as React.CSSProperties,
  btnWrap: { textAlign: "center", marginTop: 24 } as React.CSSProperties,
  submitBtn: {
    padding: "13px 32px",
    borderRadius: 12,
    border: "none",
    background: "linear-gradient(90deg, #F59E0B, #EA580C)",
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: 700,
    cursor: "pointer",
    boxShadow: "0 6px 16px rgba(234, 88, 12, 0.25)",
  } as React.CSSProperties,
  resultCard: {
    marginTop: 28,
    backgroundColor: "#FFFFFF",
    border: "1.5px solid #FDE68A",
    borderRadius: 16,
    padding: 20,
    boxShadow: "0 6px 20px rgba(180, 83, 9, 0.08)",
  } as React.CSSProperties,
};

export default function KundaliMatchingPage() {
  const [lang, setLang] = useState<"en" | "hi">("en");
  const [boy, setBoy] = useState<PersonInput>({
    name: "",
    dob: "",
    time: "",
    rashiIndex: 0,
    nakshatraIndex: 0,
    manglik: "no",
  });
  const [girl, setGirl] = useState<PersonInput>({
    name: "",
    dob: "",
    time: "",
    rashiIndex: 3,
    nakshatraIndex: 7,
    manglik: "no",
  });
  const [submitted, setSubmitted] = useState(false);

  const t = LABELS[lang];
  const result = submitted ? calculateAshtakoota(boy, girl, lang) : null;

  const getVerdict = (score: number) => {
    if (score >= 28)
      return {
        label: lang === "hi" ? "उत्तम मिलान" : "Excellent Match",
        bg: "#ECFDF5",
        color: "#065F46",
        border: "#A7F3D0",
      };
    if (score >= 24)
      return {
        label: lang === "hi" ? "बहुत अच्छा मिलान" : "Very Good Match",
        bg: "#FFFBEB",
        color: "#92400E",
        border: "#FCD34D",
      };
    if (score >= 18)
      return {
        label: lang === "hi" ? "सामान्य / स्वीकार्य" : "Average / Acceptable",
        bg: "#FFF7ED",
        color: "#9A3412",
        border: "#FDBA74",
      };
    return {
      label: lang === "hi" ? "कम अंक — विस्तृत समीक्षा करें" : "Low Score — Review Advised",
      bg: "#FFF1F2",
      color: "#9F1239",
      border: "#FECDD3",
    };
  };

  return (
    <main style={S.page}>
      <div style={S.container}>
        {/* Language Toggle */}
        <div style={S.langWrap}>
          <div style={{ display: "inline-flex", borderRadius: 8, overflow: "hidden" }}>
            <button type="button" style={S.langBtn(lang === "en")} onClick={() => setLang("en")}>
              EN
            </button>
            <button type="button" style={S.langBtn(lang === "hi")} onClick={() => setLang("hi")}>
              हिन्दी
            </button>
          </div>
        </div>

        {/* Header */}
        <header style={S.header}>
          <p style={S.eyebrow}>{t.eyebrow}</p>
          <h1 style={S.h1}>{t.title}</h1>
          <p style={S.subtitle}>{t.subtitle}</p>
        </header>

        {/* Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSubmitted(true);
          }}
        >
          <div style={S.grid}>
            {/* Partner 1 */}
            <div style={S.card("#FCD34D")}>
              <h2 style={S.cardTitle("#78350F")}>
                <span style={S.dot("#F59E0B")} />
                {t.boyTitle}
              </h2>

              <div style={S.field}>
                <label style={S.label}>{t.fullName}</label>
                <input
                  type="text"
                  placeholder={t.fullName}
                  value={boy.name}
                  onChange={(e) => setBoy({ ...boy, name: e.target.value })}
                  style={S.input}
                />
              </div>

              <div style={S.twoCol}>
                <div style={{ minWidth: 0 }}>
                  <label style={S.label}>{t.dob}</label>
                  <input
                    type="date"
                    value={boy.dob}
                    onChange={(e) => setBoy({ ...boy, dob: e.target.value })}
                    style={S.input}
                  />
                </div>
                <div style={{ minWidth: 0 }}>
                  <label style={S.label}>{t.tob}</label>
                  <input
                    type="time"
                    value={boy.time}
                    onChange={(e) => setBoy({ ...boy, time: e.target.value })}
                    style={S.input}
                  />
                </div>
              </div>

              <div style={S.field}>
                <label style={S.label}>{t.rashi}</label>
                <div style={S.selectWrap}>
                  <select
                    value={boy.rashiIndex}
                    onChange={(e) => setBoy({ ...boy, rashiIndex: Number(e.target.value) })}
                    style={{ ...S.input, paddingRight: 32 }}
                  >
                    {RASHIS.map((r, i) => (
                      <option key={r.en} value={i}>
                        {r[lang]}
                      </option>
                    ))}
                  </select>
                  <span style={S.chevron}>▼</span>
                </div>
              </div>

              <div style={S.field}>
                <label style={S.label}>{t.nakshatra}</label>
                <div style={S.selectWrap}>
                  <select
                    value={boy.nakshatraIndex}
                    onChange={(e) => setBoy({ ...boy, nakshatraIndex: Number(e.target.value) })}
                    style={{ ...S.input, paddingRight: 32 }}
                  >
                    {NAKSHATRAS.map((n, i) => (
                      <option key={n.en} value={i}>
                        {n[lang]}
                      </option>
                    ))}
                  </select>
                  <span style={S.chevron}>▼</span>
                </div>
              </div>

              <div style={S.field}>
                <label style={S.label}>{t.manglik}</label>
                <div style={S.selectWrap}>
                  <select
                    value={boy.manglik}
                    onChange={(e) =>
                      setBoy({ ...boy, manglik: e.target.value as PersonInput["manglik"] })
                    }
                    style={{ ...S.input, paddingRight: 32 }}
                  >
                    <option value="no">{t.nonManglik}</option>
                    <option value="anshik">{t.anshikManglik}</option>
                    <option value="yes">{t.isManglik}</option>
                  </select>
                  <span style={S.chevron}>▼</span>
                </div>
              </div>
            </div>

            {/* Partner 2 */}
            <div style={S.card("#FDBA74")}>
              <h2 style={S.cardTitle("#7C2D12")}>
                <span style={S.dot("#EA580C")} />
                {t.girlTitle}
              </h2>

              <div style={S.field}>
                <label style={S.label}>{t.fullName}</label>
                <input
                  type="text"
                  placeholder={t.fullName}
                  value={girl.name}
                  onChange={(e) => setGirl({ ...girl, name: e.target.value })}
                  style={S.input}
                />
              </div>

              <div style={S.twoCol}>
                <div style={{ minWidth: 0 }}>
                  <label style={S.label}>{t.dob}</label>
                  <input
                    type="date"
                    value={girl.dob}
                    onChange={(e) => setGirl({ ...girl, dob: e.target.value })}
                    style={S.input}
                  />
                </div>
                <div style={{ minWidth: 0 }}>
                  <label style={S.label}>{t.tob}</label>
                  <input
                    type="time"
                    value={girl.time}
                    onChange={(e) => setGirl({ ...girl, time: e.target.value })}
                    style={S.input}
                  />
                </div>
              </div>

              <div style={S.field}>
                <label style={S.label}>{t.rashi}</label>
                <div style={S.selectWrap}>
                  <select
                    value={girl.rashiIndex}
                    onChange={(e) => setGirl({ ...girl, rashiIndex: Number(e.target.value) })}
                    style={{ ...S.input, paddingRight: 32 }}
                  >
                    {RASHIS.map((r, i) => (
                      <option key={r.en} value={i}>
                        {r[lang]}
                      </option>
                    ))}
                  </select>
                  <span style={S.chevron}>▼</span>
                </div>
              </div>

              <div style={S.field}>
                <label style={S.label}>{t.nakshatra}</label>
                <div style={S.selectWrap}>
                  <select
                    value={girl.nakshatraIndex}
                    onChange={(e) => setGirl({ ...girl, nakshatraIndex: Number(e.target.value) })}
                    style={{ ...S.input, paddingRight: 32 }}
                  >
                    {NAKSHATRAS.map((n, i) => (
                      <option key={n.en} value={i}>
                        {n[lang]}
                      </option>
                    ))}
                  </select>
                  <span style={S.chevron}>▼</span>
                </div>
              </div>

              <div style={S.field}>
                <label style={S.label}>{t.manglik}</label>
                <div style={S.selectWrap}>
                  <select
                    value={girl.manglik}
                    onChange={(e) =>
                      setGirl({ ...girl, manglik: e.target.value as PersonInput["manglik"] })
                    }
                    style={{ ...S.input, paddingRight: 32 }}
                  >
                    <option value="no">{t.nonManglik}</option>
                    <option value="anshik">{t.anshikManglik}</option>
                    <option value="yes">{t.isManglik}</option>
                  </select>
                  <span style={S.chevron}>▼</span>
                </div>
              </div>
            </div>
          </div>

          <div style={S.btnWrap}>
            <button type="submit" style={S.submitBtn}>
              {t.btn}
            </button>
          </div>
        </form>

        {/* Results */}
        {result && (
          <section style={S.resultCard}>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                borderBottom: "1px solid #FDE68A",
                paddingBottom: 16,
                marginBottom: 16,
              }}
            >
              <div>
                <p style={{ ...S.eyebrow, margin: "0 0 4px" }}>{t.scoreHeading}</p>
                <h3 style={{ fontSize: 22, fontWeight: 700, margin: 0, color: "#2C1E12" }}>
                  {boy.name || t.defaultBoy} &amp; {girl.name || t.defaultGirl}
                </h3>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 34, fontWeight: 800, color: "#D97706" }}>
                  {result.total}{" "}
                  <span style={{ fontSize: 16, fontWeight: 500, color: "#6B533B" }}>/ 36</span>
                </div>
                <span
                  style={{
                    display: "inline-block",
                    marginTop: 4,
                    padding: "4px 12px",
                    borderRadius: 999,
                    fontSize: 12,
                    fontWeight: 700,
                    backgroundColor: getVerdict(result.total).bg,
                    color: getVerdict(result.total).color,
                    border: `1px solid ${getVerdict(result.total).border}`,
                  }}
                >
                  {getVerdict(result.total).label}
                </span>
              </div>
            </div>

            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                <thead>
                  <tr style={{ backgroundColor: "#FEF3C7", color: "#78350F" }}>
                    <th style={{ padding: "10px 8px", textAlign: "left" }}>{t.colKoota}</th>
                    <th style={{ padding: "10px 8px", textAlign: "left" }}>{t.colBoy}</th>
                    <th style={{ padding: "10px 8px", textAlign: "left" }}>{t.colGirl}</th>
                    <th style={{ padding: "10px 8px", textAlign: "center" }}>{t.colScore}</th>
                    <th style={{ padding: "10px 8px", textAlign: "left" }}>{t.colNote}</th>
                  </tr>
                </thead>
                <tbody>
                  {result.kootas.map((row) => (
                    <tr key={row.name} style={{ borderBottom: "1px solid #FEF3C7" }}>
                      <td style={{ padding: "10px 8px", fontWeight: 600 }}>{row.name}</td>
                      <td style={{ padding: "10px 8px" }}>{row.boyAttr}</td>
                      <td style={{ padding: "10px 8px" }}>{row.girlAttr}</td>
                      <td
                        style={{
                          padding: "10px 8px",
                          textAlign: "center",
                          fontWeight: 700,
                          color: "#B45309",
                        }}
                      >
                        {row.score} / {row.max}
                      </td>
                      <td style={{ padding: "10px 8px", color: "#6B533B" }}>{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: 12,
                marginTop: 18,
              }}
            >
              <div style={{ padding: 14, borderRadius: 12, backgroundColor: "#FFFDF5", border: "1px solid #FDE68A" }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#92400E", textTransform: "uppercase" }}>
                  {t.nadiTitle}
                </div>
                <div style={{ fontSize: 13, marginTop: 4, fontWeight: 600 }}>
                  {result.nadiDosha ? t.present : t.notPresent}
                </div>
              </div>
              <div style={{ padding: 14, borderRadius: 12, backgroundColor: "#FFFDF5", border: "1px solid #FDE68A" }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#92400E", textTransform: "uppercase" }}>
                  {t.bhakootTitle}
                </div>
                <div style={{ fontSize: 13, marginTop: 4, fontWeight: 600 }}>
                  {result.bhakootDosha ? t.bhakootPresent : t.notPresent}
                </div>
              </div>
              <div style={{ padding: 14, borderRadius: 12, backgroundColor: "#FFFDF5", border: "1px solid #FDE68A" }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#92400E", textTransform: "uppercase" }}>
                  {t.mangalTitle}
                </div>
                <div style={{ fontSize: 13, marginTop: 4, fontWeight: 600 }}>{result.mangalNote}</div>
              </div>
            </div>

            <p style={{ fontSize: 12, color: "#6B533B", marginTop: 14, lineHeight: 1.5 }}>
              {t.disclaimer}
            </p>
          </section>
        )}
      </div>
    </main>
  );
}
