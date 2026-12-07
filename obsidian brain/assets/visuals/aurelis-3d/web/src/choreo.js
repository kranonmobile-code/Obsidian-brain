/**
 * Wisselchoreografie (ontwerpbrief §3). Tijden in seconden vanaf de commit,
 * hoogtes in mm: y_b = hoogte van het laagste punt boven het water.
 *
 *   0,000        commit (UI, variant, prijs: nooit wachten op beeld)
 *   0,000-0,100  inademing: y_b -> 13,5 (easeOutSine)
 *   0,100-0,300  val naar 0, ease-in kwadratisch (contact 135 mm/s)
 *   0,300        eerste contact, de voorste middensteen op de as
 *   0,300-0,720  onderdompeling, bijna constante snelheid 135 -> 148 mm/s
 *   ~0,570       LAST THING ON: de sluiting kruist als laatste
 *   0,720        wissel onder water (kleur, maat, yaw -> 0)
 *   0,720-1,200  opkomst: y_b = 13,2 - a/2 (1,2 - t)^2, a zo dat de
 *                sluitingstop op 0,767 doorbreekt: FIRST THING FELT
 *   1,200        apex (1,2 mm boven rust), draaien weer vrij
 *   1,200-1,600  kritisch gedempt uitzakken naar 12,0
 *   ~1,250       klik-glint op de sluitkast
 */
export const REST = 12.0;
export const T = {
  inhale: 0.10, contact: 0.30, swap: 0.72, surface: 0.767, apex: 1.20, settle: 1.60, glint: 1.25,
};
const APEX = 13.2;

const easeOutSine = (x) => Math.sin((x * Math.PI) / 2);
export const easeInOutSine = (x) => -(Math.cos(Math.PI * x) - 1) / 2;

/** Versnelling van de onderdompeling zodat y_b(0,6) = -(H + 5). */
function diveAccel(Hmm) {
  return Math.max(0, (Hmm + 5 - 135 * 0.3) / 0.045);
}

/** Opkomstversnelling zodat de top (Htop boven het laagste punt) op 0,767 doorbreekt. */
function riseAccel(HtopMm) {
  const s = T.apex - T.surface;
  return (2 * (APEX + HtopMm)) / (s * s);
}

/**
 * @param {number} t     seconden sinds de commit
 * @param {number} y0    y_b op het moment van de commit (rust = 12)
 * @param {number} Ha    verticale omvang van de duikende armband (mm)
 * @param {number} HtopB top van de opkomende armband boven zijn laagste punt (mm)
 * @param {boolean} settle  false: stop op de apex (een wachtende keuze duikt meteen)
 */
export function swapHeight(t, y0, Ha, HtopB, settle = true) {
  if (t <= 0) return y0;
  if (t < T.inhale) return y0 + (13.5 - y0) * easeOutSine(t / T.inhale);
  if (t < T.contact) {
    const x = (t - T.inhale) / (T.contact - T.inhale);
    return 13.5 * (1 - x * x);
  }
  if (t < T.swap) {
    const s = t - T.contact;
    return -(135 * s + 0.5 * diveAccel(Ha) * s * s);
  }
  if (t < T.apex) {
    const s = T.apex - t;
    return APEX - 0.5 * riseAccel(HtopB) * s * s;
  }
  if (!settle) return APEX;
  const s = t - T.apex;
  const w = 20;
  if (t >= T.settle) return REST;
  return REST + (APEX - REST) * (1 + w * s) * Math.exp(-w * s);
}

/** Knik bij een tik op de actieve kleur: 1,5 mm op in 120 ms, neer in 200 ms. */
export function nodHeight(t) {
  if (t <= 0 || t >= 0.32) return REST;
  if (t < 0.12) return REST + 1.5 * easeOutSine(t / 0.12);
  return REST + 1.5 * (1 - easeInOutSine((t - 0.12) / 0.2));
}

/**
 * Entree (04-12): één volledige draai om de verticale as, 0 -> 360 graden
 * tussen 0,3 en 2,9 s, zacht in en uit. Zo ziet de bezoeker meteen dat de
 * armband rondom te bekijken is, en eindigt ze exact in de ruststand.
 * Totaal 2,6 s automatische beweging: onder de 5 s van WCAG 2.2.2.
 */
export function entranceYaw(t) {
  if (t < 0.3) return 0;
  if (t >= 2.9) return 0;
  const x = (t - 0.3) / 2.6;
  const k = x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  return 360 * k;
}
