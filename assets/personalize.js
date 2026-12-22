/* דמו אישי: הוספת ?name=שם העסק לכתובת של דוגמה מציגה את השם הזה במקום השם הבדוי.
   השם מוצג כטקסט בלבד ולא נשמר בשום מקום. בדמו אישי אין המלצות בדויות,
   ובראש הדף כתוב שזו דוגמה ולא האתר הרשמי של העסק. */
const DEMO_NAME = (new URLSearchParams(location.search).get("name") || "")
  .replace(/[\u0000-\u001F\u007F\u200E\u200F\u202A-\u202E\u2066-\u2069<>`]/g, "")
  .replace(/"/g, "״")
  .replace(/'/g, "’")
  .replace(/\s+/g, " ")
  .trim()
  .slice(0, 32);

function personalize(cfg) {
  if (!DEMO_NAME) return;
  cfg.name = DEMO_NAME;
  if (cfg.letter) cfg.letter = DEMO_NAME[0];
  if (cfg.reviews) cfg.reviews = [];
  document.title = `${DEMO_NAME} · דוגמה של Dan Studio`;
  document.body.classList.add("personal");

  const style = document.createElement("style");
  style.textContent = `
    .personal .brand-name { font-size: 21px !important; line-height: 1.15 !important; letter-spacing: 0 !important; direction: rtl; unicode-bidi: plaintext; text-align: right; }
    .personal .giant { white-space: normal !important; font-size: clamp(38px, 8vw, 110px) !important; line-height: 1.15 !important; direction: rtl; unicode-bidi: plaintext; overflow-wrap: anywhere; }`;
  document.head.append(style);

  // ההמלצות ומעבר בין סוגי עסק לא מוצגים בדמו אישי
  document.querySelectorAll('#reviews, a[href="#reviews"], .switch').forEach(el => { el.style.display = "none"; });

  const banner = document.querySelector(".demo");
  if (banner) {
    const link = banner.querySelector("a");
    const name = document.createElement("bdi");
    name.textContent = DEMO_NAME;
    banner.replaceChildren("דוגמה שהכין Dan Studio עבור ", name, ". זה לא האתר הרשמי, והמחירים והפרטים להמחשה בלבד");
    if (link) banner.append(" · ", link);
  }
}
