// ============================================================================
// info.js — Technische Beschreibungen der Reaktorkomponenten (Klick im 3D-Modell)
// ============================================================================

export const INFO_TEXTS = {
  nozzle: {
    html: `
<p>Das Herzstück des Strahlschlaufenreaktors. Die Umwälzpumpe drückt die Flüssigkeit mit
20–40&nbsp;m/s durch die Treibdüse. Der austretende Freistrahl erzeugt im Ansaugraum des
Ejektors einen Unterdruck und saugt Gas aus dem Kopfraum an (Treibstrahl-Prinzip, kein
separater Verdichter nötig).</p>
<p>Im anschließenden <b>Mischrohr</b> (d_M ≈ 3·d_D) kollabiert der Strahl in einem
Impulsaustausch-Stoß: Hier herrschen lokale Energiedissipationsraten von
10²–10⁴&nbsp;W/kg — zwei bis drei Größenordnungen über dem Reaktormittel. Das erzeugt
Primärblasen von 0,5–2&nbsp;mm (Sauterdurchmesser) und Phasengrenzflächen bis
2000&nbsp;m²/m³, unerreichbar für klassische Rührkessel (Rührer: ε ≈ 1–5&nbsp;W/kg überall).</p>
<p><b>Auslegungsregeln:</b> v_D = 15–45&nbsp;m/s; darunter bricht die Gasansaugung ein
(λ&nbsp;→&nbsp;0), darüber drohen Kavitation und Erosion. Das Ansaugverhältnis
λ&nbsp;=&nbsp;V̇_G/V̇_L liegt typisch bei 0,5–2. Die Strahlleistung skaliert mit
P&nbsp;∝&nbsp;ρ/2·v_D²·V̇_L — bei fester Düse also mit V̇_L³.</p>`,
  },
  draftTube: {
    html: `
<p>Das zentrale Leitrohr trennt Abwärtsströmung (innen) und Aufwärtsströmung (Ringraum)
und prägt damit die definierte Schlaufenströmung — das namensgebende Merkmal des
Reaktortyps. Der Treibstrahl reißt umgebende Flüssigkeit mit (Strahlpumpeneffekt) und
treibt so einen inneren Umlauf, der den Düsenvolumenstrom um den Faktor
R_U&nbsp;≈&nbsp;3–8 übersteigt.</p>
<p><b>Geometrieoptimum nach Blenke:</b> D_Leitrohr/D_Reaktor ≈ 0,5–0,6, sodass
Leitrohr- und Ringraumquerschnitt etwa gleich sind (minimierter Umlenkverlust).
Schlankheitsgrad H/D = 3–10. Die Abwärtsgeschwindigkeit im Leitrohr muss über der
Blasenaufstiegsgeschwindigkeit (~0,2&nbsp;m/s) liegen, damit Gasblasen mit nach unten
transportiert werden — das verlängert ihre Verweilzeit weit über die einfacher
Blasensäulen.</p>
<p>Folge: enge Verweilzeitverteilung der Umwälzung, hohe Turbulenz, keine Totzonen —
der Reaktor verhält sich global wie ein idealer Rührkessel mit Mischzeiten von
1–3&nbsp;Minuten bei 1&nbsp;m³.</p>`,
  },
  vessel: {
    html: `
<p>Druckbehälter (hier: D = 0,8&nbsp;m, H_zyl = 2,4&nbsp;m, V_L = 1&nbsp;m³,
Auslegung bis 50&nbsp;bar) mit Klöpper-/Korbbogenböden. Strahlschlaufenreaktoren werden
schlank gebaut (H/D = 3–10): Die Schlaufenströmung braucht keine Rührwelle, keine
Gleitringdichtung und keine Strombrecher — bei Hochdruck-Hydrierungen ein erheblicher
Sicherheits- und Kostenvorteil (keine dynamische Wellendichtung gegen H₂).</p>
<p>Typische industrielle Einsatzgebiete: katalytische Hydrierungen (Nitroaromaten,
Fettsäuren/-nitrile, Zucker→Zuckeralkohole), Oxidationen, Phosgenierungen,
Carbonylierungen, aerobe Hochleistungsfermentationen. Baugrößen von 0,1 bis
&gt;100&nbsp;m³ (z.&nbsp;B. Buss-Loop®-Verfahren).</p>`,
  },
  liquid: {
    html: `
<p>Reaktionsgemisch: Nitrobenzol/Anilin im Lösungsmittel mit suspendiertem
Pd/C-Pulverkatalysator (1–60&nbsp;µm). Die hohe Turbulenz der Schlaufe hält den
Katalysator vollständig suspendiert; der Flüssig/Feststoff-Stoffübergang ist wegen der
großen spezifischen Partikeloberfläche selten limitierend.</p>
<p>Die Farbe im Modell deutet die Betriebstemperatur an. Der Gasgehalt ε_G (sichtbare
Blasendichte) liegt betriebstypisch bei 5–25&nbsp;%; oberhalb ~30&nbsp;% koaleszieren
die Blasen, die Dichtedifferenz Leitrohr/Ringraum bricht zusammen und die Umwälzung
wird instabil (Flutgrenze).</p>`,
  },
  plate: {
    html: `
<p>Die Prallplatte unterhalb des Leitrohrs lenkt den abwärts gerichteten
Zweiphasenstrahl radial in den Ringraum um. Sie verhindert das Einschlagen des Strahls
auf den Behälterboden (Erosion, Schwingungsanregung) und vergleichmäßigt die
Strömungsumkehr — der hydraulische Verlustbeiwert der 180°-Umlenkung bestimmt
maßgeblich das erreichbare Umwälzverhältnis R_U.</p>
<p>In der Umlenkzone werden zudem durch die Scherung erneut Blasen zerteilt
(Sekundärdispergierung).</p>`,
  },
  gasRecycle: {
    html: `
<p>Nicht abreagiertes Gas steigt im Ringraum auf, scheidet sich an der Flüssigkeitsoberfläche
ab und sammelt sich im Kopfraum. Von dort saugt es der Ejektor selbsttätig wieder an —
<b>interne Gasrückführung ohne Kreisgasverdichter</b>. Frisch-H₂ wird nur druckgeregelt
nachgespeist, exakt im Maß des chemischen Verbrauchs (Dead-End-Fahrweise).</p>
<p>Vorteile: H₂-Ausnutzung nahe 100&nbsp;%, keine Abgasverluste, der Gasdurchsatz durch
die Dispergierzone ist vom Frischgasbedarf entkoppelt — die Begasungsrate wird allein
über die Treibstrahlleistung eingestellt.</p>`,
  },
  h2feed: {
    html: `
<p>Wasserstoff-Nachspeisung über Druckregelventil: Der Reaktordruck wird konstant
gehalten; der gemessene H₂-Massenstrom ist direkt proportional zur momentanen
Reaktionsgeschwindigkeit und dient als Online-Umsatzmesssignal
(<i>Hydrogen-Uptake-Monitoring</i>) — Reaktionsende am Abknicken des
H₂-Verbrauchs erkennbar.</p>
<p>Der Partialdruck p_H₂ ≈ 0,95·p (abzüglich Lösungsmitteldampfdruck) bestimmt über das
Henry-Gesetz c* = p_H₂/He die Sättigungskonzentration und damit die Triebkraft des
Stofftransports — Druckerhöhung wirkt linear auf die Reaktionsrate, solange die
Kinetik 1. Ordnung in H₂ ist.</p>`,
  },
  extLoop: {
    html: `
<p>Der externe Kreislauf entnimmt Flüssigkeit am Behälterboden, fördert sie über
Pumpe und Wärmetauscher zurück zur Treibstrahldüse (typisch 5–10 Reaktorvolumina pro
Stunde). Er erfüllt drei Funktionen zugleich: <b>Energieeintrag</b> (Treibstrahl),
<b>Wärmeabfuhr</b> (außenliegender WT) und <b>Probenahme/Katalysatorfiltration</b>
(Querstromfilter im Teilstrom möglich).</p>
<p>Da die gesamte Mischenergie hydraulisch eingetragen wird, ist der Leistungseintrag
stufenlos und unabhängig vom Füllstand regelbar — anders als beim Rührer, dessen
Newton-Zahl die Leistung an Drehzahl und Bewetterung koppelt.</p>`,
  },
  pump: {
    html: `
<p>Umwälzpumpe (Kreiselpumpe, gasblasentolerantes Laufrad oder Spaltrohrmotor-Bauart
für H₂-Dichtheit). Sie ist der einzige bewegte Apparat des Systems — der Reaktor selbst
ist frei von rotierenden Einbauten.</p>
<p>Auslegung: Förderdruck 3–10&nbsp;bar über Reaktordruck (Düsenvordruck
Δp ≈ ρ/2·v_D²), Förderstrom = Treibstrahlstrom V̇_L. Der gesamte Leistungseintrag des
Reaktors ist P = Δp·V̇_L — direkt messbar, exakt skalierbar (Scale-up-Kriterium
P/V = konst. zusammen mit konstantem k_L·a).</p>`,
  },
  hx: {
    html: `
<p>Außenliegender Rohrbündel- oder Plattenwärmetauscher im Umwälzkreislauf. Die
Hydrierwärme (hier 182&nbsp;kJ/mol&nbsp;H₂, d.&nbsp;h. mehrere 100&nbsp;kW/m³ bei
voller Rate) wird außerhalb des Reaktors abgeführt — die Austauschfläche ist damit
<b>unabhängig vom Reaktorvolumen frei skalierbar</b>. Das löst das zentrale
Scale-up-Problem gerührter Behälter, deren Mantelfläche nur mit V^⅔ wächst.</p>
<p>Im Modell färbt sich der Apparat mit steigender Auslastung; oberhalb 100&nbsp;%
Kühllast droht thermisches Durchgehen (Arrhesius-Beschleunigung &gt; Wärmeabfuhr).
Gegenmaßnahmen: T oder c_Kat senken, p reduzieren, H₂-Zufuhr drosseln.</p>`,
  },
};

// ============================================================================
// Modellannahmen & Korrelationen (Button „Modell & Korrelationen“)
// ============================================================================
export const MODEL_DOC = `
<p><b>Modellreaktion:</b> C₆H₅NO₂ + 3 H₂ → C₆H₅NH₂ + 2 H₂O an Pd/C (Slurry),
ΔH_R = −545 kJ/mol, pseudo-1. Ordnung in c_H₂: r = k_m(T)·c_Kat·c_H₂ mit
k_m(80 °C) = 0,010 m³/(kg·s), E_A = 45 kJ/mol (Arrhenius).</p>

<table class="doc-table">
<tr><th>Größe</th><th>Ansatz</th><th>Quelle</th></tr>
<tr><td>Strahlleistung</td><td>P = ρ/2 · v_D² · V̇_L; &nbsp; ε̄ = P/(ρV_L)</td><td>—</td></tr>
<tr><td>lokale Dissipation</td><td>ε_lok = 0,4·P/(ρ·V_Mischrohr), d_M = 3d_D, L_M = 8d_M</td><td>Ejektormodell</td></tr>
<tr><td>Gasansaugung</td><td>λ = 1,8·(1 − e^−(v_D−4)/15)</td><td>empirisch (Ejektorkennfeld)</td></tr>
<tr><td>Sauterdurchmesser</td><td>d₃₂ = 1,5 · 0,7·σ^0,6/(ε_lok^0,4·ρ^0,2)</td><td>Calderbank (1958), Koaleszenzfaktor 1,5</td></tr>
<tr><td>Blasenaufstieg</td><td>u_b = √(2,14σ/(ρ·d₃₂) + 0,505·g·d₃₂)</td><td>Mendelson (1967)</td></tr>
<tr><td>Gasgehalt</td><td>ε_G = u_G/(1,2·u_G + u_b)</td><td>Drift-Flux, Zuber–Findlay (1965)</td></tr>
<tr><td>Phasengrenzfläche</td><td>a = 6·ε_G/d₃₂</td><td>—</td></tr>
<tr><td>k_L</td><td>k_L = 0,09·(ε̄·ν)^¼·Sc^−½ (Vorfaktor an H₂-Daten kalibriert)</td><td>Lamont &amp; Scott (1970)</td></tr>
<tr><td>H₂-Löslichkeit</td><td>c* = 3,5 mol/(m³·bar) · p_H₂ · e^(ΔH_sol/R·(1/298−1/T))</td><td>Henry, ΔH_sol = +4 kJ/mol</td></tr>
<tr><td>Umwälzung</td><td>V̇_U = R_U·V̇_L, R_U = 3,5; t_m ≈ 4·t_U</td><td>Blenke (1979)</td></tr>
<tr><td>eff. Rate</td><td>r_H₂ = c* / (1/k_La + 1/k₁) — Widerstände in Serie</td><td>Zweifilmmodell</td></tr>
<tr><td>Hatta-Zahl</td><td>Ha = √(k₁·D_H₂)/k_L; Ha &lt; 0,3: Reaktion im Bulk</td><td>—</td></tr>
<tr><td>Wärme</td><td>Q̇_R = r_H₂·ΔH·V_L; Q̇_K = UA·(T−T_KW), UA = 12 kW/K</td><td>—</td></tr>
</table>

<p><b>Vereinfachungen:</b> Flüssig/Feststoff-Filmwiderstand und Porendiffusion des
Pd/C vernachlässigt (feiner Slurry-Katalysator, Weisz-Modul ≪ 1); ideale Durchmischung
der Flüssigphase (gerechtfertigt: t_m ≪ Chargenzeit); isothermer Betriebspunkt
(Wärmebilanz wird als Nebenbedingung geprüft, nicht dynamisch integriert);
Gasphase = reines H₂ + Lösungsmitteldampf (p_H₂ = 0,95·p); Stoffdaten
temperaturkonstant außer Löslichkeit und Kinetik.</p>

<p><b>Darstellung:</b> Blasen ca. 10-fach vergrößert, Strömung 3-fach Zeitraffer —
alle angezeigten Zahlenwerte sind dagegen unskalierte Modellergebnisse in SI-Einheiten.</p>

<p><b>Literatur:</b> Blenke, Adv. Biochem. Eng. 13 (1979) 121 · Zlokarnik,
<i>Stirring — Theory and Practice</i>, Wiley-VCH (2001) · van’t Riet, Ind. Eng. Chem.
Proc. Des. Dev. 18 (1979) · Calderbank, Trans. Inst. Chem. Eng. 36 (1958) ·
Lamont &amp; Scott, AIChE J. 16 (1970) · Mendelson, AIChE J. 13 (1967).</p>`;
