"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type HoroscopeData = {
  date: string;
  aries: string;
  taurus: string;
  gemini: string;
  cancer: string;
  leo: string;
  virgo: string;
  libra: string;
  scorpio: string;
  sagittarius: string;
  capricorn: string;
  aquarius: string;
  pisces: string;
};

type ZodiacKey = keyof Omit<HoroscopeData, "date">;

type Zodiac = {
  key: ZodiacKey;
  name: string;
  hindi: string;
  symbol: string;
  element: "Fire" | "Earth" | "Air" | "Water";
};

const zodiacSigns: Zodiac[] = [
  { key: "aries", name: "Aries", hindi: "Mesha", symbol: "♈", element: "Fire" },
  { key: "taurus", name: "Taurus", hindi: "Vrishabha", symbol: "♉", element: "Earth" },
  { key: "gemini", name: "Gemini", hindi: "Mithuna", symbol: "♊", element: "Air" },
  { key: "cancer", name: "Cancer", hindi: "Karka", symbol: "♋", element: "Water" },
  { key: "leo", name: "Leo", hindi: "Simha", symbol: "♌", element: "Fire" },
  { key: "virgo", name: "Virgo", hindi: "Kanya", symbol: "♍", element: "Earth" },
  { key: "libra", name: "Libra", hindi: "Tula", symbol: "♎", element: "Air" },
  { key: "scorpio", name: "Scorpio", hindi: "Vrishchika", symbol: "♏", element: "Water" },
  { key: "sagittarius", name: "Sagittarius", hindi: "Dhanu", symbol: "♐", element: "Fire" },
  { key: "capricorn", name: "Capricorn", hindi: "Makara", symbol: "♑", element: "Earth" },
  { key: "aquarius", name: "Aquarius", hindi: "Kumbha", symbol: "♒", element: "Air" },
  { key: "pisces", name: "Pisces", hindi: "Meena", symbol: "♓", element: "Water" },
];

const HOROSCOPE_URL =
  "https://raw.githubusercontent.com/theastrobhaiya-debug/Mauksh-data/main/Horoscope.json";

export default function HoroscopePage() {
  const [data, setData] = useState<HoroscopeData | null>(null);
  const [selected, setSelected] = useState<ZodiacKey>("aries");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchHoroscope() {
      try {
        setLoading(true);
        setError(false);

        const response = await fetch(HOROSCOPE_URL, {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Failed to load horoscope");
        }

        const json = (await response.json()) as HoroscopeData;
        setData(json);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          console.error(err);
          setError(true);
        }
      } finally {
        setLoading(false);
      }
    }

    fetchHoroscope();
    return () => controller.abort();
  }, []);

  const currentSign = useMemo(
    () => zodiacSigns.find((sign) => sign.key === selected) ?? zodiacSigns[0],
    [selected]
  );

  const horoscopeHtml = useMemo(() => {
    const raw = data?.[selected];
    return typeof raw === "string" ? raw.trim() : "";
  }, [data, selected]);

  function handleSelectSign(key: ZodiacKey, scrollToReading = false) {
    setSelected(key);
    if (scrollToReading && typeof window !== "undefined" && window.innerWidth < 820) {
      document.getElementById("reading")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <main className="mk-page">
      {/* HERO */}
      <section className="mk-hero">
        <div className="mk-hero-glow" aria-hidden="true" />
        <div className="mk-hero-inner">
          <div className="mk-brand-row">
            <span className="mk-brand">Mauksh</span>
            <span className="mk-brand-line" aria-hidden="true" />
            <span className="mk-brand-caption">VEDIC JYOTISH · DAILY RASHIFAL</span>
          </div>

          <div className="mk-hero-content">
            <div className="mk-hero-copy">
              <span className="mk-eyebrow">DAILY HOROSCOPE</span>
              <h1>
                Written in the
                <br />
                <em>stars.</em>
              </h1>
              <p>
                Thoughtful daily Vedic guidance shaped by planetary transits,
                clarity, and grounded self-awareness.
              </p>

              <div className="mk-hero-actions">
                <a href="#selector" className="mk-btn-primary">
                  Choose Your Rashi
                </a>
                <Link href="/kundali-matching" className="mk-btn-ghost">
                  Kundali Matching
                </Link>
              </div>
            </div>

            <div className="mk-hero-symbol" aria-hidden="true">
              <div className="mk-orbit mk-orbit-one" />
              <div className="mk-orbit mk-orbit-two" />
              <span className="mk-center-glyph">{currentSign.symbol}</span>
            </div>
          </div>

          <div className="mk-hero-bottom">
            <span>{data?.date || "Fetching today’s Panchang date…"}</span>
            <a href="#selector" className="mk-scroll-link">
              12 RASHIS ↓
            </a>
          </div>
        </div>
      </section>

      {/* SELECTOR */}
      <section id="selector" className="mk-selector-section">
        <div className="mk-selector-inner">
          <div className="mk-selector-top">
            <div className="mk-selector-heading">
              <span className="mk-step">01</span>
              <div>
                <span className="mk-section-label">SELECT SIGN</span>
                <h2>
                  Choose your <em>Rashi.</em>
                </h2>
              </div>
            </div>

            <div className="mk-select-wrap">
              <label htmlFor="rashi-select" className="mk-sr-only">
                Select your zodiac sign
              </label>
              <span className="mk-select-symbol" aria-hidden="true">
                {currentSign.symbol}
              </span>
              <select
                id="rashi-select"
                value={selected}
                onChange={(e) => handleSelectSign(e.target.value as ZodiacKey, false)}
              >
                {zodiacSigns.map((sign) => (
                  <option key={sign.key} value={sign.key}>
                    {sign.symbol} {sign.name} — {sign.hindi} ({sign.element})
                  </option>
                ))}
              </select>
              <span className="mk-select-arrow" aria-hidden="true">
                ▾
              </span>
            </div>
          </div>

          <div className="mk-pill-grid" role="tablist" aria-label="Zodiac signs">
            {zodiacSigns.map((sign) => {
              const active = sign.key === selected;
              return (
                <button
                  key={sign.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectSign(sign.key, true)}
                  className={`mk-pill ${active ? "is-active" : ""}`}
                >
                  <span className="mk-pill-symbol">{sign.symbol}</span>
                  <span className="mk-pill-name">{sign.name}</span>
                  <span className="mk-pill-hindi">{sign.hindi}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* READING */}
      <section id="reading" className="mk-reading-section">
        <div className="mk-reading-inner">
          {loading && (
            <div className="mk-state" role="status" aria-live="polite">
              <div className="mk-spinner" />
              <p>Reading today’s planetary alignment…</p>
            </div>
          )}

          {error && !loading && (
            <div className="mk-state">
              <span className="mk-state-icon">✦</span>
              <h2>Horoscope unavailable</h2>
              <p>We couldn’t load today’s reading. Please refresh to try again.</p>
            </div>
          )}

          {!loading && !error && data && (
            <article className="mk-reading-card">
              <header className="mk-reading-header">
                <div className="mk-reading-meta">
                  <span className="mk-meta-tag">DAILY READING</span>
                  <span className="mk-meta-date">{data.date}</span>
                  <span className="mk-meta-element">{currentSign.element} Element</span>
                </div>

                <div className="mk-sign-display">
                  <div className="mk-sign-icon" aria-hidden="true">
                    {currentSign.symbol}
                  </div>
                  <div>
                    <h2>{currentSign.name}</h2>
                    <p>{currentSign.hindi} Rashi</p>
                  </div>
                </div>

                <div className="mk-reading-mark" aria-hidden="true">
                  ✦
                </div>
              </header>

              {horoscopeHtml ? (
                <div
                  className="mk-content"
                  dangerouslySetInnerHTML={{ __html: horoscopeHtml }}
                />
              ) : (
                <div className="mk-empty-reading">
                  <p>Today’s note for {currentSign.name} is being updated.</p>
                </div>
              )}
            </article>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="mk-footer">
        <div className="mk-footer-inner">
          <div>
            <div className="mk-footer-brand">Mauksh</div>
            <p>
              Ancient Jyotish wisdom.
              <br />
              Clear, grounded perspective.
            </p>
          </div>
          <div className="mk-footer-links">
            <Link href="/numerology">Numerology</Link>
            <Link href="/daily-energy">Daily Energy</Link>
            <a href="https://mauksh.com">Shop</a>
          </div>
        </div>
      </footer>

      <style jsx>{`
        .mk-page {
          min-height: 100vh;
          background: #f6f1e7;
          color: #191612;
          font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }

        .mk-sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
        }

        /* HERO */
        .mk-hero {
          position: relative;
          overflow: hidden;
          background: radial-gradient(circle at 80% 15%, #2a241b 0%, #171411 65%);
          color: #f5efe4;
        }

        .mk-hero-glow {
          position: absolute;
          width: 680px;
          height: 680px;
          top: -320px;
          right: -140px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(195, 161, 102, 0.2), transparent 68%);
          pointer-events: none;
        }

        .mk-hero-inner {
          position: relative;
          max-width: 1200px;
          margin: 0 auto;
          padding: 28px 32px 40px;
        }

        .mk-brand-row {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .mk-brand {
          color: #c9a76a;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.28em;
          text-transform: uppercase;
        }

        .mk-brand-line {
          width: 44px;
          height: 1px;
          background: rgba(201, 167, 106, 0.35);
        }

        .mk-brand-caption {
          color: #9b9387;
          font-size: 10px;
          letter-spacing: 0.2em;
        }

        .mk-hero-content {
          min-height: 460px;
          display: grid;
          grid-template-columns: 1.25fr 0.75fr;
          align-items: center;
          gap: 56px;
          padding: 36px 0;
        }

        .mk-eyebrow {
          display: inline-block;
          margin-bottom: 16px;
          color: #c3a166;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.24em;
        }

        .mk-hero-copy h1 {
          margin: 0;
          font-family: "Playfair Display", Georgia, serif;
          font-size: clamp(54px, 8vw, 108px);
          line-height: 0.92;
          letter-spacing: -0.04em;
          font-weight: 500;
        }

        .mk-hero-copy h1 em {
          color: #d1b277;
          font-style: italic;
        }

        .mk-hero-copy p {
          max-width: 470px;
          margin: 24px 0 0;
          color: #b4ada1;
          font-size: 16px;
          line-height: 1.7;
        }

        .mk-hero-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 28px;
        }

        .mk-btn-primary {
          padding: 12px 22px;
          border-radius: 999px;
          background: linear-gradient(135deg, #d1b277, #9c6e26);
          color: #16130f;
          font-size: 13px;
          font-weight: 700;
          text-decoration: none;
          transition: transform 0.18s ease;
        }

        .mk-btn-primary:hover {
          transform: translateY(-1px);
        }

        .mk-btn-ghost {
          padding: 12px 20px;
          border-radius: 999px;
          border: 1px solid rgba(209, 178, 119, 0.35);
          color: #efe8da;
          font-size: 13px;
          font-weight: 500;
          text-decoration: none;
          transition: background 0.18s ease, border-color 0.18s ease;
        }

        .mk-btn-ghost:hover {
          background: rgba(209, 178, 119, 0.12);
          border-color: rgba(209, 178, 119, 0.65);
        }

        .mk-hero-symbol {
          position: relative;
          width: 280px;
          height: 280px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .mk-orbit {
          position: absolute;
          border: 1px solid rgba(209, 178, 119, 0.28);
          border-radius: 50%;
        }

        .mk-orbit-one {
          width: 215px;
          height: 215px;
          transform: rotate(-24deg) scaleX(0.76);
        }

        .mk-orbit-two {
          width: 280px;
          height: 280px;
          transform: rotate(38deg) scaleX(0.62);
        }

        .mk-center-glyph {
          position: relative;
          z-index: 2;
          color: #d1b277;
          font-size: 56px;
        }

        .mk-hero-bottom {
          padding-top: 20px;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
          display: flex;
          justify-content: space-between;
          align-items: center;
          color: #9b9387;
          font-size: 11px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
        }

        .mk-scroll-link {
          color: #d1b277;
          text-decoration: none;
          font-weight: 600;
        }

        /* SELECTOR */
        .mk-selector-section {
          background: #efe9dc;
          border-bottom: 1px solid #d9cfbe;
        }

        .mk-selector-inner {
          max-width: 1200px;
          margin: 0 auto;
          padding: 56px 32px;
        }

        .mk-selector-top {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 36px;
          align-items: end;
          margin-bottom: 32px;
        }

        .mk-selector-heading {
          display: flex;
          gap: 18px;
          align-items: flex-start;
        }

        .mk-step {
          color: #966a24;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.16em;
          margin-top: 8px;
        }

        .mk-section-label {
          display: block;
          color: #966a24;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.24em;
          margin-bottom: 8px;
        }

        .mk-selector-heading h2 {
          margin: 0;
          font-family: "Playfair Display", Georgia, serif;
          font-size: clamp(36px, 4.5vw, 56px);
          line-height: 1;
          letter-spacing: -0.03em;
          font-weight: 500;
        }

        .mk-selector-heading h2 em {
          color: #966a24;
          font-style: italic;
        }

        .mk-select-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }

        .mk-select-symbol {
          position: absolute;
          left: 20px;
          color: #966a24;
          font-size: 26px;
          pointer-events: none;
        }

        .mk-select-wrap select {
          width: 100%;
          height: 62px;
          padding: 0 46px 0 60px;
          border: 1px solid #cbbda6;
          border-radius: 12px;
          background: #fbf8f2;
          color: #1d1914;
          font-family: "Playfair Display", Georgia, serif;
          font-size: 19px;
          appearance: none;
          cursor: pointer;
        }

        .mk-select-wrap select:focus {
          outline: 2px solid rgba(150, 106, 36, 0.35);
          border-color: #966a24;
        }

        .mk-select-arrow {
          position: absolute;
          right: 18px;
          color: #966a24;
          font-size: 18px;
          pointer-events: none;
        }

        .mk-pill-grid {
          display: grid;
          grid-template-columns: repeat(6, minmax(0, 1fr));
          gap: 10px;
        }

        .mk-pill {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2px;
          padding: 12px 8px;
          border-radius: 12px;
          border: 1px solid #d8cebd;
          background: #fbf8f2;
          color: #362d22;
          cursor: pointer;
          transition: transform 0.15s ease, border-color 0.15s ease, background 0.15s ease;
        }

        .mk-pill:hover {
          transform: translateY(-1px);
          border-color: #b5893f;
        }

        .mk-pill.is-active {
          background: #1d1914;
          border-color: #1d1914;
          color: #f6efe2;
        }

        .mk-pill-symbol {
          font-size: 18px;
          color: #b5893f;
        }

        .mk-pill-name {
          font-size: 13px;
          font-weight: 600;
        }

        .mk-pill-hindi {
          font-size: 11px;
          opacity: 0.72;
        }

        /* READING */
        .mk-reading-section {
          background: #f6f1e7;
        }

        .mk-reading-inner {
          max-width: 960px;
          margin: 0 auto;
          padding: 64px 32px 96px;
        }

        .mk-reading-card {
          background: #fcf9f3;
          border: 1px solid #ded4c3;
          border-radius: 20px;
          padding: 40px 44px;
          box-shadow: 0 12px 32px rgba(42, 30, 12, 0.04);
        }

        .mk-reading-header {
          padding-bottom: 28px;
          border-bottom: 1px solid #e2d8c7;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
        }

        .mk-reading-meta {
          display: flex;
          flex-direction: column;
          gap: 5px;
          font-size: 11px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #7c7366;
        }

        .mk-meta-tag {
          color: #966a24;
          font-weight: 700;
        }

        .mk-sign-display {
          display: flex;
          align-items: center;
          gap: 18px;
        }

        .mk-sign-icon {
          width: 64px;
          height: 64px;
          border-radius: 16px;
          border: 1px solid #d5c7b0;
          background: #f4ede0;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #966a24;
          font-size: 34px;
        }

        .mk-sign-display h2 {
          margin: 0;
          font-family: "Playfair Display", Georgia, serif;
          font-size: 40px;
          line-height: 1.05;
          font-weight: 500;
        }

        .mk-sign-display p {
          margin: 4px 0 0;
          font-size: 13px;
          color: #7c7366;
        }

        .mk-reading-mark {
          color: #b5893f;
          font-size: 22px;
        }

        .mk-content {
          padding-top: 32px;
        }

        .mk-content :global(h3) {
          margin: 0 0 22px;
          font-family: "Playfair Display", Georgia, serif;
          font-size: clamp(26px, 3.6vw, 36px);
          font-weight: 500;
          line-height: 1.2;
          color: #191612;
        }

        .mk-content :global(p) {
          margin: 0 0 20px;
          font-size: 17px;
          line-height: 1.85;
          color: #3d362d;
        }

        .mk-content :global(p.truth) {
          margin-top: 32px;
          padding: 24px 28px;
          border-left: 3px solid #966a24;
          border-radius: 0 12px 12px 0;
          background: #f1eadc;
          font-family: "Playfair Display", Georgia, serif;
          font-size: 19px;
          line-height: 1.65;
          color: #211c16;
        }

        .mk-empty-reading {
          padding: 36px 0 12px;
          text-align: center;
          color: #6f6659;
        }

        /* STATE */
        .mk-state {
          min-height: 320px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
        }

        .mk-spinner {
          width: 34px;
          height: 34px;
          border: 2px solid #d8cebd;
          border-top-color: #966a24;
          border-radius: 50%;
          animation: mk-spin 0.8s linear infinite;
        }

        @keyframes mk-spin {
          to {
            transform: rotate(360deg);
          }
        }

        .mk-state p {
          margin-top: 14px;
          color: #6f6659;
        }

        .mk-state-icon {
          color: #966a24;
          font-size: 28px;
        }

        .mk-state h2 {
          margin: 12px 0 0;
          font-family: "Playfair Display", Georgia, serif;
          font-size: 34px;
          font-weight: 500;
        }

        /* FOOTER */
        .mk-footer {
          background: #171411;
          color: #efe9dc;
        }

        .mk-footer-inner {
          max-width: 1200px;
          margin: 0 auto;
          padding: 36px 32px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          flex-wrap: wrap;
        }

        .mk-footer-brand {
          color: #c9a76a;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.28em;
          text-transform: uppercase;
        }

        .mk-footer p {
          margin: 8px 0 0;
          color: #8f8679;
          font-size: 12px;
          line-height: 1.6;
        }

        .mk-footer-links {
          display: flex;
          gap: 20px;
        }

        .mk-footer-links a {
          color: #d6cbb8;
          font-size: 13px;
          text-decoration: none;
        }

        .mk-footer-links a:hover {
          color: #d1b277;
        }

        @media (max-width: 960px) {
          .mk-pill-grid {
            grid-template-columns: repeat(4, minmax(0, 1fr));
          }
        }

        @media (max-width: 820px) {
          .mk-hero-inner,
          .mk-selector-inner,
          .mk-reading-inner,
          .mk-footer-inner {
            padding-left: 20px;
            padding-right: 20px;
          }

          .mk-brand-caption {
            display: none;
          }

          .mk-hero-content {
            grid-template-columns: 1fr;
            min-height: auto;
            gap: 32px;
            padding: 28px 0;
          }

          .mk-hero-symbol {
            width: 190px;
            height: 190px;
          }

          .mk-orbit-one {
            width: 145px;
            height: 145px;
          }

          .mk-orbit-two {
            width: 190px;
            height: 190px;
          }

          .mk-center-glyph {
            font-size: 40px;
          }

          .mk-selector-top {
            grid-template-columns: 1fr;
            gap: 20px;
          }

          .mk-pill-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }

          .mk-reading-card {
            padding: 24px 20px;
            border-radius: 16px;
          }

          .mk-reading-header {
            flex-direction: column;
            align-items: flex-start;
          }

          .mk-reading-mark {
            display: none;
          }

          .mk-sign-display h2 {
            font-size: 32px;
          }
        }
      `}</style>
    </main>
  );
}