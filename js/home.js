// js/home.js
import { listen } from "./firebase.js";
import { initShell, subscribeProducts, subscribeCollections, subscribeSettings } from "./shell.js";
import { $, esc, money, byOrder, coverOf, firstImage, observeReveal } from "./utils.js";

let products = [];
let collections = [];
let offers = [];
let siteSettings = {};

initShell();

subscribeProducts(list => {
  products = list;
  renderCollections();
  renderFeatured();
});

subscribeSettings(s => {
  siteSettings = s || {};
  renderFeatured();
  renderReviews();
  renderTicker();
});

subscribeCollections(list => {
  collections = list;
  renderCollections();
});

listen("offers", list => {
  offers = list.sort(byOrder);
  renderOffers();
});

/* ---------- Collection cards ---------- */
function renderCollections() {
  const grid = $("#colGrid");
  if (!grid) return;

  if (!collections.length) {
    grid.innerHTML = `<div class="empty">الكوليكشنات هتظهر هنا قريب</div>`;
    return;
  }

  grid.innerHTML = collections.map((c, i) => {
    const list = products.filter(p => p.active !== false && p.collectionId === c.id);
    const cover = coverOf(list, 800);
    const media = cover
      ? `<img src="${esc(cover)}" alt="${esc(c.name)}" loading="lazy">`
      : `<div class="ph">4th</div>`;

    // collection with no visible pieces yet: show "coming soon" and don't link to an empty page
    const soon = list.length === 0;
    const tag = soon ? "div" : "a";
    const attrs = soon
      ? `class="col-card is-soon reveal"`
      : `class="col-card reveal" href="collection.html?c=${encodeURIComponent(c.id)}"`;

    return `
      <${tag} ${attrs} style="--d:${i * 90}ms">
        ${media}
        <div class="cap">
          <h3>${esc(c.name)}</h3>
          <span>${soon ? "قريبًا" : `${list.length} قطعة`}</span>
        </div>
      </${tag}>`;
  }).join("");

  observeReveal(grid);
}

/* ---------- Featured sections (best sellers / new arrivals) ---------- */
// بتتحكم فيها من لوحة التحكم > إضافات الموقع
const FEATURED = [
  { key: "best", fallback: "الأكثر مبيعًا" },
  { key: "news", fallback: "وصل حديثًا" }
];

function discountPct(p) {
  const old = Number(p.oldPrice) || 0;
  const price = Number(p.price) || 0;
  return old > price && price > 0 ? Math.round((1 - price / old) * 100) : 0;
}

function featCard(p, i) {
  const img = firstImage(p, 600);
  const pct = discountPct(p);
  const href = `collection.html?c=${encodeURIComponent(p.collectionId || "all")}&p=${encodeURIComponent(p.id)}`;
  const old = Number(p.oldPrice) || 0;
  const price = Number(p.price) || 0;
  return `
    <a class="p-card reveal" href="${href}" style="--d:${i * 70}ms">
      <div class="p-img">${pct ? `<span class="p-badge" dir="ltr">-${pct}%</span>` : ""}${img ? `<img src="${esc(img)}" alt="${esc(p.name)}" loading="lazy">` : `<div class="ph">4th</div>`}</div>
      <div class="p-info">
        <span class="p-code">${esc(p.code || "")}</span>
        <span class="p-name">${esc(p.name)}</span>
        <span class="p-price">${old > price ? `<s>${money(old)}</s>` : ""}${money(price)}</span>
      </div>
    </a>`;
}

function renderFeatured() {
  const box = $("#featuredSections");
  if (!box) return;

  const byId = new Map(products.map(p => [p.id, p]));
  const cfg = siteSettings.featured || {};

  box.innerHTML = FEATURED.map(({ key, fallback }) => {
    const c = cfg[key];
    if (!c || !c.enabled) return "";
    const list = (Array.isArray(c.ids) ? c.ids : [])
      .map(id => byId.get(id))
      .filter(p => p && p.active !== false);
    if (!list.length) return "";
    return `
      <section class="section feat" id="feat-${key}">
        <h2 class="sec-title">${esc(c.title || fallback)}</h2>
        <div class="feat-grid">${list.map(featCard).join("")}</div>
      </section>`;
  }).join("");

  observeReveal(box);
}

/* ---------- Ticker (شريط متحرك بعد الهيرو) ---------- */
// بتتحكم فيه من لوحة التحكم > إضافات الموقع. لو مفيش إعدادات، بيظهر بالنصوص دي.
const TICKER_DEFAULT = [
  "الدفع عند الاستلام",
  "شحن لكل المحافظات",
  "قطع مختارة بعناية",
  "ملابس رجالي بتجمع بين الراحة والأناقة"
];

function renderTicker() {
  const box = $("#ticker");
  const track = $("#tickerTrack");
  if (!box || !track) return;

  const t = siteSettings.ticker;
  const enabled = t ? t.enabled !== false : true;
  box.hidden = !enabled;
  if (!enabled) return;

  let items = (t && Array.isArray(t.items) ? t.items : TICKER_DEFAULT)
    .map(x => String(x || "").trim())
    .filter(Boolean);
  if (!items.length) items = TICKER_DEFAULT;

  const sig = items.join("|");
  if (track.dataset.sig === sig) return;
  track.dataset.sig = sig;

  // نكرر العناصر لحد ما الشريط يبقى أعرض من الشاشة، وبعدين نسختين عشان اللف يبقى متصل
  let row = items;
  while (row.length < 8) row = row.concat(items);
  const html = row.map(x => `<span class="ticker-item">${esc(x)}</span>`).join("");
  track.innerHTML = html + html;
  track.style.setProperty("--tick-dur", Math.max(26, row.length * 5) + "s");
}

/* ---------- Customer reviews (written by the owner from the admin panel) ---------- */
function renderReviews() {
  const box = $("#reviewsSection");
  if (!box) return;

  const r = siteSettings.reviews || {};
  const items = (Array.isArray(r.items) ? r.items : [])
    .filter(x => x && String(x.name || "").trim() && String(x.text || "").trim());

  if (!r.enabled || !items.length) {
    box.innerHTML = "";
    return;
  }

  box.innerHTML = `
    <section class="section" id="reviews">
      <h2 class="sec-title">${esc(r.title || "آراء العملاء")}</h2>
      <div class="rev-grid">
        ${items.map((x, i) => {
          const n = Math.max(1, Math.min(5, Number(x.rating) || 5));
          return `
            <figure class="rev-card reveal" style="--d:${i * 70}ms">
              <div class="rev-stars" role="img" aria-label="${n}/5">${"★".repeat(n)}${"☆".repeat(5 - n)}</div>
              <blockquote>${esc(x.text)}</blockquote>
              <figcaption>${esc(x.name)}</figcaption>
            </figure>`;
        }).join("")}
      </div>
    </section>`;

  observeReveal(box);
}

/* ---------- Offers ---------- */
function renderOffers() {
  const grid = $("#offersGrid");
  if (!grid) return;

  const list = offers.filter(o => o.active !== false);

  grid.innerHTML = list.map((o, i) => `
    <article class="offer-card" data-offer style="animation:fadeUp .7s var(--ease) both;animation-delay:${i * 90}ms">
      <button class="offer-close" type="button" data-offer-close aria-label="اقفل">&times;</button>
      <span class="tag">عرض</span>
      <h3>${esc(o.title)}</h3>
      <p>${esc(o.text)}</p>
    </article>`).join("");
}

// Visitor can close an offer card for this visit
$("#offersGrid")?.addEventListener("click", e => {
  const btn = e.target.closest("[data-offer-close]");
  if (!btn) return;
  btn.closest("[data-offer]")?.remove();
});