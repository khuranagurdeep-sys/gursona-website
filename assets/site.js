{
  // ---- Site settings: fill before going live ----
  const CONFIG = { email: "hello@gursona.com", whatsapp: "918960642355" }; // whatsapp: country code + number, digits only, e.g. "919876543210"

  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  document.documentElement.classList.add("js-rv"); // reveals run only when this script runs
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const mem = {};
  const store = {
    get(k) { try { const v = localStorage.getItem(k); return v === null ? (mem[k] ?? null) : v; } catch { return mem[k] ?? null; } },
    set(k, v) { mem[k] = v; try { localStorage.setItem(k, v); } catch {} }
  };
  const GS = window.GS || { p: {}, b: {}, cfg: { free: 499, ship: 49, rest: 99, max: 3, offer: 10 } };
  const rs = n => "₹" + Math.round(n).toLocaleString("en-IN");
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // header: solid after scrolling, hides on scroll down
  const hd = $(".hd"), root = document.documentElement; let lastY = scrollY;
  const dr = $(".drawer");
  const onScroll = () => {
    if (!hd) return; const y = scrollY;
    hd.classList.toggle("scr", y > 40); root.classList.toggle("scr", y > 40);
    hd.classList.toggle("hide", y > 500 && y > lastY + 4 && !(dr && dr.classList.contains("open")));
    if (y < lastY - 4) hd.classList.remove("hide");
    lastY = y;
  };
  addEventListener("scroll", onScroll, { passive: true });

  // drawer menu
  $$("[data-open-menu]").forEach(b => b.addEventListener("click", () => { dr.classList.add("open"); document.body.style.overflow = "hidden"; $(".close", dr).focus(); }));
  $$("[data-close-menu], .drawer a").forEach(b => b.addEventListener("click", () => { dr.classList.remove("open"); document.body.style.overflow = ""; }));
  onScroll();

  // mega menu on touch / keyboard
  $$(".mm>button").forEach(b => b.addEventListener("click", () => { const m = b.parentElement; const o = m.classList.toggle("open"); b.setAttribute("aria-expanded", o); }));
  document.addEventListener("click", e => { $$(".mm.open").forEach(m => { if (!m.contains(e.target)) { m.classList.remove("open"); $("button", m).setAttribute("aria-expanded", "false"); } }); });

  // current page in the bottom bar
  const here = location.pathname.split("/").pop() || "index.html";
  $$(".mbar a").forEach(a => { if (a.getAttribute("href") === here) a.setAttribute("aria-current", "page"); });

  // season chip (kolhus run roughly November to March)
  const mo = new Date().getMonth(), inSeason = mo >= 10 || mo <= 2;
  $$(".season").forEach(s => { s.classList.toggle("off", !inSeason); $("span", s).textContent = inSeason ? "The kolhus are running — gur season is on" : "Off-season — this winter's gur rests in cold storage"; });
  $$(".cal div").forEach((d, i) => d.classList.toggle("now", i === mo));

  // videos: respect reduced motion, pause off-screen
  $$(".vhero video, .phero video, .fly video").forEach(vid => {
    if (reduce) { vid.removeAttribute("autoplay"); vid.pause(); vid.style.display = "none"; }
    else if ("IntersectionObserver" in window) new IntersectionObserver(es => es.forEach(e => { e.isIntersecting ? vid.play().catch(() => {}) : vid.pause(); })).observe(vid);
  });

  // reveal on scroll
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -10% 0px" });
    $$(".rv,.clip").forEach(el => io.observe(el));
  } else $$(".rv,.clip").forEach(el => el.classList.add("in"));

  // count-up numbers
  const cio = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, end = +el.dataset.count, t0 = performance.now(), fmt = el.dataset.fmt || "{}";
    if (reduce) { el.textContent = fmt.replace("{}", end); return; }
    const step = t => { const p = Math.min(1, (t - t0) / 1500); el.textContent = fmt.replace("{}", Math.round(end * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .6 }) : null;
  $$("[data-count]").forEach(el => cio ? cio.observe(el) : (el.textContent = (el.dataset.fmt || "{}").replace("{}", el.dataset.count)));

  // scroll-linked: manifesto words, parallax, aerial fly-over
  const mws = $$(".manifesto .mw"), man = $(".manifesto"), pars = $$("[data-par]");
  const fly = $(".fly"), fimg = fly && $(".fimg", fly), fsteps = fly ? $$(".fs", fly) : [], fdots = fly ? $$(".fdots i", fly) : [];
  if (fly && !reduce) fly.classList.add("js");
  let ticking = false;
  const frame = () => {
    ticking = false; const vh = innerHeight;
    if (man && mws.length) { const r = man.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35))); const n = Math.round(p * mws.length); mws.forEach((w, i) => w.classList.toggle("on", i < n)); }
    if (!reduce) pars.forEach(el => { const r = el.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return; const p = (r.top + r.height / 2 - vh / 2) / vh; el.style.transform = `translate3d(0,${(p * -1 * (+el.dataset.par || 60)).toFixed(1)}px,0)`; });
    if (fly && fly.classList.contains("js")) {
      const r = fly.getBoundingClientRect(); const p = Math.min(1, Math.max(0, -r.top / (r.height - vh)));
      if (r.bottom > 0 && r.top < vh) fimg.style.transform = `scale(${(1.75 - .75 * p).toFixed(3)}) translate3d(0,${(-4 + 8 * p).toFixed(2)}%,0)`;
      const k = Math.min(fsteps.length - 1, Math.floor(p * fsteps.length * .999));
      fsteps.forEach((s, i) => s.classList.toggle("on", i === k)); fdots.forEach((d, i) => d.classList.toggle("on", i === k));
    }
  };
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener("scroll", req, { passive: true }); addEventListener("resize", req); frame();
  if (reduce) mws.forEach(w => w.classList.add("on"));

  // ================================================================ basket
  const CK = "gs-cart-v1";
  let cart = []; try { cart = JSON.parse(store.get(CK) || "[]"); } catch { cart = []; }
  cart = cart.filter(l => l && l.q > 0 && (GS.b[l.b] || (GS.p[l.s] && !GS.p[l.s].soon && !GS.p[l.s].x && (!l.v || GS.p[l.s].v.some(x => x[0] === l.v)))));
  const ZK = "gs-zone"; let zone = store.get(ZK) === "rest" ? "rest" : "ncr";
  const pinZone = p => /^\d{6}$/.test(p) ? (/^(110|121|122|201)/.test(p) ? "ncr" : "rest") : "";
  const grams = l => { if (l.b) return GS.b[l.b].g || 0; const p = GS.p[l.s]; return (p.v.find(x => x[0] === l.v) || p.v[p.d])[2]; };
  const setZone = z => { if (!z) return; zone = z; store.set(ZK, z); render(); };
  const save = () => store.set(CK, JSON.stringify(cart));
  const lineInfo = l => {
    if (l.b) { const b = GS.b[l.b]; return { name: b.n, sub: b.items.join(" · "), sku: b.sku || "", unit: b.price, img: b.img, key: "b:" + l.b }; }
    const p = GS.p[l.s], v = p.v.find(x => x[0] === l.v) || p.v[p.d];
    return { name: p.n, sub: v[6] || v[0], sku: v[3] || "", unit: v[1], img: v[4] || p.img, key: l.s + "|" + v[0] };
  };
  const totals = () => {
    const sub = cart.reduce((t, l) => t + lineInfo(l).unit * l.q, 0);
    const off = cart.reduce((t, l) => t + Math.round(lineInfo(l).unit * GS.cfg.offer / 100) * l.q, 0), after = sub - off;
    const kg = cart.reduce((t, l) => t + grams(l) * l.q, 0) / 1000;
    const ship = !cart.length ? 0 : zone === "ncr" ? (after < GS.cfg.free ? GS.cfg.ship : 0) : kg > GS.cfg.max ? null : GS.cfg.rest;
    return { sub, off, after, ship, kg, total: after + (ship || 0), n: cart.reduce((t, l) => t + l.q, 0) };
  };
  const zname = () => zone === "ncr" ? "Delhi NCR" : "Rest of India";
  const shipTxt = t => t.ship === null ? "We confirm on WhatsApp" : t.ship ? rs(t.ship) : "Free";
  const sumHTML = t => `<div><span>Items (${t.n})</span><span>${rs(t.sub)}</span></div><div class="off"><span>Launch offer −${GS.cfg.offer}%</span><span>−${rs(t.off)}</span></div><div><span>Delivery · ${zname()}</span><span>${shipTxt(t)}</span></div><div class="tot"><span>${t.ship === null ? "Total before delivery" : "Total"}</span><span>${rs(t.total)}</span></div>`;
  const saleOf = m => m - Math.round(m * GS.cfg.offer / 100);
  const lineHTML = (l, i, edit = true) => { const x = lineInfo(l); return `<div class="line"><img src="${x.img}" alt="${esc(x.name + " — " + x.sub)}"><div><b>${esc(x.name)}</b><small>${esc(x.sub)}</small><small class="sk">${x.sku ? "SKU " + esc(x.sku) + " · " : ""}${rs(saleOf(x.unit))} each <s>${rs(x.unit)}</s></small>${edit ? `<div class="lq"><button type="button" data-lq="${i}" data-d="-1" aria-label="One less">−</button><span>${l.q}</span><button type="button" data-lq="${i}" data-d="1" aria-label="One more">+</button></div>` : `<small>Qty ${l.q}</small>`}</div><div class="lp">${rs(x.unit * l.q)}${edit ? `<button type="button" class="rm" data-rm="${i}">Remove</button>` : ""}</div></div>`; };
  const cartEl = $(".cart"), linesEl = $("[data-lines]"), sumEl = $("[data-sum]");
  const render = () => {
    const t = totals();
    $$("[data-zonebox]").forEach(z => { z.hidden = !cart.length; $$("[data-zone]", z).forEach(b => b.setAttribute("aria-pressed", b.dataset.zone === zone)); });
    $$("[data-cnt]").forEach(c => { c.textContent = t.n; c.hidden = !t.n; });
    $$(".bag").forEach(b => b.setAttribute("aria-label", `Open bag, ${t.n} item${t.n === 1 ? "" : "s"}`));
    if (linesEl) {
      linesEl.innerHTML = cart.length ? cart.map((l, i) => lineHTML(l, i)).join("") : `<div class="empty"><p class="et">Your bag is empty</p><p>Begin with Gur Cubes — our everyday gur in a clear jar.</p><a class="btn" href="shop.html">Shop jaggery</a></div>`;
      sumEl.innerHTML = cart.length ? sumHTML(t) : "";
      const left = GS.cfg.free - t.after;
      $("[data-free-msg]").textContent = !cart.length ? `Free delivery in Delhi NCR from ${rs(GS.cfg.free)}` : zone === "rest" ? (t.kg > GS.cfg.max ? `Over ${GS.cfg.max} kg: we confirm the delivery charge on WhatsApp` : `Rest of India: ${rs(GS.cfg.rest)} an order, up to ${GS.cfg.max} kg`) : left > 0 ? `Add ${rs(left)} more for free delivery in Delhi NCR` : "You have free delivery in Delhi NCR";
      $("[data-free-bar]").style.width = Math.min(100, t.after / GS.cfg.free * 100) + "%"; $("[data-free-bar]").parentElement.hidden = zone === "rest" && cart.length > 0;
      $("[data-checkout]").hidden = !cart.length;
    }
    renderCheckout();
  };
  let lastFocus = null;
  const openCart = () => { if (!cartEl) return; lastFocus = document.activeElement; cartEl.hidden = false; requestAnimationFrame(() => cartEl.classList.add("open")); document.body.style.overflow = "hidden"; setTimeout(() => $("aside", cartEl).focus(), 50); };
  const closeCart = () => { if (!cartEl || cartEl.hidden) return; cartEl.classList.remove("open"); document.body.style.overflow = ""; setTimeout(() => { cartEl.hidden = true; }, reduce ? 0 : 450); if (lastFocus) lastFocus.focus(); };
  $$("[data-open-cart]").forEach(b => b.addEventListener("click", openCart));
  $$("[data-close-cart]").forEach(b => b.addEventListener("click", closeCart));
  addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (cartEl && !cartEl.hidden) closeCart();
    if (dr && dr.classList.contains("open")) { dr.classList.remove("open"); document.body.style.overflow = ""; }
  });
  if (linesEl) linesEl.addEventListener("click", e => {
    const q = e.target.closest("[data-lq]"), rm = e.target.closest("[data-rm]");
    if (q) { const l = cart[+q.dataset.lq]; l.q = Math.max(0, Math.min(99, l.q + +q.dataset.d)); if (!l.q) cart.splice(+q.dataset.lq, 1); }
    else if (rm) cart.splice(+rm.dataset.rm, 1); else return;
    save(); render();
  });

  const toast = $(".toast"); let tt;
  const say = (msg, act) => {
    if (!toast) return; toast.innerHTML = `<span>${esc(msg)}</span>${act ? '<button type="button">View bag</button>' : ""}`;
    const b = $("button", toast); if (b) b.addEventListener("click", () => { toast.classList.remove("on"); openCart(); });
    toast.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove("on"), 3600);
  };
  const flyTo = src => {
    if (reduce || !src) return; const bag = [...$$(".bag, .mbar [data-open-cart]")].find(b => b.offsetParent); if (!bag) return;
    const s = src.getBoundingClientRect(), d = bag.getBoundingClientRect(); if (!s.width) return;
    const im = document.createElement("img"); im.className = "fly-img"; im.src = src.currentSrc || src.src; im.alt = "";
    const w = Math.min(120, s.width); Object.assign(im.style, { left: s.left + s.width / 2 - w / 2 + "px", top: s.top + s.height / 2 - w / 2 + "px", width: w + "px", height: w + "px" });
    document.body.appendChild(im);
    requestAnimationFrame(() => { im.style.transform = `translate(${d.left + d.width / 2 - (s.left + s.width / 2)}px,${d.top + d.height / 2 - (s.top + s.height / 2)}px) scale(.2)`; im.style.opacity = ".3"; });
    setTimeout(() => { im.remove(); bag.classList.add("bump"); setTimeout(() => bag.classList.remove("bump"), 500); }, 820);
  };
  const addLine = (o, q) => {
    const k = o.b ? "b:" + o.b : o.s + "|" + o.v;
    const ex = cart.find(l => (l.b ? "b:" + l.b : l.s + "|" + l.v) === k);
    if (ex) ex.q = Math.min(99, ex.q + q); else cart.push({ ...o, q });
    save(); render();
  };
  const pickFrom = (btn) => {
    const box = btn.closest("[data-buy], .sc") || document;
    const sel = $(".szs [aria-pressed=true]", box);
    const qi = $("[data-qty]", box);
    return { v: btn.dataset.v || (sel && sel.dataset.v), q: Math.max(1, Math.min(99, parseInt(qi ? qi.value : 1, 10) || 1)), box };
  };
  const doneBtn = btn => { const t = btn.innerHTML; btn.classList.add("ok"); btn.innerHTML = "✓ Added"; setTimeout(() => { btn.classList.remove("ok"); btn.innerHTML = t; }, 1800); };
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-add]"), b = e.target.closest("[data-add-bundle]"), bn = e.target.closest("[data-buynow]");
    if (a && !a.classList.contains("ok")) {
      const s = a.dataset.add, p = GS.p[s]; if (!p) return;
      const { v, q, box } = pickFrom(a); const vv = p.v.find(x => x[0] === v) ? v : p.v[p.d][0];
      addLine({ s, v: vv }, q); doneBtn(a);
      flyTo($(".sc .im .a, .main img.on, .disc img, img", box.closest(".sc") || box) || null);
      say(`Added: ${p.n} ${vv}${q > 1 ? " × " + q : ""}`, true);
    } else if (b && !b.classList.contains("ok")) {
      const id = b.dataset.addBundle, x = GS.b[id]; if (!x) return;
      addLine({ b: id }, 1); doneBtn(b); flyTo($(".bp img", b.closest(".bc"))); say(`Added: ${x.n}`, true);
    } else if (bn) {
      const s = bn.dataset.buynow, p = GS.p[s]; const { v, q } = pickFrom(bn);
      addLine({ s, v: p.v.find(x => x[0] === v) ? v : p.v[p.d][0] }, q); location.href = "checkout.html";
    }
  });

  // size pills and quantity
  const fmtKg = (p, g) => "₹" + Math.round((p - Math.round(p * GS.cfg.offer / 100)) * 1000 / g).toLocaleString("en-IN") + "/kg"; // unit price from the selling price
  document.addEventListener("click", e => {
    const sb = e.target.closest(".szs button"); if (sb && !sb.closest(".szs.one")) {
      const grp = sb.parentElement; $$("button", grp).forEach(x => x.setAttribute("aria-pressed", x === sb));
      const box = sb.closest("[data-buy], .sc"); if (!box) return;
      $$("[data-price]", box).forEach(el => el.textContent = rs(+sb.dataset.p));
      $$("[data-pkg]", box).forEach(el => el.textContent = box.classList.contains("sc") ? fmtKg(+sb.dataset.p, +sb.dataset.g) : fmtKg(+sb.dataset.p, +sb.dataset.g).replace("/kg", " per kg"));
      if (box.classList.contains("sc")) box.dataset.price = sb.dataset.p;
      const desc = sb.dataset.desc || sb.dataset.v;
      $$("[data-descv]", box).forEach(el => el.textContent = desc);
      $$("[data-skuv]", box).forEach(el => el.textContent = sb.dataset.sku || "");
      if (sb.dataset.img) {
        const card = box.closest(".pc"); const ci = card && $(".pim img.a", card);
        if (ci) { ci.src = sb.dataset.img; ci.alt = ci.alt.split(" — ")[0] + " — " + desc; const w = $("[data-wt]", card); if (w) w.textContent = desc; }
        if (box.closest(".pp .info")) {
          const gmain = $(".pp [data-gal]"); const m0 = gmain && $(':scope>img[data-i="0"]', gmain), t0 = $('.pp .thumbs [data-i="0"] img');
          if (m0) { m0.removeAttribute("srcset"); m0.src = sb.dataset.img; m0.alt = m0.alt.split(" — ")[0] + " — " + desc; }
          if (t0) t0.src = sb.dataset.img;
          if (gmain && gmain._go) gmain._go(0);
          $$("[data-shown]").forEach(el => el.textContent = "Shown: " + desc);
        }
      }
      const sticky = $("[data-sbuy]"); if (sticky && box.dataset.buy === sticky.dataset.buy && box !== sticky) { $("[data-sbuy-v]", sticky).innerHTML = `${esc(desc)} · <span data-sale>${rs(saleOf(+sb.dataset.p))}</span>`; $(".add", sticky).dataset.v = sb.dataset.v; const si = $("[data-sbuy-img]", sticky); if (si && sb.dataset.cut) si.src = sb.dataset.cut; }
    }
    const qb = e.target.closest("[data-q]"); if (qb) { const inp = $("[data-qty]", qb.parentElement); inp.value = Math.max(1, Math.min(99, (parseInt(inp.value, 10) || 1) + +qb.dataset.q)); }
  });
  $$("[data-pkg]").forEach(el => { if (!el.closest(".sc")) el.textContent = el.textContent.replace("/kg", " per kg"); });

  // sticky buy bar on product pages
  const sbuy = $("[data-sbuy]"), mainAdd = $(".pp .buy .add");
  if (sbuy && mainAdd && "IntersectionObserver" in window) new IntersectionObserver(es => es.forEach(e => sbuy.classList.toggle("on", !e.isIntersecting && e.boundingClientRect.top < 0))).observe(mainAdd);

  // ================================================================ checkout
  function renderCheckout() {
    const cl = $("[data-colines]"); if (!cl) return; const t = totals();
    cl.innerHTML = cart.length ? cart.map((l, i) => lineHTML(l, i, false)).join("") : '<p class="note">Your bag is empty — <a class="tl" href="shop.html">visit the shop</a>.</p>';
    $("[data-cosum]").innerHTML = cart.length ? sumHTML(t) : "";
  }
  document.addEventListener("click", e => { const z = e.target.closest("[data-zone]"); if (z) setZone(z.dataset.zone); });
  const co = $("#coform");
  if (co) { const pi = $("[name=pin]", co); if (pi) { pi.addEventListener("input", () => { const p = pi.value.trim(), z = pinZone(p); setZone(z); const st = $("[name=st]", co), n = { 110: "Delhi", 121: "Haryana", 122: "Haryana", 201: "Uttar Pradesh" }[p.slice(0, 3)]; if (z && n && st && [...(st.options || [])].some(o => o.value === n || o.text === n)) st.value = n; }); } }
  if (co) {
    const box = co.parentElement, done = $(".done", box);
    co.addEventListener("submit", e => {
      e.preventDefault();
      const v = n => { const el = $(`[name=${n}]`, co); return el ? el.value.trim() : ""; }; const er = $(".err", co);
      if (!cart.length) { er.textContent = "Your bag is empty. Add something from the shop first."; return; }
      if (!v("nm") || !v("ad") || !v("ct")) { er.textContent = "Please add your name, address and city."; return; }
      if (!/^\+?[\d\s-]{10,15}$/.test(v("ph"))) { er.textContent = "Please add a WhatsApp number so we can confirm your order."; return; }
      if (!/^\d{6}$/.test(v("pin"))) { er.textContent = "Please add a 6-digit PIN code."; return; }
      if (v("em") && !/^\S+@\S+\.\S+$/.test(v("em"))) { er.textContent = "That email address doesn't look complete."; return; }
      if (!$("[name=ok]", co).checked) { er.textContent = "Please tick the box so we may contact you about this order."; return; }
      er.textContent = "";
      const d = new Date(), id = "GS-" + String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0") + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
      setZone(pinZone(v("pin"))); const t = totals(), pay = ($("[name=pay]:checked", co) || {}).value || "UPI payment link";
      const lines = [`Gursona pre-booking ${id} (no payment — please message me when orders open)`, "", ...cart.map(l => { const x = lineInfo(l); return `• ${x.name} — ${x.sub}${x.sku ? " [" + x.sku + "]" : ""} × ${l.q} = ${rs(x.unit * l.q)} (MRP)`; }), "",
        `Items: ${rs(t.sub)}`, `Launch offer −${GS.cfg.offer}%: −${rs(t.off)}`, `Delivery (${zname()}): ${t.ship === null ? "to be confirmed" : shipTxt(t)}`, `${t.ship === null ? "Total before delivery" : "Total"}: ${rs(t.total)}`, "",
        `Name: ${v("nm")}`, `WhatsApp: ${v("ph")}`, ...(v("em") ? [`Email: ${v("em")}`] : []), `Address: ${v("ad")}, ${v("ct")}, ${v("st")} ${v("pin")}`, ...(v("ms") ? [`Note: ${v("ms")}`] : [])];
      const text = lines.join("\n"), body = encodeURIComponent(text), subj = encodeURIComponent(`Gursona pre-booking ${id}`);
      $("pre", done).textContent = text;
      const btns = $(".cta", done); btns.innerHTML = "";
      const mk = (tag, cls, label, href) => { const a = document.createElement(tag); a.className = cls; a.textContent = label; if (href) a.href = href; else a.type = "button"; btns.appendChild(a); return a; };
      if (/^\d{10,15}$/.test(CONFIG.whatsapp)) mk("a", "btn gold", "Send on WhatsApp", `https://wa.me/${CONFIG.whatsapp}?text=${body}`);
      mk("a", /^\d{10,15}$/.test(CONFIG.whatsapp) ? "btn o" : "btn gold", "Send by email", `mailto:${CONFIG.email}?subject=${subj}&body=${body}`);
      const cp = mk("button", "btn o", "Copy order");
      const note = $(".cpnote", done); note.textContent = `If your email app doesn't open, copy the order and send it to ${CONFIG.email}.`;
      cp.addEventListener("click", async () => { try { await navigator.clipboard.writeText(text); note.textContent = `Copied. Paste it into WhatsApp or an email to ${CONFIG.email}.`; } catch { note.textContent = "Select the order above and copy it."; } });
      co.hidden = true; done.style.display = "block"; done.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
    const clr = $("[data-clear]", box); if (clr) clr.addEventListener("click", () => { cart = []; save(); render(); clr.textContent = "Basket emptied — thank you"; clr.disabled = true; });
  }
  render();

  // ================================================================ colour worlds
  const world = $(".world");
  if (world && window.WORLDS) {
    const W = window.WORLDS, tabs = $$(".wtabs button"); let cur = 0, timer, paused = false;
    const set = (i, user) => {
      cur = (i + W.length) % W.length; const d = W[cur];
      world.classList.add("swap");
      tabs.forEach((t, j) => { t.setAttribute("aria-selected", j === cur); });
      setTimeout(() => {
        world.style.setProperty("--wc", d.c); world.style.setProperty("--wt", d.t);
        $("[data-w=k]", world).textContent = d.cat; $("[data-w=name]", world).textContent = d.name; $("[data-w=hi]", world).textContent = d.hi;
        $("[data-w=desc]", world).textContent = d.short; $("[data-w=sz]", world).innerHTML = d.sizes.map(s => `<span>${esc(s)}</span>`).join("");
        $("[data-w=price]", world).textContent = d.price; const ab = $("[data-w=add]", world); ab.dataset.add = d.slug; ab.dataset.v = d.d;
        $("[data-w=link]", world).href = d.slug + ".html";
        const di = $("[data-w=photo]", world); di.src = d.photo; di.alt = d.name;
        const pk = $("[data-w=pack]", world); pk.src = d.pack; pk.alt = d.name + " pack";
        world.classList.remove("swap");
      }, user && reduce ? 0 : 420);
      if (tabs[cur]) { const t = tabs[cur]; t.parentElement.scrollTo({ left: t.offsetLeft - 40, behavior: reduce ? "auto" : "smooth" }); }
    };
    const play = () => { clearInterval(timer); if (reduce) return; timer = setInterval(() => { if (!paused && !document.hidden) set(cur + 1); }, 6500); };
    tabs.forEach((t, i) => t.addEventListener("click", () => { set(i, true); play(); }));
    world.addEventListener("focusin", () => paused = true); world.addEventListener("focusout", () => paused = false);
    W.forEach(d => { const a = new Image(); a.src = d.photo; const b = new Image(); b.src = d.pack; });
    set(0); play();
  }

  // rails: buttons, keys, gentle auto-advance (pauses while touched or focused)
  $$("[data-rail]").forEach(b => b.addEventListener("click", () => { const r = $(b.dataset.rail); r.scrollBy({ left: (b.dataset.dir === "next" ? 1 : -1) * r.clientWidth * .8, behavior: reduce ? "auto" : "smooth" }); r.dataset.hold = Date.now(); }));
  $$(".rail,.track").forEach(r => r.addEventListener("keydown", e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); r.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * r.clientWidth * .8, behavior: "smooth" }); } }));
  $$("[data-auto]").forEach(r => {
    if (reduce) return; let inside = false;
    ["pointerdown", "touchstart", "wheel"].forEach(ev => r.addEventListener(ev, () => r.dataset.hold = Date.now(), { passive: true }));
    r.addEventListener("focusin", () => inside = true); r.addEventListener("focusout", () => inside = false);
    let vis = false; if ("IntersectionObserver" in window) new IntersectionObserver(es => es.forEach(e => vis = e.isIntersecting)).observe(r);
    setInterval(() => {
      if (!vis || inside || document.hidden || Date.now() - (+r.dataset.hold || 0) < 8000) return;
      const card = r.firstElementChild; if (!card) return; const step = card.getBoundingClientRect().width + 20;
      if (r.scrollLeft + r.clientWidth >= r.scrollWidth - 8) r.scrollTo({ left: 0, behavior: "smooth" }); else r.scrollBy({ left: step, behavior: "smooth" });
    }, +r.dataset.auto || 4500);
  });

  // pinned horizontal story (desktop, with GSAP); native swipe elsewhere
  const hs = $(".hs"), track = $(".hs .track"), bar = $(".hsbar i");
  const nativeBar = () => { if (!track || !bar) return; const m = track.scrollWidth - track.clientWidth; bar.style.width = (m > 0 ? track.scrollLeft / m * 100 : 0) + "%"; };
  if (track) track.addEventListener("scroll", nativeBar, { passive: true });
  const pin = () => {
    if (!hs || !track || reduce || innerWidth < 900 || !window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    track.classList.add("pinned");
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: hs, start: "top top", end: () => "+=" + dist(), pin: true, scrub: .8, invalidateOnRefresh: true, onUpdate: s => { if (bar) bar.style.width = (s.progress * 100) + "%"; } } });
    $$(".hs .panel img").forEach(img => gsap.fromTo(img, { xPercent: -6 }, { xPercent: 6, ease: "none", scrollTrigger: { trigger: hs, start: "top top", end: () => "+=" + dist(), scrub: true } }));
  };
  const smooth = () => {
    if (reduce || !fine || !window.Lenis) return null;
    const lenis = new Lenis({ lerp: .1, smoothWheel: true });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
    if (window.ScrollTrigger) lenis.on("scroll", ScrollTrigger.update);
    $$('a[href^="#"]').forEach(a => a.addEventListener("click", e => { const id = a.getAttribute("href"); if (id.length > 1 && $(id)) { e.preventDefault(); lenis.scrollTo(id, { offset: -80 }); } }));
    const lock = new MutationObserver(() => { document.body.style.overflow === "hidden" ? lenis.stop() : lenis.start(); }); lock.observe(document.body, { attributes: true, attributeFilter: ["style"] });
    return lenis;
  };
  addEventListener("load", () => { try { pin(); smooth(); } catch (e) { track && track.classList.remove("pinned"); } });

  // sticky story (The Making)
  const simgs = $$(".stick img");
  if (simgs.length && "IntersectionObserver" in window) {
    const lbl = $(".stick .lbl");
    const sio = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const k = e.target.dataset.img; simgs.forEach(im => im.classList.toggle("on", im.dataset.k === k)); if (lbl) lbl.textContent = e.target.dataset.lbl || ""; }), { rootMargin: "-45% 0px -45% 0px" });
    $$(".chap").forEach(c => sio.observe(c));
  }

  // shop filters and sort
  const fb = $$(".filters button"), grid = $(".sgrid");
  fb.forEach(b => b.addEventListener("click", () => { fb.forEach(x => x.setAttribute("aria-pressed", x === b)); const f = b.dataset.f; $$(".sgrid [data-cat]").forEach(c => c.hidden = !(f === "all" || c.dataset.cat === f)); }));
  const so = $("[data-sort]");
  if (so && grid) { const orig = [...grid.children]; so.addEventListener("change", () => { const items = [...orig]; if (so.value) items.sort((a, b) => (so.value === "lo" ? 1 : -1) * (+a.dataset.price - +b.dataset.price)); items.forEach(i => grid.appendChild(i)); }); }

  // lightbox (single photos and galleries)
  const lb = $("dialog.lb"); let lbSet = [], lbI = 0;
  const lbShow = () => { const it = lbSet[lbI]; $("img", lb).src = it.src; $("img", lb).alt = it.alt; $("p", lb).textContent = it.alt; };
  const lbOpen = (set, i) => { if (!lb) return; lbSet = set; lbI = i; lb.classList.toggle("single", set.length < 2); lbShow(); lb.showModal(); };
  if (lb) {
    $$("[data-lb]").forEach(b => b.addEventListener("click", () => lbOpen([{ src: b.dataset.lb, alt: b.dataset.alt || "" }], 0)));
    $(".lbx", lb).addEventListener("click", () => lb.close()); lb.addEventListener("click", e => { if (e.target === lb) lb.close(); });
    $(".lbp", lb).addEventListener("click", () => { lbI = (lbI - 1 + lbSet.length) % lbSet.length; lbShow(); });
    $(".lbn", lb).addEventListener("click", () => { lbI = (lbI + 1) % lbSet.length; lbShow(); });
    lb.addEventListener("keydown", e => { if (lbSet.length > 1 && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { lbI = (lbI + (e.key === "ArrowRight" ? 1 : -1) + lbSet.length) % lbSet.length; lbShow(); } });
  }

  // product gallery: arrows, thumbs, swipe, keys, zoom
  const gm = $("[data-gal]");
  if (gm) {
    const imgs = $$(":scope>img", gm), th = $$(".pp .thumbs button"), cnt = $(".gc b", gm); let gi = 0;
    const go = i => { gi = (i + imgs.length) % imgs.length; imgs.forEach((im, j) => im.classList.toggle("on", j === gi)); th.forEach((t, j) => t.setAttribute("aria-pressed", j === gi)); if (cnt) cnt.textContent = gi + 1; };
    $(".gp", gm).addEventListener("click", () => go(gi - 1)); $(".gn", gm).addEventListener("click", () => go(gi + 1));
    th.forEach((t, j) => t.addEventListener("click", () => go(j))); gm._go = go;
    gm.addEventListener("keydown", e => { if (e.key === "ArrowLeft") go(gi - 1); if (e.key === "ArrowRight") go(gi + 1); });
    let x0 = null; gm.addEventListener("pointerdown", e => { if (!e.target.closest("button")) x0 = e.clientX; });
    gm.addEventListener("pointerup", e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) go(gi + (dx < 0 ? 1 : -1)); else if (!e.target.closest("button")) lbOpen(imgs.map(im => ({ src: im.dataset.full || im.currentSrc || im.src, alt: im.alt })), gi); });
    $(".gz", gm).addEventListener("click", () => lbOpen(imgs.map(im => ({ src: im.dataset.full || im.currentSrc || im.src, alt: im.alt })), gi));
  }

  // lot look-up opens with the first labelled packs (no example results are shown before then)

  // enquiry forms: compose the message, then email / WhatsApp
  const LABELS = { "Launch list": "Season news", "Bulk": "Bulk in India", "Export": "Export", "Corporate gifting": "Corporate gifting", "Stockist": "Stock Gursona in my shop" };
  $$("form.gsform").forEach(fm => {
    const box = fm.parentElement, done = $(".done", box);
    const topic = () => { const r = $("input[name=tp]:checked", fm); return r ? r.value : (fm.dataset.topic || "Launch list"); };
    const sync = () => fm.classList.toggle("trade", topic() !== "Launch list");
    fm.addEventListener("change", sync);
    const pre = (location.hash.match(/^#(bulk|export|gifting|stockist)$/) || [])[1];
    const map = { bulk: "Bulk", export: "Export", gifting: "Corporate gifting", stockist: "Stockist" };
    if (pre) { const r = $(`input[value="${map[pre]}"]`, fm); if (r) r.checked = true; }
    sync();
    fm.addEventListener("submit", e => {
      e.preventDefault();
      const v = n => { const el = $(`[name=${n}]`, fm); return el ? el.value.trim() : ""; };
      const er = $(".err", fm);
      if (!v("nm") || !v("ct")) { er.textContent = "Please add your name and city."; return; }
      if (!v("ph") && !v("em")) { er.textContent = "Please add a phone number or an email so we can reply."; return; }
      if (v("em") && !/^\S+@\S+\.\S+$/.test(v("em"))) { er.textContent = "That email address doesn't look complete."; return; }
      const ok = $("[name=ok]", fm); if (ok && !ok.checked) { er.textContent = "Please tick the box so we may contact you."; return; }
      er.textContent = "";
      const t = topic(), lines = [`Gursona — ${LABELS[t] || t}`, `Name: ${v("nm")}`, `City: ${v("ct")}`];
      if (v("ph")) lines.push(`Phone: ${v("ph")}`); if (v("em")) lines.push(`Email: ${v("em")}`);
      if (t !== "Launch list") { if (v("bz")) lines.push(`Business: ${v("bz")}`); if (v("qt")) lines.push(`Quantity: ${v("qt")}`); }
      if (v("ms")) lines.push(`Message: ${v("ms")}`);
      const text = lines.join("\n"), subj = encodeURIComponent(`Gursona — ${LABELS[t] || t}`), body = encodeURIComponent(text);
      $("pre", done).textContent = text;
      const btns = $(".cta", done); btns.innerHTML = "";
      const mk = (tag, cls, label, href) => { const a = document.createElement(tag); a.className = cls; a.textContent = label; if (href) a.href = href; else a.type = "button"; btns.appendChild(a); return a; };
      mk("a", "btn", "Send by email", `mailto:${CONFIG.email}?subject=${subj}&body=${body}`);
      if (/^\d{10,15}$/.test(CONFIG.whatsapp)) mk("a", "btn o", "Send on WhatsApp", `https://wa.me/${CONFIG.whatsapp}?text=${body}`);
      const cp = mk("button", "btn o", "Copy message");
      const note = $(".cpnote", done); note.textContent = `If your email app doesn't open, copy the message and send it to ${CONFIG.email}.`;
      cp.addEventListener("click", async () => { try { await navigator.clipboard.writeText(text); note.textContent = `Copied. Paste it into an email to ${CONFIG.email}.`; } catch { note.textContent = "Select the message above and copy it."; } });
      fm.hidden = true; done.style.display = "block";
    });
  });
  $$("[data-mail]").forEach(el => el.textContent = CONFIG.email);
  $$("[data-year]").forEach(el => el.textContent = new Date().getFullYear());
  $$("table.stack").forEach(t => { const h = [...t.rows[0].cells].map(c => c.textContent); [...t.rows].slice(1).forEach(r => [...r.cells].forEach((c, i) => c.dataset.l = h[i] || "")); });
}
