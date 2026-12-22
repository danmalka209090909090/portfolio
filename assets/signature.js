/* התכונה המיוחדת של כל אתר דוגמה. נטען אחרי הסקריפט של הדף ומשתמש בפונקציות שלו. */
(() => {
  const kind = document.body.dataset.signature;
  const one = (sel, el = document) => el.querySelector(sel);
  const many = (sel, el = document) => [...el.querySelectorAll(sel)];

  function build(before, id, title, sub, inner, teaser) {
    const sec = document.createElement("section");
    sec.className = "fx-sig";
    sec.id = id;
    sec.innerHTML = `<div class="fx-wrap"><h2>${title}</h2><p class="fx-sub">${sub}</p><div class="fx-grid">${inner}</div></div>`;
    one(before).before(sec);
    one(".hero .cta")?.insertAdjacentHTML("afterend", `<a class="fx-try" href="#${id}">${teaser} ↓</a>`);
    one(".links")?.insertAdjacentHTML("afterbegin", `<a href="#${id}">${title}</a>`);
    return sec;
  }

  // לחיצה על תווית בקבוצה: בחירה אחת, ולחיצה שנייה מבטלת אם מותר
  function single(group, button, canClear) {
    const was = button.getAttribute("aria-pressed") === "true";
    many(".fx-chip", group).forEach(b => b.setAttribute("aria-pressed", "false"));
    button.setAttribute("aria-pressed", String(!(was && canClear)));
  }
  const pressed = el => many('.fx-chip[aria-pressed="true"]', el).map(b => b.dataset.id);
  const chip = (id, label, on, extra = "") => `<button type="button" class="fx-chip" data-id="${id}" aria-pressed="${on}">${label}${extra ? `<small>${extra}</small>` : ""}</button>`;

  /* ---------- מספרה: מרכיבים טיפול ---------- */
  if (kind === "barber") {
    const by = id => CONFIG.services.find(s => s.id === id);
    const groups = [
      { label: "שיער", ids: ["cut", "fade", "kids"], pick: "fade" },
      { label: "זקן", ids: ["beard", "shave"], pick: "beard" }
    ];
    const sec = build("#book", "build", "מרכיבים טיפול", "בוחרים שיער וזקן, ורואים מיד כמה זמן זה לוקח וכמה זה עולה.",
      `<div>${groups.map(g => `<div class="fx-group"><small>${g.label}</small><div class="fx-chips">${g.ids.filter(by).map(i => chip(i, esc(by(i).name), g.pick === i, `${by(i).price} ₪`)).join("")}</div></div>`).join("")}</div>
       <div><div class="fx-ticket" aria-live="polite"><p class="fx-ticket-title">${esc(CONFIG.name)}</p><ul></ul><div class="fx-total"><span></span><strong></strong></div><button type="button" class="fx-btn">לקבוע את זה ←</button></div></div>`,
      "חדש: מרכיבים טיפול ורואים מחיר");

    let order = null;
    const render = () => {
      const ids = pressed(sec), chosen = ids.map(by);
      let price = chosen.reduce((s, x) => s + x.price, 0), minutes = chosen.reduce((s, x) => s + x.minutes, 0), save = 0;
      const combo = by("combo");
      if (combo && ids.includes("cut") && ids.includes("beard")) { save = price - combo.price; price = combo.price; minutes = combo.minutes; }
      one("ul", sec).innerHTML = chosen.length
        ? chosen.map(s => `<li><span>${esc(s.name)}</span><span>${s.price} ₪</span></li>`).join("") + (save > 0 ? `<li class="fx-save"><span>חבילת תספורת וזקן</span><span>${save}- ₪</span></li>` : "")
        : "<li><span>בוחרים לפחות טיפול אחד</span></li>";
      one(".fx-total span", sec).textContent = chosen.length ? `${minutes} דקות בכיסא` : "";
      one(".fx-total strong", sec).textContent = `${price} ₪`;
      one(".fx-btn", sec).disabled = !chosen.length;
      order = chosen.length ? { id: "custom", name: chosen.map(s => s.name).join(" + "), price, minutes } : null;
    };
    many(".fx-chips", sec).forEach(g => g.addEventListener("click", e => {
      const b = e.target.closest(".fx-chip");
      if (b) { single(g, b, true); render(); }
    }));
    one(".fx-btn", sec).addEventListener("click", () => {
      CONFIG.services = CONFIG.services.filter(s => s.id !== "custom").concat(order);
      const select = one("#f-service");
      select.innerHTML = CONFIG.services.map(s => `<option value="${s.id}">${esc(s.name)} · ${s.price} ₪</option>`).join("");
      select.value = "custom";
      one("#bookForm").scrollIntoView({ block: "start" });
    });
    render();
  }

  /* ---------- סל: מנות שהלקוח הרכיב נשמרות גם אחרי רענון ---------- */
  function restoreCart(make) {
    try {
      JSON.parse(localStorage.getItem(CART_KEY) || "[]").forEach(l => {
        if (String(l.id).startsWith("my:")) ITEMS[l.id] = make(l.id);
      });
    } catch {}
    cart = loadCart();
    renderCart();
  }
  function order(make, id) {
    ITEMS[id] = make(id);
    addToCart(id, null);
    openCart();
  }
  const listed = (list, ids) => ids.map(i => list.find(t => t.id === i)).filter(Boolean);

  /* ---------- פיצרייה: בונים פיצה ---------- */
  if (kind === "pizza") {
    const sizes = [
      { id: "s", name: "אישית", price: 42, extra: 4, scale: 0.84 },
      { id: "l", name: "משפחתית", price: 69, extra: 7, scale: 1 }
    ];
    const tops = [
      { id: "basil", name: "בזיליקום", free: true, n: 9, turn: 0.4, shape: '<path d="M0-10C8-6 8 5 0 10C-8 5-8-6 0-10Z" fill="#3F8F3A"/><path d="M0-8V8" stroke="#2B6A29" stroke-width="1"/>' },
      { id: "mush", name: "פטריות", n: 10, turn: 1.7, shape: '<path d="M-10 1C-10-11 10-11 10 1Z" fill="#CDB28A"/><path d="M-7 0C-6-6 6-6 7 0Z" fill="#E8D6B6"/><rect x="-3" y="1" width="6" height="7" rx="2" fill="#E8D6B6"/>' },
      { id: "olive", name: "זיתים", n: 13, turn: 2.9, shape: '<circle r="4.6" fill="none" stroke="#2B221E" stroke-width="3.8"/>' },
      { id: "onion", name: "בצל סגול", n: 10, turn: 4.1, shape: '<path d="M-10 4A11 11 0 0 1 10 4" fill="none" stroke="#97407F" stroke-width="3" stroke-linecap="round"/><path d="M-6 5A7 7 0 0 1 6 5" fill="none" stroke="#C685B5" stroke-width="1.6"/>' },
      { id: "pepper", name: "פלפל קלוי", n: 9, turn: 5.2, shape: '<path d="M-11 0Q0-8 11 0" fill="none" stroke="#E2571F" stroke-width="5" stroke-linecap="round"/>' },
      { id: "chili", name: "צ'ילי", n: 14, turn: 3.4, shape: '<circle r="3.8" fill="#B81F16"/><circle r="1.5" fill="#F4B860"/>' }
    ];
    const make = id => {
      const [, , sizeId, list] = id.split(":");
      const size = sizes.find(s => s.id === sizeId) || sizes[1], chosen = listed(tops, (list || "").split(","));
      return {
        id,
        name: `פיצה בהרכבה (${size.name})${chosen.length ? ": " + chosen.map(t => t.name).join(", ") : ""}`,
        price: size.price + chosen.filter(t => !t.free).length * size.extra
      };
    };
    const blobs = (n, radius, turn) => Array.from({ length: n }, (_, i) => {
      const r = radius * Math.sqrt((i + 0.5) / n), a = i * 2.39996 + turn;
      return [(100 + r * Math.cos(a)).toFixed(1), (100 + r * Math.sin(a)).toFixed(1), Math.round(a * 57.3 % 360)];
    });
    const crust = Array.from({ length: 26 }, (_, i) => {
      const a = i * 0.251 + (i % 3) * 0.07, r = 87 + (i * 7) % 6;
      return `<circle cx="${(100 + r * Math.cos(a)).toFixed(1)}" cy="${(100 + r * Math.sin(a)).toFixed(1)}" r="${1.2 + (i * 5) % 4 * 0.7}" fill="#7A3E17" opacity=".6"/>`;
    }).join("");
    const cheese = blobs(17, 66, 0.9).map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="${13 + i % 4 * 2}" ry="${11 + i % 3 * 2}" fill="${i % 3 ? "#F8E2A0" : "#FBEDC2"}" opacity=".93"/>`).join("");

    const sec = build("#menu", "build", "בונים פיצה", "בוחרים גודל ותוספות, רואים אותה על המסך, ומוסיפים להזמנה.",
      `<div class="fx-stage"><svg viewBox="0 0 200 200" role="img" aria-label="הפיצה שהרכבתם"><g class="fx-pie">
         <circle cx="100" cy="100" r="96" fill="#C8833C"/><circle cx="100" cy="100" r="92" fill="#E2A857"/>${crust}
         <circle cx="100" cy="100" r="80" fill="#B52F1F"/>${cheese}<g data-tops></g></g></svg></div>
       <div><div class="fx-group"><small>גודל</small><div class="fx-chips" data-size>${sizes.map(s => chip(s.id, s.name, s.id === "l", `${s.price} ₪`)).join("")}</div></div>
         <div class="fx-group"><small>תוספות</small><div class="fx-chips" data-pick>${tops.map(t => chip(t.id, t.name, t.id === "basil", t.free ? "חינם" : "")).join("")}</div></div>
         <div class="fx-total"><span data-extra></span><strong></strong></div><button type="button" class="fx-btn">להוסיף להזמנה</button></div>`,
      "חדש: בונים את הפיצה שלכם");

    const layer = one("[data-tops]", sec), pie = one(".fx-pie", sec);
    const current = () => `my:pizza:${pressed(one("[data-size]", sec))[0]}:${pressed(one("[data-pick]", sec)).join(",")}`;
    let turn = 0;
    const paint = () => {
      const ids = pressed(one("[data-pick]", sec));
      many("[data-top]", layer).forEach(g => { if (!ids.includes(g.dataset.top)) g.remove(); });
      listed(tops, ids).forEach(t => {
        if (one(`[data-top="${t.id}"]`, layer)) return;
        layer.insertAdjacentHTML("beforeend", `<g data-top="${t.id}">${blobs(t.n, 70, t.turn).map(([x, y, a], i) => `<g transform="translate(${x} ${y}) rotate(${a})"><g class="fx-drop" style="animation-delay:${i * 28}ms">${t.shape}</g></g>`).join("")}</g>`);
      });
      const size = sizes.find(s => s.id === pressed(one("[data-size]", sec))[0]);
      pie.style.scale = size.scale;
      pie.style.rotate = `${turn}deg`;
      one("[data-extra]", sec).textContent = `כל תוספת בתשלום: ${size.extra} ₪`;
      one(".fx-total strong", sec).textContent = `${make(current()).price} ₪`;
    };
    one("[data-size]", sec).addEventListener("click", e => {
      const b = e.target.closest(".fx-chip");
      if (b) { single(one("[data-size]", sec), b, false); turn += 40; paint(); }
    });
    one("[data-pick]", sec).addEventListener("click", e => {
      const b = e.target.closest(".fx-chip");
      if (b) { b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")); turn += 14; paint(); }
    });
    one(".fx-btn", sec).addEventListener("click", () => order(make, current()));
    paint();
    restoreCart(make);
  }

  /* ---------- פלאפל: בונים פיתה ---------- */
  if (kind === "falafel") {
    const breads = [{ id: "pita", name: "פיתה", price: 22 }, { id: "laffa", name: "לאפה", price: 30 }];
    const fill = [
      { id: "salad", name: "סלט קצוץ", price: 0, on: true },
      { id: "cabbage", name: "כרוב", price: 0 },
      { id: "tahini", name: "טחינה", price: 0, on: true },
      { id: "pickles", name: "חמוצים", price: 0, on: true },
      { id: "amba", name: "עמבה", price: 0 },
      { id: "harif", name: "חריף", price: 0 },
      { id: "hummus", name: "חומוס", price: 3 },
      { id: "egg", name: "ביצה", price: 3 },
      { id: "eggplant", name: "חציל", price: 4 },
      { id: "fries", name: "צ'יפס בפנים", price: 5 }
    ];
    const make = id => {
      const [, , breadId, list] = id.split(":");
      const bread = breads.find(b => b.id === breadId) || breads[0], chosen = listed(fill, (list || "").split(","));
      return {
        id,
        name: `פלאפל בהרכבה (${bread.name})${chosen.length ? ": " + chosen.map(t => t.name).join(", ") : ""}`,
        price: bread.price + chosen.reduce((s, t) => s + t.price, 0)
      };
    };
    const each = (points, draw) => points.map(draw).join("");
    const art = {
      cabbage: each([[62, 106, -30], [88, 82, 15], [122, 70, -12], [172, 72, 24], [214, 88, -20], [238, 108, 34]], ([x, y, a]) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M-18 8Q-6-14 0 0T20-6" fill="none" stroke="#8E3F8C" stroke-width="7" stroke-linecap="round"/>`),
      fries: each([[76, 74, -28], [96, 58, -10], [128, 50, 6], [164, 48, -8], [196, 60, 18], [220, 78, 34]], ([x, y, a]) => `<rect transform="translate(${x} ${y}) rotate(${a})" x="-5" y="0" width="11" height="58" rx="3" fill="#F5C34A" stroke="#D99B22" stroke-width="1.5"/>`),
      eggplant: each([[70, 112, -18], [232, 110, 20], [176, 78, 6]], ([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})"><ellipse rx="25" ry="17" fill="#4B2148"/><ellipse rx="19" ry="12" fill="#E2C58C"/><circle cx="-6" r="2" fill="#9C7A45"/><circle cx="6" cy="3" r="2" fill="#9C7A45"/></g>`),
      egg: each([[124, 80, -14], [208, 98, 18]], ([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})"><ellipse rx="20" ry="16" fill="#FFF9EC"/><circle r="8" fill="#F3AE1C"/></g>`),
      salad: each(Array.from({ length: 30 }, (_, i) => [58 + (i * 47) % 188, 96 + (i * 29) % 36, (i * 53) % 90, i]), ([x, y, a, i]) => `<rect transform="translate(${x} ${y}) rotate(${a})" x="-5" y="-5" width="10" height="10" rx="2" fill="${["#D8402A", "#5E9B3A", "#A9CB5C", "#F4EBD2"][i % 4]}"/>`),
      pickles: each([[62, 124], [112, 122], [190, 126], [236, 126]], ([x, y]) => `<g transform="translate(${x} ${y})"><ellipse rx="13" ry="11" fill="#7E8F2E"/><ellipse rx="8" ry="6.5" fill="#B9BE62"/></g>`),
      hummus: '<path d="M70 118C82 92 112 104 130 94S176 90 188 102S230 100 232 122C200 132 108 134 70 118Z" fill="#E6C98E"/><path d="M104 112Q150 98 196 112" fill="none" stroke="#C9A462" stroke-width="3" stroke-linecap="round"/>',
      tahini: '<path d="M66 108Q88 76 108 100T152 90T196 100T236 104" fill="none" stroke="#F3E4BC" stroke-width="10" stroke-linecap="round"/>',
      amba: '<path d="M74 122Q96 96 120 114T166 108T212 116T234 100" fill="none" stroke="#EDA514" stroke-width="7" stroke-linecap="round"/>',
      harif: each([[84, 100], [110, 82], [142, 114], [168, 92], [198, 110], [222, 96], [130, 98]], ([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="#C22313"/>`)
    };
    const ball = (x, y) => `<circle cx="${x}" cy="${y}" r="29" fill="#8C5620"/><circle cx="${x - 3}" cy="${y - 4}" r="22" fill="#A96B28"/>` +
      each([[-12, -8], [6, -14], [14, 2], [-4, 8], [-16, 10], [8, 14]], ([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="2.6" fill="#6E3F14"/>`);
    const layer = id => `<g class="fx-layer" data-layer="${id}">${art[id]}</g>`;
    const spots = each([[82, 182], [118, 214], [168, 196], [210, 176], [146, 228], [196, 214], [104, 168], [232, 160], [64, 158]], ([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="6" fill="#B9762F" opacity=".55"/>`);

    const sec = build("#menu", "build", "בונים פיתה", "מוסיפים מה שאוהבים, רואים את המנה נבנית, ומזמינים.",
      `<div class="fx-stage"><svg viewBox="0 0 300 260" role="img" aria-label="הפיתה שהרכבתם">
         <path d="M34 132C52 78 248 78 266 132Z" fill="#C9914A"/>${layer("cabbage")}${layer("fries")}${layer("eggplant")}
         ${ball(98, 116)}${ball(150, 100)}${ball(202, 118)}${layer("egg")}${layer("hummus")}${layer("salad")}${layer("pickles")}${layer("tahini")}${layer("amba")}${layer("harif")}
         <path d="M30 128C76 154 224 154 270 128C270 204 214 248 150 248S30 204 30 128Z" fill="#E8B868"/>${spots}
         <path d="M30 128C76 154 224 154 270 128" fill="none" stroke="#F6D595" stroke-width="7" stroke-linecap="round"/></svg></div>
       <div><div class="fx-group"><small>לחם</small><div class="fx-chips" data-size>${breads.map(b => chip(b.id, b.name, b.id === "pita", `${b.price} ₪`)).join("")}</div></div>
         <div class="fx-group"><small>מה בפנים</small><div class="fx-chips" data-pick>${fill.map(t => chip(t.id, t.name, !!t.on, t.price ? `+${t.price} ₪` : "")).join("")}</div></div>
         <div class="fx-total"><span>פלאפל חם, ומה שבחרתם</span><strong></strong></div><button type="button" class="fx-btn">להוסיף להזמנה</button></div>`,
      "חדש: בונים את הפיתה שלכם");

    const current = () => `my:pita:${pressed(one("[data-size]", sec))[0]}:${pressed(one("[data-pick]", sec)).join(",")}`;
    const paint = () => {
      const ids = pressed(one("[data-pick]", sec));
      many(".fx-layer", sec).forEach(g => g.classList.toggle("on", ids.includes(g.dataset.layer)));
      one(".fx-total strong", sec).textContent = `${make(current()).price} ₪`;
    };
    one("[data-size]", sec).addEventListener("click", e => {
      const b = e.target.closest(".fx-chip");
      if (b) { single(one("[data-size]", sec), b, false); paint(); }
    });
    one("[data-pick]", sec).addEventListener("click", e => {
      const b = e.target.closest(".fx-chip");
      if (b) { b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")); paint(); }
    });
    one(".fx-btn", sec).addEventListener("click", () => order(make, current()));
    paint();
    restoreCart(make);
  }

  /* ---------- מאמן: טיימר אימון של 4 דקות ---------- */
  if (kind === "trainer") {
    const moves = ["סקוואט", "שכיבות סמיכה", "ג'אמפינג ג'ק", "פלאנק", "מכרעים", "מטפסי הרים", "כפיפות בטן", "סקוואט קפיצה"];
    const WORK = 20, REST = 10;
    const plan = [{ type: "ready", sec: 5, move: 0 }];
    moves.forEach((_, i) => { plan.push({ type: "work", sec: WORK, move: i }); if (i < moves.length - 1) plan.push({ type: "rest", sec: REST, move: i + 1 }); });

    const sec = build("#quiz", "timer", "4 דקות שמזיעים", "8 תרגילים, 20 שניות עבודה ו-10 שניות מנוחה. לוחצים ומתחילים עכשיו.",
      `<div class="fx-timer"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="track" cx="60" cy="60" r="54"/><circle class="run" cx="60" cy="60" r="54" pathLength="100"/></svg>
         <div><span class="phase"></span><span class="sec" dir="ltr"></span><span class="move"></span></div></div>
       <div><div class="fx-rounds" aria-hidden="true">${moves.map(() => "<i></i>").join("")}</div><p class="fx-next-move" aria-live="polite"></p>
         <div class="fx-row"><button type="button" class="fx-btn" data-go>התחלה</button><button type="button" class="fx-btn fx-quiet" data-reset>איפוס</button></div>
         <p class="fx-fine">עובדים בקצב שמתאים לכם. עם פציעה או בעיה רפואית, מתייעצים עם רופא לפני אימון.</p></div>`,
      "חדש: נסו אימון של 4 דקות");

    const timer = one(".fx-timer", sec), go = one("[data-go]", sec);
    let step = 0, left = plan[0].sec, last = 0, running = false, clock = 0, audio = null;
    const beep = (freq, long) => {
      if (!audio) return;
      const osc = audio.createOscillator(), gain = audio.createGain();
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.12, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + long);
      osc.connect(gain).connect(audio.destination);
      osc.start(); osc.stop(audio.currentTime + long);
    };
    const paint = () => {
      const done = step >= plan.length, p = plan[Math.min(step, plan.length - 1)];
      timer.classList.toggle("rest", !done && p.type === "rest");
      one(".phase", sec).textContent = done ? "סיימתם!" : p.type === "work" ? "עבודה" : p.type === "rest" ? "מנוחה" : "להתכונן";
      one(".sec", sec).textContent = done ? "✓" : Math.ceil(left);
      one(".move", sec).textContent = done ? "4 דקות מאחוריכם" : moves[p.move];
      one(".run", sec).style.strokeDashoffset = done ? 0 : 100 * (1 - left / p.sec);
      many(".fx-rounds i", sec).forEach((el, i) => el.classList.toggle("done", done || i < p.move));
      one(".fx-next-move", sec).textContent = done ? "רוצים אימון שמותאם בדיוק לכם?" : p.move + 1 < moves.length && p.type === "work" ? `הבא בתור: ${moves[p.move + 1]}` : `תרגיל ${p.move + 1} מתוך ${moves.length}`;
      go.textContent = done ? "לקביעת אימון ניסיון" : running ? "עצירה" : step || left < plan[0].sec ? "להמשיך" : "התחלה";
    };
    const stop = () => { running = false; clearInterval(clock); };
    const tick = () => {
      const now = performance.now(), before = Math.ceil(left);
      left -= (now - last) / 1000;
      last = now;
      if (left <= 0) {
        step++;
        if (step >= plan.length) { stop(); beep(1200, 0.8); }
        else { left = plan[step].sec; beep(plan[step].type === "work" ? 1050 : 620, 0.4); }
      } else if (left <= 3 && Math.ceil(left) !== before) beep(760, 0.12);
      paint();
    };
    const reset = () => { stop(); step = 0; left = plan[0].sec; paint(); };
    go.addEventListener("click", () => {
      if (step >= plan.length) { one("#trial").scrollIntoView(); reset(); return; }
      if (running) { stop(); paint(); return; }
      try { audio ||= new AudioContext(); audio.resume(); } catch {}
      running = true;
      last = performance.now();
      clock = setInterval(tick, 100);
      paint();
    });
    one("[data-reset]", sec).addEventListener("click", reset);
    paint();
  }
})();
