"use client";

import { useState } from "react";

const map: Record<string, number> = {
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

const meanings: Record<number, string> = {
  10: "A powerful number of success and new beginnings.",
  11: "A difficult number associated with betrayal.",
  12: "Represents sacrifice and suffering.",
  13: "A number of transformation.",
  14: "Associated with instability.",
  15: "A magnetic number.",
  16: "A warning number.",
  17: "One of the most powerful numbers.",
  18: "Associated with conflicts.",
  19: "A highly fortunate number.",
  20: "A sensitive number.",
  21: "A number of success.",
  22: "An unlucky number.",
  23: "One of the luckiest numbers.",
  24: "A very favorable number.",
  25: "Success comes after struggle.",
  26: "A warning number.",
  27: "A strong number.",
  28: "Indicates opposition.",
  29: "A highly emotional number.",
  30: "A neutral number.",
  31: "A number of isolation.",
  32: "A very powerful number.",
  33: "Brings success through relationships.",
  34: "Success after struggle.",
  35: "Indicates financial instability.",
  36: "A strong number.",
  37: "A lucky number.",
  38: "Emotional imbalance.",
  39: "Neutral number.",
  40: "Isolation and delays.",
  41: "A number of success.",
  42: "Success through partnerships.",
  43: "A difficult number.",
  44: "Financial problems.",
  45: "A powerful number.",
  46: "Success comes through support.",
  47: "Emotional instability.",
  48: "Neutral number.",
  49: "Independent path.",
  50: "Confidence and communication.",
  51: "Victory over enemies.",
  52: "Struggles and delays.",
  53: "A positive number.",
  54: "Prosperity and wealth.",
  55: "Wrong decisions.",
  56: "Delayed success.",
  57: "A lucky number.",
  58: "Emotional imbalance.",
  59: "Problems and challenges.",
  60: "A lucky number.",
  61: "Initial struggles.",
  62: "Hard work leads to results.",
  63: "Lucky but overspending.",
  64: "Family issues.",
  65: "Material success.",
  66: "One of the luckiest numbers.",
  67: "Delayed success.",
  68: "A difficult number.",
  69: "A very positive number.",
  70: "Luxury and comfort.",
  71: "Success through planning.",
  72: "Struggles in early life.",
  73: "Prosperity.",
  74: "Success with patience.",
  75: "Unlucky number.",
  76: "A very strong number.",
  77: "Struggles in execution.",
  78: "Heavy obstacles.",
  79: "Success and growth.",
  80: "Spiritual number.",
};

const relation: Record<
  number,
  {
    f: number[];
    n: number[];
    e: number[];
  }
> = {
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

function reduce(num: number) {
  while (num > 9) {
    num = num
      .toString()
      .split("")
      .reduce((a, b) => a + parseInt(b, 10), 0);
  }
  return num;
}

function getNumber(name: string) {
  let sum = 0;
  const upper = name.toUpperCase();
  for (const c of upper) {
    if (map[c]) {
      sum += map[c];
    }
  }
  return sum;
}

function getRelationStatus(nameNum: number, root: number) {
  const single = reduce(nameNum);
  const r = relation[root];

  if (r.f.includes(single)) return { label: "Friendly", score: 100, type: "good" as const };
  if (r.e.includes(single)) return { label: "Challenging", score: 20, type: "low" as const };
  return { label: "Neutral", score: 60, type: "mid" as const };
}

type WordBreakdown = {
  word: string;
  letters: { char: string; value: number }[];
  total: number;
  single: number;
};

type ResultData = {
  cleanName: string;
  fullNum: number;
  singleNum: number;
  root: number;
  destiny: number;
  rootStatus: { label: string; score: number; type: "good" | "mid" | "low" };
  destinyStatus: { label: string; score: number; type: "good" | "mid" | "low" };
  finalScore: number;
  words: WordBreakdown[];
};

export default function NameChecker() {
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<ResultData | null>(null);

  function calculateAll() {
    const trimmed = name.trim();
    if (!trimmed || !dob) {
      setError("Please enter both your full name and date of birth.");
      return;
    }

    const fullNum = getNumber(trimmed);
    if (fullNum === 0) {
      setError("Please enter valid alphabetic characters in your name.");
      return;
    }

    setError("");

    const [year, month, day] = dob.split("-").map(Number);
    const root = reduce(day);
    const destiny = reduce(day + month + year);

    const rootStatus = getRelationStatus(fullNum, root);
    const destinyStatus = getRelationStatus(fullNum, destiny);
    const finalScore = Math.round((rootStatus.score + destinyStatus.score) / 2);

    const words: WordBreakdown[] = trimmed
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => {
        const letters = w
          .toUpperCase()
          .split("")
          .filter((c) => map[c])
          .map((char) => ({ char, value: map[char] }));
        const total = letters.reduce((acc, item) => acc + item.value, 0);
        return {
          word: w,
          letters,
          total,
          single: reduce(total),
        };
      })
      .filter((w) => w.letters.length > 0);

    setResult({
      cleanName: trimmed,
      fullNum,
      singleNum: reduce(fullNum),
      root,
      destiny,
      rootStatus,
      destinyStatus,
      finalScore,
      words,
    });
  }

  function getScoreMeta(score: number) {
    if (score >= 80) return { label: "Highly Aligned", color: "#2d6a4f", bg: "#e9f5ef", border: "#b7dfc9" };
    if (score >= 50) return { label: "Balanced Energy", color: "#b87d14", bg: "#fdf5e4", border: "#e6d5ad" };
    return { label: "Needs Alignment", color: "#9b2c2c", bg: "#fdf0f0", border: "#f0caca" };
  }

  const scoreMeta = result ? getScoreMeta(result.finalScore) : null;

  return (
    <main className="page">
      <section className="hero">
        <div className="eyebrow">CHALDEAN NUMEROLOGY ANALYSIS</div>
        <h1>Check Your Name Energy</h1>
        <p>
          Explore your compound name number, letter-by-letter vibration, and how
          it harmonizes with your Mulank and Bhagyank.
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
                }}
              />
            </div>

            <div className="field">
              <label htmlFor="dobInput">DATE OF BIRTH</label>
              <div className="date-input-wrap">
                <input
                  id="dobInput"
                  type="date"
                  value={dob}
                  onChange={(e) => {
                    setDob(e.target.value);
                    setError("");
                    setResult(null);
                  }}
                />
              </div>
            </div>
          </div>

          {error && <p className="error-msg">{error}</p>}

          <button type="button" className="primary-btn" onClick={calculateAll}>
            Reveal My Name Analysis
          </button>

          <p className="privacy-note">
            100% browser-side calculation. Your details are never stored.
          </p>
        </div>

        {result && scoreMeta && (
          <div className="result-wrapper">
            {/* Top Alignment Summary */}
            <div className="result-card alignment-hero">
              <div className="alignment-top">
                <div>
                  <span className="kicker">OVERALL ALIGNMENT FOR {result.cleanName.toUpperCase()}</span>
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

                <div className="compound-badge">
                  <span>Compound</span>
                  <strong>{result.fullNum}</strong>
                  <small>→ {result.singleNum}</small>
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

              <div className="meaning-box">
                <span className="meaning-title">Compound {result.fullNum} Meaning</span>
                <p>{meanings[result.fullNum] || "A balanced compound number carrying neutral vibration."}</p>
              </div>
            </div>

            {/* 3-Card Number Breakdown */}
            <div className="stats-grid">
              <div className="stat-card">
                <span className="stat-label">NAME RULER</span>
                <strong className="stat-value">{result.singleNum}</strong>
                <span className="stat-sub">{planets[result.singleNum]?.name}</span>
                <span className="stat-trait">{planets[result.singleNum]?.trait}</span>
              </div>

              <div className="stat-card">
                <span className="stat-label">ROOT (MULANK)</span>
                <strong className="stat-value">{result.root}</strong>
                <span className="stat-sub">{planets[result.root]?.name}</span>
                <span className={`compat-pill ${result.rootStatus.type}`}>
                  {result.rootStatus.label} ({result.rootStatus.score}%)
                </span>
              </div>

              <div className="stat-card">
                <span className="stat-label">DESTINY (BHAGYANK)</span>
                <strong className="stat-value">{result.destiny}</strong>
                <span className="stat-sub">{planets[result.destiny]?.name}</span>
                <span className={`compat-pill ${result.destinyStatus.type}`}>
                  {result.destinyStatus.label} ({result.destinyStatus.score}%)
                </span>
              </div>
            </div>

            {/* Letter-by-Letter Chaldean Breakdown */}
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

            {/* Gentle Guidance CTA */}
            {result.finalScore < 50 && (
              <div className="guidance-box">
                <div>
                  <strong>Want a deeper look at your name spelling?</strong>
                  <p>
                    This score reflects basic Chaldean compatibility with your birth
                    numbers. A full chart review also considers planetary dignity,
                    Dasha periods, and phonetic balance before any change is made.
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
          <p>
            The Chaldean system assigns numerical vibrations from 1 to 8 based on
            sound and energy rather than alphabetical order. Understanding your
            compound name number highlights the themes your name projects in
            communication, work, and daily life.
          </p>

          <p className="disclaimer">
            This tool shows basic Chaldean name alignment with your Mulank and
            Bhagyank. It is meant for self-awareness and does not replace a full
            Vedic chart analysis.
          </p>
        </div>
      </section>

      <style jsx>{`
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
          color: #29251f;
        }

        .hero p {
          max-width: 580px;
          margin: 14px auto 0;
          color: #6b6356;
          font-size: 15px;
          line-height: 1.6;
        }

        .checker-section {
          max-width: 780px;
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
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
        }

        .field input::placeholder {
          color: #b0a695;
        }

        .field input:focus {
          border-color: #b87d14;
          box-shadow: 0 0 0 3px rgba(184, 125, 20, 0.12);
        }

        .date-input-wrap {
          position: relative;
        }

        .field input[type="date"] {
          appearance: none;
          -webkit-appearance: none;
          cursor: pointer;
        }

        .error-msg {
          margin: 0 0 14px;
          padding: 10px 14px;
          background: #fdf0f0;
          border: 1px solid #f0caca;
          border-radius: 10px;
          color: #9b2c2c;
          font-size: 13px;
          font-weight: 500;
        }

        .primary-btn {
          width: 100%;
          height: 50px;
          border: none;
          border-radius: 12px;
          background: #29251f;
          color: #fcf9f2;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: transform 0.15s ease, background 0.15s ease;
        }

        .primary-btn:hover {
          background: #3d362c;
          transform: translateY(-1px);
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

        .result-card {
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
          color: #29251f;
        }

        .status-pill {
          padding: 5px 12px;
          border-radius: 999px;
          border: 1px solid;
          font-size: 12px;
          font-weight: 600;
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
          letter-spacing: 0.8px;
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
          transition: width 0.5s ease;
        }

        .meaning-box {
          margin-top: 18px;
          padding: 14px 16px;
          background: #fcf9f2;
          border-left: 3px solid #b87d14;
          border-radius: 0 10px 10px 0;
        }

        .meaning-title {
          display: block;
          font-size: 11px;
          font-weight: 700;
          color: #b87d14;
          text-transform: uppercase;
          letter-spacing: 0.8px;
          margin-bottom: 4px;
        }

        .meaning-box p {
          margin: 0;
          font-size: 14px;
          color: #3d362c;
          line-height: 1.5;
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
          color: #29251f;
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
          margin-bottom: 16px;
          padding-bottom: 12px;
          border-bottom: 1px solid #efe7d6;
        }

        .section-head h2 {
          margin: 0;
          font-family: Georgia, serif;
          font-size: 19px;
          color: #29251f;
        }

        .section-head span {
          font-size: 12px;
          font-weight: 700;
          color: #b87d14;
        }

        .words-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .word-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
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
          color: #29251f;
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
          color: #29251f;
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
          white-space: nowrap;
        }

        .description {
          margin-top: 32px;
          color: #635b4e;
          font-size: 13px;
          line-height: 1.7;
        }

        .description p {
          margin: 0 0 14px;
        }

        .disclaimer {
          padding: 13px 15px;
          background: #f5efe2;
          border: 1px solid #e6d5ad;
          border-radius: 11px;
          color: #6b6356;
          font-size: 12px;
        }

        @media (max-width: 640px) {
          .hero {
            padding: 46px 18px 28px;
          }

          .form-grid,
          .stats-grid {
            grid-template-columns: 1fr;
          }

          .alignment-top {
            flex-direction: column;
          }

          .compound-badge {
            align-self: flex-start;
          }

          .result-card,
          .checker-card {
            padding: 18px;
          }
        }
      `}</style>
    </main>
  );
}