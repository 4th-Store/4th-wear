// js/collection.js
import { $, esc, money, imgUrl, firstImage, toast, openModal, closeModal, observeReveal } from "./utils.js";
import { SIZES, db } from "./firebase.js";
import { initShell, subscribeProducts, subscribeCollections } from "./shell.js";
import { addToCart } from "./cart.js";
import {
  doc, updateDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const PRODUCT_MODAL = "productModal";
const params = new URLSearchParams(location.search);
const collectionId = params.get("c") || "all";
const initialProductId = params.get("p");

let products = [];
let collections = [];
let productsReady = false;
let collectionsReady = false;
let initialHandled = false;

// Product modal state
// descDraft: what the admin is typing in the description box (kept while re-rendering)
const pm = { id: null, color: null, size: null, qty: 1, img: 0, descDraft: null };

initShell();

/* ---------- Helpers ---------- */
const stockOf = (color, size) => Number(color?.stock?.[size] || 0);
const currentProduct = () => products.find(p => p.id === pm.id) || null;
const isModalOpen = () => $("#" + PRODUCT_MODAL).classList.contains("open");
const isEditing = () => document.body.classList.contains("edit-mode");

function findColor(p) {
  const colors = p.colors || [];
  return colors.find(c => c.name === pm.color) || colors[0] || null;
}

function currentCollection() {
  if (collectionId === "all") return null;
  return collections.find(c => c.id === collectionId) || null;
}

function visibleProducts() {
  return products.filter(p =>
    p.active !== false && (collectionId === "all" || p.collectionId === collectionId)
  );
}

function setProductParam(id) {
  const url = new URL(location.href);
  url.searchParams.set("p", id);
  history.pushState({ p: id }, "", url);
}

function clearProductParam() {
  const url = new URL(location.href);
  if (!url.searchParams.has("p")) return;
  url.searchParams.delete("p");
  history.replaceState({}, "", url);
}

/* ---------- Product grid ---------- */
function cardHtml(p, i) {
  const img = firstImage(p, 600);
  const media = img
    ? `<img src="${esc(img)}" alt="${esc(p.name)}" loading="lazy">`
    : `<div class="ph">4th</div>`;
  const old = Number(p.oldPrice) > Number(p.price) ? `<s>${money(p.oldPrice)}</s>` : "";
  const pct = Number(p.oldPrice) > Number(p.price) && Number(p.price) > 0
    ? Math.round((1 - Number(p.price) / Number(p.oldPrice)) * 100)
    : 0;

  return `
    <article class="p-card reveal" data-id="${esc(p.id)}" tabindex="0" role="button" style="--d:${(i % 8) * 70}ms">
      <div class="p-img">${pct ? `<span class="p-badge" dir="ltr">-${pct}%</span>` : ""}${media}</div>
      <div class="p-info">
        ${p.code ? `<div class="p-code">${esc(p.code)}</div>` : ""}
        <div class="p-name">${esc(p.name)}</div>
        <div class="p-price">${old}${money(p.price)}</div>
      </div>
    </article>`;
}

function renderPage() {
  if (!productsReady || !collectionsReady) return;

  const isAll = collectionId === "all";
  const col = currentCollection();
  const missing = !isAll && !col;
  const title = isAll ? "كل المنتجات" : (col ? col.name : "الكوليكشن ده مش موجود");

  $("#pageTitle").textContent = title;
  $("#crumbName").textContent = title;
  $("#pageSub").textContent = missing
    ? ""
    : (isAll ? "كل القطع المتاحة في 4th" : "قطع الكوليكشن ده");
  document.title = `${title} | 4th`;

  const list = missing ? [] : visibleProducts();
  const grid = $("#productGrid");
  const empty = $("#emptyMsg");

  if (list.length) {
    empty.hidden = true;
    grid.innerHTML = list.map((p, i) => cardHtml(p, i)).join("");
    observeReveal(document);
  } else {
    grid.innerHTML = "";
    empty.hidden = false;
    empty.querySelector(".empty").textContent = missing
      ? "الكوليكشن ده مش موجود"
      : "مفيش قطع في الكوليكشن ده دلوقتي.";
  }

  if (!initialHandled) {
    initialHandled = true;
    if (initialProductId) openProduct(initialProductId, { push: false });
  }

  if (isModalOpen()) refreshModal();
}

/* ---------- Product modal ---------- */
function openProduct(id, { push = true } = {}) {
  const p = products.find(x => x.id === id);
  if (!p || p.active === false) {
    toast("القطعة دي مش متاحة دلوقتي", "err");
    clearProductParam();
    return;
  }

  pm.id = p.id;
  pm.color = p.colors?.[0]?.name || null;
  pm.size = null;
  pm.qty = 1;
  pm.img = 0;
  pm.descDraft = null;

  renderProduct(p);
  openModal(PRODUCT_MODAL);
  if (push) setProductParam(p.id);
}

function refreshModal() {
  const p = currentProduct();
  if (!p || p.active === false) {
    closeModal(PRODUCT_MODAL);
    toast("القطعة دي مش متاحة دلوقتي", "err");
    return;
  }
  renderProduct(p);
}

function renderProduct(p) {
  const body = $("#productBody");
  const colors = p.colors || [];

  if (!colors.length) {
    body.innerHTML = `<div class="sr-empty">القطعة دي مفيهاش ألوان لسه</div>`;
    return;
  }

  const color = findColor(p);
  pm.color = color.name;

  // Pick a valid size (first available one if none selected or current one is gone)
  const available = SIZES.filter(s => stockOf(color, s) > 0);
  if (!pm.size || !available.includes(pm.size)) pm.size = available[0] || null;

  const stock = pm.size ? stockOf(color, pm.size) : 0;
  pm.qty = Math.max(1, Math.min(pm.qty, stock || 1));

  const images = (color.images || [])
    .map(img => ({ big: imgUrl(img, 1000), small: imgUrl(img, 200) }))
    .filter(x => x.big);
  if (pm.img >= images.length) pm.img = 0;

  const main = images.length
    ? `<img class="pm-main" src="${esc(images[pm.img].big)}" alt="${esc(p.name)}">`
    : `<div class="pm-main ph">4th</div>`;

  const thumbs = images.length > 1
    ? `<div class="pm-thumbs">${images.map((im, i) =>
        `<img src="${esc(im.small)}" alt="" data-thumb="${i}" class="${i === pm.img ? "active" : ""}">`
      ).join("")}</div>`
    : "";

  // Description under the image.
  // Visitors see it only if it exists. Admin in edit mode gets an editor.
  let descBlock = "";
  if (isEditing()) {
    const value = pm.descDraft ?? (p.description || "");
    descBlock = `
      <div class="pm-desc-edit">
        <span class="pm-label" style="margin:0">وصف القطعة</span>
        <textarea id="pmDescInput" maxlength="1200" placeholder="اكتب وصف القطعة هنا">${esc(value)}</textarea>
        <div class="pm-desc-note">الوصف ده هيظهر للعميل تحت الصورة</div>
        <button class="btn btn-neon btn-sm" id="pmDescSave" type="button">حفظ الوصف</button>
      </div>`;
  } else if (p.description) {
    descBlock = `<div class="pm-desc">${esc(p.description)}</div>`;
  }

  const old = Number(p.oldPrice) > Number(p.price) ? `<s>${money(p.oldPrice)}</s>` : "";

  const swatches = colors.map(c => `
    <button type="button" class="swatch${c.name === color.name ? " active" : ""}"
      style="background:${esc(c.hex || "#111111")}"
      data-color="${esc(c.name)}" title="${esc(c.name)}" aria-label="${esc(c.name)}"></button>`
  ).join("");

  const sizes = SIZES.map(s => {
    const st = stockOf(color, s);
    return `<button type="button" class="size${s === pm.size ? " active" : ""}"
      data-size="${s}" ${st <= 0 ? "disabled" : ""}>${s}</button>`;
  }).join("");

  body.innerHTML = `
    <div class="pm-grid">
      <div>
        ${main}
        ${thumbs}
        ${descBlock ? `<div class="pm-under">${descBlock}</div>` : ""}
      </div>
      <div>
        ${p.code ? `<div class="pm-code">كود: ${esc(p.code)}</div>` : ""}
        <h3 class="pm-name">${esc(p.name)}</h3>
        <div class="pm-price">${old}${money(p.price)}</div>
        ${p.material ? `<div class="pm-mat">الخامة: ${esc(p.material)}</div>` : ""}

        <span class="pm-label">اللون: ${esc(color.name)}</span>
        <div class="swatches">${swatches}</div>

        <span class="pm-label">المقاس: ${pm.size ? esc(pm.size) : "غير متاح"}</span>
        <div class="sizes">${sizes}</div>

        <div class="pm-row">
          <span class="pm-label" style="margin:0">الكمية</span>
          <div class="qty">
            <button type="button" data-qty="-1" aria-label="قلل" ${pm.qty <= 1 ? "disabled" : ""}>−</button>
            <span>${pm.qty}</span>
            <button type="button" data-qty="1" aria-label="زود" ${pm.qty >= stock ? "disabled" : ""}>+</button>
          </div>
        </div>

        <button class="btn btn-neon btn-block" id="pmAdd" type="button" ${pm.size ? "" : "disabled"}>أضف للسلة</button>
        <div class="pm-note">الدفع عند الاستلام فقط</div>
      </div>
    </div>`;
}

/* ---------- Save description (admin, edit mode) ---------- */
async function saveDescription(p) {
  const ta = $("#pmDescInput");
  const btn = $("#pmDescSave");
  if (!ta || !btn) return;

  const text = ta.value.replace(/\r/g, "").trim();
  btn.disabled = true;
  btn.textContent = "جاري الحفظ...";

  try {
    await updateDoc(doc(db, "products", p.id), {
      description: text,
      updatedAt: serverTimestamp()
    });
    pm.descDraft = null;
    toast("اتحفظ الوصف", "ok");
  } catch (err) {
    console.error("saveDescription", err);
    toast(
      err && err.code === "permission-denied"
        ? "مفيش صلاحية للحفظ، اتأكد إنك داخل بحساب الأدمن"
        : "حصل خطأ في الحفظ، جرب تاني",
      "err"
    );
  } finally {
    const b = $("#pmDescSave");
    if (b) {
      b.disabled = false;
      b.textContent = "حفظ الوصف";
    }
  }
}

/* ---------- Events ---------- */
$("#productGrid").addEventListener("click", e => {
  const card = e.target.closest("[data-id]");
  if (card) openProduct(card.dataset.id);
});

$("#productGrid").addEventListener("keydown", e => {
  if (e.key !== "Enter") return;
  const card = e.target.closest("[data-id]");
  if (card) openProduct(card.dataset.id);
});

// Keep what the admin types in the description box while the modal re-renders
$("#productBody").addEventListener("input", e => {
  if (e.target instanceof Element && e.target.id === "pmDescInput") {
    pm.descDraft = e.target.value;
  }
});

$("#productBody").addEventListener("click", e => {
  const t = e.target;
  if (!(t instanceof Element)) return;

  const p = currentProduct();
  if (!p) return;

  if (t.closest("#pmDescSave")) {
    saveDescription(p);
    return;
  }

  const colorBtn = t.closest("[data-color]");
  if (colorBtn) {
    pm.color = colorBtn.dataset.color;
    pm.size = null;
    pm.qty = 1;
    pm.img = 0;
    renderProduct(p);
    return;
  }

  const sizeBtn = t.closest("[data-size]");
  if (sizeBtn && !sizeBtn.disabled) {
    pm.size = sizeBtn.dataset.size;
    pm.qty = 1;
    renderProduct(p);
    return;
  }

  const thumb = t.closest("[data-thumb]");
  if (thumb) {
    pm.img = Number(thumb.dataset.thumb) || 0;
    renderProduct(p);
    return;
  }

  const qtyBtn = t.closest("[data-qty]");
  if (qtyBtn && !qtyBtn.disabled) {
    const color = findColor(p);
    const stock = color && pm.size ? stockOf(color, pm.size) : 0;
    const next = pm.qty + Number(qtyBtn.dataset.qty);
    if (next < 1) return;
    if (next > stock) {
      toast(`المتاح ${stock} قطعة بس من المقاس ده`, "err");
      return;
    }
    pm.qty = next;
    renderProduct(p);
    return;
  }

  if (t.closest("#pmAdd")) {
    const color = findColor(p);
    if (!color) return;
    if (!pm.size) {
      toast("اختار المقاس الأول", "err");
      return;
    }
    const ok = addToCart({ product: p, color, size: pm.size, qty: pm.qty });
    if (ok) closeModal(PRODUCT_MODAL);
  }
});

// Clean the URL when the product modal closes (any way)
document.addEventListener("modal:close", e => {
  if (e.detail && e.detail.id === PRODUCT_MODAL) {
    pm.id = null;
    clearProductParam();
  }
});

// Re-render the open product when edit mode is turned on or off
new MutationObserver(() => {
  if (isModalOpen()) refreshModal();
}).observe(document.body, { attributes: true, attributeFilter: ["class"] });

// Browser back / forward
window.addEventListener("popstate", () => {
  const id = new URLSearchParams(location.search).get("p");
  if (id) {
    if (productsReady && pm.id !== id) openProduct(id, { push: false });
  } else if (isModalOpen()) {
    closeModal(PRODUCT_MODAL);
  }
});

/* ---------- Live data ---------- */
subscribeProducts(list => {
  products = list;
  productsReady = true;
  renderPage();
});

subscribeCollections(list => {
  collections = list;
  collectionsReady = true;
  renderPage();
});