/* Cisternas 2039 — Core JS v4.0 (Art Déco, Active Schedule Highlight, Carta Simplificada & Templo Dual) */
(function () {
  "use strict";

  const esc = (str) =>
    String(str ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");

  const CLP = (n) => "$" + Number(n || 0).toLocaleString("es-CL");

  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  const SVG = {
    a11y: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5" r="1.5"/><path d="M5 9h14"/><path d="M12 9v6l-3 5"/><path d="M12 15l3 5"/></svg>`,
    close: `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
  };

  let refreshMotion = () => {};
  let activeLenis = null;

  function initMobileDrawer() {
    const drawer = document.getElementById("mobile-nav-drawer");
    const openBtn = document.querySelector("[data-drawer-open]");
    if (!drawer || !openBtn) return;

    function openDrawer() {
      if (typeof drawer.showModal === "function") drawer.showModal();
      else drawer.setAttribute("open", "");
      openBtn.setAttribute("aria-expanded", "true");
      activeLenis?.stop();
    }

    function closeDrawer() {
      if (typeof drawer.close === "function" && drawer.open) drawer.close();
      else drawer.removeAttribute("open");
    }

    openBtn.addEventListener("click", openDrawer);
    drawer.querySelectorAll("[data-drawer-close]").forEach((btn) => btn.addEventListener("click", closeDrawer));
    drawer.addEventListener("click", (e) => {
      if (e.target === drawer) closeDrawer();
    });
    drawer.querySelectorAll("a[href^='#']").forEach((a) => a.addEventListener("click", closeDrawer));
    drawer.addEventListener("close", () => {
      openBtn.setAttribute("aria-expanded", "false");
      activeLenis?.start();
      openBtn.focus();
    });
  }

  // 1. Single-Ticker Lenis + GSAP ScrollTrigger Choreography
  function initMotion() {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !window.gsap) return;

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

    if (window.Lenis) {
      const lenis = new window.Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        smoothTouch: false,
        wheelMultiplier: 1,
      });
      activeLenis = lenis;

      if (ScrollTrigger) {
        lenis.on("scroll", ScrollTrigger.update);
        refreshMotion = () => ScrollTrigger.refresh();
      }

      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);

      document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener("click", (e) => {
          const href = anchor.getAttribute("href");
          if (!href || href === "#") {
            e.preventDefault();
            lenis.scrollTo(0, { duration: 1.0 });
            return;
          }
          const target = document.querySelector(href);
          if (!target) return;
          e.preventDefault();
          lenis.scrollTo(target, { offset: -76, duration: 1.15 });
          history.replaceState(null, "", href);
        });
      });
    }

    if (ScrollTrigger) {
      const heroImg = document.querySelector(".hero-photo-stage img");
      if (heroImg && window.matchMedia("(min-width: 960px)").matches) {
        gsap.fromTo(
          heroImg,
          { yPercent: -4, scale: 1.04 },
          {
            yPercent: 5,
            scale: 1.04,
            ease: "none",
            scrollTrigger: {
              trigger: ".speakeasy-hero",
              start: "top top",
              end: "bottom top",
              scrub: 0.4,
            },
          }
        );
      }

      const staggerTargets = gsap.utils.toArray(".directory-row, .plate-figure, .night-item, .ledger-row");
      if (staggerTargets.length) {
        ScrollTrigger.batch(staggerTargets, {
          start: "top 92%",
          once: true,
          onEnter: (batch) =>
            gsap.fromTo(
              batch,
              { y: 16 },
              { y: 0, duration: 0.55, stagger: 0.06, ease: "power2.out", overwrite: "auto" }
            ),
        });
      }

      window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
    }
  }

  // 2. Live Open/Closed Status + Active Weekday Schedule Highlight (America/Santiago)
  function getSantiagoTime() {
    const now = new Date();
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Santiago",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(now);
    const map = {};
    parts.forEach((p) => {
      map[p.type] = p.value;
    });
    const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const dateNum = Number(`${map.year}${map.month}${map.day}`);
    return {
      day: dayMap[map.weekday],
      mins: parseInt(map.hour, 10) * 60 + parseInt(map.minute, 10),
      mondayOpenEnabled: dateNum >= 20261228,
    };
  }

  function computeVenueStatus() {
    const { day, mins, mondayOpenEnabled } = getSantiagoTime();
    let open = false;
    if (day === 4 && mins < 30) open = true;
    if (day === 5 && mins < 90) open = true;
    if (day === 6 && mins < 180) open = true;
    if (day === 0 && mins < 180) open = true;
    if (day === 1 && mondayOpenEnabled && mins >= 18 * 60) open = true;
    if (day === 2 && mins >= 18 * 60) open = true;
    if (day === 3 && mins >= 18 * 60) open = true;
    if (day === 4 && mins >= 18 * 60) open = true;
    if (day === 5 && mins >= 18 * 60) open = true;
    if (day === 6 && mins >= 19 * 60) open = true;
    return { open, day, mondayOpenEnabled };
  }

  function initStatusBadge() {
    const { open } = computeVenueStatus();
    const label = open ? "Abierto ahora" : "Cerrado ahora";
    const badges = new Set([
      ...document.querySelectorAll("[data-open-status]"),
      ...([document.getElementById("open-status-badge")].filter(Boolean)),
    ]);
    badges.forEach((badge) => {
      badge.classList.toggle("is-open", open);
      const txtEl = badge.querySelector("[data-open-status-text], #open-status-text");
      if (txtEl) txtEl.textContent = label;
    });
  }

  function initTodayScheduleHighlight() {
    const rows = document.querySelectorAll("#official-hours-list [data-weekday-row]");
    if (!rows.length) return;
    const { day } = getSantiagoTime();
    rows.forEach((row) => {
      const isToday = Number(row.dataset.weekdayRow) === day;
      row.classList.toggle("is-today-schedule", isToday);
      const tag = row.querySelector("[data-today-badge]");
      if (tag) tag.hidden = !isToday;
    });
  }

  // 3. Persistent Floating A11Y Widget (CSS-token aware across Art Déco Gold & Terapia Fuchsia)
  function initA11y() {
    let host = document.getElementById("a11y-widget");
    if (!host) {
      host = document.createElement("div");
      host.id = "a11y-widget";
      host.className = "a11y-widget";
      host.innerHTML = `
        <div id="a11y-panel" class="a11y-panel" role="dialog" aria-label="Opciones de accesibilidad" hidden>
          <div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:8px;border-bottom:1px solid var(--hairline);">
            <span style="font-size:0.82rem;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;color:var(--gold-ink);">Accesibilidad</span>
            <div style="display:flex;align-items:center;gap:4px;">
              <button type="button" id="a11y-reset" class="btn btn-ghost btn-sm" style="padding:6px 10px;min-height:44px;font-size:0.82rem;">Restablecer</button>
              <button type="button" id="a11y-close" class="a11y-icon-btn" aria-label="Cerrar panel de accesibilidad">
                ${SVG.close}
              </button>
            </div>
          </div>
          <button type="button" class="a11y-row" id="a11y-daltonismo">
            <span>Daltonismo</span>
            <strong id="a11y-daltonismo-status" class="a11y-state-label">OFF</strong>
          </button>
          <button type="button" class="a11y-row" id="a11y-dislexia">
            <span>Dislexia</span>
            <strong id="a11y-dislexia-status" class="a11y-state-label">OFF</strong>
          </button>
          <div class="a11y-row" style="padding-block:4px;">
            <span>Zoom <strong id="a11y-zoom-val" class="tabular-nums" aria-live="polite" style="color:var(--gold-ink);margin-left:4px;">100%</strong></span>
            <span style="display:flex;gap:6px;">
              <button type="button" id="a11y-zoom-out" aria-label="Reducir tamaño de texto" class="btn btn-ghost btn-sm a11y-zoom-btn">A-</button>
              <button type="button" id="a11y-zoom-in" aria-label="Aumentar tamaño de texto" class="btn btn-ghost btn-sm a11y-zoom-btn">A+</button>
            </span>
          </div>
          <button type="button" class="a11y-row" id="a11y-tts">
            <span>Lector de Voz (TTS)</span>
            <strong id="a11y-tts-status" class="a11y-state-label">OFF</strong>
          </button>
        </div>
        <button type="button" id="a11y-toggle" class="a11y-fab" aria-controls="a11y-panel" aria-expanded="false" aria-label="Opciones de accesibilidad" title="Accesibilidad">
          <span style="display:inline-flex;">${SVG.a11y}</span>
        </button>`;
      document.body.appendChild(host);
    }

    const panel = document.getElementById("a11y-panel");
    const toggleBtn = document.getElementById("a11y-toggle");
    const closeBtn = document.getElementById("a11y-close");
    const resetBtn = document.getElementById("a11y-reset");
    const dBtn = document.getElementById("a11y-daltonismo");
    const dSt = document.getElementById("a11y-daltonismo-status");
    const xBtn = document.getElementById("a11y-dislexia");
    const xSt = document.getElementById("a11y-dislexia-status");
    const zIn = document.getElementById("a11y-zoom-in");
    const zOut = document.getElementById("a11y-zoom-out");
    const zVal = document.getElementById("a11y-zoom-val");
    const ttsBtn = document.getElementById("a11y-tts");
    const ttsSt = document.getElementById("a11y-tts-status");

    const setStateLabel = (el, on) => {
      if (!el) return;
      el.textContent = on ? "ON" : "OFF";
      el.classList.toggle("is-on", on);
    };

    let zoom = parseInt(localStorage.getItem("c2039_zoom") || "100", 10);
    if (Number.isNaN(zoom) || zoom < 90 || zoom > 130) zoom = 100;
    const syncZoomUI = () => {
      document.documentElement.style.fontSize = zoom === 100 ? "" : zoom + "%";
      if (zVal) zVal.textContent = `${zoom}%`;
      if (zOut) zOut.disabled = zoom <= 90;
      if (zIn) zIn.disabled = zoom >= 130;
    };
    syncZoomUI();

    if (localStorage.getItem("c2039_daltonismo") === "1") {
      document.documentElement.classList.add("a11y-daltonismo");
      setStateLabel(dSt, true);
    }
    if (localStorage.getItem("c2039_dislexia") === "1") {
      document.documentElement.classList.add("a11y-dislexia");
      setStateLabel(xSt, true);
    }

    function setOpen(show) {
      panel.hidden = !show;
      toggleBtn.setAttribute("aria-expanded", String(show));
      if (show) closeBtn?.focus();
    }

    toggleBtn?.addEventListener("click", () => setOpen(panel.hidden));
    closeBtn?.addEventListener("click", () => {
      setOpen(false);
      toggleBtn?.focus();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !panel.hidden) {
        setOpen(false);
        toggleBtn?.focus();
      }
    });
    document.addEventListener("click", (e) => {
      if (!panel.hidden && !host.contains(e.target)) setOpen(false);
    });

    dBtn?.addEventListener("click", () => {
      const active = document.documentElement.classList.toggle("a11y-daltonismo");
      localStorage.setItem("c2039_daltonismo", active ? "1" : "0");
      setStateLabel(dSt, active);
    });

    xBtn?.addEventListener("click", () => {
      const active = document.documentElement.classList.toggle("a11y-dislexia");
      localStorage.setItem("c2039_dislexia", active ? "1" : "0");
      setStateLabel(xSt, active);
    });

    zIn?.addEventListener("click", () => {
      if (zoom < 130) {
        zoom += 10;
        localStorage.setItem("c2039_zoom", String(zoom));
        syncZoomUI();
      }
    });

    zOut?.addEventListener("click", () => {
      if (zoom > 90) {
        zoom -= 10;
        localStorage.setItem("c2039_zoom", String(zoom));
        syncZoomUI();
      }
    });

    let speaking = false;
    function stopTts() {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      speaking = false;
      setStateLabel(ttsSt, false);
    }

    ttsBtn?.addEventListener("click", () => {
      if (!("speechSynthesis" in window)) return;
      if (speaking) {
        stopTts();
      } else {
        const text = (document.querySelector("main")?.innerText || document.body.innerText).slice(0, 3500);
        const u = new SpeechSynthesisUtterance(text);
        u.lang = "es-CL";
        u.onend = stopTts;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
        speaking = true;
        setStateLabel(ttsSt, true);
      }
    });

    resetBtn?.addEventListener("click", () => {
      zoom = 100;
      document.documentElement.classList.remove("a11y-daltonismo", "a11y-dislexia");
      localStorage.removeItem("c2039_zoom");
      localStorage.removeItem("c2039_daltonismo");
      localStorage.removeItem("c2039_dislexia");
      syncZoomUI();
      setStateLabel(dSt, false);
      setStateLabel(xSt, false);
      stopTts();
    });
  }

  // 4. Copy Address Action
  function initCopyAddress() {
    document.querySelectorAll("[data-copy-address]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const addr = btn.getAttribute("data-copy-address") || "Av. Juan Cisternas 2039, La Serena";
        const orig = btn.textContent;
        try {
          await navigator.clipboard.writeText(addr);
        } catch (_) {
          const tmp = document.createElement("textarea");
          tmp.value = addr;
          tmp.style.position = "fixed";
          tmp.style.opacity = "0";
          document.body.appendChild(tmp);
          tmp.select();
          try {
            document.execCommand("copy");
          } catch (_) {}
          tmp.remove();
        }
        btn.textContent = "¡Copiada!";
        setTimeout(() => {
          btn.textContent = orig;
        }, 2000);
      });
    });
  }

  // 5. Accessible Arrow Navigation Helper for WAI-ARIA Tablists
  function wireTablistKeys(tablistEl, onSelectTab) {
    if (!tablistEl) return;
    tablistEl.addEventListener("keydown", (e) => {
      const tabs = Array.from(tablistEl.querySelectorAll('[role="tab"]'));
      const idx = tabs.indexOf(document.activeElement);
      if (idx === -1) return;
      let next = null;
      if (e.key === "ArrowRight") next = tabs[(idx + 1) % tabs.length];
      else if (e.key === "ArrowLeft") next = tabs[(idx - 1 + tabs.length) % tabs.length];
      else if (e.key === "Home") next = tabs[0];
      else if (e.key === "End") next = tabs[tabs.length - 1];
      if (!next) return;
      e.preventDefault();
      next.focus();
      next.scrollIntoView({ block: "nearest", inline: "nearest" });
      onSelectTab(next);
    });
  }

  // 6. Shared Fudo Fetch Helper (Instant local snapshot + background live refresh)
  async function loadFudoMenu(onRefresh) {
    let snapshot = null;
    try {
      const r = await fetch("assets/data/menu.json");
      if (r.ok) snapshot = await r.json();
    } catch (_) {}

    if (snapshot?.categories?.length) {
      if (typeof onRefresh === "function" && !location.hostname.endsWith("github.io")) {
        const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
        const timer = ctrl ? setTimeout(() => ctrl.abort(), 4500) : null;
        fetch("/api/menu", ctrl ? { signal: ctrl.signal } : undefined)
          .then((res) => (res.ok ? res.json() : null))
          .then((live) => {
            if (live?.categories?.length && JSON.stringify(live.categories) !== JSON.stringify(snapshot.categories)) {
              onRefresh(live);
            }
          })
          .catch(() => {})
          .finally(() => {
            if (timer) clearTimeout(timer);
          });
      }
      return snapshot;
    }

    try {
      const r2 = await fetch("/api/menu");
      if (r2.ok) return await r2.json();
    } catch (_) {}
    return null;
  }

  function extractValleyPiscos(data) {
    const piscos = [];
    if (!data?.categories) return piscos;
    data.categories
      .filter((c) => /valle del (elqui|limar|choapa)/i.test(c.name))
      .forEach((cat) => {
        const origin = /elqui/i.test(cat.name) ? "Elqui" : /limar/i.test(cat.name) ? "Limarí" : "Choapa";
        cat.products.forEach((p) => {
          const hay = `${p.name} ${p.description || ""}`;
          let style = "Especiales 35° & Licores";
          if (/doble|triple destilado|valle luna/i.test(hay)) {
            style = "Doble / Triple Destilado";
          } else if (/transparente|cristalino|tololo blue/i.test(hay)) {
            style = "Transparente";
          } else if (/envejecido|roble|barrica|reposado|a[ñn]ejado|nobel|gran pisco|[íi]cono|tololo black|ahumado/i.test(hay)) {
            style = "Envejecido & Gran Pisco";
          } else if (/reservado|reserva|autor|ultra premium|patrimonial|blend|co-destilaci|pedro jim[eé]nez|somerville|waqar|cha[ñn]aral|los nichos|juli[aá]|bou legado|[áa]lamo|esp[íi]ritu/i.test(hay)) {
            style = "Reservado & Autor";
          }
          piscos.push({
            ...p,
            origin,
            style,
            bottle_price: p.bottle_price || p.price * 8,
          });
        });
      });
    return piscos;
  }

  function wireScrollFades(el) {
    if (!el || el.dataset.fadeWired === "1") return () => {};
    el.dataset.fadeWired = "1";
    el.classList.add("scroll-fade");

    let io = null;
    let firstChild = null;
    let lastChild = null;
    let firstVis = true;
    let lastVis = true;

    const applyClasses = () => {
      const canScroll = el.scrollWidth - el.clientWidth > 2;
      if (!canScroll) {
        el.classList.remove("more-start", "more-end");
        return;
      }
      const atStart = el.scrollLeft <= 2 && firstVis;
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 && lastVis;
      el.classList.toggle("more-start", !atStart);
      el.classList.toggle("more-end", !atEnd);
    };

    const reobserve = () => {
      if (io) io.disconnect();
      firstChild = el.firstElementChild;
      lastChild = el.lastElementChild;
      if (!firstChild || !lastChild || typeof IntersectionObserver === "undefined") {
        firstVis = el.scrollLeft <= 2;
        lastVis = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
        applyClasses();
        return;
      }
      firstVis = true;
      lastVis = true;
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.target === firstChild) firstVis = entry.intersectionRatio >= 0.98;
            if (entry.target === lastChild) lastVis = entry.intersectionRatio >= 0.98;
          });
          applyClasses();
        },
        { root: el, threshold: [0.98] }
      );
      io.observe(firstChild);
      if (lastChild !== firstChild) io.observe(lastChild);
      applyClasses();
    };

    el.addEventListener(
      "scroll",
      () => {
        firstVis = el.scrollLeft <= 2;
        lastVis = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
        applyClasses();
      },
      { passive: true }
    );

    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(applyClasses);
      ro.observe(el);
    }

    reobserve();
    el._refreshFade = reobserve;
    return reobserve;
  }

  // Shared Interactive Controller for El Templo del Pisco (used by Carta #templo and /templo-del-pisco.html)
  function createTemploController(opts) {
    const {
      temploSection,
      originWrap,
      styleWrap,
      rotateBtn,
      piscoGrid,
      piscoCount,
      piscoPager,
      countEl,
      getQuery,
    } = opts;

    let allPiscosBase = [];
    let currentPiscos = [];
    let piscoOrigin = "all";
    let piscoStyle = "all";
    let piscoPage = 1;
    const PISCO_PAGE_SIZE = 10;

    wireScrollFades(originWrap);
    wireScrollFades(styleWrap);

    function syncControls(wrapEl, activeVal, attrName, isTablist) {
      wrapEl?.querySelectorAll("button").forEach((b) => {
        const active = b.dataset[attrName] === activeVal;
        b.classList.toggle("is-active", active);
        if (isTablist) {
          b.setAttribute("aria-selected", String(active));
          b.tabIndex = active ? 0 : -1;
        } else {
          b.setAttribute("aria-pressed", String(active));
        }
      });
    }

    function updateOriginCounts() {
      if (!originWrap) return;
      const counts = {
        all: allPiscosBase.length,
        Elqui: allPiscosBase.filter((p) => p.origin === "Elqui").length,
        Limarí: allPiscosBase.filter((p) => p.origin === "Limarí").length,
        Choapa: allPiscosBase.filter((p) => p.origin === "Choapa").length,
      };
      const labels = {
        all: `Todos los Valles (${counts.all})`,
        Elqui: `Valle del Elqui (${counts.Elqui})`,
        Limarí: `Valle del Limarí (${counts.Limarí})`,
        Choapa: `Valle del Choapa (${counts.Choapa})`,
      };
      originWrap.querySelectorAll("button[data-origin]").forEach((btn) => {
        const key = btn.dataset.origin;
        if (labels[key]) btn.textContent = labels[key];
      });
      originWrap._refreshFade?.();
    }

    function render() {
      if (!piscoGrid) return;
      const query = (getQuery?.() || "").trim().toLowerCase();
      const list = currentPiscos.filter((p) => {
        if (piscoOrigin !== "all" && p.origin !== piscoOrigin) return false;
        if (piscoStyle !== "all" && p.style !== piscoStyle) return false;
        if (query && !`${p.name} ${p.description || ""} ${p.origin} ${p.style}`.toLowerCase().includes(query)) return false;
        return true;
      });
      const totalPages = Math.max(1, Math.ceil(list.length / PISCO_PAGE_SIZE));
      if (piscoPage > totalPages) piscoPage = 1;
      const slice = list.slice((piscoPage - 1) * PISCO_PAGE_SIZE, piscoPage * PISCO_PAGE_SIZE);

      if (piscoCount) piscoCount.textContent = `${list.length} de ${allPiscosBase.length} etiquetas de pisco`;
      if (countEl) countEl.textContent = `${list.length} etiquetas`;

      piscoGrid.innerHTML = slice.length
        ? slice
            .map((p) => {
              const star = p.price >= 10900 || p.favourite;
              const descHtml = esc((p.description || "").replace(/Valle del [^•]+•\s*/i, "").trim());
              return `
          <article class="menu-entry ${star ? "is-star" : ""}">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;">
                <span class="menu-entry-cat" style="color:var(--gold-ink);">Valle del ${esc(p.origin)} · ${esc(p.style)}</span>
              </div>
              <h3 class="menu-entry-title">${esc(p.name)}</h3>
              <p class="meta-line" style="margin:6px 0 0;">${descHtml}</p>
            </div>
            <div class="pisco-prices tabular-nums">
              <span><span class="meta-line">Corto (c/ bebida o tónica)</span> <strong style="color:var(--gold-ink);margin-left:6px;">${CLP(p.price)}</strong></span>
              <span><span class="meta-line">Valor por botella</span> <strong style="color:var(--bone);margin-left:6px;">${CLP(p.bottle_price)}</strong></span>
            </div>
          </article>`;
            })
            .join("")
        : `<p class="copy">No encontramos etiquetas de pisco con ese filtro.</p>`;

      if (piscoPager) {
        if (totalPages <= 1) {
          piscoPager.replaceChildren();
        } else {
          const pagerNodes = Array.from({ length: totalPages }, (_, i) => {
            const pageNum = i + 1;
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "chip-btn";
            btn.textContent = String(pageNum);
            btn.dataset.page = String(pageNum);
            btn.setAttribute("aria-label", `Página ${pageNum} de ${totalPages}`);
            btn.setAttribute("aria-pressed", String(pageNum === piscoPage));
            if (pageNum === piscoPage) btn.setAttribute("aria-current", "page");
            btn.addEventListener("click", () => {
              piscoPage = pageNum;
              render();
              temploSection?.scrollIntoView({ behavior: "smooth", block: "start" });
            });
            return btn;
          });
          piscoPager.replaceChildren(...pagerNodes);
        }
      }
      refreshMotion();
    }

    originWrap?.querySelectorAll("button").forEach((btn) =>
      btn.addEventListener("click", () => {
        piscoOrigin = btn.dataset.origin;
        piscoPage = 1;
        syncControls(originWrap, piscoOrigin, "origin", true);
        render();
      })
    );
    styleWrap?.querySelectorAll("button").forEach((btn) =>
      btn.addEventListener("click", () => {
        piscoStyle = btn.dataset.style;
        piscoPage = 1;
        syncControls(styleWrap, piscoStyle, "style", false);
        render();
      })
    );
    wireTablistKeys(originWrap, (btn) => {
      piscoOrigin = btn.dataset.origin;
      piscoPage = 1;
      syncControls(originWrap, piscoOrigin, "origin", true);
      render();
    });
    rotateBtn?.addEventListener("click", () => {
      currentPiscos = shuffleArray(allPiscosBase);
      piscoPage = 1;
      render();
    });

    return {
      setData(data) {
        allPiscosBase = extractValleyPiscos(data);
        currentPiscos = shuffleArray(allPiscosBase);
        updateOriginCounts();
      },
      resetPage() {
        piscoPage = 1;
      },
      render,
      refreshFades() {
        originWrap?._refreshFade?.();
        styleWrap?._refreshFade?.();
      },
    };
  }

  // 7. Home Pisco Random Rotation (Etiquetas de pisco sin corto/botella en Home)
  async function initHomePiscoRotation() {
    const listEl = document.getElementById("home-pisco-rotation");
    if (!listEl) return;
    const shuffleBtn = document.getElementById("rotate-home-piscos");

    const data = await loadFudoMenu();
    const allPiscos = extractValleyPiscos(data);
    if (!allPiscos.length) return;

    function pickAndRender() {
      const elqui = shuffleArray(allPiscos.filter((p) => p.origin === "Elqui"));
      const limari = shuffleArray(allPiscos.filter((p) => p.origin === "Limarí"));
      const choapa = shuffleArray(allPiscos.filter((p) => p.origin === "Choapa"));

      const combined = [];
      if (elqui[0]) combined.push(elqui[0]);
      if (limari[0]) combined.push(limari[0]);
      if (choapa[0]) combined.push(choapa[0]);
      const rest = shuffleArray(allPiscos.filter((p) => !combined.includes(p)));
      while (combined.length < 3 && rest.length) combined.push(rest.shift());

      listEl.innerHTML = combined
        .map((p) => {
          const cleanNote = (p.description || "")
            .replace(/Valle del [^•]+•\s*/i, "")
            .replace(/\s*Incluye bebida o t[oó]nica.*$/i, "")
            .trim();
          return `
          <li class="ledger-row">
            <div class="ledger-row-main">
              <span class="ledger-row-name">${esc(p.name)}</span>
              <span class="ledger-row-note">${cleanNote ? esc(cleanNote) : esc(p.style)}</span>
            </div>
            <span class="ledger-row-price">Valle del ${esc(p.origin)}</span>
          </li>`;
        })
        .join("");
    }

    pickAndRender();
    shuffleBtn?.addEventListener("click", pickAndRender);
  }

  // 8. Carta Unificada (Barra unificada + Cocina Entradas/Tablas + Templo del Pisco)
  async function initCartaUnificada() {
    const root = document.getElementById("carta-app");
    if (!root) return;

    const worldTablist = root.querySelector(".world-tabs");
    const worldBtns = Array.from(root.querySelectorAll("[data-world]"));
    const searchEl = document.getElementById("carta-search");
    const clearSearchBtn = document.getElementById("carta-search-clear");
    const countEl = document.getElementById("carta-count");

    const stdControls = document.getElementById("carta-std-controls");
    const tabsEl = document.getElementById("carta-tabs");
    const moodEl = document.getElementById("carta-moods");
    const listEl = document.getElementById("carta-list");
    const temploSection = document.getElementById("templo-section");

    wireScrollFades(worldTablist);
    wireScrollFades(tabsEl);
    wireScrollFades(moodEl);

    let data = null;
    let activeWorld = window.location.hash === "#templo" || new URLSearchParams(window.location.search).get("vista") === "pisco" ? "templo" : "barra";
    let activeSubTab = "destacados-barra";
    let activeMood = "all";
    let query = "";
    let showAllSearch = false;

    const temploCtrl = createTemploController({
      temploSection,
      originWrap: document.getElementById("filter-origin"),
      styleWrap: document.getElementById("filter-style"),
      rotateBtn: document.getElementById("templo-rotate"),
      piscoGrid: document.getElementById("pisco-live-grid"),
      piscoCount: document.getElementById("pisco-count"),
      piscoPager: document.getElementById("pisco-pager"),
      countEl,
      getQuery: () => query,
    });

    data = await loadFudoMenu((liveData) => {
      data = liveData;
      temploCtrl.setData(data);
      if (activeWorld === "templo") temploCtrl.render();
      else renderStandardItems();
    });

    if (!data || !data.categories) {
      if (countEl) countEl.textContent = "Catálogo base";
      return;
    }

    temploCtrl.setData(data);

    const BARRA_TABS = [
      { id: "destacados-barra", label: "Selección de barra", match: () => false },
      { id: "autor", label: "Coctelería de autor", match: (n) => /^cocteler[ií]a de autor$/i.test(n) },
      { id: "sours", label: "Sours", match: (n) => /^sours$/i.test(n) },
      { id: "spritz", label: "Spritz", match: (n) => /^spritz$/i.test(n) },
      { id: "gin", label: "Gin", match: (n) => /^gins & gin tonics$/i.test(n) },
      { id: "clasicos", label: "Clásicos", match: (n) => /^(cl[aá]sicos de siempre|mojitos|cocteler[ií]a con tequila)$/i.test(n) },
      {
        id: "shots-destilados",
        label: "Shots / Destilados",
        match: (n) => /tequilas & shots|rones|vodkas|whisk|licores|combate|schops|botellas|promos barra|combos barra/i.test(n),
      },
      { id: "mocktails", label: "Mocktails", match: (n) => /mocktails|limonadas/i.test(n) },
    ];

    const COCINA_TABS = [
      { id: "entradas", label: "Entradas", match: (n) => /entradas & picoteos|rolls de autor|platos vegetarianos|dulce final/i.test(n) },
      { id: "tablas", label: "Tablas", match: (n) => /tablas & principales|masa cervecera artesanal|combos barra \+ cocina/i.test(n) },
    ];

    const MOODS = [
      { id: "all", label: "Todo" },
      { id: "compartir", label: "Para Compartir" },
      { id: "veggie", label: "Veggie" },
      { id: "sin-alcohol", label: "0.0 Sin Alcohol" },
    ];

    const isBarraCat = (n) => !/tablas|entradas|masa cervecera|rolls|vegetariano|dulce final|valle del /i.test(n);
    const isCocinaCat = (n) => /entradas & picoteos|tablas & principales|masa cervecera|rolls|vegetariano|dulce final|combos barra/i.test(n);

    const isStarItem = (p) =>
      Boolean(p.favourite) ||
      /^(el )?brochetazo|ese mar|deshuesado|papayero|la rosal|botanical beer|crudito de res|manutara|capresse|lomo liso/i.test(p.name);

    const isHouseAnchor = (p) => /^(el )?brochetazo|ese mar|deshuesado|papayero|crudito de res/i.test(p.name);

    const isSharingAnchor = (p) =>
      /brochetazo|ese mar|mar y tierra|a todo chancho|limeña pe/i.test(p.name);

    const matchesMood = (p, catName, mood) => {
      if (mood === "all") return true;
      const hay = `${p.name} ${p.description || ""} ${catName}`.toLowerCase();
      if (mood === "veggie") return /veggie|vegetarian|capresse|edamame|jalapeño|churros|crumble|juguemos/i.test(hay);
      if (mood === "sin-alcohol") return /mocktail|limonada|sin alcohol|0\.0|agua|bebida|red bull/i.test(hay);
      if (mood === "compartir") {
        return /tabla|brochetazo|ese mar|pizza|800 cc|700 cc|combo|picoteo|banderillas|edamames|mar y tierra|a todo chancho/i.test(hay);
      }
      return true;
    };

    function syncClearBtn() {
      if (clearSearchBtn) clearSearchBtn.hidden = !query;
    }

    function renderWorldTabs() {
      worldBtns.forEach((b) => {
        const active = b.dataset.world === activeWorld;
        b.setAttribute("aria-selected", String(active));
        b.tabIndex = active ? 0 : -1;
      });
      worldTablist?._refreshFade?.();
    }

    function renderSubTabs() {
      if (!tabsEl) return;
      const list = activeWorld === "barra" ? BARRA_TABS : COCINA_TABS;
      tabsEl.innerHTML = list
        .map((t) => {
          const active = t.id === activeSubTab;
          return `<button type="button" class="tab-btn ${active ? "is-active" : ""}" role="tab" tabindex="${active ? "0" : "-1"}" aria-selected="${active}" data-group="${t.id}">${esc(t.label)}</button>`;
        })
        .join("");

      tabsEl.querySelectorAll(".tab-btn").forEach((btn) =>
        btn.addEventListener("click", () => {
          activeSubTab = btn.dataset.group;
          showAllSearch = false;
          renderSubTabs();
          renderStandardItems();
        })
      );
      tabsEl._refreshFade?.();
    }

    function renderMoods() {
      if (!moodEl) return;
      const visibleMoods = activeWorld === "cocina" ? MOODS.filter((m) => m.id !== "sin-alcohol") : MOODS;
      if (!visibleMoods.some((m) => m.id === activeMood)) activeMood = "all";
      moodEl.innerHTML = visibleMoods
        .map((m) => `<button type="button" class="chip-btn" aria-pressed="${m.id === activeMood}" data-mood="${m.id}">${esc(m.label)}</button>`)
        .join("");
      moodEl.querySelectorAll(".chip-btn").forEach((btn) =>
        btn.addEventListener("click", () => {
          activeMood = btn.dataset.mood;
          showAllSearch = false;
          renderMoods();
          renderStandardItems();
        })
      );
      moodEl._refreshFade?.();
    }

    function renderStandardItems() {
      if (!listEl) return;
      const tabDef = (activeWorld === "barra" ? BARRA_TABS : COCINA_TABS).find((t) => t.id === activeSubTab);
      const isGlobalSearch = Boolean(query) || activeMood !== "all";
      const isHighlightMode = !isGlobalSearch && activeSubTab.startsWith("destacados-");

      let entries = [];
      data.categories.forEach((cat) => {
        const belongsToWorld = activeWorld === "barra" ? isBarraCat(cat.name) : isCocinaCat(cat.name);
        if (!belongsToWorld) return;
        if (!isGlobalSearch && !isHighlightMode && tabDef && !tabDef.match(cat.name)) return;

        cat.products.forEach((p) => {
          if (isHighlightMode && !isStarItem(p)) return;
          if (!matchesMood(p, cat.name, activeMood)) return;
          if (query) {
            const hay = `${p.name} ${p.description || ""} ${cat.name}`.toLowerCase();
            if (!hay.includes(query)) return;
          }
          entries.push({ ...p, catName: cat.name });
        });
      });

      if (isHighlightMode) {
        entries.sort((a, b) => {
          const rank = (x) => (isHouseAnchor(x) ? 0 : isSharingAnchor(x) ? 1 : 2);
          return rank(a) - rank(b);
        });
      }

      if (!entries.length) {
        countEl.textContent = "0 coincidencias";
        listEl.innerHTML = `
          <div style="padding-block:48px;text-align:center;">
            <p class="copy">No encontramos resultados con "${esc(query)}" en ${activeWorld === "barra" ? "Barra" : "Cocina"}.</p>
            <button type="button" id="reset-carta-filters" class="btn btn-outline btn-sm" style="margin-top:16px;">Mostrar todo</button>
          </div>`;
        document.getElementById("reset-carta-filters")?.addEventListener("click", () => {
          query = "";
          activeMood = "all";
          showAllSearch = false;
          if (searchEl) searchEl.value = "";
          syncClearBtn();
          activeSubTab = activeWorld === "barra" ? "destacados-barra" : "entradas";
          renderSubTabs();
          renderMoods();
          renderStandardItems();
        });
        return;
      }

      const labelMap = {
        "destacados-barra": "Selección de barra",
        entradas: "Entradas & Picoteos",
        tablas: "Tablas & Masa Cervecera",
      };
      const headingText = isGlobalSearch
        ? query
          ? `Resultados para "${query}"`
          : MOODS.find((m) => m.id === activeMood)?.label || "Selección"
        : labelMap[activeSubTab] || tabDef?.label || "Selección";

      const isCapped = entries.length > 60 && !showAllSearch;
      const shown = isCapped ? entries.slice(0, 60) : entries;
      countEl.textContent = `${entries.length} ${entries.length === 1 ? "opción" : "opciones"} en ${activeWorld === "barra" ? "Barra" : "Cocina"}`;

      listEl.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:1px solid var(--hairline-strong);padding-bottom:10px;margin-bottom:14px;">
          <h2 class="title-serif" style="color:var(--gold-ink);">${esc(headingText)}</h2>
          <span class="meta-line tabular-nums">${entries.length}</span>
        </div>
        <div class="menu-ledger-grid">
          ${shown
            .map((item) => {
              const star = isStarItem(item);
              const badge = isHouseAnchor(item)
                ? `<span class="star-badge">Firma</span>`
                : isSharingAnchor(item)
                  ? `<span class="star-badge">Compartir</span>`
                  : star
                    ? `<span class="star-badge">Firma</span>`
                    : "";
              return `
          <article class="menu-entry ${star ? "is-star" : ""}">
            <div>
              <div class="menu-entry-head">
                <div>
                  <span class="menu-entry-cat">${esc(item.catName)}</span>
                  <h3 class="menu-entry-title">${esc(item.name)}${badge}</h3>
                </div>
                <span class="price-figure">${CLP(item.price)}</span>
              </div>
              ${item.description ? `<p class="meta-line" style="margin:6px 0 0;">${esc(item.description)}</p>` : ""}
            </div>
          </article>`;
            })
            .join("")}
        </div>
        ${isCapped ? `<div style="text-align:center;margin-top:24px;"><button type="button" id="carta-show-all" class="btn btn-outline btn-sm">Ver todas (${entries.length} opciones)</button></div>` : ""}`;

      document.getElementById("carta-show-all")?.addEventListener("click", () => {
        showAllSearch = true;
        renderStandardItems();
      });
      refreshMotion();
    }

    function switchWorld(nextWorld) {
      activeWorld = nextWorld;
      query = "";
      showAllSearch = false;
      if (searchEl) searchEl.value = "";
      syncClearBtn();
      activeMood = "all";
      renderWorldTabs();
      if (activeWorld === "templo") {
        stdControls.hidden = true;
        listEl.hidden = true;
        temploSection.hidden = false;
        temploCtrl.render();
        temploCtrl.refreshFades();
        history.replaceState(null, "", "#templo");
      } else {
        temploSection.hidden = true;
        stdControls.hidden = false;
        listEl.hidden = false;
        activeSubTab = activeWorld === "barra" ? "destacados-barra" : "entradas";
        renderSubTabs();
        renderMoods();
        renderStandardItems();
        if (window.location.hash === "#templo") history.replaceState(null, "", window.location.pathname);
      }
    }

    worldBtns.forEach((b) => b.addEventListener("click", () => switchWorld(b.dataset.world)));
    wireTablistKeys(worldTablist, (btn) => switchWorld(btn.dataset.world));
    wireTablistKeys(tabsEl, (tabBtn) => {
      activeSubTab = tabBtn.dataset.group;
      showAllSearch = false;
      renderSubTabs();
      renderStandardItems();
    });

    searchEl?.addEventListener("input", (e) => {
      query = e.target.value.trim().toLowerCase();
      showAllSearch = false;
      temploCtrl.resetPage();
      syncClearBtn();
      if (activeWorld === "templo") temploCtrl.render();
      else renderStandardItems();
    });

    clearSearchBtn?.addEventListener("click", () => {
      if (searchEl) searchEl.value = "";
      query = "";
      showAllSearch = false;
      temploCtrl.resetPage();
      syncClearBtn();
      if (activeWorld === "templo") temploCtrl.render();
      else renderStandardItems();
      searchEl?.focus();
    });

    switchWorld(activeWorld);
  }

  // Standalone El Templo del Pisco Page Controller (/templo-del-pisco.html)
  async function initTemploStandalone() {
    const root = document.getElementById("templo-standalone");
    if (!root) return;

    const searchEl = document.getElementById("templo-search");
    const clearSearchBtn = document.getElementById("templo-search-clear");
    const countEl = document.getElementById("pisco-count");
    let query = "";

    const syncClearBtn = () => {
      if (clearSearchBtn) clearSearchBtn.hidden = !query;
    };

    const temploCtrl = createTemploController({
      temploSection: root,
      originWrap: document.getElementById("filter-origin"),
      styleWrap: document.getElementById("filter-style"),
      rotateBtn: document.getElementById("templo-rotate"),
      piscoGrid: document.getElementById("pisco-live-grid"),
      piscoCount: countEl,
      piscoPager: document.getElementById("pisco-pager"),
      countEl: null,
      getQuery: () => query,
    });

    const data = await loadFudoMenu((liveData) => {
      temploCtrl.setData(liveData);
      temploCtrl.render();
    });
    if (data?.categories) {
      temploCtrl.setData(data);
      temploCtrl.render();
    }

    searchEl?.addEventListener("input", (e) => {
      query = e.target.value.trim().toLowerCase();
      temploCtrl.resetPage();
      syncClearBtn();
      temploCtrl.render();
    });

    clearSearchBtn?.addEventListener("click", () => {
      if (searchEl) searchEl.value = "";
      query = "";
      temploCtrl.resetPage();
      syncClearBtn();
      temploCtrl.render();
      searchEl?.focus();
    });
  }

  // 9. Cartelera Tonight Highlighter + "Solo esta noche" Toggle
  function initCarteleraTools() {
    const { day, mondayOpenEnabled } = getSantiagoTime();
    const tonightTextEl = document.getElementById("cartelera-today-line");
    const btnAll = document.getElementById("filter-all-nights");
    const btnTonight = document.getElementById("filter-tonight-only");
    const emptyEl = document.getElementById("cartelera-empty-tonight");
    const cards = Array.from(document.querySelectorAll("[data-weekday-card]"));

    const dayLabels = {
      1: mondayOpenEnabled ? "Hoy Lunes · Maldición Gitana (18:00–00:00)" : "Lunes cerrado hasta 27 dic · Lunes 28 dic apertura Maldición Gitana (18:00–00:00)",
      2: "Hoy Martes · Noche de Chicas (18:00–00:00) + Astrochela 1er martes del mes (excepto ene y feb)",
      3: "Hoy Miércoles · Miércoles de Toby (18:00–00:30)",
      4: "Hoy Jueves · After Office (18:00–01:30)",
      5: "Hoy Viernes · Promos de barra 19:00–23:00 y La Terapia® desde las 21:00 (noche exclusiva mujeres)",
      6: "Hoy Sábado · Copa y Mesa (19:00–03:00)",
      0: mondayOpenEnabled ? "Domingo cerrado · Volvemos el Lunes 18:00" : "Domingo cerrado · Volvemos el Martes 18:00",
    };

    if (tonightTextEl) {
      tonightTextEl.textContent = dayLabels[day] || "";
    }

    cards.forEach((row) => {
      if (Number(row.dataset.weekdayCard) === day) {
        row.classList.add("is-today");
        const tag = row.querySelector("[data-today-badge]");
        if (tag) tag.hidden = false;
      }
    });

    function applyFilter(tonightOnly) {
      if (btnAll) btnAll.setAttribute("aria-pressed", String(!tonightOnly));
      if (btnTonight) btnTonight.setAttribute("aria-pressed", String(tonightOnly));

      let visibleCount = 0;
      cards.forEach((row) => {
        const cardDay = Number(row.dataset.weekdayCard);
        const isOpenDay = cardDay === day && !(day === 1 && !mondayOpenEnabled);
        const show = !tonightOnly || isOpenDay;
        row.hidden = !show;
        if (show) visibleCount++;
      });

      if (emptyEl) {
        emptyEl.hidden = !tonightOnly || visibleCount > 0;
      }
    }

    btnAll?.addEventListener("click", () => applyFilter(false));
    btnTonight?.addEventListener("click", () => applyFilter(true));
  }

  // 10. La Terapia WhatsApp Form (Accessible validation)
  function initTerapiaBuilder() {
    const form = document.getElementById("terapia-wa-form");
    if (!form) return;
    const feedback = document.getElementById("terapia-wa-feedback");

    const fields = [
      { id: "t-nombre", label: "tu nombre" },
      { id: "t-fecha", label: "el viernes en que quieren venir" },
      { id: "t-cantidad", label: "cuántas son en la mesa" },
      { id: "t-motivo", label: "el motivo de la salida" },
    ];

    fields.forEach(({ id }) => {
      const el = document.getElementById(id);
      el?.addEventListener("input", () => {
        if (el.value.trim()) {
          el.classList.remove("is-invalid");
          el.removeAttribute("aria-invalid");
        }
        const stillMissing = fields.some((f) => !(document.getElementById(f.id)?.value || "").trim());
        if (!stillMissing && feedback) {
          feedback.hidden = true;
          feedback.textContent = "";
        }
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const missing = [];
      let firstInvalid = null;

      fields.forEach(({ id, label }) => {
        const el = document.getElementById(id);
        const val = (el?.value || "").trim();
        if (!val) {
          missing.push(label);
          el?.classList.add("is-invalid");
          el?.setAttribute("aria-invalid", "true");
          if (!firstInvalid) firstInvalid = el;
        } else {
          el?.classList.remove("is-invalid");
          el?.removeAttribute("aria-invalid");
        }
      });

      if (missing.length) {
        if (feedback) {
          const listText =
            missing.length === 1
              ? missing[0]
              : `${missing.slice(0, -1).join(", ")} y ${missing[missing.length - 1]}`;
          feedback.textContent = `Completa ${listText} para enviar tu solicitud por WhatsApp.`;
          feedback.hidden = false;
        }
        firstInvalid?.focus();
        return;
      }

      if (feedback) {
        feedback.hidden = true;
        feedback.textContent = "";
      }

      const nombre = document.getElementById("t-nombre").value.trim();
      const fecha = document.getElementById("t-fecha").value.trim();
      const cantidad = document.getElementById("t-cantidad").value.trim();
      const motivo = document.getElementById("t-motivo").value.trim();
      const msg = `Hola, soy ${nombre}. Quiero reservar en La Terapia® para el viernes ${fecha}; somos ${cantidad} (motivo: ${motivo}).`;
      window.open(`https://wa.me/56985209456?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
    });
  }

  // 11. Today's Highlighted Promo (Auto-sync with Santiago Weekday)
  function initTodayPromo() {
    const slot = document.getElementById("today-promo-badge");
    if (!slot) return;
    const { day, mondayOpenEnabled } = getSantiagoTime();
    const map = {
      1: mondayOpenEnabled ? "Hoy Lunes: Maldición Gitana · 2 Piscolas $8.900 · 2 Spritz $12.900" : "Lunes Cerrado · Desde 28 dic: Maldición Gitana",
      2: "Hoy Martes de Chicas · 2 Spritz $12.900 · Copa Espumante 19–21h $2.500",
      3: "Hoy Miércoles de Toby · 2 Piscolas $8.900 · 2 Schop $9.900 · Ferchetto 800cc $9.900",
      4: "Hoy Jueves After Office · 2 Sours $8.900 · 3 Piscolas $12.900",
      5: "Hoy Viernes · Promos barra 19–23h (3 Heineken $12.900) · La Terapia® desde las 21:00 (solo mujeres)",
      6: "Hoy Sábado · Copa y Mesa · 2 Cócteles Autor $14.900 · Tabla Mar + Undurraga $44.900",
      0: mondayOpenEnabled ? "Domingo Cerrado · Nos vemos el Lunes desde las 18:00" : "Domingo Cerrado · Nos vemos el Martes desde las 18:00",
    };
    slot.textContent = map[day] || "";
  }

  document.addEventListener("DOMContentLoaded", () => {
    initMobileDrawer();
    initStatusBadge();
    initTodayScheduleHighlight();
    setInterval(() => {
      initStatusBadge();
      initTodayScheduleHighlight();
    }, 60000);
    initA11y();
    initCopyAddress();
    initHomePiscoRotation();
    initCartaUnificada();
    initTemploStandalone();
    initCarteleraTools();
    initTerapiaBuilder();
    initTodayPromo();
    initMotion();
  });
})();
