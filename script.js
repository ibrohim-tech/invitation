const $ = (s) => document.querySelector(s);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Apply personalisation
for (const [k, v] of Object.entries(CONFIG.colors)) document.documentElement.style.setProperty("--" + k, v);
document.querySelectorAll("[data-text]").forEach((el) => (el.textContent = CONFIG.text[el.dataset.text]));
$("#greeting").textContent = `Hey, ${CONFIG.herName}!`;
$(".sign").textContent = `From ${CONFIG.myName}`;

const today = new Date();
today.setHours(0, 0, 0, 0);
const toDate = (s) => new Date(s + "T00:00:00");
const pretty = (s) => toDate(s).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

function chips(id, name, values, label) {
  values.forEach((v) => {
    const l = document.createElement("label");
    const i = Object.assign(document.createElement("input"), { type: "radio", name, value: label(v), required: true });
    const s = Object.assign(document.createElement("span"), { textContent: label(v) });
    l.append(i, s);
    $(id).append(l);
  });
}
let dates = CONFIG.dates.filter((d) => toDate(d) >= today);
// If every configured date has passed, offer the next 4 days instead
if (!dates.length) dates = [1, 2, 3, 4].map((n) => {
  const d = new Date(today);
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString("en-CA");
});
chips("#days", "day", dates, pretty);
chips("#times", "time", CONFIG.times, (t) => t);

function show(id) {
  document.querySelector(".screen.active").classList.remove("active");
  $("#" + id).classList.add("active");
  scrollTo(0, 0);
  $(`#${id} h1`).focus({ preventScroll: true });
}

$("#open").onclick = (e) => {
  e.target.disabled = true;
  $(".env").classList.add("open");
  setTimeout(() => show("invite"), calm ? 0 : 1500);
};
$("#yes").onclick = () => {
  show("plan");
  if (calm) return;
  for (let n = 0; n < 30; n++) {
    const h = Object.assign(document.createElement("span"), { className: "heart", textContent: n % 3 ? "♥" : "✿" });
    h.setAttribute("aria-hidden", "true");
    h.style.cssText = `left:${Math.random() * 95}vw;font-size:${1 + Math.random()}rem;animation-delay:${Math.random()}s`;
    h.onanimationend = () => h.remove();
    document.body.append(h);
  }
};
$("#no").onclick = () => show("later");
$("#back").onclick = () => show("invite");
$("#edit").onclick = () => show("plan");

$("#form").onsubmit = (e) => {
  e.preventDefault();
  const data = new FormData(e.target);
  const day = data.get("day"), time = data.get("time"), note = $("#note").value.trim();
  $("#sDay").textContent = day;
  $("#sTime").textContent = time;
  $("#sNote").textContent = note || "No note";
  const msg = `Hi ${CONFIG.myName}! I'd love to get coffee ☕\nDay: ${day}\nTime: ${time}` + (note ? `\nNote: ${note}` : "");
  const number = /^\d{8,15}$/.test(CONFIG.whatsappNumber) ? CONFIG.whatsappNumber : "";
  $("#wa").href = `https://wa.me/${number}?text=${encodeURIComponent(msg)}`;
  show("done");
};
