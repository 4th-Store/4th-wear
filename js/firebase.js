// js/firebase.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore, collection, doc, getDoc, onSnapshot, setDoc, addDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyC5TVOHEjdh589c98kElnuXWamFaMM-_lA",
  authDomain: "th-7eb14.firebaseapp.com",
  projectId: "th-7eb14",
  storageBucket: "th-7eb14.firebasestorage.app",
  messagingSenderId: "802184891721",
  appId: "1:802184891721:web:b2ed41232997c258915e98"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export const SIZES = ["S", "M", "L", "XL", "XXL"];

export const GOVERNORATES = [
  "القاهرة", "الجيزة", "الإسكندرية", "الدقهلية", "البحر الأحمر", "البحيرة",
  "الفيوم", "الغربية", "الإسماعيلية", "المنوفية", "المنيا", "القليوبية",
  "الوادي الجديد", "السويس", "أسوان", "أسيوط", "بني سويف", "بورسعيد",
  "دمياط", "الشرقية", "جنوب سيناء", "كفر الشيخ", "مطروح", "الأقصر",
  "قنا", "شمال سيناء", "سوهاج"
];

export const DEFAULT_SETTINGS = {
  heroSub: "ملابس رجالي بتجمع بين الراحة والأناقة",
  permanentOffer: "اشتري أي قطعتين والشحن مجاني",
  aboutText: "4th براند ملابس رجالي، بنختار كل قطعة بعناية عشان تقدّم أناقة عملية تناسب يومك.",
  footerText: "© 4th. كل الحقوق محفوظة.",
  freeMinItems: 2,
  defaultShipping: 60,
  shippingFees: {}
};

/* ---------- Live data ---------- */
export function listen(name, cb) {
  return onSnapshot(
    collection(db, name),
    snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() }))),
    err => console.error("listen " + name, err)
  );
}

export function listenSettings(cb) {
  return onSnapshot(
    doc(db, "settings", "site"),
    snap => cb({ ...DEFAULT_SETTINGS, ...(snap.exists() ? snap.data() : {}) }),
    err => console.error("settings", err)
  );
}

export function saveSettings(data) {
  return setDoc(doc(db, "settings", "site"), data, { merge: true });
}

/* ---------- Auth ---------- */
const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });

export function loginWithGoogle() {
  return signInWithPopup(auth, provider);
}

export function logout() {
  return signOut(auth);
}

export function onUser(cb) {
  return onAuthStateChanged(auth, cb);
}

export async function checkIsAdmin(user) {
  if (!user || !user.email || !user.emailVerified) return false;
  try {
    const snap = await getDoc(doc(db, "admins", user.email.toLowerCase()));
    return snap.exists();
  } catch (err) {
    console.error("checkIsAdmin", err);
    return false;
  }
}

/* ---------- Totals ---------- */
// items: [{ price, qty }]
// Returns shipping = null when a governorate is still needed.
export function calcTotals(items, governorate, settings, discount = 0) {
  const s = { ...DEFAULT_SETTINGS, ...(settings || {}) };

  const count = items.reduce((n, i) => n + Number(i.qty || 0), 0);
  const subtotal = items.reduce((n, i) => n + Number(i.price || 0) * Number(i.qty || 0), 0);

  let shipping;
  if (count === 0 || count >= Number(s.freeMinItems)) {
    shipping = 0;
  } else if (!governorate) {
    shipping = null;
  } else {
    const fee = s.shippingFees ? s.shippingFees[governorate] : undefined;
    shipping = (fee === null || fee === undefined || fee === "")
      ? Number(s.defaultShipping)
      : Number(fee);
  }

  const off = Math.max(0, Number(discount) || 0);
  const total = Math.max(0, subtotal - off) + (shipping || 0);
  return { count, subtotal, discount: off, shipping, total };
}

/* ---------- Coupons ---------- */
// الكوبونات بتتضاف من لوحة التحكم > الكوبونات. العميل يقدر يقرا كوبون واحد لو عارف الكود، مش القايمة كلها.
export function normCode(c) {
  return String(c || "").trim().toUpperCase().replace(/\s+/g, "");
}

export async function fetchCoupon(code) {
  const c = normCode(code);
  if (!/^[A-Z0-9_-]{2,30}$/.test(c)) return null;
  const snap = await getDoc(doc(db, "coupons", c));
  return snap.exists() ? { code: c, ...snap.data() } : null;
}

function millisOf(t) {
  if (!t) return null;
  if (typeof t.toMillis === "function") return t.toMillis();
  return typeof t === "number" ? t : null;
}

// Returns { ok: true, discount } or { ok: false, reason: "inactive" | "expired" | "min", min? }
export function checkCoupon(coupon, subtotal) {
  if (!coupon || coupon.active !== true) return { ok: false, reason: "inactive" };

  const exp = millisOf(coupon.expiresAt);
  if (exp !== null && exp <= Date.now()) return { ok: false, reason: "expired" };

  const min = Number(coupon.minSubtotal) || 0;
  if (subtotal < min) return { ok: false, reason: "min", min };

  const value = Number(coupon.value) || 0;
  let discount = coupon.type === "percent" ? Math.floor(subtotal * value / 100) : value;
  discount = Math.max(0, Math.min(discount, subtotal));
  if (!(discount > 0)) return { ok: false, reason: "inactive" };

  return { ok: true, discount };
}

/* ---------- Orders ---------- */
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function makeOrderNo() {
  const d = new Date();
  const ymd =
    d.getFullYear() +
    String(d.getMonth() + 1).padStart(2, "0") +
    String(d.getDate()).padStart(2, "0");
  let rnd = "";
  for (let i = 0; i < 4; i++) {
    rnd += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return `4TH-${ymd}-${rnd}`;
}

export async function createOrder({ customer, items, settings, coupon }) {
  let discount = 0;
  let couponCode = "";
  if (coupon) {
    const base = calcTotals(items, customer.governorate, settings);
    const chk = checkCoupon(coupon, base.subtotal);
    if (!chk.ok) throw new Error("coupon-invalid");
    discount = chk.discount;
    couponCode = coupon.code;
  }

  const totals = calcTotals(items, customer.governorate, settings, discount);
  if (totals.shipping === null) throw new Error("governorate-missing");

  const orderNo = makeOrderNo();

  const cleanCustomer = {
    name: String(customer.name || "").trim(),
    phone: String(customer.phone || "").trim(),
    governorate: String(customer.governorate || "").trim(),
    address: String(customer.address || "").trim(),
    notes: String(customer.notes || "").trim()
  };

  const cleanItems = items.map(i => ({
    productId: i.productId,
    name: i.name,
    code: i.code || "",
    colorName: i.colorName,
    size: i.size,
    price: Number(i.price),
    qty: Number(i.qty)
  }));

  const ref = await addDoc(collection(db, "orders"), {
    orderNo,
    status: "new",
    stockDeducted: false,
    customer: cleanCustomer,
    items: cleanItems,
    itemsCount: totals.count,
    subtotal: totals.subtotal,
    ...(couponCode ? { coupon: couponCode, discount } : {}),
    shipping: totals.shipping,
    total: totals.total,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });

  return { id: ref.id, orderNo };
}