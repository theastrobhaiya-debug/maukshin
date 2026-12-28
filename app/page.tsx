function getNutation(jd: number): { dPsi: number; dEps: number } {
  const T = (jd - 2451545.0) / 36525.0;
  // Longitude of ascending node of the Moon (Omega) & Sun mean longitude (L)
  const omega = norm360(125.04452 - 1934.136261 * T) * DEG2RAD;
  const L = norm360(280.4665 + 36000.7698 * T) * DEG2RAD;
  const Lp = norm360(218.3165 + 481267.8813 * T) * DEG2RAD;

  // Principal IAU 1980 nutation terms (arc-seconds -> degrees)
  const dPsiArcSec =
    -17.20 * Math.sin(omega) -
    1.32 * Math.sin(2 * L) -
    0.23 * Math.sin(2 * Lp) +
    0.21 * Math.sin(2 * omega);
  const dEpsArcSec =
    9.20 * Math.cos(omega) +
    0.57 * Math.cos(2 * L) +
    0.10 * Math.cos(2 * Lp) -
    0.09 * Math.cos(2 * omega);

  return {
    dPsi: dPsiArcSec / 3600,
    dEps: dEpsArcSec / 3600,
  };
}

function getAyanamsa(jd: number, system: string): number {
  const T = (jd - 2451545.0) / 36525.0;
  const { dPsi } = getNutation(jd);
  // True Lahiri (Chitrapaksha) at J2000.0 ≈ 23.85709° + nutation
  const lahiri = 23.85709 + 1.3969713 * T + 0.0003088 * T * T + dPsi;
  if (system === "Raman") return lahiri - 1.448;
  if (system === "KP") return lahiri - 0.097;
  return lahiri;
}

function getObliquity(jd: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  const { dEps } = getNutation(jd);
  const meanEps = 23.4392911 - 0.0130042 * T - 0.00000016 * T * T;
  return meanEps + dEps;
}

function getLST(jd: number, lngDeg: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  const { dPsi } = getNutation(jd);
  const eps = getObliquity(jd) * DEG2RAD;
  const gmst =
    280.46061837 +
    360.98564736629 * (jd - 2451545.0) +
    0.000387933 * T * T -
    (T * T * T) / 38710000.0;
  // Apparent Sidereal Time (adds equation of the equinoxes)
  const gast = gmst + dPsi * Math.cos(eps);
  return norm360(gast + lngDeg);
}

function getAscendantTropical(jd: number, latDeg: number, lngDeg: number): number {
  const lst = getLST(jd, lngDeg) * DEG2RAD;
  const eps = getObliquity(jd) * DEG2RAD;
  const phi = latDeg * DEG2RAD;
  const y = Math.cos(lst);
  const x = -Math.sin(lst) * Math.cos(eps) - Math.tan(phi) * Math.sin(eps);
  return norm360(Math.atan2(y, x) * RAD2DEG);
}

function getNavamsaSignIndex(lon: number): number {
  const totalArcSec = Math.floor(norm360(lon) * 3600);
  const signArcSec = 30 * 3600; // 108,000"
  const signIdx = Math.floor(totalArcSec / signArcSec);
  const degInSignArcSec = totalArcSec % signArcSec;

  const padaArcSec = signArcSec / 9; // 12,000" = 3°20'
  const part = Math.min(8, Math.floor(degInSignArcSec / padaArcSec));

  const startMap = [0, 9, 6, 3]; // Fire, Earth, Air, Water
  return (startMap[signIdx % 4] + part) % 12;
}