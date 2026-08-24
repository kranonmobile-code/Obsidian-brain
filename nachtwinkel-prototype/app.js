/* ============================================================
   Nachtwinkel Herentals — Fase 0/1 prototype (demo)
   Bron: sources/nachtwinkel-mastercontext-2026-08-03.md
   - ShopCash/progressie: lokaal (prototype mag, bron §12.2)
   - NightCoins/coupons: GESIMULEERD — productie = server-side ledger
   - Alle NIET DOEN-grenzen gerespecteerd: geen kans met echte
     waarde, geen NC/sec, geen gems/energy, geen valse timers.
   Aannames van dit prototype: zie ASSUMPTIONS onderaan CONFIG
   (in-app onder Profiel → "Over deze demo").
   ============================================================ */
"use strict";

/* ================= CONFIG ================= */

// §8.5 — baseline-upgrades (exact). De laatste 3 zijn latere upgrades
// waarvoor de bron géén waarden geeft: eigen prototype-aanname.
const UPGRADES = [
  { id:"chipsrek",  name:"Chipsrek",          emoji:"🍟", base:10,    growth:1.07,  type:"ps",   val:0.18 },
  { id:"kassa",     name:"Kassa",             emoji:"🧾", base:45,    growth:1.09,  type:"tap",  val:0.65 },
  { id:"frigo",     name:"Drankenfrigo",      emoji:"🧊", base:60,    growth:1.075, type:"ps",   val:0.95 },
  { id:"snoeprek",  name:"Snoeprek",          emoji:"🍬", base:180,   growth:1.08,  type:"ps",   val:2.60 },
  { id:"licht",     name:"Verlichting",       emoji:"💡", base:300,   growth:1.12,  type:"mult", val:0.03 },
  { id:"kassier",   name:"Kassier",           emoji:"🧑‍💼", base:750,   growth:1.13,  type:"ps",   val:4.5 },
  { id:"energywall",name:"Energy Drink Wall", emoji:"⚡", base:2400,  growth:1.09,  type:"ps",   val:14,  assumed:true },
  { id:"scooter",   name:"Delivery Scooter",  emoji:"🛵", base:9000,  growth:1.10,  type:"ps",   val:48,  assumed:true },
  { id:"neon",      name:"Neon Gevelbord",    emoji:"🌃", base:30000, growth:1.15,  type:"mult", val:0.05, assumed:true, rebornKey:true },
  { id:"vitrine",   name:"Premium Vitrine",   emoji:"💎", base:120000,growth:1.11,  type:"ps",   val:180, assumed:true },
];

// Gegenereerde game-assets (Higgsfield/Recraft). Ontbreekt een bestand,
// dan valt de UI terug op emoji — de app blijft altijd werken.
const ASSETS = {
  scene:      "assets/gen/scene.png",
  bgCity:     "assets/gen/bg-city.png",
  mascot:     "assets/gen/mascot.png",
  shopcash:   "assets/gen/ic-shopcash.png",
  nightcoin:  "assets/gen/ic-nightcoin.png",
  reborn:     "assets/gen/ic-reborn.png",
  gift:       "assets/gen/ic-gift.png",
  cardback:   "assets/gen/card-back.png",
  streak:     "assets/gen/ic-streak.png",
  missies:    "assets/gen/ic-missies.png",
  logo:       "assets/prev-app/img00.png",
  upg: {
    chipsrek:"assets/gen/upg-chipsrek.png", kassa:"assets/gen/upg-kassa.png",
    frigo:"assets/gen/upg-frigo.png", snoeprek:"assets/gen/upg-snoeprek.png",
    licht:"assets/gen/upg-licht.png", kassier:"assets/gen/mascot.png",
    energywall:"assets/gen/upg-energywall.png", scooter:"assets/gen/upg-scooter.png",
    neon:"assets/gen/upg-neon.png", vitrine:"assets/gen/upg-vitrine.png",
  },
  cat: { alles:"assets/gen/cat-alles.png", drank:"assets/gen/cat-drank.png", energy:"assets/gen/cat-energy.png",
    chips:"assets/gen/cat-chips.png", snack:"assets/gen/cat-snack.png", choco:"assets/gen/cat-choco.png",
    uscandy:"assets/gen/cat-uscandy.png", jpcandy:"assets/gen/cat-jpcandy.png", noodles:"assets/gen/cat-noodles.png", ijs:"assets/gen/cat-ijs.png" },
  prod: { p01:"assets/gen/prod-p01.png", p02:"assets/gen/prod-p02.png", p03:"assets/gen/prod-p03.png",
    p04:"assets/gen/prod-p04.png", p05:"assets/gen/prod-p05.png", p06:"assets/gen/prod-p06.png",
    p07:"assets/gen/prod-p07.png", p08:"assets/gen/prod-p08.png", p09:"assets/gen/prod-p09.png",
    p10:"assets/gen/prod-p10.png", p11:"assets/gen/prod-p11.png", p12:"assets/gen/prod-p12.png",
    p13:"assets/gen/prod-p13.png", p14:"assets/gen/prod-p14.png", p15:"assets/gen/prod-p15.png",
    p16:"assets/gen/prod-p16.png", p17:"assets/gen/prod-p17.png", p18:"assets/gen/prod-p18.png", p19:"assets/gen/prod-p19.png" },
  card: { c1:"assets/gen/card-c1.png", c2:"assets/gen/card-c2.png", c3:"assets/gen/card-c3.png", c4:"assets/gen/card-c4.png",
    e1:"assets/gen/card-e1.png", e2:"assets/gen/card-e2.png", e3:"assets/gen/card-e3.png", e4:"assets/gen/card-e4.png" },
  badge: { starter:"assets/gen/badge-starter.png", upgrader:"assets/gen/badge-upgrader.png", nachtraaf:"assets/gen/badge-nachtraaf.png",
    "nw-cap":"assets/gen/badge-nw-cap.png", "nw-hoodie":"assets/gen/badge-nw-hoodie.png", "chips-set":"assets/gen/badge-chips-set.png",
    "energy-set":"assets/gen/badge-energy-set.png", miljonair:"assets/gen/badge-miljonair.png", nightboss:"assets/gen/badge-nightboss.png" },
  rw: { kort1:"assets/gen/rw-kort.png", kort2:"assets/gen/rw-kort.png", lever:"assets/gen/rw-lever.png",
    blik:"assets/gen/rw-blik.png", chips:"assets/gen/rw-chips.png", tien:"assets/gen/rw-tien.png", vip:"assets/gen/rw-vip.png" },
  cust: ["assets/gen/cust1.png", "assets/gen/cust2.png", "assets/gen/cust3.png"],
  tap: "assets/gen/ic-tap.png", tas: "assets/gen/ic-tas.png",
  cosCap: "assets/gen/cos-cap.png", cosHoodie: "assets/gen/cos-hoodie.png",
  evFriday: "assets/gen/ev-friday.png", evRush: "assets/gen/ev-rush.png", evBoost: "assets/gen/ev-boost.png",
};
function artImg(src, cls){
  if (!src) return "";
  return '<img src="' + src + '" alt="" class="' + (cls || "") + '" onerror="this.remove()">';
}
// Icoon met emoji-fallback: art als het bestand er is, anders de emoji
function iconOr(src, emoji, cls){
  if (!src) return emoji;
  return '<img src="' + src + '" alt="" class="' + (cls || "") + '" onerror="this.replaceWith(\'' + emoji + '\')">';
}
// Inline currency-muntjes (vervangen 🌙/💵 in knoppen en bedragen)
function ncI(){ return '<img class="coin-i" src="' + ASSETS.nightcoin + '" alt="NC" onerror="this.replaceWith(\'🌙\')">'; }
function scI(){ return '<img class="coin-i" src="' + ASSETS.shopcash + '" alt="SC" onerror="this.replaceWith(\'💵\')">'; }
// Daily login-beloningen per streakdag (cyclus van 7): ShopCash-factor + cosmetics.
// NC komt apart via de bestaande gecapte streak-uitkering (+5/dag).
const DAILY_REWARDS = [
  { f:1,   ico:"💵", label:"ShopCash" },
  { f:1.5, ico:"💵", label:"ShopCash" },
  { f:2,   ico:"🧢", label:"NW Cap", badge:"nw-cap" },
  { f:2.5, ico:"💵", label:"ShopCash" },
  { f:3,   ico:"💵", label:"ShopCash" },
  { f:4,   ico:"🧥", label:"NW Hoodie", badge:"nw-hoodie" },
  { f:6,   ico:"🎁", label:"MEGA", mega:true },
];

// §8.6 — milestone-multipliers. AANNAME: "vervangend" (hoogste geldt),
// cumulatief-of-niet is een open beslissing (#9).
const MILESTONES = [[10,1.5],[25,2],[50,2],[100,3],[250,5],[500,8]];
// §6.2 — generatorlevel-mijlpalen die NC geven (bedragen = aanname, via cap-ledger)
const NC_GEN_MILESTONES = { 100:10, 250:15, 500:25 };

// §6.5 — game-only NC-caps. Bron geeft band 25–40/dag en 150–250/week;
// prototype kiest 30/180 (aanname, serverconfigurable in productie).
const NC_DAY_CAP = 30;
const NC_WEEK_CAP = 180;

// §6.3 — rewardcatalogus (exact, werkbaseline)
const REWARDS = [
  { id:"kort1",  emoji:"💶", name:"€1 korting",            cost:100, cond:"vanaf €15" },
  { id:"kort2",  emoji:"💶", name:"€2 korting",            cost:180, cond:"vanaf €25" },
  { id:"lever",  emoji:"🛵", name:"Gratis levering",       cost:200, cond:"vanaf €30" },
  { id:"blik",   emoji:"🥤", name:"Gratis blikje frisdrank",cost:250, cond:"vanaf €20" },
  { id:"chips",  emoji:"🍟", name:"Gratis kleine chips",   cost:300, cond:"vanaf €25" },
  { id:"tien",   emoji:"🏷️", name:"10% korting",           cost:400, cond:"max €5 korting" },
  { id:"vip",    emoji:"⭐", name:"VIP Deal Coupon",        cost:600, cond:"max 1× per maand" },
];
const COUPON_DAYS = 7; // AANNAME — couponvaliditeit is open beslissing #7

// Commerce-demo. Verzonnen generieke namen (bron §3.3: nooit echte merken).
// Géén alcohol/tabak/vape (bron §6.5).
const CATS = [
  { id:"alles",  name:"Alles",        emoji:"✨" },
  { id:"drank",  name:"Dranken",      emoji:"🥤" },
  { id:"energy", name:"Energy",       emoji:"⚡" },
  { id:"chips",  name:"Chips",        emoji:"🍟" },
  { id:"snack",  name:"Snacks",       emoji:"🌭" },
  { id:"choco",  name:"Chocolade",    emoji:"🍫" },
  { id:"uscandy",name:"American candy",emoji:"🇺🇸" },
  { id:"jpcandy",name:"Japan candy",  emoji:"🇯🇵" },
  { id:"noodles",name:"Noodles",      emoji:"🍜" },
  { id:"ijs",    name:"IJs",          emoji:"🍦" },
];
const PRODUCTS = [
  { id:"p01", cat:"drank",  name:"Nova Cola 33cl",        emoji:"🥤", price:1.80 },
  { id:"p02", cat:"drank",  name:"Citrus Splash 50cl",    emoji:"🍋", price:2.20 },
  { id:"p03", cat:"drank",  name:"Bergwater 50cl",        emoji:"💧", price:1.20 },
  { id:"p04", cat:"energy", name:"Volt Energy 25cl",      emoji:"⚡", price:2.50, deal:true },
  { id:"p05", cat:"energy", name:"Midnight Boost 50cl",   emoji:"🌩️", price:3.20 },
  { id:"p06", cat:"chips",  name:"Krokant Paprika 140g",  emoji:"🍟", price:2.40 },
  { id:"p07", cat:"chips",  name:"Zout & Golf 200g",      emoji:"🌊", price:2.90 },
  { id:"p08", cat:"snack",  name:"Nacht-Hotdog",          emoji:"🌭", price:3.50 },
  { id:"p09", cat:"snack",  name:"Mini Loempia's 4st",    emoji:"🥟", price:3.00 },
  { id:"p10", cat:"choco",  name:"Cacao Royale reep",     emoji:"🍫", price:2.10 },
  { id:"p11", cat:"choco",  name:"Praliné Doosje 6st",    emoji:"🎁", price:5.90 },
  { id:"p12", cat:"uscandy",name:"Rainbow Sours USA",     emoji:"🌈", price:3.40 },
  { id:"p13", cat:"uscandy",name:"Peanut Cups Duo",       emoji:"🥜", price:2.80 },
  { id:"p14", cat:"jpcandy",name:"Mochi Mix Japan",       emoji:"🍡", price:4.50 },
  { id:"p15", cat:"jpcandy",name:"Matcha Sticks",         emoji:"🍵", price:3.80 },
  { id:"p16", cat:"noodles",name:"Ramen Cup Kip",         emoji:"🍜", price:2.60 },
  { id:"p17", cat:"noodles",name:"Ramen Cup Spicy 2×",    emoji:"🌶️", price:4.80 },
  { id:"p18", cat:"ijs",    name:"Vanille Hoorn",         emoji:"🍦", price:2.30 },
  { id:"p19", cat:"ijs",    name:"Choco Stick Deluxe",    emoji:"🍨", price:2.90 },
];
const FREE_DELIVERY_FROM = 30;   // §5.2 werkbaseline
const DELIVERY_FEE = 2.50;       // AANNAME (bron noemt geen bedrag onder €30)

// NC voor echte interacties (§6.2 werkbaseline) — hier gesimuleerd bij demo-bestellingen
const NC_ORDER_MIN20 = 30, NC_PICKUP = 20, NC_DEAL = 25, NC_CHECKIN = 15;

// §8.10 — album (lite: 2 sets voor het prototype)
const ALBUM = [
  { id:"chips-set",  name:"Chips Collection",  cards:[
    ["c1","🍟","Paprika Classic"],["c2","🧀","Cheese Storm"],["c3","🌊","Zout & Golf"],["c4","🔥","Hete Hap"]]},
  { id:"energy-set", name:"Energy Collection", cards:[
    ["e1","⚡","Volt Original"],["e2","🌩️","Midnight Boost"],["e3","🧊","Ice Volt"],["e4","🌟","Gold Volt"], ]},
];

const BADGES = [
  { id:"starter",    emoji:"🔑", name:"Winkel geopend" },
  { id:"upgrader",   emoji:"⬆️", name:"Eerste upgrade" },
  { id:"nachtraaf",  emoji:"🦉", name:"Nachtraaf (7-daagse streak)" },
  { id:"nw-cap",     emoji:"🧢", name:"NW Cap (cosmetic)" },
  { id:"nw-hoodie",  emoji:"🧥", name:"NW Hoodie (cosmetic)" },
  { id:"chips-set",  emoji:"🍟", name:"Chips Collection compleet" },
  { id:"energy-set", emoji:"⚡", name:"Energy Collection compleet" },
  { id:"miljonair",  emoji:"💰", name:"1M lifetime ShopCash" },
  { id:"nightboss",  emoji:"🌗", name:"Night Boss (eerste Reborn)" },
];

// §8.11 — Night Reborn (exact uit de bron)
const REBORN_LEVEL = 25, REBORN_LIFETIME = 1_000_000, TOKEN_BONUS = 0.12;

// Missiebeloningen (aanname: klein + gecapt, cf. §8.8)
const MISSION_NC = 3, WEEKLY_NC = 50, STREAK_NC = 5;

const ASSUMPTIONS = [
  "Waarden voor Energy Drink Wall, Delivery Scooter en Neon Gevelbord — de bron noemt die upgrades zonder cijfers.",
  "Milestone-multipliers werken 'vervangend' (alleen de hoogste telt) — cumulatief of niet is open beslissing #9.",
  "Spelerslevel-curve: level = (huidige-run lifetime ShopCash ÷ 10)^0,30 — de bron definieert geen levelformule.",
  "Reborn-voorwaarde 'level 25' en '1M lifetime' lezen we op de huidige run; Reborn Tokens rekenen op totale lifetime (open beslissing #10).",
  "NC-bedragen in de game: missie +3, weekly +50, streak +5/dag, generatormijlpalen 10/15/25 — allemaal binnen dagcap 30 / weekcap 180 (bron geeft band 25–40 / 150–250).",
  "Couponvaliditeit 7 dagen — open beslissing #7.",
  "Leverkost €2,50 onder de €30-grens — de bron noemt geen bedrag.",
  "Offline-cap groeit +1 uur per Reborn Token (start 4u @ 70%, max 12u) — de bron zegt alleen 'via permanente progressie uitbreidbaar'.",
  "NightCoins uit demo-bestellingen en QR-check-in zijn volledig gesimuleerd; in productie komen die alleen uit backend/POS-validatie.",
  "Komt een game-beloning boven de resterende cap uit, dan gaat het restant in een NC-tegoed dat op volgende dagen binnen de caps automatisch uitbetaalt — er vervalt nooit stilletjes iets (de weekly van 50 NC betaalt dus over meerdere dagen uit).",
  "Generatormijlpaal-NC blijft over Night Reborns heen eenmalig — geen rebirth-farming (§6.5).",
];

/* ================= UTILS ================= */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const todayKey = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0"); };
function weekKey(){ // ISO-achtige weeksleutel
  const d = new Date(); const onejan = new Date(d.getFullYear(),0,1);
  const wk = Math.ceil((((d - onejan) / 86400000) + onejan.getDay() + 1) / 7);
  return d.getFullYear() + "-w" + wk;
}
function fmt(n){
  if (!isFinite(n)) return "∞";
  const abs = Math.abs(n);
  if (abs >= 1e12) return (n/1e12).toLocaleString("nl-BE",{maximumFractionDigits:2}) + " T";
  if (abs >= 1e9)  return (n/1e9).toLocaleString("nl-BE",{maximumFractionDigits:2}) + " B";
  if (abs >= 1e6)  return (n/1e6).toLocaleString("nl-BE",{maximumFractionDigits:2}) + " M";
  if (abs >= 1e4)  return (n/1e3).toLocaleString("nl-BE",{maximumFractionDigits:1}) + " K";
  if (abs >= 100)  return Math.floor(n).toLocaleString("nl-BE");
  return n.toLocaleString("nl-BE",{maximumFractionDigits:1});
}
const fmtEur = n => "€" + n.toLocaleString("nl-BE",{minimumFractionDigits:2,maximumFractionDigits:2});
function esc(s){ return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function vibrate(ms){ if (navigator.vibrate) { try { navigator.vibrate(ms); } catch(e){} } }
function toast(msg, cls){
  const t = document.createElement("div");
  t.className = "toast" + (cls ? " " + cls : "");
  t.innerHTML = msg;
  $("#toast-wrap").appendChild(t);
  setTimeout(() => t.remove(), 3400);
}
function coinPop(x, y, txt, red){
  const p = document.createElement("div");
  p.className = "coin-pop" + (red ? " red" : "");
  p.textContent = txt;
  p.style.left = (x - 10 + (Math.random()*24 - 12)) + "px";
  p.style.top = (y - 14) + "px";
  $("#popup-layer").appendChild(p);
  setTimeout(() => p.remove(), 950);
}
function showModal(html){
  $("#modal-content").innerHTML = html;
  $("#modal-overlay").hidden = false;
}
function closeModal(){ $("#modal-overlay").hidden = true; }
function confettiBurst(x, y, n){
  const colors = ["#f3d488","#d9b25a","#ff2d3f","#5ad98b","#5a8aff"];
  for (let i = 0; i < (n || 16); i++){
    const c = document.createElement("div");
    c.className = "confetti";
    c.style.left = (x + (Math.random()*80 - 40)) + "px";
    c.style.top = (y + (Math.random()*20 - 10)) + "px";
    c.style.background = colors[Math.floor(Math.random()*colors.length)];
    c.style.animationDelay = (Math.random()*0.15) + "s";
    $("#popup-layer").appendChild(c);
    setTimeout(() => c.remove(), 1400);
  }
}

/* ================= STATE ================= */
const SAVE_KEY = "nw-proto-v1";
let S = null;

function defaultState(){
  const up = {}; UPGRADES.forEach(u => up[u.id] = 0);
  return {
    v: 1, created: Date.now(), lastSeen: Date.now(),
    profile: { name: "Nachtklant" },
    bannerClosed: false,
    nc: { txns: [], checkinDate: null, vipMonth: null, bank: 0 },
    coupons: [],
    shop: { cart: {}, orders: [], delivery: "levering" },
    game: {
      opened: false, sc: 0, lifeRun: 0, lifeAll: 0,
      up, taps: 0, served: 0,
      tokens: 0, tokensAwarded: 0, reborns: 0,
      boostUntil: 0, rushUntil: 0,
      genNC: {},            // per upgrade: hoogste NC-mijlpaal al uitgekeerd
      album: [], badges: [],
      streak: { last: null, count: 0 },
      daily: null,          // {date, missions:[], c:{...}}
      weekly: null,         // {key, upgrades, claimed}
      pendingOffline: 0,
      hintHidden: false,
    },
  };
}
function load(){
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) { S = JSON.parse(raw); return; }
  } catch(e){}
  S = defaultState();
}
let resetting = false; // blokkeert saves tijdens demo-reset (anders schrijft beforeunload de oude state terug)
function save(){
  if (resetting) return;
  S.lastSeen = Date.now();
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch(e){}
}

/* ================= NIGHTCOINS (gesimuleerde server-ledger) ================= */
function ncBalance(){ return S.nc.txns.reduce((a,t) => a + t.a, 0); }
function ncGameIssued(sameDay){
  const dk = todayKey(), wk = weekKey();
  return S.nc.txns.filter(t => t.g && t.a > 0 && (sameDay ? t.dk === dk : t.wk === wk))
                  .reduce((a,t) => a + t.a, 0);
}
function ncCapsLeft(){
  return {
    day: Math.max(0, NC_DAY_CAP - ncGameIssued(true)),
    week: Math.max(0, NC_WEEK_CAP - ncGameIssued(false)),
  };
}
// Echte interacties (bestelling/check-in) — geen game-cap.
function awardNC(amount, reason){
  const a = Math.floor(amount);
  S.nc.txns.push({ t: Date.now(), a, r: reason, g: false, dk: todayKey(), wk: weekKey() });
  toast("🌙 +" + a + " NightCoins — " + esc(reason), "nc");
  updateNC(); save();
  return a;
}
// Game-beloningen: hard geclampt op dag/weekcap (bron §6.5). Wat boven de cap
// uitkomt vervalt NIET stilletjes (§9.6) maar gaat in een tegoed-bank die op
// volgende dagen binnen de caps automatisch uitbetaalt.
function awardNCGame(amount, reason){
  const want = Math.floor(amount);
  const c = ncCapsLeft();
  const pay = Math.max(0, Math.min(want, c.day, c.week));
  if (pay > 0){
    S.nc.txns.push({ t: Date.now(), a: pay, r: reason, g: true, dk: todayKey(), wk: weekKey() });
    toast("🌙 +" + pay + " NightCoins — " + esc(reason), "nc");
  }
  const rest = want - pay;
  if (rest > 0){
    S.nc.bank = (S.nc.bank || 0) + rest;
    toast("🌙 " + rest + " NC naar je tegoed (dagcap) — wordt later automatisch uitgekeerd");
  }
  updateNC(); save();
  return pay;
}
// Keert gebankte NC uit zodra de caps weer ruimte hebben (stil als er niets kan).
function flushNCBank(){
  if (!S.nc.bank || S.nc.bank <= 0) return;
  const c = ncCapsLeft();
  const pay = Math.min(S.nc.bank, c.day, c.week);
  if (pay <= 0) return;
  S.nc.bank -= pay;
  S.nc.txns.push({ t: Date.now(), a: pay, r: "uitbetaling NC-tegoed", g: true, dk: todayKey(), wk: weekKey() });
  toast("🌙 +" + pay + " NC uit je tegoed uitgekeerd", "nc");
  updateNC(); save();
}
function spendNC(amount, reason){
  if (ncBalance() < amount) return false;
  S.nc.txns.push({ t: Date.now(), a: -amount, r: reason, g: false, dk: todayKey(), wk: weekKey() });
  updateNC(); save();
  return true;
}
function updateNC(){
  const b = ncBalance();
  $("#nc-balance").textContent = b;
  $("#nc-balance-big").textContent = b;
}

/* ================= NAV ================= */
const VIEWS = ["home","shop","game","rewards","profile"];
let currentView = "home";
function nav(v){
  currentView = v;
  VIEWS.forEach(x => { $("#view-" + x).hidden = x !== v; });
  $$("#bottomnav .nav-btn").forEach(b => b.classList.toggle("active", b.dataset.nav === v));
  if (v === "shop") renderShop();
  if (v === "rewards") { renderRewards(); renderCoupons(); updateNC(); }
  if (v === "profile") renderProfile();
  if (v === "game") { ensurePeriodics(); renderGameAll(); maybeDailyModal(); }
  window.scrollTo(0,0);
}

/* ================= COMMERCE ================= */
let activeCat = "alles";
function productById(id){ return PRODUCTS.find(p => p.id === id); }
function dealProduct(){ return PRODUCTS.find(p => p.deal); }

function renderHome(){
  const d = dealProduct();
  $("#hero-body").innerHTML =
    (ASSETS.prod[d.id]
      ? '<img class="hero-art" src="' + ASSETS.prod[d.id] + '" onerror="this.replaceWith(\'' + d.emoji + '\')">'
      : '<div class="hero-emoji">' + d.emoji + '</div>') +
    '<div><div class="hero-title">' + esc(d.name) + ' — 2+1 gratis</div>' +
    '<div class="hero-price">' + fmtEur(d.price) + ' · +' + NC_DEAL + ' ' + ncI() + ' bij aankoop</div>' +
    '<button class="btn btn-red small" id="hero-add" style="margin-top:8px">In mandje</button></div>';
  $("#hero-add").onclick = () => { addToCart(d.id); };
  $("#promo-banner").innerHTML =
    '<span class="big-emoji">🚚</span><div><strong>Gratis levering in Herentals</strong>' +
    '<div class="muted small">vanaf ' + fmtEur(FREE_DELIVERY_FROM) + ' (te bevestigen) — of haal af en verdien +' + NC_PICKUP + ' ' + ncI() + '</div></div>';
  $("#home-cats").innerHTML = CATS.slice(1, 7).map(c =>
    '<button class="cat-tile" data-cat="' + c.id + '">' + iconOr(ASSETS.cat[c.id], '<span>' + c.emoji + '</span>') + '<span>' + esc(c.name) + '</span></button>'
  ).join("");
  $$("#home-cats .cat-tile").forEach(b => b.onclick = () => { activeCat = b.dataset.cat; nav("shop"); });
  renderGameTeaser();
}
function renderGameTeaser(){
  const g = S.game;
  const off = g.pendingOffline > 0 ? '📦 <strong>' + fmt(g.pendingOffline) + ' SC</strong> klaar om te collecten!' :
    (g.opened ? '⭐ Level ' + playerLevel() + ' · ' + fmt(prodPerSec()) + '/s passief' : 'Je virtuele nachtwinkel wacht op je 🌙');
  const t = $("#game-teaser");
  t.innerHTML =
    '<div class="gt-inner"><div><strong>🕹️ Nachtwinkel Tycoon</strong><div class="muted small">' + off + '</div></div>' +
    '<button class="btn btn-gold small" data-nav="game"><span class="btn-shine"></span>SPEEL</button></div>';
}
function renderShop(){
  $("#cat-chips").innerHTML = CATS.map(c =>
    '<button class="cat-chip' + (c.id === activeCat ? " active" : "") + '" data-cat="' + c.id + '">' + iconOr(ASSETS.cat[c.id], c.emoji) + ' ' + esc(c.name) + '</button>'
  ).join("");
  $$("#cat-chips .cat-chip").forEach(b => b.onclick = () => { activeCat = b.dataset.cat; renderShop(); });
  const q = (($("#shop-search") || {}).value || "").trim().toLowerCase();
  const list = PRODUCTS.filter(p => (activeCat === "alles" || p.cat === activeCat) && (!q || p.name.toLowerCase().includes(q)));
  $("#product-grid").innerHTML = list.map(p =>
    '<div class="product-card">' +
      '<div class="p-emoji">' + iconOr(ASSETS.prod[p.id], p.emoji) + '</div>' +
      (p.deal ? '<span class="deal-flag">DEAL 2+1</span>' : '') +
      '<div class="p-name">' + esc(p.name) + '</div>' +
      '<div class="p-price">' + fmtEur(p.price) + '</div>' +
      '<button class="p-add" data-add="' + p.id + '">+</button>' +
    '</div>'
  ).join("");
  $$("#product-grid .p-add").forEach(b => b.onclick = e => { addToCart(b.dataset.add); coinPop(e.clientX, e.clientY, "+1 🛒"); });
}
function cartCount(){ return Object.values(S.shop.cart).reduce((a,q) => a + q, 0); }
function cartSubtotal(){
  return Object.entries(S.shop.cart).reduce((a,[id,q]) => a + productById(id).price * q, 0);
}
// 2+1-formule op deal-producten: per 3 stuks is er 1 gratis
function cartDiscount(){
  return Object.entries(S.shop.cart).reduce((a,[id,q]) => {
    const p = productById(id);
    return a + (p.deal ? Math.floor(q / 3) * p.price : 0);
  }, 0);
}
function addToCart(id, delta){
  const d = delta === undefined ? 1 : delta;
  S.shop.cart[id] = (S.shop.cart[id] || 0) + d;
  if (S.shop.cart[id] <= 0) delete S.shop.cart[id];
  updateCartBadge(); renderCart(); save();
}
function updateCartBadge(){
  const n = cartCount();
  $("#cart-badge").hidden = n === 0;
  $("#cart-badge").textContent = n;
}
function renderCart(){
  const wrap = $("#cart-items"), foot = $("#cart-footer");
  const entries = Object.entries(S.shop.cart);
  if (!entries.length){
    wrap.innerHTML = '<p class="muted" style="text-align:center;padding:20px 0">Je mandje is leeg 🌙</p>';
    foot.innerHTML = "";
    return;
  }
  wrap.innerHTML = entries.map(([id,q]) => {
    const p = productById(id);
    return '<div class="cart-item"><span class="c-emoji">' + iconOr(ASSETS.prod[id], p.emoji) + '</span>' +
      '<span class="c-name">' + esc(p.name) + '<br><span class="muted small">' + fmtEur(p.price) + '</span></span>' +
      '<span class="qty-ctrl"><button data-dec="' + id + '">−</button><span>' + q + '</span><button data-inc="' + id + '">+</button></span></div>';
  }).join("");
  $$("#cart-items [data-dec]").forEach(b => b.onclick = () => addToCart(b.dataset.dec, -1));
  $$("#cart-items [data-inc]").forEach(b => b.onclick = () => addToCart(b.dataset.inc, 1));

  const raw = cartSubtotal(), disc = cartDiscount();
  const sub = raw - disc; // te betalen subtotaal ná 2+1-korting
  const mode = S.shop.delivery;
  const fee = mode === "levering" ? (sub >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE) : 0;
  const toFree = Math.max(0, FREE_DELIVERY_FROM - sub);
  const pct = clamp(sub / FREE_DELIVERY_FROM * 100, 0, 100);
  foot.innerHTML =
    '<div class="free-ship small">' +
      (mode === "levering"
        ? (toFree > 0 ? 'Nog <strong>' + fmtEur(toFree) + '</strong> tot gratis levering' : '✅ Gratis levering!')
        : '🏪 Afhalen in de winkel — +' + NC_PICKUP + ' 🌙') +
      '<div class="bar"><i style="width:' + pct + '%"></i></div></div>' +
    '<div class="deliv-toggle">' +
      '<button data-mode="levering" class="' + (mode === "levering" ? "active" : "") + '">🚚 Levering</button>' +
      '<button data-mode="afhalen" class="' + (mode === "afhalen" ? "active" : "") + '">🏪 Afhalen</button></div>' +
    '<div><div class="cart-total-row"><span>Subtotaal</span><span>' + fmtEur(raw) + '</span></div>' +
    (disc > 0 ? '<div class="cart-total-row"><span>Deal 2+1</span><span style="color:var(--ok)">−' + fmtEur(disc) + '</span></div>' : '') +
    '<div class="cart-total-row"><span>Levering</span><span>' + (fee ? fmtEur(fee) : "gratis") + '</span></div>' +
    '<div class="cart-total-row grand"><span>Totaal</span><span>' + fmtEur(sub + fee) + '</span></div></div>' +
    '<p class="muted small">Demo: geen echte betaling — je betaalt in de winkel of bij levering.</p>' +
    '<button class="btn btn-gold" id="checkout-btn">Bestelling plaatsen (demo)</button>';
  $$("#cart-footer .deliv-toggle button").forEach(b => b.onclick = () => { S.shop.delivery = b.dataset.mode; renderCart(); save(); });
  $("#checkout-btn").onclick = checkout;
}
function checkout(){
  const raw = cartSubtotal(), disc = cartDiscount();
  const sub = raw - disc;
  if (sub <= 0) return;
  const mode = S.shop.delivery;
  const fee = mode === "levering" ? (sub >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE) : 0;
  const hadDeal = Object.keys(S.shop.cart).some(id => productById(id).deal);
  const items = Object.entries(S.shop.cart).map(([id,q]) => ({ id, q }));
  S.shop.orders.unshift({ t: Date.now(), items, sub, disc, fee, mode });
  S.shop.cart = {};
  updateCartBadge();
  $("#cart-overlay").hidden = true;

  // NC voor echte interacties (§6.2) — gesimuleerd, buiten game-caps
  let ncLines = [];
  if (sub >= 20) { awardNC(NC_ORDER_MIN20, "bestelling vanaf €20", false); ncLines.push("+" + NC_ORDER_MIN20 + " 🌙 bestelling ≥ €20"); }
  if (mode === "afhalen") { awardNC(NC_PICKUP, "bestelling afgehaald", false); ncLines.push("+" + NC_PICKUP + " 🌙 afhalen"); }
  if (hadDeal) { awardNC(NC_DEAL, "Deal van de Week gekocht", false); ncLines.push("+" + NC_DEAL + " 🌙 Deal van de Week"); }

  showModal(
    (ASSETS.tas ? '<img class="modal-big-img" src="' + ASSETS.tas + '" onerror="this.replaceWith(\'🎉\')">'
                : '<div class="modal-big-emoji">🎉</div>') +
    '<h2 style="text-align:center">Bestelling geplaatst!</h2>' +
    '<p style="text-align:center">' + (mode === "afhalen" ? "Klaar om af te halen in de Fraikinstraat." : "We leveren zodra de winkel open is.") + '</p>' +
    (ncLines.length ? '<p style="text-align:center" class="gold">' + ncLines.join("<br>") + '</p>' : '') +
    '<p class="muted small" style="text-align:center">Demo — in productie bevestigt de backend/POS de bestelling en de punten.</p>' +
    '<button class="btn btn-gold" id="m-ok">Top!</button>'
  );
  $("#m-ok").onclick = closeModal;
  vibrate(20); save();
}

/* ================= REWARDS & COUPONS ================= */
function renderRewards(){
  const bal = ncBalance();
  const monthKey = new Date().getFullYear() + "-" + new Date().getMonth();
  $("#reward-list").innerHTML = REWARDS.map(r => {
    const vipBlocked = r.id === "vip" && S.nc.vipMonth === monthKey;
    const can = bal >= r.cost && !vipBlocked;
    return '<div class="reward">' + iconOr(ASSETS.rw[r.id], '<span class="r-emoji">' + r.emoji + '</span>', "r-art") +
      '<div class="r-mid"><div class="r-name">' + esc(r.name) + '</div>' +
      '<div class="r-cond">' + esc(r.cond) + ' · geldig ' + COUPON_DAYS + ' dagen (aanname)</div></div>' +
      '<button class="r-buy" data-r="' + r.id + '" ' + (can ? "" : "disabled") + '>' +
      (vipBlocked ? "1×/maand" : ncI() + " " + r.cost) + '</button></div>';
  }).join("");
  $$("#reward-list .r-buy").forEach(b => b.onclick = () => confirmRedeem(b.dataset.r));
  const c = ncCapsLeft();
  $("#checkin-btn").disabled = S.nc.checkinDate === todayKey();
  $("#checkin-btn").textContent = S.nc.checkinDate === todayKey()
    ? "✅ Vandaag al ingecheckt aan de kassa"
    : "📷 Demo: QR-check-in aan de kassa (+" + NC_CHECKIN + " NC, 1×/dag)";
}
function confirmRedeem(id){
  const r = REWARDS.find(x => x.id === id);
  showModal(
    (ASSETS.rw[r.id]
      ? '<img class="modal-big-img" src="' + ASSETS.rw[r.id] + '" onerror="this.replaceWith(\'' + r.emoji + '\')">'
      : '<div class="modal-big-emoji">' + r.emoji + '</div>') +
    '<h2 style="text-align:center">' + esc(r.name) + '</h2>' +
    '<div class="modal-amount">' + ncI() + ' ' + r.cost + '</div>' +
    '<ul><li>Voorwaarde: ' + esc(r.cond) + '</li>' +
    '<li>Geldig ' + COUPON_DAYS + ' dagen na aanmaak (aanname, open beslissing #7)</li>' +
    '<li>Eenmalig, niet stapelbaar, geen gereglementeerde producten</li>' +
    '<li>Demo: in productie gebeurt dit in één atomaire servertransactie</li></ul>' +
    '<button class="btn btn-gold" id="m-redeem">Inwisselen</button>'
  );
  $("#m-redeem").onclick = () => {
    if (!spendNC(r.cost, r.name)) { toast("Onvoldoende NightCoins"); return; }
    if (r.id === "vip") S.nc.vipMonth = new Date().getFullYear() + "-" + new Date().getMonth();
    const code = "NW-" + Array.from({length:8}, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random()*32)]).join("");
    S.coupons.unshift({ code, name: r.name, cond: r.cond, t: Date.now(), exp: Date.now() + COUPON_DAYS*86400000, status: "actief" });
    closeModal(); renderRewards(); renderCoupons(); save();
    toast("🎟️ Coupon aangemaakt: " + code);
    vibrate(25);
  };
}
function qrDemo(code){
  let h = 0; for (const ch of code) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  let cells = "";
  for (let i = 0; i < 49; i++){
    h = (h * 1103515245 + 12345) >>> 0;
    cells += '<i style="background:' + ((h >> 16) % 2 ? "#111" : "transparent") + '"></i>';
  }
  return '<div class="qr-demo">' + cells + '</div>';
}
function renderCoupons(){
  const now = Date.now();
  S.coupons.forEach(c => { if (c.status === "actief" && now > c.exp) c.status = "verlopen"; });
  const wrap = $("#coupon-list");
  if (!S.coupons.length){ wrap.innerHTML = '<p class="muted small">Nog geen coupons — wissel NightCoins in hierboven.</p>'; return; }
  wrap.innerHTML = S.coupons.map((c, i) => {
    const days = Math.max(0, Math.ceil((c.exp - now) / 86400000));
    return '<div class="coupon ' + c.status + '">' +
      '<div class="cp-head"><span class="cp-name">' + esc(c.name) + '</span>' +
      '<span class="cp-status ' + c.status + '">' + c.status + '</span></div>' +
      '<div class="cp-code">' + c.code + '</div>' +
      '<div class="muted small">' + esc(c.cond) + (c.status === "actief" ? " · nog " + days + " dagen geldig" : "") + '</div>' +
      (c.status === "actief" ? qrDemo(c.code) +
        '<button class="btn btn-ghost small" data-scan="' + i + '">🖥️ Demo-kassa: markeer als ingewisseld</button>' : '') +
      '</div>';
  }).join("");
  $$("#coupon-list [data-scan]").forEach(b => b.onclick = () => {
    S.coupons[b.dataset.scan].status = "ingewisseld";
    renderCoupons(); save();
    toast("✅ Coupon server-side gevalideerd en ingewisseld (demo)");
  });
}

/* ================= GAME — ECONOMIE ================= */
function msMult(lvl){ let m = 1; for (const [l, mult] of MILESTONES) if (lvl >= l) m = mult; return m; }
function nextMilestone(lvl){ for (const [l] of MILESTONES) if (lvl < l) return l; return null; }
function globalMult(){
  const g = S.game;
  let m = (1 + 0.03 * g.up.licht) * (1 + 0.05 * g.up.neon) * (1 + TOKEN_BONUS * g.tokens);
  if (Date.now() < g.boostUntil) m *= 2;
  if (new Date().getDay() === 5) m *= 1.25; // Friday Night Rush (§8.9) — echte kalender
  return m;
}
function prodPerSec(){
  let ps = 0;
  for (const u of UPGRADES) if (u.type === "ps")
    ps += u.val * S.game.up[u.id] * msMult(S.game.up[u.id]);
  return ps * globalMult();
}
function tapValue(){
  const k = S.game.up.kassa;
  return (1 + 0.65 * k * msMult(k)) * globalMult();
}
// §8.5 — gesloten formules (identiek af te ronden op server & client in productie)
function costNext(u, k){ return u.base * Math.pow(u.growth, k); }
function bulkCost(u, k, n){ const r = u.growth; return u.base * Math.pow(r, k) * (Math.pow(r, n) - 1) / (r - 1); }
function maxBuy(u, k, c){
  const r = u.growth;
  if (c <= 0) return 0;
  return Math.floor(Math.log(c * (r - 1) / (u.base * Math.pow(r, k)) + 1) / Math.log(r));
}
function playerLevel(){ // aanname-curve, zie ASSUMPTIONS
  return Math.max(1, Math.floor(Math.pow(S.game.lifeRun / 10, 0.30)));
}
function earn(x){
  S.game.sc += x; S.game.lifeRun += x; S.game.lifeAll += x;
  if (S.game.lifeAll >= 1e6) grantBadge("miljonair");
  if (S.game.daily) S.game.daily.c.earn += x;
}

/* ================= GAME — RENDER ================= */
let buyMode = "1";
const upgRefs = {};

function renderGameAll(){
  $("#game-closed").hidden = S.game.opened;
  renderFloor(); buildUpgradeList(); renderMissions(); renderAlbum(); renderReborn(); renderCollect();
  updateGameStats();
  $("#tap-hint").hidden = S.game.hintHidden || !S.game.opened;
}
// XP-drempel voor level L (inverse van de levelcurve, aanname)
function levelThreshold(L){ return L <= 1 ? 0 : 10 * Math.pow(L, 10/3); }
function updateGameStats(){
  $("#sc-pill-val").textContent = fmt(S.game.sc);
  $("#g-ps").textContent = fmt(prodPerSec()) + "/s";
  const lvl = playerLevel();
  $("#g-level").textContent = lvl;
  const cur = levelThreshold(lvl), next = levelThreshold(lvl + 1);
  const pct = clamp((S.game.lifeRun - cur) / Math.max(1, next - cur) * 100, 0, 100);
  $("#xp-fill").style.width = pct + "%";
  $("#xp-label").textContent = fmt(Math.max(0, next - S.game.lifeRun)) + " SC tot level " + (lvl + 1) +
    (S.game.tokens > 0 ? " · 🌗 " + S.game.tokens + " tokens (+" + Math.round(S.game.tokens * TOKEN_BONUS * 100) + "%)" : "");
  $("#player-name").textContent = S.profile.name || "NW Boss";
  $("#tap-power").textContent = "+" + fmt(tapValue());
  // boost-indicator: eerlijke weergave van actieve multiplier
  const now = Date.now();
  let bv = "×1", bs = "boost";
  if (now < S.game.boostUntil){ bv = "×2"; bs = Math.ceil((S.game.boostUntil - now)/1000) + "s"; }
  else if (now < S.game.rushUntil){ bv = "2×👥"; bs = "rush"; }
  else if (new Date().getDay() === 5){ bv = "×1,25"; bs = "friday"; }
  $("#boost-val").textContent = bv;
  $("#boost-sub").textContent = bs;
}
function renderFloor(){
  // scène-art + eigendommen-strip (kleine art-chips per upgrade)
  $("#floor-neon").style.opacity = S.game.up.neon > 0 ? 1 : 0.45;
  $("#owned-strip").innerHTML = UPGRADES.map(u => {
    const lvl = S.game.up[u.id];
    const art = ASSETS.upg[u.id];
    return '<div class="owned-chip' + (lvl > 0 ? " owned" : "") + '"' +
      (art ? ' style="background-image:url(\'' + art + '\')"' : '') +
      ' title="' + esc(u.name) + (lvl > 0 ? " lvl " + lvl : " (nog niet gekocht)") + '">' +
      (art ? '' : '<span style="display:flex;align-items:center;justify-content:center;height:100%">' + u.emoji + '</span>') +
      (lvl > 0 ? '<span class="oc-lvl">' + lvl + '</span>' : '') +
      '</div>';
  }).join("");
}
function prevMilestone(lvl){ let p = 0; for (const [l] of MILESTONES) if (lvl >= l) p = l; return p; }
function buildUpgradeList(){
  const wrap = $("#upgrade-list");
  wrap.innerHTML = UPGRADES.map(u => {
    const fx = u.type === "ps" ? "+" + u.val.toLocaleString("nl-BE") + " SC/sec"
      : u.type === "tap" ? "+" + u.val.toLocaleString("nl-BE") + " SC/tap"
      : "+" + Math.round(u.val * 100) + "% productie";
    return '<div class="upg" data-upg="' + u.id + '">' +
      '<div class="u-art">' + u.emoji + artImg(ASSETS.upg[u.id]) + '<span class="u-lvl" data-cnt>—</span></div>' +
      '<div class="u-name">' + esc(u.name) + (u.assumed ? ' <span class="assumed">*</span>' : '') + '</div>' +
      '<div class="u-fx">' + fx + '</div>' +
      '<div class="u-ms" data-ms></div>' +
      '<div class="ms-bar"><i data-msbar></i></div>' +
      '<button class="u-buy" data-buy="' + u.id + '"><strong data-cost></strong><span data-n></span></button></div>';
  }).join("") + '<p class="muted small" style="grid-column:1/-1">* waarden zijn prototype-aannames (bron noemt geen cijfers)</p>';
  UPGRADES.forEach(u => {
    const el = $('[data-upg="' + u.id + '"]', wrap);
    upgRefs[u.id] = { root: el, cnt: $("[data-cnt]", el), ms: $("[data-ms]", el), msbar: $("[data-msbar]", el),
                      buy: $("[data-buy]", el), cost: $("[data-cost]", el), n: $("[data-n]", el) };
  });
  wrap.onclick = e => {
    const btn = e.target.closest("[data-buy]");
    if (btn) buyUpgrade(btn.dataset.buy, e);
  };
  refreshUpgradeList();
}
function refreshUpgradeList(){
  for (const u of UPGRADES){
    const r = upgRefs[u.id]; if (!r || !r.root.isConnected) return buildUpgradeList();
    const k = S.game.up[u.id];
    let n = buyMode === "max" ? Math.max(1, maxBuy(u, k, S.game.sc)) : parseInt(buyMode, 10);
    const cost = bulkCost(u, k, n);
    const can = S.game.sc + 1e-9 >= cost;
    r.cnt.textContent = k > 0 ? "LVL " + k : "—";
    r.cost.textContent = fmt(cost) + " SC";
    r.n.textContent = "KOOP ×" + n;
    r.buy.disabled = !can;
    r.root.classList.toggle("affordable", can);
    const nm = nextMilestone(k), pm = prevMilestone(k);
    if (k > 0 && nm){
      r.ms.textContent = "mijlpaal " + nm + " → ×" + MILESTONES.find(m => m[0] === nm)[1] + " (nog " + (nm - k) + ")";
      r.msbar.style.width = clamp((k - pm) / (nm - pm) * 100, 0, 100) + "%";
    } else {
      r.ms.textContent = k > 0 ? "max mijlpaal ✔" : "";
      r.msbar.style.width = k > 0 ? "100%" : "0%";
    }
  }
}
function buyUpgrade(id, e){
  const u = UPGRADES.find(x => x.id === id);
  const k = S.game.up[id];
  let n = buyMode === "max" ? Math.max(1, maxBuy(u, k, S.game.sc)) : parseInt(buyMode, 10);
  const cost = bulkCost(u, k, n);
  if (S.game.sc + 1e-9 < cost) return;
  S.game.sc -= cost;
  S.game.up[id] = k + n;
  if (S.game.daily) S.game.daily.c.upgrades += n;
  if (S.game.weekly) S.game.weekly.upgrades += n;
  grantBadge("upgrader");
  checkGenNC(u, k, k + n);
  if (e) coinPop(e.clientX, e.clientY, u.emoji + " +" + n);
  vibrate(12);
  renderFloor(); refreshUpgradeList(); updateGameStats(); save();
}
// §6.2: NC bij generatorlevels 100/250/500 — eenmalig, via cap-ledger
function checkGenNC(u, from, to){
  for (const [lvlStr, nc] of Object.entries(NC_GEN_MILESTONES)){
    const lvl = Number(lvlStr);
    if (from < lvl && to >= lvl && (S.game.genNC[u.id] || 0) < lvl){
      S.game.genNC[u.id] = lvl;
      awardNCGame(nc, u.name + " level " + lvl);
    }
  }
}

/* ================= GAME — TAP & KLANTEN ================= */
function onTap(e){
  if (!S.game.opened){ openStore(); return; }
  const v = tapValue();
  earn(v);
  S.game.taps++;
  if (S.game.daily) S.game.daily.c.taps++;
  if (S.game.taps > 30 && !S.game.hintHidden){ S.game.hintHidden = true; $("#tap-hint").hidden = true; }
  const x = e.touches ? e.touches[0].clientX : e.clientX;
  const y = e.touches ? e.touches[0].clientY : e.clientY;
  coinPop(x, y, "+" + fmt(v));
  vibrate(8);
  updateGameStats();
}
function openStore(){
  S.game.opened = true;
  $("#game-closed").hidden = true;
  grantBadge("starter");
  toast("🔓 Nachtwinkel Herentals is open! Eerste klant komt eraan…");
  spawnCustomer();
  checkStreak();
  renderGameAll(); save();
  setTimeout(maybeDailyModal, 900);
}
function spawnCustomer(){
  if (!S.game.opened || currentView !== "game") return;
  // klant "verschijnt" in de scène en wordt bediend: korte emoji + coin-burst
  const floor = $("#shopfloor");
  const b = document.createElement("span");
  b.className = "serve-burst";
  const cs = ASSETS.cust[Math.floor(Math.random() * ASSETS.cust.length)];
  b.innerHTML = cs ? '<img src="' + cs + '" onerror="this.replaceWith(\'🧍🛒\')">' : "🧍🛒";
  b.style.left = (12 + Math.random()*70) + "%";
  b.style.top = (35 + Math.random()*40) + "%";
  floor.appendChild(b);
  setTimeout(() => {
    b.remove();
    const v = tapValue() * 2;
    earn(v);
    S.game.served++;
    if (S.game.daily) S.game.daily.c.customers++;
    const r = floor.getBoundingClientRect();
    coinPop(r.left + r.width * (0.15 + Math.random()*0.7), r.top + r.height * 0.6, "+" + fmt(v));
  }, 700);
}

/* ================= GAME — MISSIES / STREAK / WEEKLY ================= */
const MISSION_POOL = [
  { id:"taps",      label:"Tik {g}× in de winkel",       key:"taps",      goal:() => 100 },
  { id:"customers", label:"Bedien {g} klanten",           key:"customers", goal:() => 25 },
  { id:"upgrades",  label:"Koop {g} upgrades",            key:"upgrades",  goal:() => 8 },
  { id:"offline",   label:"Claim je offline omzet",       key:"offline",   goal:() => 1 },
  { id:"earn",      label:"Verdien {g} ShopCash",         key:"earn",      goal:() => Math.max(300, Math.ceil(prodPerSec() * 900)) },
];
function ensureDaily(){
  const dk = todayKey();
  if (S.game.daily && S.game.daily.date === dk) return;
  const dayIdx = Math.floor(Date.now() / 86400000);
  const picks = [dayIdx % 5, (dayIdx + 2) % 5, (dayIdx + 4) % 5];
  S.game.daily = {
    date: dk,
    c: { taps:0, customers:0, upgrades:0, offline:0, earn:0 },
    missions: picks.map(i => {
      const m = MISSION_POOL[i];
      const g = m.goal();
      return { id: m.id, key: m.key, goal: g, label: m.label.replace("{g}", fmt(g)), claimed: false };
    }),
  };
  save();
}
function ensureWeekly(){
  const wk = weekKey();
  if (S.game.weekly && S.game.weekly.key === wk) return;
  S.game.weekly = { key: wk, upgrades: 0, claimed: false, goal: 50 };
  save();
}
function checkStreak(){
  const dk = todayKey(), st = S.game.streak;
  if (st.last === dk) return;
  const y = new Date(Date.now() - 86400000);
  const yk = y.getFullYear() + "-" + String(y.getMonth()+1).padStart(2,"0") + "-" + String(y.getDate()).padStart(2,"0");
  st.count = st.last === yk ? st.count + 1 : 1;
  st.last = dk;
  awardNCGame(STREAK_NC, "dagelijkse streak dag " + st.count);
  if (st.count >= 7) grantBadge("nachtraaf");
  save();
}
const MISSION_EMOJI = { taps:"👆", customers:"🧍", upgrades:"⬆️", offline:"📦", earn:"💵" };
function missionIcon(key){
  const src = key === "taps" ? ASSETS.tap
    : key === "customers" ? ASSETS.cust[0]
    : key === "upgrades" ? ASSETS.missies
    : key === "offline" ? ASSETS.gift
    : key === "earn" ? ASSETS.shopcash : null;
  return '<div class="m-ico">' + (MISSION_EMOJI[key] || "🎯") + (src ? artImg(src) : '') + '</div>';
}
function goMission(key){
  if (key === "upgrades"){ switchGtab("upgrades"); }
  else {
    $("#shopfloor").scrollIntoView({ behavior: "smooth", block: "center" });
    $("#tap-hint").hidden = false;
    setTimeout(() => { $("#tap-hint").hidden = S.game.hintHidden; }, 2600);
  }
}
function renderMissions(){
  ensureDaily(); ensureWeekly();
  const caps = ncCapsLeft();
  $("#nc-cap-info").innerHTML = ncI() + " Vandaag nog <strong>" + caps.day + " NC</strong> via de game verdienbaar (dagcap " +
    NC_DAY_CAP + ", weekcap " + NC_WEEK_CAP + " — werkbaseline; echte winkelacties tellen apart)." +
    ((S.nc.bank || 0) > 0 ? " Tegoed: <strong>" + S.nc.bank + " NC</strong> — betaalt automatisch uit zodra er capruimte is." : "");
  $("#daily-missions").innerHTML = S.game.daily.missions.map((m, i) => {
    const prog = Math.min(S.game.daily.c[m.key], m.goal);
    const done = prog >= m.goal;
    const action = m.claimed
      ? '<span class="m-done-chip">✅</span>'
      : done
        ? '<button class="m-claim" data-claim="' + i + '">CLAIM</button>'
        : '<button class="m-go" data-go="' + m.key + '">GA NAAR</button>';
    return '<div class="mission' + (done && m.claimed ? " done" : "") + '">' +
      missionIcon(m.key) +
      '<div class="m-mid"><div class="m-head"><span>' + esc(m.label) + '</span>' +
      '<span class="m-reward">+' + fmt(missionSC()) + ' ' + scI() + ' · +' + MISSION_NC + ' ' + ncI() + '</span></div>' +
      '<div class="pbar' + (done ? " green" : "") + '"><i style="width:' + (prog / m.goal * 100) + '%"></i></div>' +
      '<div class="m-progress-label">' + fmt(prog) + ' / ' + fmt(m.goal) + '</div></div>' +
      '<div class="m-action">' + action + '</div></div>';
  }).join("");
  $$("#daily-missions [data-claim]").forEach(b => b.onclick = e => {
    const m = S.game.daily.missions[b.dataset.claim];
    if (m.claimed || S.game.daily.c[m.key] < m.goal) return;
    m.claimed = true;
    earn(missionSC());
    awardNCGame(MISSION_NC, "missie: " + m.label);
    confettiBurst(e.clientX, e.clientY, 14);
    renderMissions(); updateGameStats(); vibrate(18); save();
  });
  $$("#daily-missions [data-go]").forEach(b => b.onclick = () => goMission(b.dataset.go));
  const w = S.game.weekly;
  const wProg = Math.min(w.upgrades, w.goal), wDone = wProg >= w.goal;
  const wAction = w.claimed ? '<span class="m-done-chip">✅</span>'
    : wDone ? '<button class="m-claim" id="weekly-claim">CLAIM</button>'
    : '<button class="m-go" data-go="upgrades">GA NAAR</button>';
  $("#weekly-mission").innerHTML =
    '<div class="mission' + (w.claimed ? " done" : "") + '">' +
    '<div class="m-ico">🏆' + (ASSETS.nightcoin ? artImg(ASSETS.nightcoin) : '') + '</div>' +
    '<div class="m-mid"><div class="m-head"><span>Koop ' + w.goal + ' upgrades deze week</span>' +
    '<span class="m-reward">+' + WEEKLY_NC + ' ' + ncI() + '</span></div>' +
    '<div class="pbar' + (wDone ? " green" : "") + '"><i style="width:' + (wProg / w.goal * 100) + '%"></i></div>' +
    '<div class="m-progress-label">' + wProg + ' / ' + w.goal + '</div></div>' +
    '<div class="m-action">' + wAction + '</div></div>';
  const wc = $("#weekly-claim");
  if (wc) wc.onclick = e => { w.claimed = true; awardNCGame(WEEKLY_NC, "weekly challenge"); confettiBurst(e.clientX, e.clientY, 18); renderMissions(); save(); };
  const wg = $("#weekly-mission [data-go]");
  if (wg) wg.onclick = () => goMission("upgrades");
  $("#streak-card").innerHTML =
    '<div class="row-between"><div><strong>🔥 Streak: dag ' + S.game.streak.count + '</strong>' +
    '<div class="muted small">+' + STREAK_NC + ' ' + ncI() + ' per dag dat je opent (gecapt). Mis je een dag, dan start je gewoon opnieuw — geen straf.</div></div>' +
    '<button class="btn btn-ghost small" id="daily-open-btn">📅 Daily login</button></div>';
  const db = $("#daily-open-btn");
  if (db) db.onclick = () => showDailyModal();
}
function missionSC(){ return Math.max(100, Math.round(prodPerSec() * 300)); }

/* ---- Daily login (visuele laag over de bestaande gecapte streak) ---- */
function dailyBaseSC(){ return Math.max(200, Math.round(prodPerSec() * 240)); }
function maybeDailyModal(){
  if (!S.game.opened) return;
  const dk = todayKey();
  if (S.game.dailyShown === dk) return;
  S.game.dailyShown = dk; save();
  showDailyModal();
}
function showDailyModal(){
  const dk = todayKey();
  const count = Math.max(1, S.game.streak.count);
  const dayIdx = (count - 1) % 7;           // positie in de 7-daagse cyclus
  const claimed = S.game.dailyClaim === dk;
  const base = dailyBaseSC();
  const dayArt = i => i === 2 ? ASSETS.cosCap : i === 5 ? ASSETS.cosHoodie : i === 6 ? ASSETS.gift : ASSETS.shopcash;
  const cells = DAILY_REWARDS.map((r, i) => {
    const cls = i < dayIdx ? "past" : i === dayIdx ? "today" : "";
    return '<div class="daily-cell ' + cls + (r.mega ? " mega" : "") + '">' +
      '<div class="dc-day">DAG ' + (i + 1) + '</div>' +
      '<div class="dc-ico">' + iconOr(dayArt(i), r.ico) + '</div>' +
      '<div class="dc-r">' + (r.badge ? r.label + "<br>(cosmetic)" : "+" + fmt(base * r.f) + " " + scI()) + '</div></div>';
  }).join("");
  showModal(
    '<h2 style="text-align:center">📅 DAILY LOGIN</h2>' +
    '<p style="text-align:center" class="muted small">Streak dag ' + count + ' · vandaag al ontvangen: +' + STREAK_NC + ' 🌙 (gecapt & gebankt indien vol)</p>' +
    '<div class="daily-grid">' + cells + '</div>' +
    '<p class="muted small" style="text-align:center">Mis je een dag? Geen straf — je start de cyclus gewoon opnieuw.</p>' +
    (claimed
      ? '<button class="btn btn-ghost" id="daily-ok">✅ Vandaag al geclaimd — tot morgen!</button>'
      : '<button class="btn btn-gold" id="daily-claim"><span class="btn-shine"></span>CLAIM DAG ' + (dayIdx + 1) + '</button>')
  );
  const ok = $("#daily-ok");
  if (ok) ok.onclick = closeModal;
  const cb = $("#daily-claim");
  if (cb) cb.onclick = e => {
    const r = DAILY_REWARDS[dayIdx];
    earn(base * r.f);
    if (r.badge) grantBadge(r.badge);
    S.game.dailyClaim = dk;
    confettiBurst(e.clientX, e.clientY, 22);
    toast("📅 Dag " + (dayIdx + 1) + " geclaimd: +" + fmt(base * r.f) + " ShopCash" + (r.badge ? " + " + r.label : ""));
    closeModal(); updateGameStats(); vibrate(22); save();
  };
}

/* ================= GAME — ALBUM & VERRASSING ================= */
function renderAlbum(){
  $("#album-sets").innerHTML = ALBUM.map(set => {
    const owned = set.cards.filter(c => S.game.album.includes(c[0])).length;
    return '<div class="album-set"><h4><span>' + esc(set.name) + '</span><span class="gold small">' + owned + '/' + set.cards.length + '</span></h4>' +
      '<div class="album-cards">' + set.cards.map(c => {
        const has = S.game.album.includes(c[0]);
        const front = has ? ASSETS.card[c[0]] : null;
        const bgSrc = front || (!has ? ASSETS.cardback : null);
        const bg = bgSrc ? ' style="background-image:url(\'' + bgSrc + '\')"' : '';
        return '<div class="album-card' + (has ? "" : " missing") + (c[0] === "e4" && has ? " gold-card" : "") + '"' + bg + '>' +
          '<span>' + (has ? (front ? "" : c[1]) : "❔") + '</span><span class="ac-name">' + (has ? esc(c[2]) : "???") + '</span></div>';
      }).join("") + '</div></div>';
  }).join("");
}
function surpriseReward(){
  // §9.4: random beloningen ALLEEN virtueel — nooit NC of echte waarde
  const roll = Math.random();
  if (roll < 0.25 && Date.now() >= S.game.boostUntil){
    S.game.boostUntil = Date.now() + 60000;
    return { emoji:"🚀", art: ASSETS.evBoost, title:"Boost!", body:"2× productie gedurende 60 seconden." };
  }
  const missing = ALBUM.flatMap(s => s.cards).filter(c => !S.game.album.includes(c[0]));
  if (roll < 0.45 && missing.length){
    const card = missing[Math.floor(Math.random() * missing.length)];
    S.game.album.push(card[0]);
    checkSets();
    return { emoji: card[1], art: ASSETS.card[card[0]], title:"Nieuwe kaart!", body: card[2] + " toegevoegd aan je NightShop Album." };
  }
  const sc = Math.max(25, Math.round(prodPerSec() * 90 + tapValue() * 15));
  earn(sc);
  return { emoji:"💰", art: ASSETS.shopcash, title:"ShopCash!", body:"+" + fmt(sc) + " ShopCash uit de levering." };
}
function checkSets(){
  for (const set of ALBUM){
    if (set.cards.every(c => S.game.album.includes(c[0])) && !S.game.badges.includes(set.id)){
      grantBadge(set.id);
      const bonus = Math.max(500, Math.round(prodPerSec() * 600));
      earn(bonus);
      toast("📒 " + set.name + " compleet! +" + fmt(bonus) + " SC + badge");
    }
  }
}
function grantBadge(id){
  if (S.game.badges.includes(id)) return;
  const b = BADGES.find(x => x.id === id);
  if (!b) return;
  S.game.badges.push(id);
  toast(b.emoji + " Badge: " + b.name);
}

/* ================= GAME — OFFLINE / EVENTS / REBORN ================= */
function offlineCapHours(){ return Math.min(12, 4 + S.game.tokens); } // aanname
function computeOffline(){
  if (!S.game.opened) return;
  const dt = (Date.now() - S.lastSeen) / 1000;
  if (dt < 90) return;
  const capped = Math.min(dt, offlineCapHours() * 3600);
  const amount = prodPerSec() * capped * 0.70; // §8.7: 70% efficiëntie
  if (amount < 1) return;
  S.game.pendingOffline = (S.game.pendingOffline || 0) + amount; // accumuleren — een niet-geclaimde beloning mag nooit stilletjes krimpen (§9.6)
  S.game.pendingOfflineFull = dt > offlineCapHours() * 3600;
}
function renderCollect(){
  const btn = $("#collect-btn");
  const pending = S.game.pendingOffline || 0;
  if (pending >= 1){
    btn.classList.remove("collect-idle");
    $("#collect-label").textContent = S.game.pendingOfflineFull ? "OPSLAG VOL — COLLECT" : "COLLECT";
    $("#collect-amount").innerHTML = scI() + " " + fmt(pending);
  } else {
    btn.classList.add("collect-idle");
    $("#collect-label").textContent = "ALLES GECLAIMD";
    $("#collect-amount").textContent = "✓";
  }
}
function claimCollect(e){
  const pending = S.game.pendingOffline || 0;
  if (pending < 1) { toast("Niets te claimen — je winkel verdient live door 💵"); return; }
  earn(pending);
  if (S.game.daily) S.game.daily.c.offline++;
  S.game.pendingOffline = 0;
  const r = $("#collect-btn").getBoundingClientRect();
  coinPop(r.left + r.width/2, r.top, "+" + fmt(pending));
  confettiBurst(r.left + r.width/2, r.top, 20);
  toast("📦 +" + fmt(pending) + " ShopCash geclaimd — je winkel draaide door (70%)");
  renderCollect(); updateGameStats(); vibrate(25); save();
}
function renderEventBanner(){
  const b = $("#event-banner");
  const now = Date.now();
  if (now < S.game.rushUntil){
    const s = Math.ceil((S.game.rushUntil - now) / 1000);
    b.hidden = false;
    b.innerHTML = '<span>' + iconOr(ASSETS.evRush, "🔥") + '<strong>Rush Hour!</strong> 2× klanten</span><span>' + Math.floor(s/60) + ":" + String(s%60).padStart(2,"0") + '</span>';
  } else if (now < S.game.boostUntil){
    const s = Math.ceil((S.game.boostUntil - now) / 1000);
    b.hidden = false;
    b.innerHTML = '<span>' + iconOr(ASSETS.evBoost, "🚀") + '<strong>Boost</strong> 2× productie</span><span>' + s + 's</span>';
  } else if (new Date().getDay() === 5){
    b.hidden = false;
    b.innerHTML = '<span>' + iconOr(ASSETS.evFriday, "🎉") + '<strong>Friday Night Rush</strong> +25% ShopCash</span><span>heel vrijdag</span>';
  } else b.hidden = true;
}
function renderReborn(){
  const g = S.game;
  const lvl = playerLevel();
  const reqs = [
    ["Level " + REBORN_LEVEL, lvl >= REBORN_LEVEL, "level " + lvl],
    [fmt(REBORN_LIFETIME) + " lifetime ShopCash (deze run)", g.lifeRun >= REBORN_LIFETIME, fmt(g.lifeRun)],
    ["Neon Gevelbord", g.up.neon > 0, g.up.neon > 0 ? "✔" : "nog niet"],
  ];
  const all = reqs.every(r => r[1]);
  const totalTokens = Math.floor(Math.pow(g.lifeAll / 1e6, 0.35)); // §8.11 exact
  const newTokens = Math.max(0, totalTokens - g.tokensAwarded);
  $("#reborn-panel").innerHTML =
    '<div class="card"><div class="reborn-hero">' + (ASSETS.reborn ? artImg(ASSETS.reborn) : '<span style="font-size:2.4rem">🌗</span>') +
    '<div><p style="margin:0"><strong>🌗 Night Reborn</strong> · tokens: <b class="gold">' + g.tokens + '</b></p>' +
    '<p class="muted small" style="margin:0">"Sluit je oude winkel. Start opnieuw met ervaring, reputatie en permanente boosts." ' +
    '+' + Math.round(TOKEN_BONUS*100) + '% productie per token, voor altijd.</p></div></div>' +
    reqs.map(r => '<div class="reborn-req"><span>' + r[0] + '</span><span class="' + (r[1] ? "ok" : "nok") + '">' + r[2] + '</span></div>').join("") +
    '<div class="reborn-req"><span>Nieuwe tokens bij Reborn</span><span class="gold">+' + newTokens + '</span></div>' +
    '<p class="muted small">Reset: ShopCash & upgrades. Blijft: NightCoins, coupons, badges, album, tokens.</p>' +
    '<button class="btn ' + (all && newTokens > 0 ? "btn-red" : "btn-ghost") + '" id="reborn-btn" ' + (all && newTokens > 0 ? "" : "disabled") + '>Night Reborn</button></div>';
  const btn = $("#reborn-btn");
  if (btn && !btn.disabled) btn.onclick = () => confirmReborn(newTokens);
}
function confirmReborn(newTokens){
  showModal(
    (ASSETS.reborn ? '<img class="modal-big-img" src="' + ASSETS.reborn + '" onerror="this.replaceWith(\'🌗\')">'
                   : '<div class="modal-big-emoji">🌗</div>') +
    '<h2 style="text-align:center">Night Reborn</h2>' +
    '<p style="text-align:center">Je winkel sluit en je start opnieuw — permanent <strong>+' + newTokens + ' token' + (newTokens>1?"s":"") + '</strong> (+' + Math.round(newTokens*TOKEN_BONUS*100) + '% productie).</p>' +
    '<ul><li>Reset: ShopCash, upgrades, tijdelijke boosts</li>' +
    '<li>Blijft: NightCoins, coupons, badges, album, Reborn Tokens</li></ul>' +
    '<button class="btn btn-red" id="m-reborn">Doe het 🌗</button>'
  );
  $("#m-reborn").onclick = () => {
    const g = S.game;
    g.tokens += newTokens; g.tokensAwarded += newTokens;
    g.sc = 0; g.lifeRun = 0;
    UPGRADES.forEach(u => g.up[u.id] = 0);
    g.boostUntil = 0; // genNC blijft bewust staan: mijlpaal-NC is eenmalig per account (§6.5 verbiedt rebirth-farming)
    if (g.reborns === 0) awardNCGame(25, "eerste Night Reborn-mijlpaal"); // gecontroleerde eenmalige NC (§6.2)
    g.reborns++;
    grantBadge("nightboss");
    closeModal(); renderGameAll(); save();
    toast("🌗 Reborn! Je produceert nu permanent +" + Math.round(g.tokens*TOKEN_BONUS*100) + "% — voel het verschil.");
    vibrate([30,50,30]);
  };
}

/* ================= GAME — SCHEDULER ================= */
let lastTick = Date.now(), lastSpawn = 0, lastBox = Date.now(), uiTimer = 0;
let periodicsOn = false;
function ensurePeriodics(){ periodicsOn = true; }
setInterval(() => {
  const now = Date.now();
  const rawDt = (now - lastTick) / 1000; lastTick = now;
  // Clamp: live-tick betaalt max 2s uit. Grotere gaps (slaapstand, achtergrond-tab)
  // lopen via het offline-pad (70% + cap, §8.7) — tab openlaten mag nooit beter zijn dan sluiten.
  const dt = Math.min(rawDt, 2);
  if (S && S.game.opened){
    if (rawDt > 90){
      const capped = Math.min(rawDt, offlineCapHours() * 3600);
      S.game.pendingOffline = (S.game.pendingOffline || 0) + prodPerSec() * capped * 0.70;
      S.game.pendingOfflineFull = rawDt > offlineCapHours() * 3600;
      if (currentView === "game") renderCollect();
    }
    earn(prodPerSec() * dt);
    // klanten
    const rush = now < S.game.rushUntil;
    if (currentView === "game" && now - lastSpawn > (rush ? 2000 : 4200)){
      lastSpawn = now; spawnCustomer();
    }
    // verrassingslevering (§9.4 — alleen virtueel)
    if (currentView === "game" && now - lastBox > 170000 && $("#surprise-box").hidden){
      $("#surprise-box").hidden = false;
      setTimeout(() => { if (!$("#surprise-box").hidden){ $("#surprise-box").hidden = true; lastBox = Date.now(); } }, 45000);
    }
    // rush hour: kleine kans wanneer geen event actief (eerlijke timer)
    if (!rush && now >= S.game.boostUntil && Math.random() < dt / 600){
      S.game.rushUntil = now + 5 * 60000;
      toast("🔥 Rush Hour! 2× klanten gedurende 5 minuten");
    }
  }
  // UI-refresh ±2×/sec + dagwissel-checks (streak/missies rollen ook door als de tab openstaat)
  if (S && now - uiTimer > 500){
    uiTimer = now;
    if (S.game.opened && S.game.streak.last !== todayKey()) checkStreak();
    flushNCBank();
    updateBadges();
    if (currentView === "game"){ updateGameStats(); refreshUpgradeList(); renderEventBanner(); }
    if (currentView === "home") renderGameTeaser();
  }
}, 200);
setInterval(() => { if (S) save(); }, 5000);

/* ================= GAME — SUBNAV / ASSETS / BADGES ================= */
function switchGtab(name){
  $$("#game-subnav .gtab").forEach(x => x.classList.toggle("active", x.dataset.gtab === name));
  ["upgrades","missies","album","reborn"].forEach(p => $("#gpanel-" + p).hidden = p !== name);
  if (name === "missies") renderMissions();
  if (name === "album") renderAlbum();
  if (name === "reborn") renderReborn();
}
function applyAssets(){
  const bgc = new Image();
  bgc.onload = () => { $("#app-bg").style.backgroundImage = "url('" + ASSETS.bgCity + "')"; $("#app-bg").classList.add("has-img"); };
  bgc.src = ASSETS.bgCity;
  const sc = new Image();
  sc.onload = () => {
    $("#shopfloor").style.backgroundImage = "url('" + ASSETS.scene + "')";
    $("#game-teaser").style.backgroundImage = "url('" + ASSETS.scene + "')";
  };
  sc.src = ASSETS.scene;
  const setImg = (sel, src) => {
    const el = $(sel);
    if (!el || !src) return;
    el.onerror = () => { el.style.display = "none"; };
    el.src = src;
  };
  setImg("#avatar-img", ASSETS.mascot);
  setImg("#nc-wallet-img", ASSETS.nightcoin);
  setImg("#surprise-img", ASSETS.gift);
  const tryIco = (el, src) => {
    if (!el || !src) return;
    const im = new Image();
    im.onload = () => { el.textContent = ""; el.appendChild(im); };
    im.src = src;
  };
  tryIco($("#sc-pill-ico"), ASSETS.shopcash);
  tryIco($("#nc-pill-ico"), ASSETS.nightcoin);
}
function updateBadges(){
  let claimable = 0;
  if (S.game.daily) claimable += S.game.daily.missions.filter(m => !m.claimed && S.game.daily.c[m.key] >= m.goal).length;
  if (S.game.weekly && !S.game.weekly.claimed && S.game.weekly.upgrades >= S.game.weekly.goal) claimable++;
  const bm = $("#badge-missies");
  bm.hidden = claimable === 0;
  bm.textContent = claimable;
  const totalTokens = Math.floor(Math.pow(S.game.lifeAll / 1e6, 0.35));
  const rebornReady = playerLevel() >= REBORN_LEVEL && S.game.lifeRun >= REBORN_LIFETIME &&
    S.game.up.neon > 0 && (totalTokens - S.game.tokensAwarded) > 0;
  $("#badge-reborn").hidden = !rebornReady;
  const nb = $("#nav-game-badge");
  const pend = (S.game.pendingOffline || 0) >= 1;
  nb.hidden = !pend && claimable === 0;
  nb.textContent = pend ? "!" : claimable;
}

/* ================= PROFIEL ================= */
function renderProfile(){
  const pa = $("#profile-avatar");
  if (pa && ASSETS.mascot && !pa.getAttribute("src")) { pa.src = ASSETS.mascot; pa.onerror = () => { pa.style.display = "none"; }; }
  $("#profile-name").value = S.profile.name;
  $("#profile-sub").textContent = "Level " + playerLevel() + " · " + S.game.served + " klanten bediend · streak dag " + S.game.streak.count;
  $("#badge-row").innerHTML = BADGES.map(b =>
    '<span class="badge ' + (S.game.badges.includes(b.id) ? "earned" : "locked") + '">' + iconOr(ASSETS.badge[b.id], b.emoji) + " " + esc(b.name) + '</span>'
  ).join("");
  $("#order-list").innerHTML = S.shop.orders.length
    ? S.shop.orders.slice(0, 8).map(o => {
        const d = new Date(o.t);
        return '<div class="order-row"><strong>' + fmtEur(o.sub + o.fee) + '</strong> · ' +
          o.items.reduce((a,i) => a + i.q, 0) + ' items · ' + (o.mode === "afhalen" ? "🏪 afhalen" : "🚚 levering") +
          ' <span class="muted">' + d.toLocaleDateString("nl-BE") + '</span></div>';
      }).join("")
    : '<p class="muted small">Nog geen demo-bestellingen.</p>';
}
function showAbout(){
  showModal(
    '<h2>ℹ️ Over deze demo</h2>' +
    '<p>Fase 0/1-prototype van de Nachtwinkel Herentals-app volgens de mastercontext (v3 aug 2026): commerce + loyalty + Tycoon-game als werkbaseline. Het genre van de game is <strong>nog niet definitief</strong>.</p>' +
    '<h3>Wat is hier gesimuleerd?</h3>' +
    '<ul><li>NightCoins, coupons, bestellingen en QR-check-in — in productie verplicht server-side (ledger, atomaire transacties, POS-validatie).</li>' +
    '<li>ShopCash/game-voortgang staat lokaal — dat mág in een prototype.</li></ul>' +
    '<h3>Aannames (open beslissingen zijn NIET ingevuld als feit)</h3>' +
    '<ul>' + ASSUMPTIONS.map(a => '<li>' + esc(a) + '</li>').join("") + '</ul>' +
    '<h3>Harde grenzen die ook hier gelden</h3>' +
    '<ul><li>Geen kansmechanisme met echte waarde — verrassingen zijn alleen virtueel.</li>' +
    '<li>NightCoins nooit passief per seconde; game-uitgifte gecapt (30/dag, 180/week).</li>' +
    '<li>Geen alcohol/tabak/vape, geen valse timers, geen betaalde valuta.</li></ul>' +
    '<button class="btn btn-gold" id="m-ok2">Helder</button>'
  );
  $("#m-ok2").onclick = closeModal;
}

/* ================= INIT ================= */
function init(){
  load();
  computeOffline();
  updateNC(); updateCartBadge(); renderHome();
  if (S.bannerClosed) $("#demo-banner").hidden = true;
  if (S.game.opened) checkStreak();
  ensureDaily(); ensureWeekly();

  // nav — gedelegeerd, zodat élke [data-nav]-knop werkt (ook in gerenderde content)
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-nav]");
    if (b) nav(b.dataset.nav);
  });
  $("#logo-home").onclick = () => nav("home");
  $("#nc-chip").onclick = () => nav("rewards");
  $("#cart-btn").onclick = () => { renderCart(); $("#cart-overlay").hidden = false; };
  $("#cart-close").onclick = () => $("#cart-overlay").hidden = true;
  $("#cart-overlay").addEventListener("click", e => { if (e.target.id === "cart-overlay") $("#cart-overlay").hidden = true; });
  $("#modal-close").onclick = closeModal;
  $("#modal-overlay").addEventListener("click", e => { if (e.target.id === "modal-overlay") closeModal(); });
  $("#demo-banner-close").onclick = () => { $("#demo-banner").hidden = true; S.bannerClosed = true; save(); };

  // game
  $("#shopfloor").addEventListener("pointerdown", onTap);
  $("#game-closed").addEventListener("pointerdown", openStore);
  $$("#game-subnav .gtab").forEach(b => b.onclick = () => switchGtab(b.dataset.gtab));
  $$(".buy-mode").forEach(b => b.onclick = () => {
    buyMode = b.dataset.mode;
    $$(".buy-mode").forEach(x => x.classList.toggle("active", x === b));
    refreshUpgradeList();
  });
  $("#surprise-box").onclick = e => {
    e.stopPropagation();
    $("#surprise-box").hidden = true; lastBox = Date.now();
    const r = surpriseReward();
    showModal(
      (r.art ? '<img class="modal-big-img" src="' + r.art + '" onerror="this.replaceWith(\'' + r.emoji + '\')">'
             : '<div class="modal-big-emoji">' + r.emoji + '</div>') +
      '<h2 style="text-align:center">' + esc(r.title) + '</h2>' +
      '<p style="text-align:center">' + esc(r.body) + '</p><button class="btn btn-gold" id="m-ok3">Nice!</button>');
    $("#m-ok3").onclick = closeModal;
    renderAlbum(); save();
  };
  $("#surprise-box").addEventListener("pointerdown", e => e.stopPropagation());

  // rewards / profiel
  $("#checkin-btn").onclick = () => {
    if (S.nc.checkinDate === todayKey()) return;
    S.nc.checkinDate = todayKey();
    awardNC(NC_CHECKIN, "QR-check-in aan de kassa", false);
    renderRewards(); save();
  };
  $("#profile-name").addEventListener("input", e => { S.profile.name = e.target.value.slice(0,24); save(); });
  $("#about-btn").onclick = showAbout;
  $("#reset-btn").onclick = () => {
    showModal('<h2>Demo wissen?</h2><p>Alle demo-voortgang (game, punten, coupons, bestellingen) wordt verwijderd.</p>' +
      '<button class="btn btn-danger" id="m-reset">Ja, wis alles</button>');
    $("#m-reset").onclick = () => { resetting = true; localStorage.removeItem(SAVE_KEY); location.reload(); };
  };

  $("#collect-btn").onclick = claimCollect;
  $("#shop-search").addEventListener("input", () => renderShop());
  applyAssets();

  window.addEventListener("beforeunload", save);
  document.addEventListener("visibilitychange", () => { if (document.hidden) save(); });

  nav("home");
  if (!S.game.opened) toast("Welkom 🌙 Ontdek de shop — of open je eigen virtuele nachtwinkel via Game.");
}
init();
