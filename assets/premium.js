/* אפקטים משותפים לאתרי הדוגמה. נטען אחרון, אחרי שהדף כבר בנה את התוכן שלו. */
(() => {
  const root = document.documentElement, body = document.body;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const all = sel => [...document.querySelectorAll(sel)];
  const add = (parent, tag, cls) => { const el = document.createElement(tag); el.className = cls; parent.append(el); return el; };
  const hero = document.querySelector(".hero");

  // פס רץ עם מילים מתוך data-marquee
  const words = (body.dataset.marquee || "").split("|").filter(Boolean);
  const anchor = document.querySelector(".pole-line") || hero;
  if (words.length && anchor) {
    const strip = document.createElement("div");
    strip.className = "fx-marquee";
    strip.setAttribute("aria-hidden", "true");
    const run = add(strip, "div", "");
    for (let i = 0; i < 4; i++) words.forEach(w => { add(run, "span", "").textContent = w; });
    anchor.after(strip);
  }

  // תמונות נפתחות בגדול
  const shots = all(".gallery figure, .strip figure, .shots figure");
  if (shots.length && typeof HTMLDialogElement === "function") {
    const box = add(body, "dialog", "fx-box");
    box.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure><button type="button" class="fx-x" aria-label="סגירה">×</button><button type="button" class="fx-prev" aria-label="התמונה הקודמת">→</button><button type="button" class="fx-next" aria-label="התמונה הבאה">←</button>';
    const img = box.querySelector("img"), cap = box.querySelector("figcaption");
    let at = 0;
    const show = i => {
      at = (i + shots.length) % shots.length;
      const small = shots[at].querySelector("img");
      img.src = small.src.replace(/([?&])w=\d+/, "$1w=1600").replace(/&h=\d+/, "");
      img.alt = small.alt;
      cap.textContent = shots[at].querySelector("figcaption")?.textContent || "";
    };
    shots.forEach((f, i) => {
      f.classList.add("fx-zoom");
      f.tabIndex = 0;
      f.setAttribute("role", "button");
      const open = () => { show(i); box.showModal(); };
      f.addEventListener("click", open);
      f.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    });
    box.querySelector(".fx-x").addEventListener("click", () => box.close());
    box.querySelector(".fx-prev").addEventListener("click", () => show(at - 1));
    box.querySelector(".fx-next").addEventListener("click", () => show(at + 1));
    box.addEventListener("click", e => { if (e.target === box || e.target.tagName === "FIGURE") box.close(); });
    box.addEventListener("keydown", e => { if (e.key === "ArrowRight") show(at - 1); if (e.key === "ArrowLeft") show(at + 1); });
  }

  // פס התקדמות ותמונת פתיחה שזזה לאט יותר מהדף
  const bar = add(body, "div", "fx-progress");
  const heroImg = document.querySelector(".hero > img, .hero .panel > img");
  let waiting = false;
  const onScroll = () => {
    waiting = false;
    const max = root.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    if (heroImg && !calm && scrollY < 1400) heroImg.style.translate = `0 ${scrollY * 0.25}px`;
  };
  addEventListener("scroll", () => { if (!waiting) { waiting = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  if (calm) return;

  // פתיח קצר, פעם אחת בכל ביקור
  let seen = true;
  try { const key = "fx-seen-" + location.pathname; seen = !!sessionStorage.getItem(key); sessionStorage.setItem(key, "1"); } catch {}
  const brand = document.querySelector(".brand-name");
  if (!seen && brand && scrollY < 10 && !location.hash) {
    const curtain = add(body, "div", "fx-curtain");
    curtain.setAttribute("aria-hidden", "true");
    add(curtain, "b", "").textContent = brand.textContent;
    root.classList.add("fx-curtained");
    setTimeout(() => curtain.remove(), 1600);
  }
  root.classList.add("fx");

  if (hero) {
    const layer = hero.querySelector(".panel") || hero;
    if (getComputedStyle(layer).isolation !== "isolate") layer.style.isolation = "isolate";
    add(layer, "span", "fx-grain").setAttribute("aria-hidden", "true");

    // ניצוצות שעולים מהתנור
    const color = body.dataset.embers;
    if (color) {
      const canvas = add(layer, "canvas", "fx-embers"), ctx = canvas.getContext("2d");
      let w = 0, h = 0, visible = true;
      const size = () => { w = canvas.width = layer.clientWidth; h = canvas.height = layer.clientHeight; };
      const spark = y => ({ x: Math.random() * w * 0.7, y, r: 0.7 + Math.random() * 2.2, v: 0.4 + Math.random() * 1.3, p: Math.random() * 6 });
      size();
      addEventListener("resize", size);
      const sparks = Array.from({ length: 55 }, () => spark(Math.random() * h));
      new IntersectionObserver(([e]) => { const was = visible; visible = e.isIntersecting; if (visible && !was) tick(); }).observe(layer);
      function tick() {
        if (!visible) return;
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;
        sparks.forEach((s, i) => {
          s.y -= s.v; s.p += 0.03; s.x += Math.sin(s.p) * 0.5;
          if (s.y < -10) sparks[i] = spark(h + 10);
          ctx.globalAlpha = Math.max(0, Math.min(1, s.y / h)) * 0.85;
          ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill();
        });
        requestAnimationFrame(tick);
      }
      tick();
    }
  }

  // חשיפה בגלילה
  if ("IntersectionObserver" in window) {
    const targets = all(".head, .sec-head, .item, .gallery figure, .strip figure, .shots figure, .review, .why-item, .deal, .card, .plan, .cat-head, .visit-grid > div, .book-grid > *, .fx-grid > *, .fx-sig h2, .quiz, .table-wrap");
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      e.target.classList.add("fx-in");
      setTimeout(() => { e.target.classList.remove("fx-pre", "fx-in"); e.target.style.transitionDelay = ""; }, 1200);
    }), { rootMargin: "0px 0px -8% 0px" });
    targets.forEach(el => {
      const i = [...el.parentElement.children].indexOf(el);
      el.style.transitionDelay = `${(i % 3) * 90}ms`;
      el.classList.add("fx-pre");
      io.observe(el);
    });
  }

  if (!fine) return;

  // אור שעוקב אחרי העכבר, והטיה עדינה בתמונות ובמסלולים
  all(".item, .card, .plan, .deal, .review").forEach(el => {
    el.classList.add("fx-card");
    add(el, "span", "fx-glow").setAttribute("aria-hidden", "true");
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });
  all(".gallery figure, .strip figure, .shots figure, .fx-ticket").forEach(el => {
    el.classList.add("fx-tilt");
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg)`;
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });
  all(".hero .cta .btn").forEach(btn => {
    btn.addEventListener("pointermove", e => {
      const r = btn.getBoundingClientRect();
      btn.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.18}px ${(e.clientY - r.top - r.height / 2) * 0.3}px`;
    });
    btn.addEventListener("pointerleave", () => { btn.style.translate = ""; });
  });
})();
