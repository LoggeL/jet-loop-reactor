// ============================================================================
// physics.js — Prozessmodell des Strahlschlaufenreaktors (Jet-Loop-Reaktor)
//
// Modellreaktion: katalytische Hydrierung von Nitrobenzol zu Anilin
//   C6H5NO2 + 3 H2 -> C6H5NH2 + 2 H2O   (Pd/C-Slurry, ΔH_R = -545 kJ/mol)
//
// Korrelationen / Quellen:
//   [1] Blenke, H.: Loop Reactors. Adv. Biochem. Eng. 13 (1979)
//   [2] Calderbank, P.H.: Trans. Inst. Chem. Eng. 36 (1958) — Sauterdurchmesser
//   [3] Lamont, J.C.; Scott, D.S.: AIChE J. 16 (1970) — kL aus Energiedissipation
//   [4] Mendelson, H.D.: AIChE J. 13 (1967) — Blasenaufstiegsgeschwindigkeit
//   [5] Zuber, N.; Findlay, J.A. (1965) — Drift-Flux-Ansatz für Gasgehalt
//   [6] Zlokarnik, M.: Stirring — Theory and Practice (2001)
//
// Alle Größen SI, sofern nicht anders vermerkt.
// ============================================================================

// ---------------------------------------------------------------- Stoffdaten
export const FLUID = {
  rhoL: 900,        // kg/m³        Flüssigdichte (organisches Lösungsmittel/Edukt)
  muL: 4.5e-4,      // Pa·s         dyn. Viskosität bei Betriebstemperatur
  sigma: 0.025,     // N/m          Oberflächenspannung
  cp: 2100,         // J/(kg·K)     spez. Wärmekapazität
  D_H2: 1.2e-8,     // m²/s         Diffusionskoeffizient H2 in der Flüssigphase
  sH_ref: 3.5,      // mol/(m³·bar) Henry-Löslichkeit H2 bei T_ref
  dHsol: 4000,      // J/mol        Lösungsenthalpie H2 (endotherm -> Löslichkeit steigt mit T)
  T_ref: 298.15,    // K
};

export const REACTION = {
  // Pseudo-1.-Ordnung in c_H2, proportional zur Katalysatorbeladung (Pd/C)
  km_ref: 0.010,    // m³/(kg·s)    massenbez. Geschwindigkeitskonstante bei 80 °C
  T_km: 353.15,     // K
  Ea: 45000,        // J/mol        Aktivierungsenergie
  nu_H2: 3,         // mol H2 / mol Nitrobenzol
  dH_perH2: 181700, // J/mol H2     (545 kJ / 3 mol H2)
  M_anilin: 0.09313,// kg/mol
  K_A: 30,          // mol/m³       Sättigungskonstante (Langmuir-Auslauf des Batchverlaufs)
};

// -------------------------------------------------- Reaktorgeometrie (fest)
export const GEO = {
  D_R: 0.80,        // m   Reaktorinnendurchmesser
  H_cyl: 2.40,      // m   zylindrische Höhe
  h_liq: 2.00,      // m   Füllhöhe (unbegast)
  D_dt: 0.45,       // m   Leitrohrdurchmesser (D_dt/D_R ≈ 0.56, A_dt ≈ A_Ring, vgl. [1])
  V_L: 1.00,        // m³  Flüssigvolumen
  R_U: 3.5,         // -   Umwälzverhältnis V̇_Umlauf/V̇_Düse (geometrieabhängig, [1])
  n_mix: 4,         // -   Umläufe bis Homogenität (Mischzeitkriterium 95 %)
  UA: 12000,        // W/K Außenliegender Wärmetauscher (UA-Wert)
  T_KW: 303.15,     // K   Kühlwassertemperatur (30 °C)
  // Ejektor-Mischrohr (Zone hoher lokaler Energiedissipation)
  f_dM: 3.0,        // -   d_Mischrohr = f_dM · d_Düse
  f_LM: 8.0,        // -   L_Mischrohr = f_LM · d_Mischrohr
  f_diss: 0.40,     // -   Anteil der Strahlleistung, der im Mischrohr dissipiert
};

const R_GAS = 8.314;

// ---------------------------------------------------------------- Hauptmodell
// params: { dD_mm, VL_m3h, p_bar, T_C, cKat, cA0_molL }
export function computeAll(p) {
  const T = p.T_C + 273.15;
  const VdotL = p.VL_m3h / 3600;                 // m³/s Treibstrahl (Pumpe)
  const dD = p.dD_mm / 1000;                     // m

  // ---- 1. Treibstrahl / Energieeintrag --------------------------------------
  const A_D = Math.PI / 4 * dD * dD;
  const vD = VdotL / A_D;                        // Düsenaustrittsgeschwindigkeit
  const nuL = FLUID.muL / FLUID.rhoL;
  const Re_D = vD * dD / nuL;
  const P_jet = 0.5 * FLUID.rhoL * vD * vD * VdotL;       // W, kinetische Strahlleistung
  const epsAvg = P_jet / (FLUID.rhoL * GEO.V_L);          // W/kg, volumengemittelt

  // lokale Dissipation im Ejektor-Mischrohr (maßgeblich für Blasenzerteilung)
  const dM = GEO.f_dM * dD;
  const V_M = Math.PI / 4 * dM * dM * (GEO.f_LM * dM);
  const epsLoc = GEO.f_diss * P_jet / (FLUID.rhoL * V_M); // W/kg

  // ---- 2. Gasansaugung des Ejektors (interne Gasrückführung) ----------------
  // Treibstrahl-Ejektor: Ansaugverhältnis λ = V̇_G/V̇_L steigt degressiv mit v_D
  const lambda = Math.max(0, 1.8 * (1 - Math.exp(-(vD - 4) / 15)));
  const VdotG = lambda * VdotL;                  // m³/s (bei Betriebsdruck)

  // ---- 3. Umwälzströmung (Schlaufe) ------------------------------------------
  const VdotCirc = GEO.R_U * VdotL;
  const A_dt = Math.PI / 4 * GEO.D_dt ** 2;
  const A_R = Math.PI / 4 * GEO.D_R ** 2;
  const A_an = A_R - A_dt;
  const u_dt = VdotCirc / A_dt;                  // Leerrohrgeschw. Leitrohr (abwärts)
  const u_an = VdotCirc / A_an;                  // Ringraum (aufwärts)
  const t_circ = GEO.V_L / VdotCirc;             // Umlaufzeit
  const t_mix = GEO.n_mix * t_circ;              // Mischzeit (95 %)

  // ---- 4. Dispersion: Sauterdurchmesser, Gasgehalt, Phasengrenzfläche --------
  // Calderbank [2] mit lokaler Dissipation; f_coal: Koaleszenz im Schlaufenumlauf
  const f_coal = 1.5;
  const d32 = f_coal * 0.7 * Math.pow(FLUID.sigma, 0.6) /
    (Math.pow(Math.max(epsLoc, 1e-6), 0.4) * Math.pow(FLUID.rhoL, 0.2)); // m

  // Blasenaufstiegsgeschwindigkeit nach Mendelson [4]
  const u_b = Math.sqrt(2.14 * FLUID.sigma / (FLUID.rhoL * d32) + 0.505 * 9.81 * d32);

  // Gasgehalt über Drift-Flux [5], Leerrohrgasgeschwindigkeit auf A_R bezogen
  const u_Gs = VdotG / A_R;
  const epsG = Math.min(0.35, u_Gs / (1.2 * u_Gs + u_b));

  const a_gl = 6 * epsG / d32;                   // m²/m³ volumenspez. Phasengrenzfläche

  // ---- 5. Stoffübergang -------------------------------------------------------
  // kL nach Lamont & Scott [3], Vorfaktor 0.3·0.301 an H2-Messdaten kalibriert
  const Sc = nuL / FLUID.D_H2;
  const kL = 0.3 * 0.301 * Math.pow(epsAvg * nuL, 0.25) / Math.sqrt(Sc);
  const kLa = kL * a_gl;                          // 1/s

  // H2-Sättigungskonzentration (Henry, p_H2 ≈ 0.95·p wegen Lösungsmitteldampf)
  const sH = FLUID.sH_ref * Math.exp(FLUID.dHsol / R_GAS * (1 / FLUID.T_ref - 1 / T));
  const pH2 = 0.95 * p.p_bar;
  const cStar = sH * pH2;                         // mol/m³

  // ---- 6. Reaktionskinetik ----------------------------------------------------
  const km = REACTION.km_ref * Math.exp(-REACTION.Ea / R_GAS * (1 / T - 1 / REACTION.T_km));
  const k1 = km * p.cKat;                         // 1/s, pseudo-1. Ordnung in c_H2

  // Hatta-Zahl: Reaktion im Film vs. im Bulk
  const Ha = Math.sqrt(k1 * FLUID.D_H2) / kL;

  // Widerstände in Serie (Gas/Flüssig-Übergang + Reaktion am Katalysator);
  // Flüssig/Feststoff-Film bei feinem Pd/C-Slurry vernachlässigt
  const R_gl = 1 / kLa;
  const R_kin = 1 / k1;
  const r_H2 = cStar / (R_gl + R_kin);            // mol H2 / (m³·s)
  const shareGL = R_gl / (R_gl + R_kin);          // Anteil Stofftransportwiderstand
  const c_H2_bulk = cStar * R_kin / (R_gl + R_kin);

  // Raum-Zeit-Ausbeute (Anilin)
  const RZA = r_H2 / REACTION.nu_H2 * REACTION.M_anilin * 3600; // kg/(m³·h)

  // ---- 7. Wärmebilanz ----------------------------------------------------------
  const Qdot_rxn = r_H2 * REACTION.dH_perH2 * GEO.V_L;          // W
  const Qdot_cool = GEO.UA * (T - GEO.T_KW);                    // W (max. Abfuhr)
  const thermalLoad = Qdot_rxn / Math.max(Qdot_cool, 1);
  const dTdt_ad = Qdot_rxn / (FLUID.rhoL * GEO.V_L * FLUID.cp); // K/s adiabat

  // ---- 8. Batch-Umsatzverlauf ----------------------------------------------------
  const cA0 = p.cA0_molL * 1000;                  // mol/m³
  const batch = integrateBatch(cA0, r_H2);

  // ---- Betriebswarnungen ----------------------------------------------------------
  const warnings = [];
  if (vD > 45) warnings.push({ level: 'err', text: `Düsengeschwindigkeit ${vD.toFixed(0)} m/s > 45 m/s: Kavitations- und Erosionsgefahr an der Treibstrahldüse.` });
  if (vD < 10) warnings.push({ level: 'warn', text: `Düsengeschwindigkeit ${vD.toFixed(1)} m/s < 10 m/s: unzureichende Gasansaugung des Ejektors, Dispergierwirkung bricht ein.` });
  if (epsG >= 0.30) warnings.push({ level: 'warn', text: `Gasgehalt ε_G ≥ 30 %: Koaleszenz-/Flutgrenze der Schlaufe erreicht, Umwälzung instabil.` });
  if (thermalLoad > 1) warnings.push({ level: 'err', text: `Wärmeproduktion ${(Qdot_rxn / 1000).toFixed(0)} kW übersteigt Kühlleistung ${(Qdot_cool / 1000).toFixed(0)} kW — thermisches Durchgehen! T, p oder c_Kat reduzieren.` });
  else if (thermalLoad > 0.8) warnings.push({ level: 'warn', text: `Kühlleistung zu ${(thermalLoad * 100).toFixed(0)} % ausgelastet — geringe thermische Reserve.` });
  if (shareGL > 0.5) warnings.push({ level: 'warn', text: `Stofftransportlimitierung: ${(shareGL * 100).toFixed(0)} % des Gesamtwiderstands liegen im G/L-Übergang. Mehr Strahlleistung (V̇, kleinere Düse) erhöht k_L·a.` });

  return {
    T, vD, Re_D, P_jet, epsAvg, epsLoc, lambda, VdotG, VdotCirc,
    u_dt, u_an, t_circ, t_mix, d32, u_b, epsG, a_gl, Sc, kL, kLa,
    cStar, pH2, km, k1, Ha, r_H2, shareGL, c_H2_bulk, RZA,
    Qdot_rxn, Qdot_cool, thermalLoad, dTdt_ad, batch, warnings,
  };
}

// Batch-Integration: dc_A/dt = -(r_H2/ν)·c_A/(c_A+K_A)  (Langmuir-Auslauf)
function integrateBatch(cA0, r_H2) {
  const pts = [{ t: 0, X: 0 }];
  let cA = cA0, t = 0, t90 = null, t99 = null;
  const rA_max = r_H2 / REACTION.nu_H2;
  if (rA_max < 1e-9) return { pts, t90: null, t99: null, tEnd: 0 };
  const tEnd = Math.min(8 * cA0 / rA_max, 12 * 3600);
  const dt = tEnd / 600;
  for (let i = 0; i < 600; i++) {
    const r = rA_max * cA / (cA + REACTION.K_A);
    cA = Math.max(0, cA - r * dt);
    t += dt;
    const X = 1 - cA / cA0;
    if (t90 === null && X >= 0.90) t90 = t;
    if (t99 === null && X >= 0.99) t99 = t;
    if (i % 3 === 0 || X >= 0.999) pts.push({ t, X });
    if (X >= 0.999) break;
  }
  return { pts, t90, t99, tEnd: t };
}
