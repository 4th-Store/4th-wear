// js/track.js
// صفحة تتبع الطلب. العميل بيكتب رقم الطلب ورقم الموبايل، وبنقرا مستند واحد من tracking.
// المستند بيتحدث من لوحة التحكم لما الأدمن يغيّر حالة الطلب، وفيه الحالة بس (مفيش بيانات العميل).
import { $, esc, toast } from "./utils.js";
import { db } from "./firebase.js";
import { initShell } from "./shell.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

initShell();

const STEPS = [
  ["new", "تم استلام طلبك"],
  ["confirmed", "تم تأكيد الطلب"],
  ["shipping", "جاري الشحن"],
  ["delivered", "تم التسليم"]
];

const box = $("#trResult");

function normPhone(raw) {
  let d = String(raw || "").replace(/[\s-]/g, "");
  if (d.startsWith("+20")) d = "0" + d.slice(3);
  else if (d.startsWith("0020")) d = "0" + d.slice(4);
  else if (/^20\d{10}$/.test(d)) d = "0" + d.slice(2);
  return d;
}

function show(html) {
  box.hidden = false;
  box.innerHTML = html;
}

function dateText(ts) {
  const d = ts && typeof ts.toDate === "function" ? ts.toDate() : null;
  if (!d) return "";
  const en = document.documentElement.lang === "en";
  return d.toLocaleString(en ? "en-GB" : "ar-EG", { dateStyle: "medium", timeStyle: "short" });
}

function renderFound(orderNo, data) {
  const when = dateText(data.updatedAt);
  const head = `
    <h2 dir="ltr">${esc(orderNo)}</h2>
    <p class="tr-meta">${when ? `آخر تحديث: <span>${esc(when)}</span>` : ""}</p>`;

  if (data.status === "cancelled") {
    show(head + `<p class="tr-bad">تم إلغاء الطلب</p>`);
    return;
  }

  const idx = Math.max(0, STEPS.findIndex(([k]) => k === data.status));
  show(head + `
    <ol class="tr-steps">
      ${STEPS.map(([, label], i) =>
        `<li class="${i < idx ? "done" : i === idx ? "done current" : ""}">${label}</li>`
      ).join("")}
    </ol>`);
}

$("#trackForm").addEventListener("submit", async e => {
  e.preventDefault();

  const orderNo = $("#trNo").value.trim().toUpperCase();
  const phone = normPhone($("#trPhone").value);

  if (!orderNo) {
    toast("اكتب رقم الطلب", "err");
    return;
  }
  if (!/^01[0125]\d{8}$/.test(phone)) {
    toast("اكتب رقم موبايل مصري صحيح", "err");
    return;
  }

  const btn = $("#trBtn");
  btn.disabled = true;

  try {
    const snap = await getDoc(doc(db, "tracking", `${orderNo}_${phone}`));
    if (snap.exists()) {
      renderFound(orderNo, snap.data());
    } else {
      show(`
        <h2>لسه مفيش تحديثات للطلب ده</h2>
        <p class="tr-meta">لو لسه عامل الطلب دلوقتي، فطلبك وصلنا وهنأكده قريب. لو من فترة، اتأكد من رقم الطلب ورقم الموبايل.</p>`);
    }
  } catch (err) {
    console.error("track", err);
    toast("حصل خطأ، جرب تاني", "err");
  } finally {
    btn.disabled = false;
  }
});
