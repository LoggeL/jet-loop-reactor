// ============================================================================
// reactor3d.js — Three.js-Szene des Strahlschlaufenreaktors
// Geometrie 1:1 in Metern (D_R = 0.8 m, H = 2.4 m), y = 0 ist Behälterboden.
// Darstellungshinweis: Blasen ~10-fach vergrößert, Strömung 3-fach Zeitraffer.
// ============================================================================
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const R_V = 0.40;      // Behälterradius
const H_V = 2.40;      // zylindrische Höhe
const H_LIQ = 2.00;    // Füllhöhe
const R_DT = 0.225;    // Leitrohrradius
const DT_BOT = 0.35, DT_TOP = 1.85;
const JET_Y = 2.05;    // Düsenmündung
const ANIM_SPEED = 3.0;   // Zeitraffer Strömung
const BUBBLE_VIS = 11;    // optische Blasenvergrößerung
const MAX_BUBBLES = 1500;
const N_TRACERS = 140;
const N_EXT = 16;

export function createReactorScene(container, onSelect) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0f14);
  scene.fog = new THREE.Fog(0x0b0f14, 8, 16);

  const camera = new THREE.PerspectiveCamera(42, container.clientWidth / container.clientHeight, 0.05, 50);
  camera.position.set(2.6, 2.1, 3.0);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0.25, 1.25, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 1.2;
  controls.maxDistance = 9;
  controls.update();

  // ------------------------------------------------------------- Beleuchtung
  scene.add(new THREE.HemisphereLight(0x8899bb, 0x222831, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(3, 5, 4);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x88aaff, 0.5);
  fill.position.set(-4, 2, -3);
  scene.add(fill);
  scene.add(new THREE.GridHelper(10, 40, 0x1d2733, 0x141c26).translateY(-0.45));

  const pickables = [];
  const addPick = (mesh, infoKey) => { mesh.userData.infoKey = infoKey; pickables.push(mesh); };

  const steel = (color = 0x9aa7b4, opts = {}) =>
    new THREE.MeshStandardMaterial({ color, metalness: 0.85, roughness: 0.35, ...opts });

  // ------------------------------------------------------------- Behälter
  const vesselMat = new THREE.MeshPhysicalMaterial({
    color: 0xbfd4e6, metalness: 0.1, roughness: 0.08, transparent: true,
    opacity: 0.13, side: THREE.DoubleSide, depthWrite: false,
  });
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(R_V, R_V, H_V, 64, 1, true), vesselMat);
  shell.position.y = H_V / 2;
  addPick(shell, 'vessel');
  scene.add(shell);

  const headTop = new THREE.Mesh(new THREE.SphereGeometry(R_V, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), vesselMat);
  headTop.scale.y = 0.55; headTop.position.y = H_V;
  const headBot = headTop.clone(); headBot.rotation.x = Math.PI; headBot.position.y = 0;
  addPick(headTop, 'vessel'); addPick(headBot, 'vessel');
  scene.add(headTop, headBot);

  // Standzarge
  for (let i = 0; i < 4; i++) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.55, 0.05), steel(0x5b6670));
    const a = i / 4 * Math.PI * 2 + Math.PI / 4;
    leg.position.set(Math.cos(a) * (R_V - 0.04), -0.18, Math.sin(a) * (R_V - 0.04));
    scene.add(leg);
  }

  // ------------------------------------------------------------- Flüssigkeit & Gasraum
  const liquidMat = new THREE.MeshPhysicalMaterial({
    color: 0x2e6f9e, transparent: true, opacity: 0.20, roughness: 0.4,
    metalness: 0, depthWrite: false,
  });
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(R_V - 0.012, R_V - 0.012, H_LIQ, 48), liquidMat);
  liquid.position.y = H_LIQ / 2;
  addPick(liquid, 'liquid');
  scene.add(liquid);

  const surface = new THREE.Mesh(
    new THREE.CircleGeometry(R_V - 0.012, 48),
    new THREE.MeshBasicMaterial({ color: 0x6fb3dd, transparent: true, opacity: 0.18, side: THREE.DoubleSide })
  );
  surface.rotation.x = -Math.PI / 2; surface.position.y = H_LIQ;
  scene.add(surface);

  // ------------------------------------------------------------- Leitrohr
  const dtMat = new THREE.MeshStandardMaterial({
    color: 0xb9c6d2, metalness: 0.9, roughness: 0.25, transparent: true,
    opacity: 0.45, side: THREE.DoubleSide,
  });
  const draftTube = new THREE.Mesh(
    new THREE.CylinderGeometry(R_DT, R_DT, DT_TOP - DT_BOT, 48, 1, true), dtMat);
  draftTube.position.y = (DT_TOP + DT_BOT) / 2;
  addPick(draftTube, 'draftTube');
  scene.add(draftTube);
  // Halterungen
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * Math.PI * 2;
    const strut = new THREE.Mesh(new THREE.BoxGeometry(R_V - R_DT, 0.02, 0.02), steel(0x6b7884));
    strut.position.set(Math.cos(a) * (R_DT + (R_V - R_DT) / 2), 1.1, Math.sin(a) * (R_DT + (R_V - R_DT) / 2));
    strut.rotation.y = -a;
    scene.add(strut);
  }

  // ------------------------------------------------------------- Prallplatte
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.015, 40), steel(0x8d9aa6));
  plate.position.y = 0.20;
  addPick(plate, 'plate');
  scene.add(plate);

  // ------------------------------------------------------------- Treibstrahldüse (Ejektor)
  const nozzleGrp = new THREE.Group();
  const nzBody = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.28, 32), steel(0xc8d2dc));
  nzBody.position.y = 2.36;
  const nzCone = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.022, 0.18, 32), steel(0xc8d2dc));
  nzCone.position.y = 2.13;
  const nzPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.5, 24), steel());
  nzPipe.position.y = 2.74;
  nozzleGrp.add(nzBody, nzCone, nzPipe);
  nozzleGrp.children.forEach(m => addPick(m, 'nozzle'));
  scene.add(nozzleGrp);

  // Gasansaugung aus dem Gasraum in den Ejektor (interne Gasrückführung)
  const gasCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.26, 2.18, 0.10),
    new THREE.Vector3(0.24, 2.34, 0.08),
    new THREE.Vector3(0.13, 2.42, 0.03),
    new THREE.Vector3(0.07, 2.40, 0.0),
  ]);
  const gasPipe = new THREE.Mesh(new THREE.TubeGeometry(gasCurve, 24, 0.028, 12), steel(0x7d8b98));
  addPick(gasPipe, 'gasRecycle');
  scene.add(gasPipe);

  // ------------------------------------------------------------- H2-Zufuhr
  const feedCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.05, 2.95, 0),
    new THREE.Vector3(-0.45, 2.95, 0),
    new THREE.Vector3(-0.22, 2.85, 0),
    new THREE.Vector3(-0.20, 2.62, 0),
    new THREE.Vector3(-0.20, 2.45, 0),
  ]);
  const feedPipe = new THREE.Mesh(new THREE.TubeGeometry(feedCurve, 32, 0.022, 12), steel(0x7d8b98));
  addPick(feedPipe, 'h2feed');
  scene.add(feedPipe);
  const valve = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), steel(0x3f8f5f));
  valve.position.set(-0.45, 2.95, 0);
  addPick(valve, 'h2feed');
  scene.add(valve);

  // ------------------------------------------------------------- Externer Umwälzkreislauf
  const loopPts = [
    new THREE.Vector3(0.40, 0.18, 0),
    new THREE.Vector3(0.62, 0.16, 0),
    new THREE.Vector3(0.85, 0.18, 0),   // -> Pumpe
    new THREE.Vector3(0.92, 0.45, 0),
    new THREE.Vector3(0.92, 1.05, 0),   // -> WT unten
    new THREE.Vector3(0.92, 1.95, 0),   // WT oben
    new THREE.Vector3(0.92, 2.60, 0),
    new THREE.Vector3(0.78, 2.94, 0),
    new THREE.Vector3(0.30, 3.02, 0),
    new THREE.Vector3(0.02, 2.99, 0),   // -> Düse
  ];
  const loopCurve = new THREE.CatmullRomCurve3(loopPts, false, 'catmullrom', 0.1);
  const loopPipe = new THREE.Mesh(new THREE.TubeGeometry(loopCurve, 120, 0.035, 14), steel(0x8d99a5));
  addPick(loopPipe, 'extLoop');
  scene.add(loopPipe);

  // Umwälzpumpe
  const pumpGrp = new THREE.Group();
  const pumpBody = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.12, 28), steel(0x4a78a8));
  pumpBody.rotation.x = Math.PI / 2;
  const pumpMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.20, 20), steel(0x5b6670));
  pumpMotor.rotation.z = Math.PI / 2; pumpMotor.position.x = 0.16;
  pumpGrp.add(pumpBody, pumpMotor);
  pumpGrp.position.set(0.85, 0.18, 0);
  pumpGrp.children.forEach(m => addPick(m, 'pump'));
  scene.add(pumpGrp);

  // Wärmetauscher (Rohrbündel, außenliegend)
  const hxMat = steel(0xb87333, { emissive: 0x000000 });
  const hx = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.95, 28), hxMat);
  hx.position.set(0.92, 1.50, 0);
  addPick(hx, 'hx');
  scene.add(hx);
  for (const dy of [-0.36, 0.36]) {
    const stub = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.18, 12), steel(0x3a6ea5));
    stub.rotation.x = Math.PI / 2;
    stub.position.set(0.92, 1.50 + dy, 0.16);
    addPick(stub, 'hx');
    scene.add(stub);
  }

  // ------------------------------------------------------------- Treibstrahl (Kegel)
  const jetMat = new THREE.MeshBasicMaterial({
    color: 0x9fdcff, transparent: true, opacity: 0.35,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
  const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.10, 0.6, 24, 1, true), jetMat);
  jet.position.y = JET_Y - 0.3;
  scene.add(jet);
  const jetCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.03, 0.45, 16),
    new THREE.MeshBasicMaterial({ color: 0xe6f7ff, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  jetCore.position.y = JET_Y - 0.22;
  scene.add(jetCore);

  // ------------------------------------------------------------- Blasen (InstancedMesh)
  const bubbleGeo = new THREE.SphereGeometry(1, 10, 8);
  const bubbleMat = new THREE.MeshPhysicalMaterial({
    color: 0xdff2ff, metalness: 0, roughness: 0.05, transparent: true, opacity: 0.65,
  });
  const bubbles = new THREE.InstancedMesh(bubbleGeo, bubbleMat, MAX_BUBBLES);
  bubbles.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(bubbles);
  // Partikelzustand: Phase 0=Jet, 1=Leitrohr ab, 2=Bodenumlenkung, 3=Ringraum auf
  const bub = Array.from({ length: MAX_BUBBLES }, () => spawnBubble(Math.random() * 2));

  function spawnBubble(progress = 0) {
    const ang = Math.random() * Math.PI * 2;
    return {
      x: Math.cos(ang) * 0.02, z: Math.sin(ang) * 0.02,
      y: JET_Y - progress * 0.1,
      phase: 0, scl: 0.55 + Math.random() * 0.9,
      jx: (Math.random() - 0.5), jz: (Math.random() - 0.5),
      alive: true,
    };
  }

  // ------------------------------------------------------------- Flüssigkeits-Tracer
  const tracerMat = new THREE.MeshBasicMaterial({ color: 0x53e0c4, transparent: true, opacity: 0.8 });
  const tracers = new THREE.InstancedMesh(new THREE.SphereGeometry(0.011, 6, 5), tracerMat, N_TRACERS);
  tracers.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(tracers);
  const trc = Array.from({ length: N_TRACERS }, () => {
    const phase = Math.floor(Math.random() * 4);
    const ang = Math.random() * Math.PI * 2;
    const r = phase >= 2 ? R_DT + 0.04 + Math.random() * (R_V - R_DT - 0.08) : Math.random() * R_DT * 0.8;
    return { phase, x: Math.cos(ang) * r, z: Math.sin(ang) * r, y: 0.3 + Math.random() * 1.6 };
  });

  // Externe Kreislauf-Tracer (laufen entlang der Rohrkurve)
  const extMat = new THREE.MeshBasicMaterial({ color: 0x53e0c4, transparent: true, opacity: 0.9 });
  const extTracers = new THREE.InstancedMesh(new THREE.SphereGeometry(0.018, 8, 6), extMat, N_EXT);
  scene.add(extTracers);
  const extT = Array.from({ length: N_EXT }, (_, i) => i / N_EXT);

  // ------------------------------------------------------------- Beschriftungen
  const labelGroup = new THREE.Group();
  scene.add(labelGroup);
  const labelDefs = [
    ['Treibstrahldüse (Ejektor)', 0.0, 2.42, 0.45],
    ['Leitrohr', 0.0, 1.45, 0.30],
    ['Ringraum ↑', 0.34, 0.95, 0.18],
    ['Prallplatte', 0.0, 0.18, 0.40],
    ['Wärmetauscher', 0.92, 1.55, 0.18],
    ['Umwälzpumpe', 0.85, 0.05, 0.22],
    ['Gasrückführung', 0.30, 2.30, 0.22],
    ['H₂-Zufuhr', -0.62, 3.02, 0.05],
  ];
  for (const [text, x, y, z] of labelDefs) labelGroup.add(makeLabel(text, x, y, z));

  function makeLabel(text, x, y, z) {
    const cv = document.createElement('canvas');
    const ctx = cv.getContext('2d');
    ctx.font = '600 30px "Segoe UI", sans-serif';
    const w = Math.ceil(ctx.measureText(text).width) + 26;
    cv.width = w; cv.height = 46;
    const c2 = cv.getContext('2d');
    c2.fillStyle = 'rgba(10,16,24,0.72)';
    c2.beginPath(); c2.roundRect(0, 0, w, 46, 10); c2.fill();
    c2.strokeStyle = 'rgba(110,170,220,0.55)'; c2.lineWidth = 2; c2.stroke();
    c2.font = '600 26px "Segoe UI", sans-serif';
    c2.fillStyle = '#cfe6f7';
    c2.fillText(text, 13, 32);
    const tex = new THREE.CanvasTexture(cv);
    tex.anisotropy = 4;
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    spr.scale.set(w / 46 * 0.11, 0.11, 1);
    spr.position.set(x, y, z);
    spr.renderOrder = 10;
    return spr;
  }

  // ------------------------------------------------------------- Picking
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let hovered = null;
  renderer.domElement.addEventListener('pointermove', e => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  });
  renderer.domElement.addEventListener('click', () => {
    if (hovered && onSelect) onSelect(hovered.userData.infoKey);
  });

  // ------------------------------------------------------------- Zustand aus Physik
  const st = {
    u_dt: 0.15, u_an: 0.13, u_b: 0.2, d32: 0.0018, epsG: 0.1,
    vD: 27, lambda: 1.3, extSpeed: 0.02, hxLoad: 0.3, T_C: 80, running: true,
  };

  function setState(res, params) {
    st.u_dt = res.u_dt; st.u_an = res.u_an; st.u_b = res.u_b;
    st.d32 = res.d32; st.epsG = res.epsG; st.vD = res.vD; st.lambda = res.lambda;
    st.extSpeed = params.VL_m3h / 3600 / 0.0038 * 0.012; // Skala Rohrgeschwindigkeit
    st.hxLoad = res.thermalLoad; st.T_C = params.T_C;

    // Treibstrahl-Optik
    const js = Math.min(1, st.vD / 45);
    jet.material.opacity = 0.10 + 0.40 * js;
    jet.scale.set(0.6 + js, 0.7 + 0.8 * js, 0.6 + js);
    jet.position.y = JET_Y - 0.3 * jet.scale.y;
    jetCore.material.opacity = 0.2 + 0.5 * js;

    // Flüssigkeitsfarbe mit Temperatur (40 °C blau -> 160 °C warm)
    const t = Math.min(1, Math.max(0, (st.T_C - 40) / 120));
    liquid.material.color.setHSL(0.58 - 0.45 * t, 0.55, 0.33 + 0.06 * t);

    // Wärmetauscher-Last
    const load = Math.min(1.4, st.hxLoad);
    hxMat.emissive.setRGB(load * 0.8, load * 0.18, 0.02 * load);
    hxMat.emissiveIntensity = load > 1 ? 1.2 : 0.7;
  }

  // ------------------------------------------------------------- Animation
  const m4 = new THREE.Matrix4();
  const clock = new THREE.Clock();

  function advanceBubble(b, dt) {
    const slip = Math.min(st.u_b, 0.22);            // Blasenschlupf (Auftrieb)
    if (b.phase === 0) {                            // Strahlzone: schnell abwärts, Kegel
      b.y -= (st.vD * 0.06 + 0.5) * dt;
      const spread = (JET_Y - b.y) * 0.30;
      b.x += b.jx * spread * dt * 3;
      b.z += b.jz * spread * dt * 3;
      if (b.y < DT_TOP) b.phase = 1;
    } else if (b.phase === 1) {                     // Leitrohr abwärts
      b.y -= Math.max(0.02, st.u_dt - slip * 0.5) * dt;
      b.x += b.jx * 0.05 * dt; b.z += b.jz * 0.05 * dt;
      const r = Math.hypot(b.x, b.z);
      if (r > R_DT - 0.02) { b.x *= 0.97; b.z *= 0.97; }
      if (b.y < DT_BOT) b.phase = 2;
    } else if (b.phase === 2) {                     // Bodenumlenkung radial
      const r = Math.hypot(b.x, b.z) || 0.01;
      const vr = Math.max(0.08, st.u_dt) * 1.4;
      b.x += b.x / r * vr * dt; b.z += b.z / r * vr * dt;
      b.y = Math.max(0.26, b.y - 0.05 * dt);
      if (r > R_DT + 0.06) b.phase = 3;
    } else {                                        // Ringraum aufwärts (+ Auftrieb)
      b.y += (st.u_an + slip) * dt;
      b.x += b.jx * 0.03 * dt; b.z += b.jz * 0.03 * dt;
      const r = Math.hypot(b.x, b.z);
      if (r > R_V - 0.04) { b.x *= 0.98; b.z *= 0.98; }
      if (r < R_DT + 0.02) { b.x *= 1.03; b.z *= 1.03; }
      if (b.y > H_LIQ - 0.03) Object.assign(b, spawnBubble()); // Gasraum -> Rückführung zur Düse
    }
  }

  function advanceTracer(p, dt) {
    if (p.phase === 0 || p.phase === 1) {           // Leitrohr abwärts
      p.y -= Math.max(0.03, st.u_dt) * dt;
      if (p.y < DT_BOT) p.phase = 2;
    } else if (p.phase === 2) {
      const r = Math.hypot(p.x, p.z) || 0.01;
      p.x += p.x / r * st.u_dt * 1.5 * dt; p.z += p.z / r * st.u_dt * 1.5 * dt;
      p.y = Math.max(0.24, p.y - 0.05 * dt);
      if (r > R_DT + 0.06) p.phase = 3;
    } else if (p.phase === 3) {                     // Ringraum aufwärts
      p.y += Math.max(0.03, st.u_an) * dt;
      const r = Math.hypot(p.x, p.z);
      if (r > R_V - 0.05) { p.x *= 0.985; p.z *= 0.985; }
      if (p.y > H_LIQ - 0.08) p.phase = 4;
    } else {                                        // oben radial einwärts -> Leitrohr
      const r = Math.hypot(p.x, p.z) || 0.01;
      p.x -= p.x / r * st.u_an * 1.6 * dt; p.z -= p.z / r * st.u_an * 1.6 * dt;
      if (r < R_DT * 0.7) { p.phase = 1; p.y = Math.min(p.y, DT_TOP - 0.02); }
    }
  }

  let bubbleTarget = 400;

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05) * ANIM_SPEED;

    // Sichtbare Blasenzahl ~ Gasgehalt
    bubbleTarget = Math.round(Math.min(MAX_BUBBLES, 80 + st.epsG * 4200));
    const rVis = Math.min(0.045, Math.max(0.006, st.d32 * BUBBLE_VIS));

    for (let i = 0; i < MAX_BUBBLES; i++) {
      const b = bub[i];
      if (i < bubbleTarget) {
        advanceBubble(b, dt);
        const s = rVis * b.scl;
        m4.makeScale(s, s, s).setPosition(b.x, b.y, b.z);
      } else {
        m4.makeScale(0, 0, 0).setPosition(0, -10, 0);
      }
      bubbles.setMatrixAt(i, m4);
    }
    bubbles.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < N_TRACERS; i++) {
      const p = trc[i];
      advanceTracer(p, dt);
      m4.makeScale(1, 1, 1).setPosition(p.x, p.y, p.z);
      tracers.setMatrixAt(i, m4);
    }
    tracers.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < N_EXT; i++) {
      extT[i] = (extT[i] + st.extSpeed * dt) % 1;
      const pos = loopCurve.getPointAt(extT[i]);
      m4.makeScale(1, 1, 1).setPosition(pos.x, pos.y, pos.z);
      extTracers.setMatrixAt(i, m4);
    }
    extTracers.instanceMatrix.needsUpdate = true;

    // Pumpe dreht
    pumpGrp.rotation.z += dt * 2.5;
    pumpGrp.rotation.z %= Math.PI * 2;

    // Hover-Picking
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(pickables, false);
    const hit = hits.length ? hits[0].object : null;
    if (hit !== hovered) {
      if (hovered?.material?.emissive) hovered.material.emissiveIntensity = hovered === hx ? hxMat.emissiveIntensity : 0;
      hovered = hit;
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
      if (hovered?.material?.emissive && hovered !== hx) {
        hovered.material.emissive = new THREE.Color(0x2a78c2);
        hovered.material.emissiveIntensity = 0.45;
      }
      const tip = document.getElementById('tooltip');
      if (tip) tip.textContent = hit ? (COMPONENT_NAMES[hit.userData.infoKey] || '') : '';
    }

    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  });

  return {
    setState,
    setLabelsVisible: v => { labelGroup.visible = v; },
  };
}

export const COMPONENT_NAMES = {
  vessel: 'Druckbehälter',
  liquid: 'Flüssigphase (Reaktionsgemisch + Pd/C-Slurry)',
  draftTube: 'Leitrohr (Einsteckrohr)',
  nozzle: 'Treibstrahldüse / Ejektor',
  plate: 'Prallplatte',
  gasRecycle: 'Interne Gasrückführung',
  h2feed: 'H₂-Zufuhr (druckgeregelt)',
  extLoop: 'Externer Umwälzkreislauf',
  pump: 'Umwälzpumpe',
  hx: 'Außenliegender Wärmetauscher',
};
