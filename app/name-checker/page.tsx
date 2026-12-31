"use client";

import { useEffect, useRef, useState } from "react";

const chaldeanMap: Record<string, number> = {
  A: 1,
  I: 1,
  J: 1,
  Q: 1,
  Y: 1,
  B: 2,
  K: 2,
  R: 2,
  C: 3,
  G: 3,
  L: 3,
  S: 3,
  D: 4,
  M: 4,
  T: 4,
  E: 5,
  H: 5,
  N: 5,
  X: 5,
  U: 6,
  V: 6,
  W: 6,
  O: 7,
  Z: 7,
  F: 8,
  P: 8,
};

const relation: Record<number, { f: number[]; n: number[]; e: number[] }> = {
  1: { f: [1, 2, 4, 7], n: [5, 6, 8], e: [3, 9] },
  2: { f: [1, 2, 7, 9], n: [3, 4, 5, 6], e: [8] },
  3: { f: [3, 6, 9], n: [2, 4, 5, 7, 8], e: [1] },
  4: { f: [1, 2, 4, 7, 8], n: [5, 6], e: [3, 9] },
  5: { f: [5, 6, 3, 9], n: [1, 2, 4, 7, 8], e: [] },
  6: { f: [3, 6, 9], n: [1, 2, 4, 5, 7, 8], e: [] },
  7: { f: [2, 3, 6], n: [1, 4, 5, 7, 8], e: [9] },
  8: { f: [8, 3, 6, 4], n: [2, 5, 7], e: [9, 1] },
  9: { f: [3, 6, 9], n: [1, 2, 5, 8], e: [4, 7] },
};

type CompoundTone = "favorable" | "balanced" | "cautionary";

type CompoundInfo = {
  title: string;
  tone: CompoundTone;
  meaning: string;
};

const compoundMeanings: Record<number, CompoundInfo> = {
  1: { title: "The Pioneer", tone: "favorable", meaning: "Independent drive, originality, and natural leadership." },
  2: { title: "The Diplomat", tone: "balanced", meaning: "Sensitivity, intuition, and strength through partnership." },
  3: { title: "The Expressionist", tone: "favorable", meaning: "Creativity, optimism, and persuasive communication." },
  4: { title: "The Architect", tone: "balanced", meaning: "Unconventional thinking, structure, and steady perseverance." },
  5: { title: "The Communicator", tone: "favorable", meaning: "Adaptability, quick intellect, and commercial versatility." },
  6: { title: "The Harmonizer", tone: "favorable", meaning: "Magnetism, aesthetic sense, and supportive relationships." },
  7: { title: "The Seeker", tone: "balanced", meaning: "Analytical depth, research ability, and spiritual curiosity." },
  8: { title: "The Strategist", tone: "balanced", meaning: "Material ambition, endurance, and disciplined execution." },
  9: { title: "The Humanitarian", tone: "favorable", meaning: "Courage, determination, and broad leadership impact." },
  10: { title: "Wheel of Fortune", tone: "favorable", meaning: "Cycles of rise, ambition, and renewal; strong potential for recognition when paired with consistency." },
  11: { title: "Hidden Test", tone: "cautionary", meaning: "Dual energy that tests trust and boundaries; rewards discernment and careful partnerships." },
  12: { title: "The Perspective", tone: "cautionary", meaning: "A number of over-giving or feeling boxed in; calls for healthy limits and independent judgment." },
  13: { title: "Transformation", tone: "cautionary", meaning: "Deep upheaval that clears outdated plans; brings lasting reinvention when met with adaptability." },
  14: { title: "Movement & Media", tone: "balanced", meaning: "Fast-paced energy ideal for communication, travel, and business; advises caution against impulsive speculation." },
  15: { title: "The Magician", tone: "favorable", meaning: "Personal magnetism, eloquence, and natural pull toward financial and creative opportunities." },
  16: { title: "The Awakening", tone: "cautionary", meaning: "Tests pride and shortcuts; encourages grounded planning and inner resilience." },
  17: { title: "Star of the Magi", tone: "favorable", meaning: "Spiritual clarity, strong reputation, and lasting distinction earned after early effort." },
  18: { title: "Material vs. Ideal", tone: "cautionary", meaning: "Intense drive that can spark friction or rivalry; rewards ethical leadership over impulsive conflict." },
  19: { title: "Prince of Heaven", tone: "favorable", meaning: "One of the brightest numbers for honor, self-made success, and clear public recognition." },
  20: { title: "The Calling", tone: "balanced", meaning: "Sensitive, reflective vibration pointing toward purposeful pivots rather than purely material chase." },
  21: { title: "Crown of the Magi", tone: "favorable", meaning: "Advancement, broad elevation, and steady victory earned through persistence." },
  22: { title: "Illusion & Discernment", tone: "cautionary", meaning: "High idealism that requires practical reality-checks and careful vetting of advisors." },
  23: { title: "Royal Star of the Lion", tone: "favorable", meaning: "Classic number of career protection, adaptability, and timely support from mentors." },
  24: { title: "Love & Prosperity", tone: "favorable", meaning: "Harmonious energy attracting creative success, warmth, and reliable goodwill." },
  25: { title: "Earned Wisdom", tone: "balanced", meaning: "Early observation and trials sharpen judgment, leading to strong stability later in life." },
  26: { title: "Tested Alliances", tone: "cautionary", meaning: "Advises diligence in business partnerships and finances; thrives through independent accountability." },
  27: { title: "The Sceptre", tone: "favorable", meaning: "Creative authority, command, and solid rewards for trusting your own counsel." },
  28: { title: "Trust & Renewal", tone: "cautionary", meaning: "Strong capability that faces opposition if agreements are vague; favors thorough documentation." },
  29: { title: "Emotional Depth", tone: "cautionary", meaning: "High intuitive power tested by shifting loyalties; flourishes with emotional steadiness." },
  30: { title: "The Thinker", tone: "balanced", meaning: "Sharp, contemplative intellect that values originality and clarity over chasing status." },
  31: { title: "Solitary Vision", tone: "balanced", meaning: "Self-reliant, unconventional mind that excels independently rather than following crowds." },
  32: { title: "Magnetic Influence", tone: "favorable", meaning: "Strong public appeal, persuasion, and success when you hold steady to your own convictions." },
  33: { title: "Abundant Harmony", tone: "favorable", meaning: "Warmth, charisma, and prosperity cultivated through trusted personal and professional ties." },
  34: { title: "Forged Judgment", tone: "balanced", meaning: "Mirrors 25; disciplined effort through early friction builds deep expertise and respect." },
  35: { title: "Financial Vigilance", tone: "cautionary", meaning: "Mirrors 26; emphasizes structured money habits and avoiding hasty joint ventures." },
  36: { title: "Creative Command", tone: "favorable", meaning: "Bold execution, originality, and steady leadership recognition." },
  37: { title: "Royal Friendship", tone: "favorable", meaning: "Fortunate, cooperative vibration bringing harmony in relationships, partnerships, and public life." },
  38: { title: "Sensitive Balance", tone: "cautionary", meaning: "Deep receptivity that can swing emotionally; thrives with clear personal boundaries." },
  39: { title: "Reflective Mind", tone: "balanced", meaning: "Measured, philosophical outlook well-suited to research, writing, and advisory work." },
  40: { title: "Disciplined Solitude", tone: "balanced", meaning: "Methodical, self-contained energy; achieves durable results at a deliberate pace." },
  41: { title: "Strategic Charm", tone: "favorable", meaning: "Sharp wit, broad reach, and modern commercial appeal that opens doors." },
  42: { title: "Supportive Growth", tone: "favorable", meaning: "Steady material comfort, artistic poise, and meaningful backing from well-wishers." },
  43: { title: "Disruptive Shift", tone: "cautionary", meaning: "Intense turning points and sudden changes; rewards flexibility and long-term patience." },
  44: { title: "Heavy Responsibility", tone: "cautionary", meaning: "High-stakes material lessons; builds lasting strength strictly through discipline and planning." },
  45: { title: "Strategic Authority", tone: "favorable", meaning: "Determined leadership, clear willpower, and respected achievement through focused effort." },
  46: { title: "Earned Elevation", tone: "favorable", meaning: "Steady climb to prominence supported by both personal merit and strong networks." },
  47: { title: "Intuitive Testing", tone: "cautionary", meaning: "Sharp inner insight paired with emotional ups and downs; calls for grounded expectations." },
  48: { title: "Contemplative Drive", tone: "balanced", meaning: "Serious, idealistic energy suited to specialized expertise, mentorship, and strategy." },
  49: { title: "Independent Path", tone: "balanced", meaning: "Self-directed ambition that works best with clear milestones and autonomy." },
  50: { title: "Expressive Voice", tone: "favorable", meaning: "Confidence, persuasive communication, and versatile growth in public or business spheres." },
  51: { title: "Warrior's Momentum", tone: "favorable", meaning: "Bold drive and swift rise over competition; peaks when paired with diplomacy." },
  52: { title: "Navigating Delays", tone: "cautionary", meaning: "Requires patience and strategic timing when facing resistance or shifting circumstances." },
  53: { title: "Structured Leadership", tone: "favorable", meaning: "Practical ambition combining organizational rigor with steady career advancement." },
  54: { title: "Dynamic Prosperity", tone: "favorable", meaning: "Energetic momentum toward wealth, visibility, and decisive leadership." },
  55: { title: "High-Voltage Intellect", tone: "balanced", meaning: "Quick, ambitious mind with big potential when impulsive choices are kept in check." },
  56: { title: "Patient Progression", tone: "balanced", meaning: "Gradual, steady unfolding where quiet persistence outlasts early delays." },
  57: { title: "Fortunate Expansion", tone: "favorable", meaning: "Optimistic, expansive energy supporting learning, travel, and constructive alliances." },
  58: { title: "Focused Intensity", tone: "cautionary", meaning: "Strong drive for security and control; advises balance against overwork and rigidity." },
  59: { title: "Restless Catalyst", tone: "balanced", meaning: "Sharp, adaptable thinker facing frequent crossroads; shines once priorities are locked in." },
  60: { title: "Peaceful Abundance", tone: "favorable", meaning: "Refined, balanced vibration attracting comfort, harmony, and steady goodwill." },
  61: { title: "Earned Clarity", tone: "balanced", meaning: "Early introspection and effort mature into quiet authority and sound judgment." },
  62: { title: "Steady Builder", tone: "balanced", meaning: "Deliberate, methodical progress where consistent work compounds into lasting stability." },
  63: { title: "Generous Momentum", tone: "favorable", meaning: "Warm, fortunate, and ambitious energy; thrives when spending and enthusiasm stay measured." },
  64: { title: "Personal vs. Domestic", tone: "balanced", meaning: "Strong individuality that flourishes when career ambition stays harmonized with home life." },
  65: { title: "Diplomatic Success", tone: "favorable", meaning: "Cooperative charm, strong networking, and consistent material progress." },
  66: { title: "Abundant Grace", tone: "favorable", meaning: "Highly favorable vibration for prosperity, creativity, comfort, and public goodwill." },
  67: { title: "Methodical Mastery", tone: "balanced", meaning: "Rewards patience and structured planning; solidifies steadily over time." },
  68: { title: "Ethical Ambition", tone: "cautionary", meaning: "High material drive that demands transparent dealings and prudent risk management." },
  69: { title: "Balanced Fortune", tone: "favorable", meaning: "Protective, harmonious energy supporting reputation, relationships, and growth." },
  70: { title: "Refined Wisdom", tone: "favorable", meaning: "Blends material comfort with contemplative depth and philosophical clarity." },
  71: { title: "Strategic Execution", tone: "favorable", meaning: "Success driven by sharp foresight, clean systems, and disciplined follow-through." },
  72: { title: "Forged Resilience", tone: "balanced", meaning: "Early hurdles sharpen willpower into self-made authority and endurance." },
  73: { title: "Prosperous Recognition", tone: "favorable", meaning: "Fortunate blend of creativity, leadership, and steady financial expansion." },
  74: { title: "Patient Craft", tone: "balanced", meaning: "Quiet, reliable growth where steady discipline outperforms sudden sprints." },
  75: { title: "Guarded Ambition", tone: "cautionary", meaning: "Strong desire for recognition that succeeds best with realistic planning and humility." },
  76: { title: "Resilient Authority", tone: "favorable", meaning: "Grounded, determined strength suited to building enduring careers or organizations." },
  77: { title: "Depth Into Action", tone: "balanced", meaning: "Brilliant analytical insight that reaches full potential when overthinking turns into execution." },
  78: { title: "Karmic Endurance", tone: "cautionary", meaning: "Heavy responsibilities and steep tests that forge resilience through patience and integrity." },
  79: { title: "Visionary Growth", tone: "favorable", meaning: "Harmonious mix of intuition, leadership, and expanding long-term influence." },
  80: { title: "Spiritual Mastery", tone: "balanced", meaning: "Deep detachment paired with quiet endurance; oriented toward meaningful, higher work." },
  81: { title: "Independent Triumph", tone: "favorable", meaning: "Bold, self-directed drive earning authority through courage and conviction." },
  82: { title: "Balanced Initiative", tone: "balanced", meaning: "Diplomatic leadership combining emotional awareness with clear personal direction." },
  83: { title: "Cooperative Harmony", tone: "favorable", meaning: "Creative, approachable vibration that prospers through collaborative alliances." },
  84: { title: "Structured Expansion", tone: "balanced", meaning: "Disciplined optimism; steady growth built through clear organization and voice." },
  85: { title: "Agile Thinker", tone: "balanced", meaning: "Fast-moving, unconventional mind that adapts quickly to changing landscapes." },
  86: { title: "Material Discipline", tone: "balanced", meaning: "Strong focus on comfort and security; excels with mindful financial structure." },
  87: { title: "Thoughtful Charisma", tone: "favorable", meaning: "Pairs analytical depth with warmth, attracting loyal ties and quiet respect." },
  88: { title: "Karmic Powerhouse", tone: "balanced", meaning: "Intense Saturnian momentum; rewards ethics, persistence, and long-horizon vision." },
  89: { title: "Commanding Resilience", tone: "favorable", meaning: "Strong willpower and endurance capable of overcoming major resistance." },
  90: { title: "Broad Legacy", tone: "favorable", meaning: "Expansive, service-oriented outlook focused on lasting impact and completion." },
  91: { title: "Renewed Leadership", tone: "favorable", meaning: "Fresh cycles of clarity, authority, and well-earned public visibility." },
  92: { title: "Intuitive Grace", tone: "balanced", meaning: "Reflective, empathic energy that advances smoothly through patience and trust." },
  93: { title: "Creative Recognition", tone: "favorable", meaning: "Expressive, expansive vibration ideal for teaching, media, and mentorship." },
  94: { title: "Practical Reformer", tone: "balanced", meaning: "Grounded innovator turning bold concepts into workable structures." },
  95: { title: "Dynamic Reach", tone: "favorable", meaning: "Versatile, persuasive energy well-suited to commerce, communication, and growth." },
  96: { title: "Nurturing Prosperity", tone: "favorable", meaning: "Generous, harmonious vibration supporting home, reputation, and steady comfort." },
  97: { title: "Scholarly Insight", tone: "favorable", meaning: "Deep research capability, strategic clarity, and quiet authority." },
  98: { title: "Enduring Legacy", tone: "balanced", meaning: "Rewards strict ethics and discipline to convert intense effort into lasting wealth." },
  99: { title: "Universal Impact", tone: "favorable", meaning: "High-visibility, philanthropic energy centered on wisdom and broad contribution." },
  100: { title: "Sovereign Completion", tone: "favorable", meaning: "Powerful cycle of independence, clarity, and bold new beginnings." },
};

const planets: Record<number, { name: string; trait: string }> = {
  1: { name: "Sun (Surya)", trait: "Leadership & Authority" },
  2: { name: "Moon (Chandra)", trait: "Intuition & Sensitivity" },
  3: { name: "Jupiter (Guru)", trait: "Wisdom & Expansion" },
  4: { name: "Rahu", trait: "Innovation & Unconventional Path" },
  5: { name: "Mercury (Budha)", trait: "Communication & Balance" },
  6: { name: "Venus (Shukra)", trait: "Harmony, Luxury & Creativity" },
  7: { name: "Ketu", trait: "Research, Depth & Spirituality" },
  8: { name: "Saturn (Shani)", trait: "Discipline & Karmic Strength" },
  9: { name: "Mars (Mangal)", trait: "Courage & Determined Action" },
};

function reduce(num: number): number {
  while (num > 9) {
    num = num
      .toString()
      .split("")
      .reduce((a, b) => a + parseInt(b, 10), 0);
  }
  return num;
}

function getChaldeanSum(text: string): number {
  let sum = 0;
  for (const c of text.toUpperCase()) {
    if (chaldeanMap[c]) sum += chaldeanMap[c];
  }
  return sum;
}

function getCompoundInfo(num: number): CompoundInfo {
  if (compoundMeanings[num]) return compoundMeanings[num];
  const reduced = reduce(num);
  return {
    title: `Compound ${num} (${compoundMeanings[reduced].title})`,
    tone: compoundMeanings[reduced].tone,
    meaning: `Carries the amplified vibration of ${reduced}: ${compoundMeanings[reduced].meaning.toLowerCase()}`,
  };
}

function getCompoundEnergyScore(tone: CompoundTone): number {
  if (tone === "favorable") return 100;
  if (tone === "balanced") return 65;
  return 25;
}

function getRelationStatus(nameNum: number, baseNum: number) {
  const single = reduce(nameNum);
  const r = relation[baseNum];
  if (r.f.includes(single)) return { label: "Friendly", score: 100, type: "good" as const };
  if (r.e.includes(single)) return { label: "Challenging", score: 20, type: "low" as const };
  return { label: "Neutral", score: 60, type: "mid" as const };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(" ");
  let line = "";
  let currY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + " ";
    if (ctx.measureText(testLine).width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, currY);
      line = words[i] + " ";
      currY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), x, currY);
}

type WordBreakdown = {
  word: string;
  letters: { char: string; value: number }[];
  total: number;
  single: number;
};

type ResultData = {
  cleanName: string;
  dob: string;
  fullNum: number;
  singleNum: number;
  compound: CompoundInfo;
  compoundScore: number;
  root: number;
  destiny: number;
  mulankCheck: { label: string; score: number; type: "good" | "mid" | "low" };
  bhagyankCheck: { label: string; score: number; type: "good" | "mid" | "low" };
  overallRelationScore: number;
  overallLabel: string;
  finalScore: number;
  words: WordBreakdown[];
};

export default function NameChecker() {
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<ResultData | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [cardPreviewUrl, setCardPreviewUrl] = useState("");
  const [shareStatus, setShareStatus] = useState("");

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  function computeResult(targetName: string, targetDob: string) {
    const trimmed = targetName.trim();
    if (!trimmed || !targetDob) {
      setError("Please enter both your full name and date of birth.");
      return;
    }

    const fullNum = getChaldeanSum(trimmed);
    if (fullNum === 0) {
      setError("Please enter valid alphabetic characters in your name.");
      return;
    }

    setError("");
    setShareStatus("");

    const [year, month, day] = targetDob.split("-").map(Number);
    const root = reduce(day);
    const destiny = reduce(day + month + year);

    const mulankCheck = getRelationStatus(fullNum, root);
    const bhagyankCheck = getRelationStatus(fullNum, destiny);
    const overallRelationScore = Math.round((mulankCheck.score + bhagyankCheck.score) / 2);

    const compound = getCompoundInfo(fullNum);
    const compoundScore = getCompoundEnergyScore(compound.tone);
    const finalScore = Math.round(overallRelationScore * 0.65 + compoundScore * 0.35);

    const overallLabel =
      overallRelationScore >= 80
        ? "Strong Dual Alignment"
        : overallRelationScore >= 60
        ? "Moderate Alignment"
        : "Low Dual Alignment";

    const words: WordBreakdown[] = trimmed
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => {
        const letters = w
          .toUpperCase()
          .split("")
          .filter((c) => chaldeanMap[c])
          .map((char) => ({ char, value: chaldeanMap[char] }));
        const total = letters.reduce((acc, item) => acc + item.value, 0);
        return { word: w, letters, total, single: reduce(total) };
      })
      .filter((w) => w.letters.length > 0);

    setResult({
      cleanName: trimmed,
      dob: targetDob,
      fullNum,
      singleNum: reduce(fullNum),
      compound,
      compoundScore,
      root,
      destiny,
      mulankCheck,
      bhagyankCheck,
      overallRelationScore,
      overallLabel,
      finalScore,
      words,
    });
  }

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const qName = params.get("name");
    const qDob = params.get("dob");
    if (qName && qDob) {
      setName(qName);
      setDob(qDob);
      computeResult(qName, qDob);
    }
  }, []);

  function renderMaukshCard(data: ResultData): string | null {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const W = 1080;
    const H = 1350;
    canvas.width = W;
    canvas.height = H;

    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, "#fcf9f2");
    bgGrad.addColorStop(1, "#f3ead6");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "#d9c28e";
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, 44, 44, W - 88, H - 88, 36);
    ctx.stroke();

    ctx.strokeStyle = "#eadab5";
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, 58, 58, W - 116, H - 116, 28);
    ctx.stroke();

    ctx.fillStyle = "#b87d14";
    ctx.font = "700 22px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("MAUKSH  •  CHALDEAN NUMEROLOGY", W / 2, 132);

    ctx.fillStyle = "#29251f";
    ctx.font = "600 58px Georgia, 'Times New Roman', serif";
    ctx.fillText("Name Energy Card", W / 2, 206);

    ctx.fillStyle = "#fffdf9";
    drawRoundedRect(ctx, 100, 250, W - 200, 140, 24);
    ctx.fill();
    ctx.strokeStyle = "#e6d5ad";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#8a7f6d";
    ctx.font = "700 18px -apple-system, sans-serif";
    ctx.fillText("ANALYZED NAME", W / 2, 298);

    ctx.fillStyle = "#29251f";
    ctx.font = "700 46px Georgia, serif";
    ctx.fillText(data.cleanName, W / 2, 356);

    ctx.fillStyle = "#fffdf9";
    drawRoundedRect(ctx, 100, 424, W - 200, 290, 28);
    ctx.fill();
    ctx.strokeStyle = "#e6d5ad";
    ctx.lineWidth = 2;
    ctx.stroke();

    const toneColor =
      data.finalScore >= 80 ? "#2d6a4f" : data.finalScore >= 55 ? "#b87d14" : "#9b2c2c";

    ctx.textAlign = "left";
    ctx.fillStyle = "#8a7f6d";
    ctx.font = "700 18px -apple-system, sans-serif";
    ctx.fillText("ALIGNMENT SCORE", 146, 482);

    ctx.fillStyle = "#29251f";
    ctx.font = "700 92px Georgia, serif";
    ctx.fillText(`${data.finalScore}%`, 146, 578);

    ctx.fillStyle = "#fcf4e1";
    drawRoundedRect(ctx, W - 360, 466, 220, 134, 22);
    ctx.fill();
    ctx.strokeStyle = "#e6d5ad";
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#8a7038";
    ctx.font = "700 16px -apple-system, sans-serif";
    ctx.fillText("COMPOUND", W - 250, 506);

    ctx.fillStyle = "#b87d14";
    ctx.font = "700 56px Georgia, serif";
    ctx.fillText(`${data.fullNum}`, W - 250, 566);

    ctx.fillStyle = "#6b6356";
    ctx.font = "600 18px -apple-system, sans-serif";
    ctx.fillText(`Ruler ${data.singleNum} • ${data.compound.tone}`, W - 250, 592);

    drawRoundedRect(ctx, 146, 636, W - 292, 18, 9);
    ctx.fillStyle = "#efe7d6";
    ctx.fill();

    const fillWidth = Math.max(24, ((W - 292) * data.finalScore) / 100);
    drawRoundedRect(ctx, 146, 636, fillWidth, 18, 9);
    ctx.fillStyle = toneColor;
    ctx.fill();

    ctx.textAlign = "left";
    ctx.fillStyle = "#554d40";
    ctx.font = "600 21px -apple-system, sans-serif";
    ctx.fillText(
      `Mulank + Bhagyank Avg: ${data.overallRelationScore}%   |   Compound Energy: ${data.compoundScore}%`,
      146,
      690
    );

    const boxes = [
      {
        label: "1. MULANK",
        value: `${data.root}`,
        sub: `${data.mulankCheck.label} (${data.mulankCheck.score}%)`,
      },
      {
        label: "2. BHAGYANK",
        value: `${data.destiny}`,
        sub: `${data.bhagyankCheck.label} (${data.bhagyankCheck.score}%)`,
      },
      {
        label: "3. OVERALL",
        value: `${data.overallRelationScore}%`,
        sub: data.overallLabel,
      },
    ];

    const boxW = (W - 240) / 3;
    boxes.forEach((b, i) => {
      const bx = 100 + i * (boxW + 20);
      ctx.fillStyle = "#fffdf9";
      drawRoundedRect(ctx, bx, 744, boxW, 200, 22);
      ctx.fill();
      ctx.strokeStyle = "#e6d5ad";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = "#8a7f6d";
      ctx.font = "700 16px -apple-system, sans-serif";
      ctx.fillText(b.label, bx + boxW / 2, 792);

      ctx.fillStyle = "#29251f";
      ctx.font = "700 54px Georgia, serif";
      ctx.fillText(b.value, bx + boxW / 2, 862);

      ctx.fillStyle = "#b87d14";
      ctx.font = "600 18px -apple-system, sans-serif";
      ctx.fillText(b.sub, bx + boxW / 2, 912);
    });

    ctx.fillStyle = "#fffdf9";
    drawRoundedRect(ctx, 100, 974, W - 200, 210, 24);
    ctx.fill();
    ctx.strokeStyle = "#e6d5ad";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#b87d14";
    drawRoundedRect(ctx, 100, 974, 10, 210, 4);
    ctx.fill();

    ctx.textAlign = "left";
    ctx.fillStyle = "#29251f";
    ctx.font = "700 24px Georgia, serif";
    ctx.fillText(`Compound ${data.fullNum} — ${data.compound.title}`, 140, 1028);

    ctx.fillStyle = "#4d4539";
    ctx.font = "400 25px -apple-system, sans-serif";
    wrapCanvasText(ctx, data.compound.meaning, 140, 1076, W - 270, 36);

    ctx.textAlign = "center";
    ctx.fillStyle = "#756b5d";
    ctx.font = "600 20px -apple-system, sans-serif";
    ctx.fillText("mauksh.in  •  theastrobhaiya.com", W / 2, 1254);

    return canvas.toDataURL("image/png");
  }

  function openShareCard() {
    if (!result) return;
    const url = renderMaukshCard(result);
    if (url) setCardPreviewUrl(url);
    setShareStatus("");
    setShareOpen(true);
  }

  async function downloadCard() {
    if (!result) return;
    const url = cardPreviewUrl || renderMaukshCard(result);
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = `mauksh-name-energy-${result.cleanName.toLowerCase().replace(/\s+/g, "-")}.png`;
    a.click();
    setShareStatus("Mauksh card downloaded.");
  }

  async function shareCardImage() {
    if (!result || typeof navigator === "undefined") return;
    const canvas = canvasRef.current;
    if (!canvas || !canvas.toBlob) {
      await downloadCard();
      return;
    }

    canvas.toBlob(async (blob) => {
      if (!blob) {
        await downloadCard();
        return;
      }
      const file = new File(
        [blob],
        `mauksh-name-energy-${result.cleanName.toLowerCase().replace(/\s+/g, "-")}.png`,
        { type: "image/png" }
      );

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            title: `Mauksh Name Energy — ${result.cleanName}`,
            text: `${result.cleanName} scored ${result.finalScore}% alignment (Compound ${result.fullNum}).`,
            files: [file],
          });
          setShareStatus("Card shared.");
          return;
        } catch {
          // Fallback to download
        }
      }
      await downloadCard();
    }, "image/png");
  }

  function getShareUrl() {
    if (typeof window === "undefined") return "https://mauksh.in";
    const url = new URL(window.location.href);
    if (result) {
      url.searchParams.set("name", result.cleanName);
      url.searchParams.set("dob", result.dob);
    }
    return url.toString();
  }

  function getShareSummary() {
    if (!result) return "";
    return [
      `Mauksh Chaldean Name Energy — ${result.cleanName}`,
      `Alignment Score: ${result.finalScore}%`,
      `Compound: ${result.fullNum} (${result.compound.title})`,
      `Mulank (${result.root}): ${result.mulankCheck.label} (${result.mulankCheck.score}%)`,
      `Bhagyank (${result.destiny}): ${result.bhagyankCheck.label} (${result.bhagyankCheck.score}%)`,
      `Overall Check: ${result.overallRelationScore}% (${result.overallLabel})`,
      getShareUrl(),
    ].join("\n");
  }

  async function copyText(text: string, label: string) {
    if (typeof navigator === "undefined") return;
    try {
      await navigator.clipboard.writeText(text);
      setShareStatus(label);
    } catch {
      setShareStatus("Copy failed.");
    }
  }

  function shareWhatsApp() {
    if (!result) return;
    const encoded = encodeURIComponent(getShareSummary());
    window.open(`https://wa.me/?text=${encoded}`, "_blank", "noopener,noreferrer");
  }

  function getScoreMeta(score: number) {
    if (score >= 80) {
      return { label: "Highly Aligned", color: "#2d6a4f", bg: "#e9f5ef", border: "#b7dfc9" };
    }
    if (score >= 55) {
      return { label: "Balanced Energy", color: "#b87d14", bg: "#fdf5e4", border: "#e6d5ad" };
    }
    return { label: "Needs Attention", color: "#9b2c2c", bg: "#fdf0f0", border: "#f0caca" };
  }

  const scoreMeta = result ? getScoreMeta(result.finalScore) : null;

  return (
    <main className="page">
      <canvas ref={canvasRef} className="hidden-canvas" />

      <section className="hero">
        <div className="eyebrow">CHALDEAN NUMEROLOGY ANALYSIS</div>
        <h1>Check Your Name Energy</h1>
        <p>
          Verify name alignment through Mulank and Bhagyank, check overall
          harmony, and score your compound number energy.
        </p>
      </section>

      <section className="checker-section">
        <div className="checker-card">
          <div className="form-grid">
            <div className="field">
              <label htmlFor="nameInput">FULL NAME</label>
              <input
                id="nameInput"
                type="text"
                value={name}
                placeholder="e.g. Shivam Bansal"
                onChange={(e) => {
                  setName(e.target.value);
                  setError("");
                  setResult(null);
                  setShareOpen(false);
                }}
              />
            </div>

            <div className="field">
              <label htmlFor="dobInput">DATE OF BIRTH</label>
              <div className="dob-card">
                <input
                  id="dobInput"
                  type="date"
                  value={dob}
                  max="2099-12-31"
                  onChange={(e) => {
                    setDob(e.target.value);
                    setError("");
                    setResult(null);
                    setShareOpen(false);
                  }}
                />
                <span className="dob-hint">
                  {dob ? "DOB selected" : "DD / MM / YYYY"}
                </span>
              </div>
            </div>
          </div>

          {error && <p className="error-msg">{error}</p>}

          <button type="button" className="primary-btn" onClick={() => computeResult(name, dob)}>
            Reveal My Name Analysis
          </button>

          <p className="privacy-note">
            100% browser-side calculation. Your details are never stored.
          </p>
        </div>

        {result && scoreMeta && (
          <div className="result-wrapper">
            <div className="result-card">
              <div className="alignment-top">
                <div>
                  <span className="kicker">
                    ALIGNMENT SCORE FOR {result.cleanName.toUpperCase()}
                  </span>
                  <div className="score-line">
                    <strong>{result.finalScore}%</strong>
                    <span
                      className="status-pill"
                      style={{
                        color: scoreMeta.color,
                        background: scoreMeta.bg,
                        borderColor: scoreMeta.border,
                      }}
                    >
                      {scoreMeta.label}
                    </span>
                  </div>
                </div>

                <div className="top-right-actions">
                  <div className="compound-badge">
                    <span>Compound</span>
                    <strong>{result.fullNum}</strong>
                    <small>→ {result.singleNum}</small>
                  </div>
                  <button type="button" className="card-share-trigger" onClick={openShareCard}>
                    Share Card
                  </button>
                </div>
              </div>

              <div className="meter-track">
                <div
                  className="meter-fill"
                  style={{
                    width: `${result.finalScore}%`,
                    background: scoreMeta.color,
                  }}
                />
              </div>

              <div className="formula-strip">
                <span>
                  Mulank + Bhagyank Avg: <strong>{result.overallRelationScore}%</strong> (65%)
                </span>
                <span>
                  Compound Energy: <strong>{result.compoundScore}%</strong> (35%)
                </span>
              </div>

              <div className={`meaning-box ${result.compound.tone}`}>
                <div className="meaning-header">
                  <span className="meaning-title">
                    Compound {result.fullNum} — {result.compound.title}
                  </span>
                  <span className={`tone-tag ${result.compound.tone}`}>
                    {result.compound.tone}
                  </span>
                </div>
                <p>{result.compound.meaning}</p>
              </div>
            </div>

            {shareOpen && (
              <div className="share-modal-card">
                <div className="share-modal-head">
                  <div>
                    <span className="kicker">MAUKSH SHAREABLE IMAGE CARD</span>
                    <h2>Preview & Share</h2>
                  </div>
                  <button
                    type="button"
                    className="close-btn"
                    onClick={() => setShareOpen(false)}
                  >
                    Close
                  </button>
                </div>

                <div className="share-layout">
                  {cardPreviewUrl && (
                    <img
                      src={cardPreviewUrl}
                      alt={`Mauksh Name Energy Card for ${result.cleanName}`}
                      className="preview-img"
                    />
                  )}

                  <div className="share-actions-col">
                    <button type="button" className="primary-btn" onClick={shareCardImage}>
                      Share Image Card
                    </button>
                    <button type="button" className="outline-btn" onClick={downloadCard}>
                      Download PNG (1080×1350)
                    </button>
                    <button type="button" className="outline-btn" onClick={shareWhatsApp}>
                      Share on WhatsApp
                    </button>
                    <button
                      type="button"
                      className="outline-btn"
                      onClick={() => copyText(getShareSummary(), "Summary copied.")}
                    >
                      Copy Text Summary
                    </button>
                    <button
                      type="button"
                      className="outline-btn"
                      onClick={() => copyText(getShareUrl(), "Shareable link copied.")}
                    >
                      Copy Link
                    </button>

                    {shareStatus && <p className="share-feedback">{shareStatus}</p>}
                  </div>
                </div>
              </div>
            )}

            <div className="stats-grid">
              <div className="stat-card">
                <span className="stat-label">1. MULANK CHECK</span>
                <strong className="stat-value">{result.root}</strong>
                <span className="stat-sub">{planets[result.root]?.name}</span>
                <span className={`compat-pill ${result.mulankCheck.type}`}>
                  {result.mulankCheck.label} ({result.mulankCheck.score}%)
                </span>
              </div>

              <div className="stat-card">
                <span className="stat-label">2. BHAGYANK CHECK</span>
                <strong className="stat-value">{result.destiny}</strong>
                <span className="stat-sub">{planets[result.destiny]?.name}</span>
                <span className={`compat-pill ${result.bhagyankCheck.type}`}>
                  {result.bhagyankCheck.label} ({result.bhagyankCheck.score}%)
                </span>
              </div>

              <div className="stat-card">
                <span className="stat-label">3. OVERALL CHECK</span>
                <strong className="stat-value">{result.overallRelationScore}%</strong>
                <span className="stat-sub">{result.overallLabel}</span>
                <span className="stat-trait">
                  Name ruler {result.singleNum} ({planets[result.singleNum]?.name})
                </span>
              </div>
            </div>

            <div className="result-card">
              <div className="section-head">
                <h2>Chaldean Letter Breakdown</h2>
                <span>Total: {result.fullNum}</span>
              </div>

              <div className="words-list">
                {result.words.map((item, idx) => (
                  <div className="word-group" key={`${item.word}-${idx}`}>
                    <div className="word-meta">
                      <strong>{item.word}</strong>
                      <span>
                        Sum: {item.total} ({item.single})
                      </span>
                    </div>
                    <div className="tiles-row">
                      {item.letters.map((l, i) => (
                        <div className="letter-tile" key={`${l.char}-${i}`}>
                          <span className="tile-char">{l.char}</span>
                          <span className="tile-val">{l.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {result.finalScore < 55 && (
              <div className="guidance-box">
                <div>
                  <strong>Want a deeper review of this alignment?</strong>
                  <p>
                    This score reflects Chaldean compound energy alongside Mulank
                    and Bhagyank compatibility. A full consultation also reviews
                    planetary dignity and Dasha timing.
                  </p>
                </div>
                <a
                  href="https://theastrobhaiya.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cta-link"
                >
                  Book a Consultation →
                </a>
              </div>
            )}
          </div>
        )}

        <div className="description">
          <p className="disclaimer">
            This checker evaluates Chaldean compound energy and alignment through
            Mulank, Bhagyank, and overall relation. It does not replace a full
            chart analysis.
          </p>
        </div>
      </section>

      <style jsx>{`
        .hidden-canvas {
          display: none;
        }

        .page {
          min-height: 100vh;
          background: #fcf9f2;
          color: #29251f;
          padding-bottom: 90px;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }

        .hero {
          max-width: 820px;
          margin: 0 auto;
          padding: 64px 24px 36px;
          text-align: center;
        }

        .eyebrow {
          color: #b87d14;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 2.5px;
          margin-bottom: 14px;
        }

        .hero h1 {
          margin: 0;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(36px, 6vw, 56px);
          line-height: 1.08;
          font-weight: 600;
          letter-spacing: -1.5px;
        }

        .hero p {
          max-width: 600px;
          margin: 14px auto 0;
          color: #6b6356;
          font-size: 15px;
          line-height: 1.6;
        }

        .checker-section {
          max-width: 800px;
          margin: 0 auto;
          padding: 0 20px;
        }

        .checker-card {
          padding: 24px;
          background: #fffdf9;
          border: 1px solid #e6d5ad;
          border-radius: 18px;
          box-shadow: 0 10px 30px rgba(120, 85, 30, 0.06);
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1.3fr 1fr;
          gap: 16px;
          margin-bottom: 18px;
        }

        .field label {
          display: block;
          margin-bottom: 8px;
          color: #756b5d;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1.3px;
        }

        .field input {
          box-sizing: border-box;
          width: 100%;
          height: 50px;
          padding: 0 14px;
          border: 1px solid #dfd3bd;
          border-radius: 12px;
          background: #fff;
          color: #29251f;
          font-size: 14px;
          outline: none;
        }

        .field input:focus {
          border-color: #b87d14;
          box-shadow: 0 0 0 3px rgba(184, 125, 20, 0.12);
        }

        .dob-card {
          position: relative;
          display: flex;
          align-items: center;
          height: 50px;
          padding: 0 14px;
          background: #fffdf9;
          border: 1px solid #dfd3bd;
          border-radius: 12px;
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
        }

        .dob-card:focus-within {
          border-color: #b87d14;
          box-shadow: 0 0 0 3px rgba(184, 125, 20, 0.12);
        }

        .dob-card input[type="date"] {
          flex: 1;
          width: 100%;
          height: 100%;
          padding: 0 34px 0 0;
          border: none;
          border-radius: 0;
          background: transparent;
          color: #29251f;
          font-size: 14px;
          outline: none;
          box-shadow: none;
          color-scheme: light;
          cursor: pointer;
        }

        .dob-card input[type="date"]:focus {
          border-color: transparent;
          box-shadow: none;
        }

        .dob-card input[type="date"]::-webkit-calendar-picker-indicator {
          position: absolute;
          right: 12px;
          width: 18px;
          height: 18px;
          opacity: 0.65;
          cursor: pointer;
        }

        .dob-card input[type="date"]::-webkit-datetime-edit-fields-wrapper {
          padding: 0;
        }

        .dob-hint {
          position: absolute;
          right: 40px;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.6px;
          color: #8a7f6d;
          pointer-events: none;
          white-space: nowrap;
        }

        .error-msg {
          margin: 0 0 14px;
          padding: 10px 14px;
          background: #fdf0f0;
          border: 1px solid #f0caca;
          border-radius: 10px;
          color: #9b2c2c;
          font-size: 13px;
        }

        .primary-btn {
          width: 100%;
          height: 48px;
          border: none;
          border-radius: 12px;
          background: #29251f;
          color: #fcf9f2;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }

        .primary-btn:hover {
          background: #3d362c;
        }

        .privacy-note {
          margin: 12px 0 0;
          text-align: center;
          font-size: 11px;
          color: #8a7f6d;
        }

        .result-wrapper {
          margin-top: 26px;
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .result-card,
        .share-modal-card {
          padding: 24px;
          background: #fffdf9;
          border: 1px solid #e6d5ad;
          border-radius: 18px;
          box-shadow: 0 8px 24px rgba(120, 85, 30, 0.05);
        }

        .alignment-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 16px;
        }

        .kicker {
          display: block;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1.4px;
          color: #8a7f6d;
          margin-bottom: 6px;
        }

        .score-line {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .score-line strong {
          font-family: Georgia, serif;
          font-size: 40px;
          line-height: 1;
        }

        .status-pill {
          padding: 5px 12px;
          border-radius: 999px;
          border: 1px solid;
          font-size: 12px;
          font-weight: 600;
        }

        .top-right-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .compound-badge {
          min-width: 84px;
          padding: 10px 14px;
          text-align: center;
          background: #fcf4e1;
          border: 1px solid #e6d5ad;
          border-radius: 14px;
        }

        .compound-badge span {
          display: block;
          font-size: 10px;
          font-weight: 700;
          color: #8a7038;
          text-transform: uppercase;
        }

        .compound-badge strong {
          display: block;
          font-size: 26px;
          line-height: 1.15;
          color: #b87d14;
        }

        .compound-badge small {
          font-size: 11px;
          color: #756b5d;
          font-weight: 600;
        }

        .card-share-trigger {
          padding: 12px 16px;
          border-radius: 12px;
          border: 1px solid #e6d5ad;
          background: #fcf4e1;
          color: #29251f;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
        }

        .card-share-trigger:hover {
          background: #f6e8c6;
          border-color: #b87d14;
        }

        .meter-track {
          margin-top: 18px;
          width: 100%;
          height: 10px;
          background: #efe7d6;
          border-radius: 999px;
          overflow: hidden;
        }

        .meter-fill {
          height: 100%;
          border-radius: 999px;
          transition: width 0.45s ease;
        }

        .formula-strip {
          margin-top: 12px;
          display: flex;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
          font-size: 12px;
          color: #6b6356;
        }

        .meaning-box {
          margin-top: 16px;
          padding: 14px 16px;
          background: #fcf9f2;
          border-left: 3px solid #b87d14;
          border-radius: 0 10px 10px 0;
        }

        .meaning-box.favorable {
          border-left-color: #2d6a4f;
        }

        .meaning-box.cautionary {
          border-left-color: #9b2c2c;
        }

        .meaning-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          margin-bottom: 5px;
        }

        .meaning-title {
          font-size: 12px;
          font-weight: 700;
          color: #29251f;
        }

        .tone-tag {
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.6px;
          padding: 2px 8px;
          border-radius: 999px;
        }

        .tone-tag.favorable {
          background: #e9f5ef;
          color: #2d6a4f;
        }

        .tone-tag.balanced {
          background: #fdf5e4;
          color: #b87d14;
        }

        .tone-tag.cautionary {
          background: #fdf0f0;
          color: #9b2c2c;
        }

        .meaning-box p {
          margin: 0;
          font-size: 13.5px;
          color: #3d362c;
          line-height: 1.55;
        }

        .share-modal-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .share-modal-head h2 {
          margin: 0;
          font-family: Georgia, serif;
          font-size: 20px;
        }

        .close-btn {
          padding: 7px 12px;
          border-radius: 9px;
          border: 1px solid #dfd3bd;
          background: #fcf9f2;
          color: #29251f;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }

        .share-layout {
          display: grid;
          grid-template-columns: 1.15fr 0.85fr;
          gap: 20px;
          align-items: start;
        }

        .preview-img {
          width: 100%;
          border-radius: 14px;
          border: 1px solid #e6d5ad;
          display: block;
        }

        .share-actions-col {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .outline-btn {
          width: 100%;
          height: 44px;
          border-radius: 12px;
          border: 1px solid #dfd3bd;
          background: #fcf9f2;
          color: #29251f;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }

        .outline-btn:hover {
          border-color: #b87d14;
          background: #fdf5e4;
        }

        .share-feedback {
          margin: 4px 0 0;
          font-size: 12px;
          font-weight: 600;
          color: #2d6a4f;
          text-align: center;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 14px;
        }

        .stat-card {
          padding: 18px;
          background: #fffdf9;
          border: 1px solid #e6d5ad;
          border-radius: 16px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .stat-label {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 1.2px;
          color: #8a7f6d;
        }

        .stat-value {
          font-family: Georgia, serif;
          font-size: 32px;
          margin: 6px 0 4px;
        }

        .stat-sub {
          font-size: 12px;
          font-weight: 600;
          color: #b87d14;
          margin-bottom: 8px;
        }

        .stat-trait {
          font-size: 11px;
          color: #6b6356;
          line-height: 1.4;
        }

        .compat-pill {
          font-size: 11px;
          font-weight: 600;
          padding: 4px 10px;
          border-radius: 999px;
        }

        .compat-pill.good {
          background: #e9f5ef;
          color: #2d6a4f;
        }

        .compat-pill.mid {
          background: #fdf5e4;
          color: #b87d14;
        }

        .compat-pill.low {
          background: #fdf0f0;
          color: #9b2c2c;
        }

        .section-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          margin-bottom: 14px;
          padding-bottom: 12px;
          border-bottom: 1px solid #efe7d6;
        }

        .section-head h2 {
          margin: 0;
          font-family: Georgia, serif;
          font-size: 19px;
        }

        .section-head span {
          font-size: 12px;
          font-weight: 700;
          color: #b87d14;
        }

        .words-list {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .word-meta {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
          font-size: 13px;
        }

        .word-meta span {
          color: #756b5d;
          font-size: 12px;
        }

        .tiles-row {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .letter-tile {
          width: 40px;
          padding: 6px 0;
          background: #fcf9f2;
          border: 1px solid #e6d5ad;
          border-radius: 10px;
          text-align: center;
        }

        .tile-char {
          display: block;
          font-size: 14px;
          font-weight: 700;
        }

        .tile-val {
          display: block;
          margin-top: 2px;
          font-size: 11px;
          font-weight: 600;
          color: #b87d14;
        }

        .guidance-box {
          padding: 20px;
          background: #fcf4e1;
          border: 1px solid #e6d5ad;
          border-radius: 16px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
        }

        .guidance-box strong {
          display: block;
          font-size: 14px;
          margin-bottom: 4px;
        }

        .guidance-box p {
          margin: 0;
          font-size: 13px;
          color: #5f5648;
          max-width: 480px;
          line-height: 1.5;
        }

        .cta-link {
          display: inline-block;
          padding: 10px 16px;
          background: #29251f;
          color: #fcf9f2;
          text-decoration: none;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 600;
        }

        .description {
          margin-top: 28px;
        }

        .disclaimer {
          padding: 13px 15px;
          background: #f5efe2;
          border: 1px solid #e6d5ad;
          border-radius: 11px;
          color: #6b6356;
          font-size: 12px;
        }

        @media (max-width: 720px) {
          .share-layout {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 640px) {
          .dob-hint {
            display: none;
          }

          .form-grid,
          .stats-grid {
            grid-template-columns: 1fr;
          }

          .alignment-top,
          .top-right-actions {
            flex-direction: column;
            align-items: flex-start;
          }

          .result-card,
          .checker-card,
          .share-modal-card {
            padding: 18px;
          }
        }
      `}</style>
    </main>
  );
}