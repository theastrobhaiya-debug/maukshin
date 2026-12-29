"use client";

import { useState } from "react";

type EnergyResult = {
  percent: number;
  tag: string;
  truth: string;
  energyScore: number;
  mulank: number;
  todayNum: number;
};

const reduceToSingle = (num: number): number => {
  let value = num;
  while (value > 9) {
    value = value
      .toString()
      .split("")
      .reduce((acc, digit) => acc + parseInt(digit, 10), 0);
  }
  return value;
};

const truths: Record<number, string> = {
  1: "Today calls for leadership. Take initiative and trust your decisions.",
  2: "Slow down and avoid overthinking. Let things unfold naturally.",
  3: "Your creative energy is strong today. Express yourself and use it.",
  4: "Discipline is your power today. Stay organised and focus on what matters.",
  5: "Change is part of today's energy. Stay flexible instead of resisting it.",
  6: "Relationships and emotional connections deserve your attention today.",
  7: "A day for reflection, intuition and inner work. Give yourself some quiet time.",
  8: "Money, responsibility and karmic lessons may become more prominent today.",
  9: "Release what no longer serves you and create space for something new.",
};

export default function DailyEnergyPage() {
  const [dob, setDob] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<EnergyResult | null>(null);

  const calculateEnergy = () => {
    if (!dob) {
      setError("Please enter your date of birth.");
      return;
    }

    setError("");
    const date = new Date(`${dob}T00:00:00`);
    const mulank = reduceToSingle(date.getDate());

    const today = new Date();
    const todayNum = reduceToSingle(
      today.getDate() + (today.getMonth() + 1) + today.getFullYear()
    );

    const energyScore = reduceToSingle(mulank + todayNum);
    const percent = Math.round((energyScore / 9) * 100);

    let tag = "High Power Day";
    if (percent <= 33) tag = "Low Energy Day";
    else if (percent <= 66) tag = "Balanced Energy";

    setResult({
      percent,
      tag,
      truth: truths[energyScore],
      energyScore,
      mulank,
      todayNum,
    });
  };

  return (
    <main className="mk-e-page">
      <div className="mk-e-wrap">
        <div className="mk-e-top">
          <span className="mk-e-pill">MAUKSH · NUMEROLOGY</span>
        </div>

        <h1 className="mk-e-title">Daily Energy Check</h1>
        <p className="mk-e-sub">
          See how today’s planetary and numerology rhythm aligns with you.
        </p>

        <section className="mk-e-card">
          <label htmlFor="mk-dob" className="mk-e-label">
            DATE OF BIRTH
          </label>

          <div className="mk-e-form-row">
            <input
              id="mk-dob"
              type="date"
              className="mk-e-input"
              value={dob}
              onChange={(e) => {
                setDob(e.target.value);
                if (error) setError("");
              }}
            />
            <button
              type="button"
              className="mk-e-btn"
              onClick={calculateEnergy}
            >
              Check Energy →
            </button>
          </div>

          {error && <p className="mk-e-error">{error}</p>}
        </section>

        {result && (
          <section className="mk-e-card mk-e-result">
            <div className="mk-e-res-head">
              <div>
                <span className="mk-e-res-label">TODAY’S ENERGY</span>
                <div className="mk-e-score">{result.percent}%</div>
              </div>
              <span className="mk-e-tag">{result.tag}</span>
            </div>

            <div className="mk-e-track" aria-hidden="true">
              <div
                className="mk-e-fill"
                style={{ width: `${result.percent}%` }}
              />
            </div>
            <div className="mk-e-scale">
              <span>Low</span>
              <span>Balanced</span>
              <span>High</span>
            </div>

            <div className="mk-e-stats">
              <div className="mk-e-stat">
                <span>Mulank</span>
                <strong>{result.mulank}</strong>
              </div>
              <div className="mk-e-stat">
                <span>Today</span>
                <strong>{result.todayNum}</strong>
              </div>
              <div className="mk-e-stat">
                <span>Energy No.</span>
                <strong>{result.energyScore}</strong>
              </div>
            </div>

            <div className="mk-e-insight">
              <span className="mk-e-insight-label">TODAY’S INSIGHT</span>
              <p>{result.truth}</p>
            </div>

            <div className="mk-e-shop-row">
              <div>
                <strong>Support your energy</strong>
                <p>Explore Mauksh crystal and wellness tools.</p>
              </div>
              <a
                href="https://mauksh.com/collections/all"
                className="mk-e-shop-link"
              >
                Explore →
              </a>
            </div>
          </section>
        )}

        <section className="mk-e-info">
          <div className="mk-e-info-item">
            <span>01</span>
            <h3>Understand</h3>
            <p>Quick view of the numerology tone shaping your day.</p>
          </div>
          <div className="mk-e-info-item">
            <span>02</span>
            <h3>Align</h3>
            <p>Know whether to act, plan, communicate, or rest.</p>
          </div>
          <div className="mk-e-info-item">
            <span>03</span>
            <h3>Act Smarter</h3>
            <p>Navigate decisions with grounded self-awareness.</p>
          </div>
        </section>
      </div>

      <style jsx>{`
        .mk-e-page {
          min-height: 100vh;
          background: #fcf9f2;
          color: #261d12;
          padding: 28px 16px 64px;
        }

        .mk-e-wrap {
          max-width: 720px;
          margin: 0 auto;
        }

        .mk-e-top {
          margin-bottom: 10px;
        }

        .mk-e-pill {
          display: inline-block;
          padding: 5px 12px;
          border-radius: 999px;
          background: #f5e6be;
          color: #8a5a00;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.12em;
        }

        .mk-e-title {
          margin: 0;
          font-size: clamp(28px, 4vw, 38px);
          font-weight: 700;
          color: #1f170e;
          letter-spacing: -0.02em;
        }

        .mk-e-sub {
          margin: 6px 0 22px;
          font-size: 14px;
          color: #6f5e44;
        }

        .mk-e-card {
          background: #ffffff;
          border: 1px solid #e6d5ad;
          border-radius: 18px;
          padding: 22px;
          box-shadow: 0 8px 24px rgba(120, 82, 16, 0.05);
        }

        .mk-e-label {
          display: block;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.12em;
          color: #8a5a00;
          margin-bottom: 8px;
        }

        .mk-e-form-row {
          display: flex;
          gap: 10px;
        }

        .mk-e-input {
          flex: 1;
          height: 46px;
          padding: 0 14px;
          border-radius: 12px;
          border: 1px solid #e4cfa3;
          background: #fff;
          color: #261d12;
          font-size: 15px;
          font-family: inherit;
          outline: none;
        }

        .mk-e-input:focus {
          border-color: #b87d14;
          box-shadow: 0 0 0 3px rgba(184, 125, 20, 0.12);
        }

        .mk-e-btn {
          height: 46px;
          padding: 0 20px;
          border: none;
          border-radius: 12px;
          background: #b87d14;
          color: #ffffff;
          font-size: 14px;
          font-weight: 600;
          font-family: inherit;
          cursor: pointer;
          white-space: nowrap;
          transition: background 0.15s ease;
        }

        .mk-e-btn:hover {
          background: #9e6808;
        }

        .mk-e-error {
          margin: 10px 0 0;
          font-size: 13px;
          color: #b42318;
        }

        .mk-e-result {
          margin-top: 16px;
        }

        .mk-e-res-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .mk-e-res-label {
          display: block;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.12em;
          color: #8a5a00;
        }

        .mk-e-score {
          font-size: 46px;
          font-weight: 800;
          line-height: 1.08;
          letter-spacing: -0.03em;
          color: #1f170e;
          margin-top: 2px;
        }

        .mk-e-tag {
          padding: 6px 12px;
          border-radius: 999px;
          background: #fbf2da;
          border: 1px solid #ebd7a8;
          color: #8a5a00;
          font-size: 12px;
          font-weight: 600;
          white-space: nowrap;
        }

        .mk-e-track {
          margin-top: 16px;
          width: 100%;
          height: 9px;
          border-radius: 999px;
          background: #f2e7cd;
          overflow: hidden;
        }

        .mk-e-fill {
          height: 100%;
          border-radius: 999px;
          background: linear-gradient(90deg, #e0ac41, #b87d14);
          transition: width 0.55s ease;
        }

        .mk-e-scale {
          display: flex;
          justify-content: space-between;
          margin-top: 6px;
          font-size: 11px;
          color: #8e7b5c;
        }

        .mk-e-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
          margin-top: 18px;
        }

        .mk-e-stat {
          padding: 12px;
          border-radius: 12px;
          background: #fcf9f2;
          border: 1px solid #f0e4c6;
          text-align: center;
        }

        .mk-e-stat span {
          display: block;
          font-size: 11px;
          color: #7c6a4d;
        }

        .mk-e-stat strong {
          display: block;
          margin-top: 2px;
          font-size: 20px;
          color: #1f170e;
        }

        .mk-e-insight {
          margin-top: 18px;
          padding: 16px;
          border-radius: 12px;
          background: #fbf2da;
          border-left: 3px solid #b87d14;
        }

        .mk-e-insight-label {
          display: block;
          font-size: 10.5px;
          font-weight: 700;
          letter-spacing: 0.12em;
          color: #8a5a00;
          margin-bottom: 5px;
        }

        .mk-e-insight p {
          margin: 0;
          font-size: 15px;
          line-height: 1.65;
          color: #2b2011;
        }

        .mk-e-shop-row {
          margin-top: 14px;
          padding-top: 14px;
          border-top: 1px solid #f2e7cd;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .mk-e-shop-row strong {
          display: block;
          font-size: 14px;
          color: #1f170e;
        }

        .mk-e-shop-row p {
          margin: 2px 0 0;
          font-size: 12.5px;
          color: #7c6a4d;
        }

        .mk-e-shop-link {
          font-size: 13px;
          font-weight: 600;
          color: #9e6808;
          text-decoration: none;
          white-space: nowrap;
        }

        .mk-e-shop-link:hover {
          text-decoration: underline;
        }

        .mk-e-info {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-top: 20px;
        }

        .mk-e-info-item {
          background: #ffffff;
          border: 1px solid #ece0c4;
          border-radius: 14px;
          padding: 16px;
        }

        .mk-e-info-item span {
          font-size: 10.5px;
          font-weight: 700;
          color: #b87d14;
          letter-spacing: 0.1em;
        }

        .mk-e-info-item h3 {
          margin: 6px 0 4px;
          font-size: 15px;
          color: #1f170e;
        }

        .mk-e-info-item p {
          margin: 0;
          font-size: 12.5px;
          line-height: 1.55;
          color: #6f5e44;
        }

        @media (max-width: 600px) {
          .mk-e-form-row {
            flex-direction: column;
          }

          .mk-e-btn {
            width: 100%;
          }

          .mk-e-info {
            grid-template-columns: 1fr;
          }

          .mk-e-card {
            padding: 18px;
          }
        }
      `}</style>
    </main>
  );
}