// js/i18n.js
// ترجمة الموقع: English (افتراضي) / عربي
// الملف مستقل، ومش بيعتمد على أي ملف تاني.
// بيترجم النصوص الثابتة، والنصوص اللي بتتحقن بعد التحميل (زي السلة والمنتجات والرسايل).

const STORE_KEY = "4th_lang";
const DEFAULT_LANG = "ar";

// [عربي, English]
const PAIRS = [
  // ===== عام =====
  ["4th | ملابس رجالي", "4th | Men's Clothing"],
  ["الرئيسية", "Home"],
  ["من نحن", "About us"],
  ["الكوليكشنات", "Collections"],
  ["الكوليكشنات هتظهر هنا قريب", "Collections will appear here soon"],
  ["كل المنتجات", "All products"],
  ["تسوق الآن", "Shop now"],
  ["ملابس رجالي بتجمع بين الراحة والأناقة", "Men's wear that blends comfort and style"],
  ["اشتري أي قطعتين والشحن مجاني", "Buy any 2 pieces and get free shipping"],
  ["4th براند ملابس رجالي، بنختار كل قطعة بعناية عشان تقدّم أناقة عملية تناسب يومك.", "4th is a men's clothing brand. We choose every piece with care to bring you practical elegance for your day."],
  ["© 4th. كل الحقوق محفوظة.", "© 4th. All rights reserved."],
  ["عرض", "Offer"],
  ["قريبًا", "Coming soon"],
  ["قطع مختارة بعناية", "Carefully selected pieces"],
  ["الأكثر مبيعًا", "Best sellers"],
  ["وصل حديثًا", "New arrivals"],
  ["دليل المقاسات", "Size guide"],
  ["المقاس", "Size"],
  ["العرض (سم)", "Width (cm)"],
  ["الطول (سم)", "Length (cm)"],
  ["واتساب", "WhatsApp"],
  ["آراء العملاء", "Customer reviews"],
  ["كود الخصم (اختياري)", "Discount code (optional)"],
  ["كود الخصم", "Discount code"],
  ["عدد القطع", "Items"],
  ["المجموع", "Subtotal"],
  ["العنوان بالتفصيل", "Full address"],
  ["ملاحظات (اختياري)", "Notes (optional)"],
  ["تطبيق", "Apply"],
  ["خصم الكوبون", "Coupon discount"],
  ["اكتب كود الخصم", "Enter a discount code"],
  ["الكود ده مش صحيح", "This code isn't valid"],
  ["الكود ده منتهي أو مش متاح", "This code is expired or unavailable"],
  ["الكود ده مش متاح", "This code isn't available"],
  ["تم تطبيق الكود ✓", "Code applied ✓"],
  ["حصل خطأ، جرب تاني", "Something went wrong, please try again"],
  ["طلباتك", "Your orders"],
  ["تتبع طلبك", "Track your order"],
  ["تتبع طلبك من هنا", "Track your order here"],
  ["اكتب رقم الطلب ورقم الموبايل اللي عملت بيه الطلب", "Enter your order number and the phone number you used"],
  ["تتبع", "Track"],
  ["اكتب رقم الطلب", "Enter your order number"],
  ["لسه مفيش تحديثات للطلب ده", "No updates for this order yet"],
  ["لو لسه عامل الطلب دلوقتي، فطلبك وصلنا وهنأكده قريب. لو من فترة، اتأكد من رقم الطلب ورقم الموبايل.", "If you just placed it, we've received your order and will confirm it soon. If it was a while ago, double-check the order number and phone."],
  ["آخر تحديث:", "Last update:"],
  ["تم استلام طلبك", "Order received"],
  ["تم تأكيد الطلب", "Order confirmed"],
  ["جاري الشحن", "Shipping"],
  ["تم التسليم", "Delivered"],
  ["تم إلغاء الطلب", "Order cancelled"],
  ["شحن لكل المحافظات", "Shipping to all governorates"],
  ["الشحن مجاني عند قطعتين", "Free shipping on 2 pieces"],
  ["تابعنا وانضم لينا", "Follow us & join us"],
  ["جروب واتساب", "WhatsApp group"],
  ["انستجرام", "Instagram"],
  ["تيك توك", "TikTok"],
  ["فيسبوك", "Facebook"],
  ["افتح الرابط ↗", "Open link ↗"],
  ["QR جروب واتساب", "WhatsApp group QR"],
  ["QR انستجرام", "Instagram QR"],
  ["QR تيك توك", "TikTok QR"],
  ["QR فيسبوك", "Facebook QR"],

  // ===== الكوليكشنات =====
  ["هودي", "Hoodies"],
  ["جاكيت", "Jackets"],
  ["شاكيت", "Shackets"],
  ["أطقم", "Suits"],
  ["تيشرت", "T-Shirts"],
  ["بدون كوليكشن", "No collection"],

  // ===== الهيدر والسايدبار وشريط التعديل =====
  ["تسجيل دخول", "Sign in"],
  ["تسجيل خروج", "Sign out"],
  ["وضع التعديل", "Edit mode"],
  ["وضع التعديل شغال · اضغط على أي نص عشان تعدّله", "Edit mode is on · Click any text to edit it"],
  ["لوحة التحكم", "Dashboard"],
  ["السلة", "Cart"],
  ["الشحن", "Shipping"],
  ["التواصل", "Contact"],
  ["خروج", "Exit"],
  ["حفظ", "Save"],
  ["حفظ الوصف", "Save description"],
  ["إلغاء", "Cancel"],
  ["إغلاق", "Close"],
  ["جاري التحميل...", "Loading..."],
  ["جاري التحميل", "Loading..."],

  // ===== رسايل التعديل والإعدادات =====
  ["اتحفظ التعديل", "Saved"],
  ["اتحفظ الوصف", "Description saved"],
  ["اتحفظت الروابط", "Links saved"],
  ["اتحفظت أسعار الشحن", "Shipping prices saved"],
  ["اتحفظت الإعدادات", "Settings saved"],
  ["النص مينفعش يكون فاضي", "Text can't be empty"],
  ["مفيش صلاحية للحفظ، اتأكد إنك داخل بحساب الأدمن", "No permission to save. Make sure you're signed in as an admin"],
  ["حصل خطأ في الحفظ، جرب تاني", "Save failed, please try again"],
  ["اكتب لينكات كاملة تبدأ بـ https://", "Please enter full links starting with https://"],
  ["اكتب أسعار الشحن أرقام صحيحة", "Enter shipping prices as whole numbers"],

  // ===== تسجيل الدخول =====
  ["اتقفل نافذة تسجيل الدخول", "The sign-in window was closed"],
  ["اسمح بالـ Popup وجرب تاني", "Allow pop-ups and try again"],
  ["افتح الموقع على localhost", "Open the site on localhost"],
  ["حصل خطأ في تسجيل الدخول", "Sign-in failed"],
  ["أهلاً بيك", "Welcome!"],
  ["اتسجل خروجك", "You have signed out"],
  ["الحساب ده مش أدمن", "This account is not an admin"],

  // ===== السلة =====
  ["المقاس ده خلص", "This size is sold out"],
  ["اتضافت للسلة", "Added to cart"],
  ["الشحن مجاني ✓", "Free shipping ✓"],
  ["أضف قطعة كمان والشحن يبقى مجاني", "Add 1 more item for free shipping"],
  ["المجموع الفرعي", "Subtotal"],
  ["الإجمالي", "Total"],

  // ===== الدفع والطلب =====
  ["اكتب اسمك", "Please enter your name"],
  ["اكتب رقم موبايل مصري صحيح", "Please enter a valid Egyptian mobile number"],
  ["اختار المحافظة", "Please choose your governorate"],
  ["اكتب العنوان", "Please enter your address"],
  ["الطلب اترفض من السيرفر. اتأكد إن قواعد Firestore منشورة", "The order was rejected by the server. Make sure the Firestore rules are published"],
  ["تأكيد الطلب", "Confirm order"],
  ["جاري الإرسال...", "Sending..."],
  ["رقم الطلب", "Order number"],
  ["الاسم", "Name"],
  ["رقم الموبايل", "Phone number"],
  ["المحافظة", "Governorate"],
  ["العنوان", "Address"],
  ["ملاحظات", "Notes"],
  ["الدفع عند الاستلام", "Cash on delivery"],
  ["الدفع عند الاستلام فقط", "Cash on delivery only"],

  // ===== نافذة القطعة وصفحة الكوليكشن =====
  ["أضف للسلة", "Add to cart"],
  ["كود:", "Code:"],
  ["الخامة:", "Material:"],
  ["القطعة دي مش متاحة دلوقتي", "This item is not available right now"],
  ["القطعة دي مفيهاش ألوان لسه", "This item has no colors yet"],
  ["اختار المقاس الأول", "Please choose a size first"],
  ["اكتب وصف القطعة هنا", "Write the product description here"],
  ["مفيش قطع في الكوليكشن ده دلوقتي.", "No items in this collection right now."],
  ["الكوليكشن ده مش موجود", "This collection doesn't exist"],
  ["كل القطع المتاحة في 4th", "All available pieces at 4th"],
  ["قطع الكوليكشن ده", "Pieces in this collection"],

  // ===== المحافظات =====
  ["القاهرة", "Cairo"],
  ["الجيزة", "Giza"],
  ["الإسكندرية", "Alexandria"],
  ["الدقهلية", "Dakahlia"],
  ["الشرقية", "Sharqia"],
  ["القليوبية", "Qalyubia"],
  ["كفر الشيخ", "Kafr El Sheikh"],
  ["الغربية", "Gharbia"],
  ["المنوفية", "Monufia"],
  ["البحيرة", "Beheira"],
  ["الإسماعيلية", "Ismailia"],
  ["بورسعيد", "Port Said"],
  ["السويس", "Suez"],
  ["شمال سيناء", "North Sinai"],
  ["جنوب سيناء", "South Sinai"],
  ["دمياط", "Damietta"],
  ["الفيوم", "Fayoum"],
  ["بني سويف", "Beni Suef"],
  ["المنيا", "Minya"],
  ["أسيوط", "Asyut"],
  ["سوهاج", "Sohag"],
  ["قنا", "Qena"],
  ["الأقصر", "Luxor"],
  ["أسوان", "Aswan"],
  ["البحر الأحمر", "Red Sea"],
  ["الوادي الجديد", "New Valley"],
  ["مطروح", "Matrouh"],
];

// نصوص فيها أرقام (ديناميكية)
const PATTERNS = [
  {
    ar: /^الكود ده بيشتغل على طلبات من (\d+) ج\.م فأكتر$/,
    en: /^This code works on orders of (\d+) EGP or more$/,
    toEn: (m) => `This code works on orders of ${m[1]} EGP or more`,
    toAr: (m) => `الكود ده بيشتغل على طلبات من ${m[1]} ج.م فأكتر`,
  },
  {
    ar: /^(\d+) قطعة$/,
    en: /^(\d+) pieces$/,
    toEn: (m) => `${m[1]} pieces`,
    toAr: (m) => `${m[1]} قطعة`,
  },
  {
    ar: /^المتاح (\d+) قطعة بس من المقاس ده$/,
    en: /^Only (\d+) left in this size$/,
    toEn: (m) => `Only ${m[1]} left in this size`,
    toAr: (m) => `المتاح ${m[1]} قطعة بس من المقاس ده`,
  },
  {
    ar: /^اتشال (\d+) صنف من السلة لأنه مبقاش متاح$/,
    en: /^(\d+) item\(s\) removed from cart because they're no longer available$/,
    toEn: (m) => `${m[1]} item(s) removed from cart because they're no longer available`,
    toAr: (m) => `اتشال ${m[1]} صنف من السلة لأنه مبقاش متاح`,
  },
  {
    ar: /^أضف (\d+) قطعة كمان والشحن يبقى مجاني$/,
    en: /^Add (\d+) more item\(s\) for free shipping$/,
    toEn: (m) => `Add ${m[1]} more item(s) for free shipping`,
    toAr: (m) => `أضف ${m[1]} قطعة كمان والشحن يبقى مجاني`,
  },
];

const AR_EN = new Map();
const EN_AR = new Map();
for (const [ar, en] of PAIRS) {
  if (!AR_EN.has(ar)) AR_EN.set(ar, en);
  if (!EN_AR.has(en)) EN_AR.set(en, ar);
}

const ATTRS = ["placeholder", "title", "aria-label", "alt"];

let current = DEFAULT_LANG;
try {
  const saved = localStorage.getItem(STORE_KEY);
  const def = localStorage.getItem("4th_deflang");
  if (saved === "ar" || saved === "en") current = saved;
  else if (def === "ar" || def === "en") current = def;
} catch (e) {}

function translateText(str, lang) {
  const t = str.trim();
  if (!t) return null;

  let out = null;
  if (lang === "en") {
    out = AR_EN.get(t) ?? null;
    if (out == null) {
      for (const p of PATTERNS) {
        const m = t.match(p.ar);
        if (m) { out = p.toEn(m); break; }
      }
    }
  } else {
    out = EN_AR.get(t) ?? null;
    if (out == null) {
      for (const p of PATTERNS) {
        const m = t.match(p.en);
        if (m) { out = p.toAr(m); break; }
      }
    }
  }

  if (out == null) return null;

  const lead = str.match(/^\s*/)[0];
  const trail = str.match(/\s*$/)[0];
  return lead + out + trail;
}

function translateTextNode(node) {
  const parent = node.parentElement;
  if (parent && parent.hasAttribute("data-i18n-skip")) return;
  const cur = node.nodeValue;
  if (!cur || !cur.trim()) return;
  const next = translateText(cur, current);
  if (next !== null && next !== cur) node.nodeValue = next;
}

function translateAttrs(el) {
  for (const a of ATTRS) {
    const v = el.getAttribute(a);
    if (v == null) continue;
    const next = translateText(v, current);
    if (next !== null && next !== v) el.setAttribute(a, next);
  }
}

function walk(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    translateTextNode(node);
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return;
  const tag = node.tagName;
  if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT") return;
  if (node.hasAttribute("data-i18n-skip")) return;

  translateAttrs(node);
  if (tag === "TEXTAREA") return;

  for (const child of Array.from(node.childNodes)) walk(child);
}

function onMutations(records) {
  for (const r of records) {
    if (r.type === "characterData") {
      translateTextNode(r.target);
    } else if (r.type === "childList") {
      for (const n of r.addedNodes) walk(n);
    }
  }
}

function applyDocument() {
  const en = current === "en";
  document.documentElement.lang = en ? "en" : "ar";
  document.documentElement.dir = en ? "ltr" : "rtl";
}

function updateButton() {
  const b = document.getElementById("langToggle");
  if (!b) return;
  const en = current === "en";
  b.textContent = en ? "عربي" : "EN";
  b.setAttribute("aria-label", en ? "تغيير اللغة للعربي" : "Switch to English");
}

export function setLang(lang) {
  if (lang !== "ar" && lang !== "en") return;
  current = lang;
  try { localStorage.setItem(STORE_KEY, lang); } catch (e) {}
  applyDocument();
  walk(document.documentElement);
  updateButton();
}

function injectUI() {
  const style = document.createElement("style");
  style.textContent = `
    html[lang="en"] body,
    html[lang="en"] button,
    html[lang="en"] input,
    html[lang="en"] select,
    html[lang="en"] textarea {
      font-family: "Inter", "Cairo", system-ui, sans-serif !important;
    }
    html[dir="ltr"] body { text-align: left; }

    #langToggle:not(.lang-btn) {
      position: fixed;
      left: 16px;
      bottom: 16px;
      z-index: 950;
      padding: 9px 16px;
      border-radius: 999px;
      border: 1px solid rgba(var(--accent-rgb), .55);
      background: rgba(10, 10, 14, .88);
      color: var(--accent-text);
      font: 700 13px "Inter", "Cairo", sans-serif;
      letter-spacing: .04em;
      cursor: pointer;
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, .4);
      transition: background .3s, color .3s, transform .3s;
    }
    #langToggle:not(.lang-btn):hover {
      background: var(--accent);
      color: var(--on-accent);
      transform: translateY(-2px);
    }
    #langToggle:focus-visible {
      outline: 2px solid var(--accent-text);
      outline-offset: 3px;
    }
  `;
  document.head.appendChild(style);

  const btn = document.createElement("button");
  btn.id = "langToggle";
  btn.type = "button";
  btn.setAttribute("data-i18n-skip", "");
  btn.addEventListener("click", () => setLang(current === "en" ? "ar" : "en"));

  // جوه الهيدر جنب البحث والسلة. لو الهيدر مش موجود، بيفضل زرار عايم.
  const actions = document.querySelector(".hdr-actions");
  if (actions) {
    btn.className = "lang-btn";
    actions.insertBefore(btn, actions.firstChild);
  } else {
    document.body.appendChild(btn);
  }
}

function init() {
  applyDocument();
  injectUI();
  updateButton();
  walk(document.documentElement);

  new MutationObserver(onMutations).observe(document.documentElement, {
    childList: true,
    subtree: true,
    characterData: true,
  });

  // مرة تانية بعد تحميل الصفحة كلها، عشان أي حاجة اتحقنت متأخر
  window.addEventListener("load", () => walk(document.documentElement));
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}