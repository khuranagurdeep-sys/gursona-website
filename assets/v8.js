{
  // gursona.com v8 — search, hero slider, range filters, sale prices, cart on add
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const GS = window.GS || { p: {}, b: {}, cfg: { offer: 10 } };
  const OFF = (GS.cfg && GS.cfg.offer) || 0;
  const rs = n => "₹" + Math.round(n).toLocaleString("en-IN");
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sale = m => m - Math.round(m * OFF / 100);

  // ---------- search with suggestions
  const items = Object.entries(GS.p).filter(([s, p]) => !p.x).map(([s, p]) => ({ s, n: p.n, hi: p.hi, img: p.img, soon: p.soon, from: Math.min(...p.v.map(v => v[1])), key: (p.n + " " + p.hi + " " + s.replace(/-/g, " ")).toLowerCase() }));
  const hd = $(".hd8"), form = $(".hd8 .srch"), inp = form && $("input", form), box = form && $(".sugg", form);
  let sel = -1;
  const show = q => {
    if (!box) return; q = q.trim().toLowerCase();
    const hits = q ? items.filter(i => i.key.includes(q) || q.split(/\s+/).every(w => i.key.includes(w))) : items.slice(0, 5);
    sel = -1;
    box.innerHTML = (hits.length ? hits.slice(0, 6).map(i => `<a role="option" href="${i.s}.html"><img src="${i.img}" alt=""><span><b>${esc(i.n)}</b><small>${esc(i.hi)} · ${i.soon ? "coming soon" : "from " + rs(sale(i.from))}</small></span></a>`).join("") : `<p class="nores">No match — try “cubes”, “shakkar” or “gift”.</p>`) +
      (q ? `<a class="all" href="shop.html?q=${encodeURIComponent(q)}">See all results for “${esc(q)}” →</a>` : `<a class="all" href="shop.html">Shop all →</a>`);
    box.hidden = false;
  };
  if (inp) {
    inp.addEventListener("focus", () => show(inp.value));
    inp.addEventListener("input", () => show(inp.value));
    inp.addEventListener("keydown", e => {
      const opts = $$("a", box); if (!opts.length) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + opts.length) % opts.length; opts.forEach((o, i) => o.classList.toggle("on", i === sel)); }
      else if (e.key === "Enter" && sel >= 0) { e.preventDefault(); location.href = opts[sel].href; }
      else if (e.key === "Escape") { box.hidden = true; inp.blur(); }
    });
    document.addEventListener("click", e => { if (!form.contains(e.target)) box.hidden = true; });
  }
  const setH = () => { if (hd) document.documentElement.style.setProperty("--hd8", hd.offsetHeight + "px"); };
  setH(); addEventListener("resize", setH);
  // keep the hero sized to the screen once fonts and the logo have loaded (header height can change)
  if (hd && "ResizeObserver" in window) new ResizeObserver(setH).observe(hd);
  addEventListener("load", setH); if (document.fonts) document.fonts.ready.then(setH);
  $$("[data-s8]").forEach(b => b.addEventListener("click", () => { hd.classList.toggle("sopen"); if (hd.classList.contains("sopen")) setTimeout(() => inp && inp.focus(), 60); }));

  // ---------- "Our story" dropdown on touch
  $$(".dd>.ddt").forEach(a => a.addEventListener("click", e => { if (matchMedia("(hover: none)").matches) { const d = a.parentElement; if (!d.classList.contains("open")) { e.preventDefault(); d.classList.add("open"); } } }));
  document.addEventListener("click", e => $$(".dd.open").forEach(d => { if (!d.contains(e.target)) d.classList.remove("open"); }));

  // ---------- hero slider
  const hs = $(".hs8");
  if (hs) {
    const sl = $$(".sl", hs), dots = $$(".dots button", hs); let k = 0, timer = null;
    const go = n => {
      k = (n + sl.length) % sl.length;
      sl.forEach((s, i) => { s.classList.toggle("on", i === k); s.setAttribute("aria-hidden", i !== k); $$("a,button", s).forEach(a => a.tabIndex = i === k ? 0 : -1); });
      dots.forEach((d, i) => d.setAttribute("aria-selected", i === k));
    };
    const play = () => { if (reduce) return; clearInterval(timer); timer = setInterval(() => go(k + 1), 6500); };
    $(".hsn", hs).addEventListener("click", () => { go(k + 1); play(); });
    $(".hsp", hs).addEventListener("click", () => { go(k - 1); play(); });
    dots.forEach((d, i) => d.addEventListener("click", () => { go(i); play(); }));
    hs.addEventListener("mouseenter", () => clearInterval(timer)); hs.addEventListener("mouseleave", play);
    hs.addEventListener("focusin", () => clearInterval(timer));
    let x0 = null; hs.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
    hs.addEventListener("touchend", e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) { go(k + (dx < 0 ? 1 : -1)); play(); } x0 = null; });
    go(0); play();
  }

  // ---------- filters, search results and sort on grids
  const grid = $("[data-grid8]");
  if (grid) {
    const cards = $$(".pc", grid), chips = $$("[data-f8]"), cnt = $("[data-count8]"), none = $("[data-none8]"), qinfo = $("[data-qinfo]");
    const params = new URLSearchParams(location.search); let q = (params.get("q") || "").trim().toLowerCase(); let f = "all";
    const apply = () => {
      let n = 0;
      cards.forEach(c => { const ok = (f === "all" || c.dataset.g === f) && (!q || q.split(/\s+/).every(w => c.dataset.name.toLowerCase().includes(w))); c.hidden = !ok; if (ok) n++; });
      if (cnt) cnt.textContent = `${n} product${n === 1 ? "" : "s"}`;
      if (none) none.hidden = n > 0;
      if (qinfo) { qinfo.hidden = !q; qinfo.innerHTML = q ? `Results for “${esc(q)}” <a href="shop.html">Clear</a>` : ""; }
    };
    const setF = v => { f = chips.some(c => c.dataset.f8 === v) ? v : "all"; chips.forEach(c => c.setAttribute("aria-pressed", c.dataset.f8 === f)); apply(); };
    chips.forEach(c => c.addEventListener("click", () => { setF(c.dataset.f8); if ($(".sh8")) history.replaceState(null, "", f === "all" ? location.pathname + location.search : "#" + f); }));
    const fromHash = () => { const h = location.hash.slice(1); if (h === "sets") return; setF(h || "all"); };
    if (inp && q) inp.value = q;
    fromHash(); addEventListener("hashchange", fromHash);
    const so = $("[data-sort8]");
    if (so) { const orig = [...cards]; so.addEventListener("change", () => { const it = [...orig]; if (so.value) it.sort((a, b) => (so.value === "lo" ? 1 : -1) * (+a.dataset.price - +b.dataset.price)); it.forEach(i => grid.appendChild(i)); }); }
  }

  // ---------- sale price follows the chosen size
  document.addEventListener("click", e => {
    const sb = e.target.closest(".szs button"); if (!sb || sb.closest(".szs.one")) return;
    const bx = sb.closest("[data-buy]"); if (!bx) return;
    $$("[data-sale]", bx).forEach(el => el.textContent = rs(sale(+sb.dataset.p)));
  });

  // ---------- open the cart after adding (the international pattern)
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-add], [data-add-bundle]"); if (!a || a.closest(".cart")) return;
    setTimeout(() => { const b = $(".hd8 .bag"); if (b && !document.querySelector(".cart.open")) b.click(); }, reduce ? 0 : 520);
  });
}

(() => { // gallery photos after the first load once the page has settled, or at once on first touch
  let done = false; const go = () => { if (done) return; done = true; document.querySelectorAll("img[data-src]").forEach(i => { if (i.dataset.srcset) { i.sizes = "(max-width:899px) 92vw, 46vw"; i.srcset = i.dataset.srcset; } i.src = i.dataset.src; i.removeAttribute("data-src"); }); };
  addEventListener("load", () => setTimeout(go, 1200));
  document.addEventListener("pointerdown", e => { if (e.target.closest && e.target.closest(".gal")) go(); }, { passive: true });
  document.addEventListener("focusin", e => { if (e.target.closest && e.target.closest(".gal")) go(); });
})();
