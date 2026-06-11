// ============================================================================
// main.js — UI, Parameterbindung, Ergebnisanzeige, Umsatz-Zeit-Diagramm
// ============================================================================
import { computeAll, GEO, FLUID, REACTION } from './physics.js';
import { createReactorScene, COMPONENT_NAMES } from './reactor3d.js';
import { INFO_TEXTS, MODEL_DOC } from './info.js';

// ---------------------------------------------------------------- Parameter
const PARAMS = [
  { id: 'dD_mm', label: 'Düsendurchmesser d_D', unit: 'mm', min: 8, max: 30, step: 1, value: 18,
    hint: 'Bestimmt v_D = V̇_L/A_D. Kleiner d_D → höhere Strahlgeschwindigkeit, mehr Leistungseintrag und Gasansaugung, aber Erosionsrisiko.' },
  { id: 'VL_m3h', label: 'Treibstrahlstrom V̇_L (Pumpe)', unit: 'm³/h', min: 5, max: 60, step: 1, value: 25,
    hint: 'Förderstrom der Umwälzpumpe durch die Düse. Geht quadratisch in die Strahlleistung ein (P ∝ v_D²·V̇_L ∝ V̇_L³).' },
  { id: 'p_bar', label: 'Reaktordruck p', unit: 'bar', min: 2, max: 50, step: 1, value: 20,
    hint: 'Erhöht die H₂-Sättigungskonzentration c* linear (Henry) → treibendes Konzentrationsgefälle des Stofftransports.' },
  { id: 'T_C', label: 'Temperatur T', unit: '°C', min: 40, max: 160, step: 2, value: 80,
    hint: 'Arrhenius: k verdoppelt sich grob alle 15 K (E_A = 45 kJ/mol). Verschiebt das Regime Richtung Stofftransportlimitierung und belastet die Kühlung.' },
  { id: 'cKat', label: 'Katalysator c_Kat (Pd/C)', unit: 'kg/m³', min: 0.2, max: 6, step: 0.2, value: 2,
    hint: 'k₁ = k_m·c_Kat. Oberhalb der Transportgrenze bringt mehr Katalysator kaum noch Umsatzsteigerung (Widerstand wandert zu G/L).' },
  { id: 'cA0_molL', label: 'Eduktkonzentration c_A,0', unit: 'mol/L', min: 0.5, max: 4, step: 0.1, value: 1.5,
    hint: 'Nitrobenzol-Startkonzentration der Batch-Fahrweise. Bestimmt H₂-Gesamtbedarf (3 mol H₂/mol) und damit die Chargenzeit.' },
];

const params = Object.fromEntries(PARAMS.map(p => [p.id, p.value]));

// ---------------------------------------------------------------- Formatierung
const fmt = (v, d = 2) => v.toLocaleString('de-DE', { maximumFractionDigits: d, minimumFractionDigits: 0 });
const fmtTime = s => {
  if (s == null) return '–';
  if (s < 90) return `${fmt(s, 0)} s`;
  if (s < 5400) return `${fmt(s / 60, 1)} min`;
  return `${fmt(s / 3600, 2)} h`;
};
const sci = (v, d = 2) => {
  if (v === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(v)));
  if (e >= -2 && e <= 3) return fmt(v, Math.max(0, d - e));
  return `${fmt(v / 10 ** e, d)}·10${supr(e)}`;
};
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const supr = e => String(e).split('').map(c => SUP[c]).join('');

// ---------------------------------------------------------------- Slider-UI
const paramHost = document.getElementById('params');
for (const p of PARAMS) {
  const row = document.createElement('div');
  row.className = 'param';
  row.innerHTML = `
    <div class="param-head">
      <label for="in-${p.id}">${p.label}</label>
      <span class="param-val" id="val-${p.id}"></span>
    </div>
    <input type="range" id="in-${p.id}" min="${p.min}" max="${p.max}" step="${p.step}" value="${p.value}">
    <div class="param-hint">${p.hint}</div>`;
  paramHost.appendChild(row);
  const input = row.querySelector('input');
  input.addEventListener('input', () => {
    params[p.id] = parseFloat(input.value);
    update();
  });
}

// ---------------------------------------------------------------- Ergebnis-Definitionen
const RESULT_GROUPS = [
  {
    title: 'Hydrodynamik & Leistungseintrag',
    rows: [
      ['Düsengeschwindigkeit v_D', r => `${fmt(r.vD, 1)} m/s`],
      ['Reynolds-Zahl Düse Re_D', r => sci(r.Re_D, 2)],
      ['Strahlleistung P_Strahl', r => `${fmt(r.P_jet / 1000, 2)} kW`],
      ['spez. Leistung ε̄ = P/(ρV)', r => `${fmt(r.epsAvg, 2)} W/kg`],
      ['ε lokal (Mischrohr)', r => `${fmt(r.epsLoc, 0)} W/kg`],
      ['Ansaugverhältnis λ = V̇_G/V̇_L', r => fmt(r.lambda, 2)],
      ['Gasansaugung V̇_G', r => `${fmt(r.VdotG * 3600, 1)} m³/h`],
      ['Umwälzstrom V̇_U (Schlaufe)', r => `${fmt(r.VdotCirc * 3600, 0)} m³/h`],
      ['u Leitrohr ↓ / Ringraum ↑', r => `${fmt(r.u_dt, 2)} / ${fmt(r.u_an, 2)} m/s`],
      ['Umlaufzeit t_U', r => fmtTime(r.t_circ)],
      ['Mischzeit t_m (95 %)', r => fmtTime(r.t_mix)],
    ],
  },
  {
    title: 'Dispersion & Stofftransport (G/L)',
    rows: [
      ['Sauterdurchmesser d₃₂', r => `${fmt(r.d32 * 1000, 2)} mm`],
      ['Blasenaufstieg u_b', r => `${fmt(r.u_b * 100, 1)} cm/s`],
      ['Gasgehalt ε_G', r => `${fmt(r.epsG * 100, 1)} %`],
      ['Phasengrenzfläche a', r => `${fmt(r.a_gl, 0)} m²/m³`],
      ['k_L (Lamont–Scott)', r => `${sci(r.kL, 2)} m/s`],
      ['<b>k_L·a</b>', r => `<b>${fmt(r.kLa, 3)} s⁻¹</b>`],
      ['H₂-Sättigung c* (Henry)', r => `${fmt(r.cStar, 1)} mol/m³`],
      ['c_H₂ im Bulk', r => `${fmt(r.c_H2_bulk, 1)} mol/m³`],
      ['max. Transferrate k_L·a·c*', r => `${fmt(r.kLa * r.cStar, 1)} mol/(m³·s)`],
    ],
  },
  {
    title: 'Reaktion & Regime',
    rows: [
      ['k₁ = k_m·c_Kat (pseudo-1. O.)', r => `${sci(r.k1, 2)} s⁻¹`],
      ['Hatta-Zahl Ha', r => `${sci(r.Ha, 2)}${r.Ha < 0.3 ? ' · langsame Rkt. (Bulk)' : r.Ha < 3 ? ' · Übergangsbereich' : ' · schnelle Rkt. (Film)'}`],
      ['<b>eff. H₂-Verbrauchsrate r</b>', r => `<b>${fmt(r.r_H2, 2)} mol/(m³·s)</b>`],
      ['Raum-Zeit-Ausbeute (Anilin)', r => `${fmt(r.RZA, 0)} kg/(m³·h)`],
      ['Batch: t(X=90 %)', r => fmtTime(r.batch.t90)],
      ['Batch: t(X=99 %)', r => fmtTime(r.batch.t99)],
    ],
  },
  {
    title: 'Wärmebilanz',
    rows: [
      ['Wärmeproduktion Q̇_R', r => `${fmt(r.Qdot_rxn / 1000, 0)} kW`],
      ['max. Kühlleistung Q̇_K (ext. WT)', r => `${fmt(r.Qdot_cool / 1000, 0)} kW`],
      ['Auslastung Kühlung', r => `<span class="${r.thermalLoad > 1 ? 'bad' : r.thermalLoad > 0.8 ? 'warn' : 'good'}">${fmt(r.thermalLoad * 100, 0)} %</span>`],
      ['adiabate Aufheizrate', r => `${fmt(r.dTdt_ad * 60, 1)} K/min`],
    ],
  },
];

const resultHost = document.getElementById('results');
const cellRefs = [];
for (const g of RESULT_GROUPS) {
  const sec = document.createElement('div');
  sec.className = 'res-group';
  sec.innerHTML = `<h3>${g.title}</h3>`;
  const tbl = document.createElement('table');
  for (const [label, getter] of g.rows) {
    const tr = document.createElement('tr');
    const td1 = document.createElement('td'); td1.innerHTML = label;
    const td2 = document.createElement('td'); td2.className = 'res-val';
    tr.append(td1, td2);
    tbl.appendChild(tr);
    cellRefs.push({ td: td2, getter });
  }
  sec.appendChild(tbl);
  resultHost.appendChild(sec);

  if (g.title.startsWith('Reaktion')) {
    const bar = document.createElement('div');
    bar.id = 'resistance-bar';
    bar.innerHTML = `
      <div class="bar-label">Widerstandsverteilung (Serie): <span id="share-text"></span></div>
      <div class="bar-track"><div class="bar-fill" id="share-fill"></div></div>
      <div class="bar-legend"><span>◼ Stofftransport G/L (1/k_L·a)</span><span>◼ Kinetik (1/k₁)</span></div>`;
    sec.appendChild(bar);
  }
}

// ---------------------------------------------------------------- 3D-Szene
const infoPanel = document.getElementById('info-panel');
const infoTitle = document.getElementById('info-title');
const infoBody = document.getElementById('info-body');

const scene3d = createReactorScene(document.getElementById('viewport'), key => showInfo(key));

function showInfo(key) {
  const info = INFO_TEXTS[key];
  if (!info) return;
  infoTitle.textContent = COMPONENT_NAMES[key] || info.title || key;
  infoBody.innerHTML = info.html;
  infoPanel.classList.add('open');
}
document.getElementById('info-close').addEventListener('click', () => infoPanel.classList.remove('open'));
document.getElementById('btn-model').addEventListener('click', () => {
  infoTitle.textContent = 'Modellannahmen & Korrelationen';
  infoBody.innerHTML = MODEL_DOC;
  infoPanel.classList.add('open');
});
document.getElementById('chk-labels').addEventListener('change', e => scene3d.setLabelsVisible(e.target.checked));

// ---------------------------------------------------------------- Diagramm
const chart = document.getElementById('chart');
const ctx = chart.getContext('2d');

function drawChart(r) {
  const dpr = window.devicePixelRatio || 1;
  const W = chart.clientWidth, H = chart.clientHeight;
  chart.width = W * dpr; chart.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const ml = 40, mr = 10, mt = 12, mb = 28;
  const pw = W - ml - mr, ph = H - mt - mb;

  const pts = r.batch.pts;
  const tMax = Math.max(pts[pts.length - 1].t, 60);

  ctx.strokeStyle = '#2a3947'; ctx.fillStyle = '#7e93a8';
  ctx.font = '10px "Segoe UI", sans-serif'; ctx.lineWidth = 1;
  // Gitter + Achsen
  for (let i = 0; i <= 4; i++) {
    const y = mt + ph * (1 - i / 4);
    ctx.beginPath(); ctx.moveTo(ml, y); ctx.lineTo(W - mr, y); ctx.stroke();
    ctx.fillText(`${i * 25} %`, 6, y + 3);
  }
  for (let i = 0; i <= 4; i++) {
    const x = ml + pw * i / 4;
    const tv = tMax * i / 4;
    ctx.fillText(tv < 5400 ? `${Math.round(tv / 60)} min` : `${(tv / 3600).toFixed(1)} h`, x - 10, H - 8);
  }
  ctx.fillText('Umsatz X(t) — Batch-Hydrierung', ml + 4, mt + 2);

  // t90-Markierung
  if (r.batch.t90) {
    const x = ml + pw * r.batch.t90 / tMax;
    ctx.strokeStyle = '#c9a227'; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(x, mt); ctx.lineTo(x, mt + ph); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#c9a227';
    ctx.fillText('t₉₀', x + 3, mt + 12);
  }

  // Kurve
  ctx.strokeStyle = '#53b0e8'; ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const x = ml + pw * pts[i].t / tMax;
    const y = mt + ph * (1 - pts[i].X);
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.stroke();
}

// ---------------------------------------------------------------- Update-Zyklus
const warnHost = document.getElementById('warnings');

function update() {
  for (const p of PARAMS) {
    document.getElementById(`val-${p.id}`).textContent = `${fmt(params[p.id], 2)} ${p.unit}`;
  }
  const r = computeAll(params);
  for (const { td, getter } of cellRefs) td.innerHTML = getter(r);

  const fill = document.getElementById('share-fill');
  fill.style.width = `${(r.shareGL * 100).toFixed(1)}%`;
  document.getElementById('share-text').textContent =
    `${(r.shareGL * 100).toFixed(0)} % G/L-Transport · ${((1 - r.shareGL) * 100).toFixed(0)} % Kinetik`;

  warnHost.innerHTML = r.warnings.length
    ? r.warnings.map(w => `<div class="warning ${w.level}">${w.level === 'err' ? '⛔' : '⚠️'} ${w.text}</div>`).join('')
    : '<div class="warning ok">✓ Betriebspunkt ohne Einschränkungen</div>';

  scene3d.setState(r, params);
  drawChart(r);
}

update();
window.addEventListener('resize', () => drawChart(computeAll(params)));
