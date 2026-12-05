// js/utils.js
const CLOUD_NAME = "khcjksrs";

/* ---------- DOM helpers ---------- */
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/* ---------- Text helpers ---------- */
export function esc(v) {
  return String(v ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

export function money(n) {
  return `${Number(n) || 0} ج.م`;
}

export function byOrder(a, b) {
  return (Number(a.order) || 0) - (Number(b.order) || 0);
}

/* ---------- Images (Cloudinary) ---------- */
// img can be a string URL or { publicId, url }
export function imgUrl(img, w = 800) {
  if (!img) return "";
  let url = typeof img === "string" ? img : img.url;
  if (!url && img.publicId) {
    url = `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/${img.publicId}`;
  }
  if (!url) return "";
  if (!url.includes("/upload/")) return url;
  return url.replace("/upload/", `/upload/f_auto,q_auto,w_${w},c_limit/`);
}

export function colorImage(color, w = 800) {
  const list = (color && color.images) || [];
  return list.length ? imgUrl(list[0], w) : "";
}

export function firstImage(product, w = 800) {
  for (const c of (product && product.colors) || []) {
    const u = colorImage(c, w);
    if (u) return u;
  }
  return "";
}

// First image found among a list of products (used for collection covers)
export function coverOf(list, w = 800) {
  for (const p of list || []) {
    const u = firstImage(p, w);
    if (u) return u;
  }
  return "";
}

/* ---------- Toasts ---------- */
export function toast(msg, type = "ok") {
  let wrap = $(".toast-wrap");
  if (!wrap) {
    wrap = document.createElement("div");
    wrap.className = "toast-wrap";
    document.body.appendChild(wrap);
  }
  const el = document.createElement("div");
  el.className = `toast ${type === "err" ? "err" : "ok"}`;
  el.textContent = msg;
  wrap.appendChild(el);

  setTimeout(() => {
    el.classList.add("out");
    setTimeout(() => el.remove(), 320);
  }, 3200);

  return el;
}

/* ---------- Panels, modals, overlay ---------- */
function resolve(target) {
  if (!target) return null;
  if (typeof target === "string") {
    return document.getElementById(target.replace(/^#/, ""));
  }
  return target;
}

function syncScrollLock() {
  const anyOpen = $$(".panel.open, .modal.open").length > 0;
  document.body.style.overflow = anyOpen ? "hidden" : "";
}

export function openPanel(target) {
  const el = resolve(target);
  if (!el) return;
  el.classList.add("open");
  const overlay = $("#overlay");
  if (overlay) overlay.classList.add("open");
  syncScrollLock();
}

export function closePanel(target) {
  const el = resolve(target);
  if (el) el.classList.remove("open");
  if (!$(".panel.open")) {
    const overlay = $("#overlay");
    if (overlay) overlay.classList.remove("open");
  }
  syncScrollLock();
}

export function openModal(target) {
  const el = resolve(target);
  if (!el) return;
  el.classList.add("open");
  syncScrollLock();
}

// Dispatches "modal:close" with detail.id. The event bubbles,
// so listeners on document or window both receive it.
export function closeModal(target) {
  const el = resolve(target);
  if (!el) return;
  el.classList.remove("open");
  syncScrollLock();
  el.dispatchEvent(new CustomEvent("modal:close", {
    bubbles: true,
    detail: { id: el.id }
  }));
}

export function closeAll() {
  $$(".modal.open").forEach(m => closeModal(m));
  $$(".panel.open").forEach(p => p.classList.remove("open"));
  const overlay = $("#overlay");
  if (overlay) overlay.classList.remove("open");
  syncScrollLock();
}

document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeAll();
});

/* ---------- Reveal on scroll ---------- */
let revealIO = null;

export function observeReveal(root = document) {
  const items = $$(".reveal", root).filter(el => !el.dataset.revealBound);
  if (!items.length) return;

  if (!("IntersectionObserver" in window)) {
    items.forEach(el => el.classList.add("in"));
    return;
  }

  if (!revealIO) {
    revealIO = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          revealIO.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  }

  items.forEach(el => {
    el.dataset.revealBound = "1";
    revealIO.observe(el);
  });
}