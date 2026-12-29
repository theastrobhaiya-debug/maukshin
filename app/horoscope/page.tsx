"use client";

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
};

const zodiacSigns: Zodiac[] = [
  { key: "aries", name: "Aries", hindi: "Mesha", symbol: "♈" },
  { key: "taurus", name: "Taurus", hindi: "Vrishabha", symbol: "♉" },
  { key: "gemini", name: "Gemini", hindi: "Mithuna", symbol: "♊" },
  { key: "cancer", name: "Cancer", hindi: "Karka", symbol: "♋" },
  { key: "leo", name: "Leo", hindi: "Simha", symbol: "♌" },
  { key: "virgo", name: "Virgo", hindi: "Kanya", symbol: "♍" },
  { key: "libra", name: "Libra", hindi: "Tula", symbol: "♎" },
  { key: "scorpio", name: "Scorpio", hindi: "Vrishchika", symbol: "♏" },
  { key: "sagittarius", name: "Sagittarius", hindi: "Dhanu", symbol: "♐" },
  { key: "capricorn", name: "Capricorn", hindi: "Makara", symbol: "♑" },
  { key: "aquarius", name: "Aquarius", hindi: "Kumbha", symbol: "♒" },
  { key: "pisces", name: "Pisces", hindi: "Meena", symbol: "♓" },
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

        const res = await fetch(HOROSCOPE_URL, {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!res.ok) throw new Error("Failed to load horoscope");
        const json = (await res.json()) as HoroscopeData;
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
    () => zodiacSigns.find((s) => s.key === selected) ?? zodiacSigns[0],
    [selected]
  );

  const horoscopeHtml = useMemo(() => {
    const raw = data?.[selected];
    return typeof raw === "string" ? raw.trim() : "";
  }, [data, selected]);

  return (
    <main className="mk-h-page">
      <div className="mk-h-wrap">
        <div className="mk-h-top">
          <span className="mk-h-pill">MAUKSH · DAILY RASHIFAL</span>
          <span className="mk-h-date">{data?.date || "Loading…"}</span>
        </div>

        <h1 className="mk-h-title">Daily Horoscope</h1>
        <p className="mk-h-sub">
          Minimal Vedic guidance for your Rashi.
        </p>

        <div className="mk-h-bar">
          <label htmlFor="mk-rashi" className="mk-h-label">
            RASHI
          </label>
          <select
            id="mk-rashi"
            className="mk-h-select"
            value={selected}
            onChange={(e) => setSelected(e.target.value as ZodiacKey)}
          >
            {zodiacSigns.map((sign) => (
              <option key={sign.key} value={sign.key}>
                {sign.symbol} {sign.name} ({sign.hindi})
              </option>
            ))}
          </select>
        </div>

        <div className="mk-h-chips" role="tablist" aria-label="Zodiac signs">
          {zodiacSigns.map((sign) => {
            const active = sign.key === selected;
            return (
              <button
                key={sign.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelected(sign.key)}
                className={`mk-h-chip ${active ? "is-active" : ""}`}
              >
                <span>{sign.symbol}</span>
                <span>{sign.name}</span>
              </button>
            );
          })}
        </div>

        <section className="mk-h-card">
          {loading && <p className="mk-h-msg">Reading today’s horoscope…</p>}

          {error && !loading && (
            <p className="mk-h-msg">
              Couldn’t load today’s horoscope. Please refresh.
            </p>
          )}

          {!loading && !error && data && (
            <>
              <div className="mk-h-card-head">
                <div className="mk-h-sign">
                  <span className="mk-h-glyph">{currentSign.symbol}</span>
                  <div>
                    <h2>{currentSign.name}</h2>
                    <span>{currentSign.hindi}</span>
                  </div>
                </div>
                <span className="mk-h-card-date">{data.date}</span>
              </div>

              {horoscopeHtml ? (
                <div
                  className="mk-h-body"
                  dangerouslySetInnerHTML={{ __html: horoscopeHtml }}
                />
              ) : (
                <p className="mk-h-msg">
                  Today’s reading for {currentSign.name} isn’t available yet.
                </p>
              )}
            </>
          )}
        </section>
      </div>

      <style jsx>{`
        .mk-h-page {
          min-height: 100vh;
          background: #fcf9f2;
          color: #261d12;
          padding: 28px 16px 64px;
        }

        .mk-h-wrap {
          max-width: 820px;
          margin: 0 auto;
        }

        .mk-h-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 10px;
        }

        .mk-h-pill {
          display: inline-block;
          padding: 5px 12px;
          border-radius: 999px;
          background: #f5e6be;
          color: #8a5a00;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.12em;
        }

        .mk-h-date {
          font-size: 12px;
          color: #7c6a4d;
        }

        .mk-h-title {
          margin: 0;
          font-size: clamp(28px, 4vw, 38px);
          font-weight: 700;
          color: #1f170e;
          letter-spacing: -0.02em;
        }

        .mk-h-sub {
          margin: 6px 0 22px;
          font-size: 14px;
          color: #6f5e44;
        }

        .mk-h-bar {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 12px;
        }

        .mk-h-label {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.12em;
          color: #8a5a00;
          flex-shrink: 0;
        }

        .mk-h-select {
          flex: 1;
          height: 46px;
          padding: 0 14px;
          border-radius: 12px;
          border: 1px solid #e4cfa3;
          background: #ffffff;
          color: #261d12;
          font-size: 15px;
          font-weight: 500;
        }

        .mk-h-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 20px;
        }

        .mk-h-chip {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 7px 12px;
          border-radius: 999px;
          border: 1px solid #e6d5ad;
          background: #ffffff;
          color: #4b3b24;
          font-size: 12.5px;
          font-weight: 500;
          cursor: pointer;
          transition: background 0.15s ease, border-color 0.15s ease;
        }

        .mk-h-chip:hover {
          border-color: #c89b3c;
          background: #fdf6e4;
        }

        .mk-h-chip.is-active {
          background: #b87d14;
          border-color: #b87d14;
          color: #ffffff;
          font-weight: 600;
        }

        .mk-h-card {
          background: #ffffff;
          border: 1px solid #e6d5ad;
          border-radius: 18px;
          padding: 24px;
          box-shadow: 0 8px 24px rgba(120, 82, 16, 0.05);
        }

        .mk-h-card-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding-bottom: 16px;
          border-bottom: 1px solid #f2e7cd;
        }

        .mk-h-sign {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .mk-h-glyph {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          background: #fbf2da;
          border: 1px solid #ebd7a8;
          color: #9e6808;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 22px;
        }

        .mk-h-sign h2 {
          margin: 0;
          font-size: 22px;
          font-weight: 700;
          color: #1f170e;
        }

        .mk-h-sign span {
          font-size: 12.5px;
          color: #7c6a4d;
        }

        .mk-h-card-date {
          font-size: 12px;
          color: #8a5a00;
          font-weight: 600;
        }

        .mk-h-body {
          padding-top: 20px;
        }

        .mk-h-body :global(h3) {
          margin: 0 0 12px;
          font-size: 19px;
          font-weight: 700;
          color: #1f170e;
        }

        .mk-h-body :global(p) {
          margin: 0 0 14px;
          font-size: 15.5px;
          line-height: 1.75;
          color: #3f3220;
        }

        .mk-h-body :global(p.truth) {
          margin-top: 18px;
          padding: 14px 16px;
          border-radius: 12px;
          background: #fbf2da;
          border-left: 3px solid #b87d14;
          color: #2b2011;
          font-weight: 500;
        }

        .mk-h-msg {
          margin: 0;
          padding: 28px 12px;
          text-align: center;
          color: #7c6a4d;
          font-size: 14px;
        }

        @media (max-width: 640px) {
          .mk-h-card {
            padding: 18px;
            border-radius: 14px;
          }

          .mk-h-card-head {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>
    </main>
  );
}