# Strahlschlaufenreaktor — Interaktives 3D-Prozessmodell

Interaktives 3D-Modell eines **Jet-Loop-Reaktors (Strahlschlaufenreaktors)** mit gekoppeltem
Hydrodynamik-, Stofftransport- und Reaktionsmodell. Modellprozess ist die katalytische
Slurry-Hydrierung von Nitrobenzol zu Anilin an Pd/C — eine klassische industrielle
Anwendung dieses Reaktortyps (z. B. Buss-Loop®-Verfahren).

**Live-Demo:** https://loggel.github.io/jet-loop-reactor/

![Reaktorschema](docs/screenshot.png)

## Funktionsprinzip

Eine Umwälzpumpe drückt das Reaktionsgemisch mit 15–45 m/s durch eine **Treibstrahldüse
(Ejektor)** am Reaktorkopf. Der Freistrahl saugt Gas aus dem Kopfraum an (interne
Gasrückführung ohne Kreisgasverdichter) und dispergiert es im Mischrohr bei lokalen
Energiedissipationsraten von 10²–10⁴ W/kg zu Primärblasen von 0,5–2 mm. Das zentrale
**Leitrohr** prägt eine definierte Schlaufenströmung: abwärts im Leitrohr (Blasen werden
gegen ihren Auftrieb mitgerissen → lange Gasverweilzeit), aufwärts im Ringraum. Die
Reaktionswärme wird über einen **außenliegenden Wärmetauscher** im Umwälzkreislauf
abgeführt — die Austauschfläche ist damit unabhängig vom Reaktorvolumen skalierbar.

## Interaktive Parameter und ihre Wirkungen

| Parameter | Bereich | Primäre Wirkkette |
|---|---|---|
| Düsendurchmesser d_D | 8–30 mm | v_D = V̇/A → Strahlleistung P ∝ v_D² · V̇, Gasansaugung λ(v_D), lokale Dissipation → d₃₂, a, k_L·a |
| Treibstrahlstrom V̇_L | 5–60 m³/h | P ∝ V̇³ (feste Düse), Umwälzstrom, Umlauf-/Mischzeit |
| Reaktordruck p | 2–50 bar | c*_H₂ = p_H₂/He (Henry) → linear in Transferrate und Reaktionsrate |
| Temperatur T | 40–160 °C | Arrhenius k(T) (E_A = 45 kJ/mol) → Regimeverschiebung Kinetik → Stofftransport; Wärmelast vs. Kühlgrenze |
| Katalysator c_Kat | 0,2–6 kg/m³ | k₁ = k_m·c_Kat; oberhalb der Transportgrenze abnehmender Grenznutzen |
| Eduktkonzentration c_A,0 | 0,5–4 mol/L | H₂-Gesamtbedarf, Chargenzeit t₉₀/t₉₉ |

Live berechnet und angezeigt: Strahlleistung, mittlere/lokale Energiedissipation,
Ansaugverhältnis λ, Sauterdurchmesser d₃₂, Gasgehalt ε_G, Phasengrenzfläche a, k_L, k_L·a,
H₂-Sättigung c*, Hatta-Zahl mit Regimeklassifikation, Widerstandsverteilung
(G/L-Transport vs. Kinetik), effektive H₂-Verbrauchsrate, Raum-Zeit-Ausbeute,
Batch-Umsatzverlauf X(t) mit t₉₀/t₉₉, Wärmeproduktion vs. Kühlleistung sowie
Betriebswarnungen (Kavitation, Flutgrenze, thermisches Durchgehen, Transportlimitierung).

## Modellkorrelationen

| Größe | Ansatz | Quelle |
|---|---|---|
| Sauterdurchmesser | d₃₂ ∝ σ^0,6 / (ε_lok^0,4 · ρ^0,2) | Calderbank (1958) |
| Blasenaufstieg | u_b = √(2,14σ/(ρd₃₂) + 0,505·g·d₃₂) | Mendelson (1967) |
| Gasgehalt | Drift-Flux ε_G = u_G/(1,2u_G + u_b) | Zuber–Findlay (1965) |
| k_L | k_L ∝ (ε̄·ν)^¼ · Sc^−½ | Lamont & Scott (1970) |
| Umwälzung/Mischzeit | V̇_U = R_U·V̇_L, t_m ≈ 4·t_U | Blenke (1979) |
| Effektive Rate | r = c* / (1/k_La + 1/k₁), Widerstände in Serie | Zweifilmmodell |

Alle Annahmen, Vereinfachungen und Quellen sind in der App unter
**„Modell & Korrelationen"** dokumentiert. Darstellungshinweis: Blasen ~10-fach
vergrößert, Strömung 3-fach Zeitraffer — die Zahlenwerte sind unskalierte
Modellergebnisse (SI).

## Technik / Lokal starten

Reines Vanilla-JS + [Three.js](https://threejs.org/) (ES-Module via CDN-Importmap),
kein Build-Schritt. Lokal wegen ES-Modulen über einen HTTP-Server starten:

```bash
python -m http.server 8000
# -> http://localhost:8000
```

```
index.html        Layout, Importmap
js/physics.js     Prozessmodell (Hydrodynamik, Stofftransport, Kinetik, Wärmebilanz)
js/reactor3d.js   Three.js-Szene (Geometrie 1:1 in Metern, Blasen-/Tracer-Animation)
js/info.js        Komponentenbeschreibungen, Modelldokumentation
js/main.js        UI-Bindung, Ergebnistabellen, Umsatz-Zeit-Diagramm
```

## Literatur

- Blenke, H.: *Loop Reactors*. Advances in Biochemical Engineering 13 (1979) 121–214
- Zlokarnik, M.: *Stirring — Theory and Practice*. Wiley-VCH (2001)
- van't Riet, K.: Ind. Eng. Chem. Process Des. Dev. 18 (1979) 357
- Calderbank, P. H.: Trans. Inst. Chem. Eng. 36 (1958) 443
- Lamont, J. C.; Scott, D. S.: AIChE J. 16 (1970) 513
- Mendelson, H. D.: AIChE J. 13 (1967) 250

## Lizenz

MIT
