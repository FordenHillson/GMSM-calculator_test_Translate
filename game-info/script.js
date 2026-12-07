(() => {
  "use strict";

  const root = document.documentElement;
  const app = document.getElementById("app");
  const navBack = document.getElementById("nav-back");
  const navTitle = document.getElementById("nav-title");
  const nf = new Intl.NumberFormat("en-US");
  let catalog = null;
  let routeRevision = 0;
  let routeRequest = null;
  let catalogRequest = null;
  let hexaModeSwitch = null;
  let secondaryWeaponGradeSwitch = null;
  let runeRequirementsSwitch = null;
  let starforceRequirementsSwitch = null;
  let cleanupSecondaryWeaponMobile = () => {};
  let updateHexaModeIndicator = () => {};
  let cleanupTableRules = () => {};
  let cleanupHyperStatNumbers = () => {};
  let cleanupFlameNumbers = () => {};

  const mainSiteUrl = () => "../";
  const currentPageId = () => new URL(location.href).searchParams.get("page") || "";

  async function fetchJson(path, signal) {
    const r = await fetch(path, { cache: "no-store", signal });
    if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
    return r.json();
  }

  function esc(v) {
    return String(v ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function setRoute(pageId, replace = false) {
    const u = new URL(location.href);
    pageId ? u.searchParams.set("page", pageId) : u.searchParams.delete("page");
    u.searchParams.delete("core");
    u.searchParams.delete("view");
    u.searchParams.delete("from");
    if (pageId !== "secondary-weapon") u.searchParams.delete("grade");
    if (pageId !== "helos-seal") {
      u.searchParams.delete("floor");
      u.searchParams.delete("range");
    }
    if (pageId !== "rune-requirements") u.searchParams.delete("type");
    if (pageId !== "starforce-requirements") u.searchParams.delete("cost");
    if (pageId !== "hyper-stat-requirements") u.searchParams.delete("stat");
    if (pageId !== "flame-expectations") {
      u.searchParams.delete("ability");
      u.searchParams.delete("goal");
    }
    history[replace ? "replaceState" : "pushState"]({}, "", u);
    renderRoute();
  }

  function setNav(pageTitle = "") {
    const detail = Boolean(pageTitle);
    const fromMenu = detail && currentPageId() === "pet-food" && new URL(location.href).searchParams.get("from") === "menu";
    navTitle.textContent = detail ? pageTitle : "Maybe-Useful Info";
    document.getElementById("nav-back-label").textContent = detail && !fromMenu ? "Info Home" : "Main Menu";
    const current = navTitle.parentElement;
    detail ? current.setAttribute("aria-current", "page") : current.removeAttribute("aria-current");
    navBack.onclick = detail && !fromMenu ? () => setRoute("") : () => { location.href = mainSiteUrl(); };
    const analyticsPage = detail ? currentPageId() : root.classList.contains("is-info-home") ? "home" : "";
    window.GMSMAnalytics?.viewInfo(analyticsPage, detail ? pageTitle : "Maybe-Useful Info", new URL(location.href).searchParams.get("view"));
  }

  const fmt = v => v == null ? "—" : nf.format(v);

  function syncPageStyles() {
    const glass = window.GMSMGlass;
    app.querySelectorAll(".glass-panel,.info-row,.hero-compact,.data-section,.note-panel,.hexa-title-card,.hexa-body-card,.hexa-mode-control,.hexa-mode-indicator,.hieros-table-frame,.hieros-stat-card,.hieros-hint,.genesis-info-total-card,.genesis-info-attack-total,.pet-food-summary-card").forEach(surface => {
      if (surface.classList.contains("requirements-panel")) return;
      glass.decorate(surface, ".app-status-badge");
      surface.classList.add("site-card");
      const role = surface.matches(".info-row") ? (surface.disabled ? "static" : "entry") : "info";
      glass.setCardRole(surface, role);
    });
    app.querySelectorAll(".hero-compact").forEach(heading => {
      heading.classList.add("site-content-heading");
      heading.dataset.headingLayout = heading.querySelector(".hero-surface-content") ? "compact" : "intro";
    });
    for (const [selector, shared] of [[".hero-surface-content", "site-heading-content"], [".hero-copy", "site-heading-copy"], [".hero-actions", "site-heading-actions"], [".eyebrow", "site-heading-kicker"]]) {
      app.querySelectorAll(selector).forEach(node => node.classList.add(shared));
    }
    app.querySelectorAll(".genesis-info-table,.constellation-table,.hieros-table,.hexa-table").forEach(node => node.classList.add("site-data-table"));
    app.querySelectorAll(".genesis-info-card-heading h3,.hieros-lookup-heading h3,.hieros-data h3,.pet-food-settings-title,.pet-food-panel-heading h3,.pet-food-price-reference > .liquid-surface-content > h3,.secondary-weapon-heading h3").forEach(node => node.classList.add("site-section-title"));
    app.querySelectorAll(".genesis-info-total dl,.hieros-stats").forEach(node => node.classList.add("site-stat-grid"));
    // Shared emphasis belongs to numeric content, not explanatory or unlocked-state cells.
    app.querySelectorAll(".hexa-level-row .hexa-current,.hexa-level-row .hexa-cumulative,.constellation-table tbody td,.pet-food-table tbody td,.data-row .data-cell:not(.data-level):not(.data-unlock),.genesis-info-table tbody td:not(:has(.genesis-info-material)),.genesis-info-table tfoot td:last-child,.genesis-info-total dd > span,.genesis-info-attack-total strong,.hieros-force-value,.hexa-table tfoot .hexa-total").forEach(node => node.classList.add("site-table-number"));
    app.querySelectorAll(".hieros-stat-card > .liquid-surface-content,.genesis-info-total dd").forEach(node => node.classList.add("site-stat-content"));
    app.querySelectorAll(".hieros-stats dd,.genesis-info-total dd").forEach(node => node.classList.add("site-stat-value"));
    app.querySelectorAll(".hexa-scroll,.hieros-scroll").forEach(node => node.classList.add("site-table-scroll"));
    app.querySelectorAll(".hexa-scroll-hint,.hieros-scroll-hint").forEach(node => {
      node.classList.add("site-scroll-hint");
      node.dataset.scrollAt = node.matches(".hexa-scroll-hint") || node.closest(".hieros-star") ? "wide" : "phone";
      node.setAttribute("data-export-exclude", "");
    });
    app.querySelectorAll(".genesis-info-alchemy-table tbody tr:last-child > *").forEach(cell => cell.classList.add("site-table-rule-block"));
    app.querySelectorAll(".action-btn").forEach(button => glass.decorateAction(button));
    glass.decorateControls(app);
    window.GMSMToolShell.spacing(app);
    app.querySelectorAll(".hexa-info-content,.secondary-weapon-content").forEach(content => window.GMSMToolShell.spacing(content));
    cleanupTableRules();
    cleanupTableRules = window.GMSMToolShell.tableRules(app);
  }

  function derivedRows(levels) {
    return levels.map((level, index) => {
      const next = levels[index + 1] || null;
      const prev = levels[index - 1] || null;
      const coin = Number(level.upgradeCostAmount0 || 0) * Number(level.slotCount || 0);
      const unlock = [];

      if (index === 0) {
        unlock.push(`${level.slotCount} slot(s)`);
        unlock.push(`${level.presetCount} preset(s)`);
      } else {
        if (Number(level.slotCount) > Number(prev.slotCount)) unlock.push(`Slot ${level.slotCount}`);
        if (Number(level.presetCount) > Number(prev.presetCount)) unlock.push(`Preset ${level.presetCount}`);
      }

      return {
        ...level,
        expToNext: next ? Number(next.needPoint) - Number(level.needPoint) : null,
        characterCoinPerPray: coin,
        unlockText: unlock.length ? unlock.join(" ") : "—",
        unlockParts: unlock,
        hasUnlock: unlock.length > 0
      };
    });
  }

  const infoBadgeStorageKey = item => `gmsm-info-badge-seen-v1:${item.id}`;
  function unreadInfoBadge(item) {
    if (!item.badge?.version || !["new", "update"].includes(item.badge.type)) return false;
    try { return localStorage.getItem(infoBadgeStorageKey(item)) !== item.badge.version; }
    catch (_) { return true; }
  }
  function markInfoBadgeAsRead(item) {
    if (!item.badge?.version) return;
    try { localStorage.setItem(infoBadgeStorageKey(item), item.badge.version); } catch (_) {}
  }

  function renderHome() {
    app.setAttribute("aria-busy", "false");
    root.classList.remove("is-info-home", "is-genesis-info-page", "is-light-sanctum-page", "is-hexa-page", "is-constellation-page", "is-hieros-page", "is-pet-food-page", "is-secondary-weapon-page", "is-starforce-requirements-page", "is-hyper-stat-requirements-page", "is-flame-expectations-page");
    root.classList.add("is-info-home");
    setNav("");
    document.title = "Maybe-Useful Info | MapleStory M Maybe-Useful Tools";
    const renderEntry = item => {
      const ready = item.status === "ready";
      const unread = ready && unreadInfoBadge(item);
      const badge = unread ? `<span class="app-status-badge app-status-badge-${item.badge.type}">${item.badge.type === "update" ? "UPDATE" : "NEW"}</span>` : "";
      return `<button class="info-row site-entry site-menu-entry${unread ? " site-menu-entry-has-badge" : ""}" type="button" data-page="${esc(item.id)}" ${ready ? "" : "disabled"}><span class="site-entry-icon${item.iconStyle === "transparent" ? " site-entry-icon-transparent" : ""}" aria-hidden="true"><img src="${esc(item.icon)}" alt="" loading="lazy" decoding="async"></span><span class="site-entry-copy"><span class="site-entry-title">${esc(item.title)}</span></span>${badge}</button>`;
    };
    const categories = catalog.categories || [{ id: "growth", title: "Growth & Enhancement" }];
    const groups = categories.map(category => {
      const items = catalog.items.filter(item => (item.category || "growth") === category.id);
      if (!items.length) return "";
      return `<section class="site-home-category" aria-labelledby="info-category-${esc(category.id)}"><div id="info-category-${esc(category.id)}" class="home-menu-category" role="heading" aria-level="2"><span>${esc(category.title)}</span><small>${items.length}</small></div><div class="info-list site-menu-grid">${items.map(renderEntry).join("")}</div></section>`;
    }).join("");

    app.innerHTML = `<section class="glass-panel hero-compact"><div class="info-home-heading"><span class="site-entry-icon info-home-icon" aria-hidden="true"><img src="${esc(catalog.icon)}" alt="" decoding="async"></span><div class="info-home-heading-copy"><div class="eyebrow">MapleStory M · Data Library</div><h2>${esc(catalog.title)}</h2></div></div></section>${groups}`;
    syncPageStyles();
    app.querySelectorAll("[data-page]:not(:disabled)").forEach(b => b.addEventListener("click", () => setRoute(b.dataset.page)));
  }

  function renderDataRows(rows) {
    return rows.map(r => `<div role="row" class="data-row ${r.hasUnlock ? "is-milestone site-table-rule-fill" : ""}"><div role="rowheader" class="data-cell data-level">Lv.${r.level}</div><div role="cell" class="data-cell">${fmt(r.expToNext)}</div><div role="cell" class="data-cell">${fmt(r.needPoint)}</div><div role="cell" class="data-cell">${fmt(r.characterCoinPerPray)}</div><div role="cell" class="data-cell data-unlock">${r.hasUnlock ? `<span class="unlock-mark"><span class="unlock-copy">${r.unlockParts.map(part => `<span class="unlock-part">${esc(part)}</span>`).join(" ")}</span></span>` : "—"}</div></div>`).join("");
  }

  function glassLayers() {
    return `<div class="liquid_glass-cover" aria-hidden="true"></div><div class="liquid_glass-sharp" aria-hidden="true"></div><div class="liquid_glass-reflect" aria-hidden="true"></div>`;
  }

  function showLoadError(label, retry) {
    app.setAttribute("aria-busy", "false");
    app.innerHTML = `<div class="glass-panel error-box"><p>${esc(label)} failed to load. Check your connection and try again.</p><button class="action-btn retry-btn" type="button" data-retry="${retry}">Reload</button></div>`;
    syncPageStyles();
  }

  async function renderLightSanctum(item, revision, controller) {
    root.classList.add("is-light-sanctum-page");
    setNav(item.title);
    document.title = `${item.title} | Maybe-Useful Info`;
    app.innerHTML = `<div class="glass-panel loading">Loading data…</div>`;
    syncPageStyles();
    app.setAttribute("aria-busy", "true");

    try {
      const data = await fetchJson(item.data, controller.signal);
      if (revision !== routeRevision || controller.signal.aborted) return;
      const rows = derivedRows(Array.isArray(data.levels) ? data.levels : []);
      if (!rows.length) throw new Error("Level data not found");

      app.innerHTML = `<section class="hero-compact liquid-surface-card glass-surface">${glassLayers()}<div class="liquid-surface-content hero-surface-content"><div class="hero-copy"><div class="eyebrow">Growth · Light Sanctum</div><h2>${esc(data.title)}</h2></div><div class="hero-actions"><button id="save-table-image" class="action-btn site-important-action" type="button">Save Image</button></div></div></section><section class="data-section glass-surface">${glassLayers()}<div class="liquid-surface-content site-table-frame-content"><div class="site-table-hover site-table-rules" role="table" aria-label="Light Sanctum Prayer EXP Table"><div class="data-header" role="row"><div role="columnheader">Level</div><div role="columnheader"><span class="header-phrase">Required</span><span class="header-phrase">EXP</span></div><div role="columnheader">Total EXP</div><div role="columnheader">Stigma Crystal</div><div role="columnheader">Unlocks</div></div>${renderDataRows(rows)}</div></div></section><section class="note-panel site-note-compact-mobile liquid-surface-card glass-surface">${glassLayers()}<div class="liquid-surface-content note-surface-content"><p class="note-only"><span class="note-detail site-note-detail">${esc(window.GMSMToolShell.dataNote(data.verificationNotice, data.gameVersion))}</span></p></div></section>`;
      app.querySelector(".note-panel").classList.add("site-tool-version");
      syncPageStyles();
      app.setAttribute("aria-busy", "false");
    } catch (e) {
      if (revision !== routeRevision || controller.signal.aborted) return;
      console.error("Failed to load data", e);
      showLoadError("Data", "page");
    }
  }

  async function renderConstellation(item, revision, controller) {
    root.classList.add("is-constellation-page");
    setNav(item.title);
    document.title = `${item.title} | Maybe-Useful Info`;
    app.innerHTML = `<div class="glass-panel loading">Loading data…</div>`;
    syncPageStyles();
    app.setAttribute("aria-busy", "true");
    try {
      const data = await fetchJson(item.data, controller.signal);
      if (revision !== routeRevision || controller.signal.aborted) return;
      const steps = data.steps;
      if (!Array.isArray(steps) || !steps.length || steps[0].from !== 0 ||
          steps.at(-1).to !== 30 || steps.some((step, index) =>
            ![step.from, step.to, step.cost].every(Number.isSafeInteger) ||
            step.from < 0 || step.to <= step.from || step.cost < 1 ||
            (index > 0 && step.from !== steps[index - 1].to) ||
            (step.basis === "unlock" ? step.from !== 0 || step.to !== 1 :
              step.basis === "level" ? step.to !== step.from + 1 :
                step.basis !== "per-level" || step.from === 0))) {
        throw new Error("Constellation core requirement data is incomplete");
      }
      let cumulative = 0;
      const rows = steps.map((step, index) => {
        const range = step.basis === "per-level";
        const transition = step.basis === "level" && step.to % 10 === 0;
        // Include opening Lv.1, then every upgrade through the row's target level.
        cumulative += step.cost * (step.to - step.from);
        return `<tr class="constellation-row${range ? " constellation-range site-table-rule-fill-row" : ""}${transition ? " constellation-transition" : ""}"><th id="constellation-step-${index}" scope="row" headers="constellation-levels"><span class="constellation-upgrade-group"><span class="constellation-start">${step.from === 0 ? "Unlock" : `Lv.${step.from}`}</span><span class="constellation-arrow" aria-hidden="true">${range ? "～" : "→"}</span><span class="constellation-target">Lv.${step.to}</span></span></th><td class="constellation-cost" headers="constellation-step-${index} constellation-material constellation-current"><span class="constellation-cost-value">${fmt(step.cost)}</span></td><td class="constellation-cumulative" headers="constellation-step-${index} constellation-material constellation-cumulative">${fmt(cumulative)}</td></tr>`;
      }).join("");
      app.innerHTML = `<section class="hero-compact glass-surface">${glassLayers()}<div class="liquid-surface-content hero-surface-content"><div class="hero-copy"><div class="eyebrow">Growth · Constellation Core</div><h2>${esc(data.title)}</h2></div><div class="hero-actions"><button id="save-table-image" class="action-btn site-important-action" type="button">Save Image</button></div></div></section><section class="data-section glass-surface"><div class="liquid-surface-content site-table-frame-content"><table class="constellation-table site-table-hover site-table-rules" aria-label="${esc(data.title)}" aria-describedby="constellation-table-note"><colgroup><col class="constellation-upgrade-column"></colgroup><colgroup span="2"></colgroup><thead><tr class="constellation-material-row"><th id="constellation-levels" scope="col" rowspan="2">Level Range</th><th id="constellation-material" scope="colgroup" colspan="2">${esc(data.material)}</th></tr><tr class="constellation-demand-row"><th id="constellation-current" class="site-table-rule-join-start" scope="col" headers="constellation-material">Per Level</th><th id="constellation-cumulative" scope="col" headers="constellation-material" aria-label="Cumulative up to the target level, including unlock cost">Total</th></tr></thead><tbody>${rows}</tbody></table></div></section><section class="note-panel site-tool-version site-note-left site-note-compact-mobile glass-surface">${glassLayers()}<div class="liquid-surface-content note-surface-content"><p id="constellation-table-note" class="note-only">${esc(window.GMSMToolShell.dataNote(data.notice, data.gameVersion))}</p></div></section>`;
      syncPageStyles();
      app.setAttribute("aria-busy", "false");
    } catch (e) {
      if (revision !== routeRevision || controller.signal.aborted) return;
      console.error("Failed to load constellation core requirements", e);
      showLoadError("Constellation core requirements", "page");
    }
  }

  async function renderHieros(item, revision, controller) {
    root.classList.add("is-hieros-page");
    setNav(item.title);
    document.title = `${item.title} | Maybe-Useful Info`;
    app.innerHTML = `<div class="glass-panel loading">Loading data…</div>`;
    syncPageStyles();
    app.setAttribute("aria-busy", "true");
    try {
      const data = await fetchJson(item.data, controller.signal);
      if (revision !== routeRevision || controller.signal.aborted) return;
      const fields = ["starForce", "arcaneForce", "authenticForce"];
      const levels = data.levels;
      if (!Array.isArray(levels) || levels.length !== 500 || levels.some((level, index) =>
        level.floor !== index + 1 || fields.some(field => !Number.isSafeInteger(level[field]) || level[field] < 0))) {
        throw new Error("Hieros floor data is incomplete");
      }
      // Each ability has its own change points; merge independently without estimates.
      const bands = Object.fromEntries(fields.map(field => {
        const segments = [];
        levels.forEach(level => {
          const previous = segments.at(-1);
          if (previous && previous.value === level[field]) previous.to = level.floor;
          else segments.push({ from: level.floor, to: level.floor, value: level[field] });
        });
        return [field, segments];
      }));
      const params = new URL(location.href).searchParams;
      const initialFloor = Number(params.get("floor"));
      let selectedFloor = Number.isInteger(initialFloor) && initialFloor >= 1 && initialFloor <= 500 ? initialFloor : 1;
      app.innerHTML = `<section class="hero-compact glass-surface">${glassLayers()}<div class="liquid-surface-content hero-surface-content"><div class="hero-copy"><div class="eyebrow">Growth · Hieros's Seal</div><h2>${esc(data.title)}</h2></div><div class="hero-actions"><button id="save-table-image" class="action-btn site-important-action" type="button" data-export-title="${esc(data.title)}" data-export-filename="${esc(data.title)}_1-500F">Save Image</button></div></div></section>
        <section class="data-section hieros-lookup glass-surface">${glassLayers()}<div class="liquid-surface-content hieros-lookup-content"><div class="hieros-lookup-heading"><h3>Floor <span id="hieros-current-floor"></span></h3><form id="hieros-lookup-form" class="simulator-settings-surface" data-export-exclude><label class="site-value-control" for="hieros-floor-input"><span class="hieros-floor-label">Floor</span><input id="hieros-floor-input" class="site-field" type="number" min="1" max="500" step="1" required inputmode="numeric" value="${selectedFloor}"></label><button class="action-btn site-important-action" type="submit">Look up</button></form></div><dl class="hieros-stats" aria-live="polite" aria-atomic="true">${fields.map((field, index) => { const label = ["Equipment Star Force", "Arcane Power", "Authentic Power"][index]; return `<div class="hieros-stat-card site-summary-card" data-ability="${field}"><dt title="${label}"><span class="hieros-ability-icon" aria-hidden="true"><img src="assets/hieros-force-icons.png" alt="" width="77" height="26"></span><span class="site-sr-only">${label}</span></dt><dd id="hieros-${field}"></dd></div>`; }).join("")}</dl><div class="hieros-hint site-summary-card"><p id="hieros-next-change"></p></div></div></section>
        <div class="hieros-tables-layout"><section class="data-section hieros-data hieros-star glass-surface">${glassLayers()}<div class="liquid-surface-content"><div class="hieros-table-toolbar"><h3><span class="hieros-section-letter" aria-hidden="true">A</span>Recommended Equipment Star Force</h3><p id="hieros-star-scroll-hint" class="hieros-scroll-hint" data-export-exclude>Swipe sideways to view two Star Force tables at a time.</p></div><div class="hieros-scroll hieros-star-scroll site-table-paged-scroll" role="region" tabindex="0" aria-label="Section A Star Force tables; on mobile swipe to view two full tables at a time"><div id="hieros-star-tables" class="hieros-ability-grid site-table-pages"></div></div></div></section>
        <div class="hieros-secondary-region"><p class="hieros-scroll-hint" data-export-exclude>Swipe sideways to view a full Arcane or Authentic Power table.</p><div class="hieros-scroll hieros-secondary-scroll site-table-paged-scroll" role="region" tabindex="0" aria-label="Sections B and C Arcane and Authentic Power tables; on mobile swipe to view one full set at a time"><div class="hieros-secondary-grid site-table-pages"><section class="data-section hieros-data hieros-arcane glass-surface site-table-page">${glassLayers()}<div class="liquid-surface-content"><div class="hieros-table-toolbar"><h3><span class="hieros-section-letter" aria-hidden="true">B</span>Recommended Arcane Power</h3></div><div id="hieros-arcane-table" class="hieros-ability-grid"></div></div></section><section class="data-section hieros-data hieros-authentic glass-surface site-table-page">${glassLayers()}<div class="liquid-surface-content"><div class="hieros-table-toolbar"><h3><span class="hieros-section-letter" aria-hidden="true">C</span>Recommended Authentic Power</h3></div><div id="hieros-authentic-table" class="hieros-ability-grid"></div></div></section></div></div>
        <section class="note-panel site-tool-version site-note-left site-note-compact-mobile hieros-source-note glass-surface">${glassLayers()}<div class="liquid-surface-content"><p id="hieros-table-note"><span class="note-detail">${esc(window.GMSMToolShell.dataNote(data.notice, data.gameVersion))}</span></p></div></section></div></div>`;
      const input = app.querySelector("#hieros-floor-input");
      const labels = { starForce: "Star Force", arcaneForce: "Arcane Power", authenticForce: "Authentic Power" };
      const floorLabel = band => band.from === band.to ? String(band.from) : `${band.from}～${band.to}`;
      function abilityTable(field, segments) {
        const rows = segments.map(band => {
          const active = selectedFloor >= band.from && selectedFloor <= band.to;
          return `<tr class="hieros-row${active ? " is-selected" : ""}" data-from="${band.from}" data-to="${band.to}"><th scope="row"${active ? ' aria-current="true"' : ""}>${floorLabel(band)}</th><td class="hieros-force-value">${fmt(band.value)}</td></tr>`;
        }).join("");
        return `<div class="hieros-table-frame glass-surface">${glassLayers()}<div class="liquid-surface-content site-table-frame-content"><table class="hieros-table site-table-hover site-table-rules" data-ability="${field}" aria-label="Recommended ${labels[field]}, floors ${segments[0].from} to ${segments.at(-1).to}" aria-describedby="hieros-table-note"><caption>Floors ${segments[0].from}–${segments.at(-1).to}</caption><colgroup><col class="hieros-floor-column"><col></colgroup><thead><tr><th scope="col">Floors</th><th scope="col">${labels[field]}</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
      }
      function abilityColumns(field, segments, count, target) {
        const baseRows = Math.floor(segments.length / count);
        const extraRows = segments.length % count;
        let offset = 0;
        const columns = Array.from({ length: count }, (_, index) => {
          const size = baseRows + (index < extraRows ? 1 : 0);
          const table = abilityTable(field, segments.slice(offset, offset + size));
          offset += size;
          return table;
        });
        if (field === "starForce") {
          const pages = [];
          for (let index = 0; index < columns.length; index += 2) {
            pages.push(`<div class="hieros-star-page site-table-page site-table-page-grid" role="group" aria-label="Star Force tables ${index + 1} to ${Math.min(index + 2, columns.length)}">${columns.slice(index, index + 2).join("")}</div>`);
          }
          target.innerHTML = pages.join("");
        } else {
          target.innerHTML = columns.join("");
        }
        target.dataset.columns = count;
        target.style.setProperty("--hieros-columns", count);
      }
      function updateView() {
        const level = levels[selectedFloor - 1];
        const nextChange = Math.min(...fields.map(field => bands[field].find(band => band.from <= selectedFloor && band.to >= selectedFloor).to + 1));
        input.value = String(selectedFloor);
        app.querySelector("#hieros-current-floor").textContent = selectedFloor;
        fields.forEach(field => { app.querySelector(`#hieros-${field}`).textContent = fmt(level[field]); });
        app.querySelector("#hieros-next-change").innerHTML = nextChange <= 500
          ? `<span>Next stat change</span><strong>Floor ${fmt(nextChange)}</strong>`
          : "No further stat changes within floors 1–500.";
        abilityColumns("starForce", bands.starForce, Math.ceil(bands.starForce.length / 25), app.querySelector("#hieros-star-tables"));
        abilityColumns("arcaneForce", bands.arcaneForce, 1, app.querySelector("#hieros-arcane-table"));
        abilityColumns("authenticForce", bands.authenticForce, 1, app.querySelector("#hieros-authentic-table"));
        const url = new URL(location.href);
        url.searchParams.set("floor", selectedFloor);
        url.searchParams.delete("range");
        history.replaceState({}, "", url);
        syncPageStyles();
      }
      app.querySelector("#hieros-lookup-form").addEventListener("submit", event => {
        event.preventDefault();
        const floor = Number(input.value);
        if (!input.reportValidity() || !Number.isInteger(floor) || floor < 1 || floor > 500) return;
        selectedFloor = floor;
        updateView();
      });
      updateView();
      app.setAttribute("aria-busy", "false");
    } catch (e) {
      if (revision !== routeRevision || controller.signal.aborted) return;
      console.error("Failed to load Hieros data", e);
      showLoadError("Hieros data", "page");
    }
  }

  const hexaMaterials = [
    { id: "sol", label: "Energy" },
    { id: "fragments", label: "Fragment" }
  ];

  const hexaModes = [
    { id: "current", label: "Per Level" },
    { id: "cumulative", label: "Cumulative" },
    { id: "combined", label: "Combined" }
  ];
  const hexaModeKey = "msm-game-info-hexa-mode";
  const hexaColumns = mode => mode === "combined" ? ["current", "cumulative"] : [mode];

  function savedHexaMode() {
    try {
      const saved = localStorage.getItem(hexaModeKey);
      if (hexaModes.some(mode => mode.id === saved)) return saved;
    } catch (_) {}
    return "combined";
  }

  function cleanupHexaModeControl() {
    hexaModeSwitch?.destroy();
    hexaModeSwitch = null;
    updateHexaModeIndicator = () => {};
  }

  function mountHexaModeControl() {
    cleanupHexaModeControl();
    const nav = app.querySelector(".hexa-mode-control");
    hexaModeSwitch = window.GMSMViewSwitch.mount(nav, { indicator: nav.querySelector(".hexa-mode-indicator") });
    updateHexaModeIndicator = () => hexaModeSwitch?.refresh();
  }

  function hexaRows(types, mode) {
    const columns = hexaColumns(mode);
    const totals = types.map(() => ({ sol: 0, fragments: 0 }));
    return Array.from({ length: 30 }, (_, index) => {
      const level = index + 1;
      const cells = types.map((type, family) => {
        hexaMaterials.forEach(material => { totals[family][material.id] += type[material.id][level]; });
        const costs = hexaMaterials.map(material => columns.map(column => {
          const resource = material.id;
          const value = column === "current" ? type[resource][level] : totals[family][resource];
          const group = `hexa-${type.id}-${resource}`;
          const columnHeader = mode === "combined" ? ` ${group}-${column}` : "";
          const divider = column === columns[0] && resource === "fragments" ? " hexa-material-divider" : "";
          const edge = resource === "sol" && column === columns[0] ? " site-table-rule-start" : resource === "fragments" && column === columns.at(-1) ? " site-table-rule-end" : "";
          return `<td class="hexa-${column}${divider}${edge}" data-core="${esc(type.id)}" data-resource="${resource}" headers="hexa-lv-${level} hexa-${type.id} ${group}${columnHeader}"><span class="hexa-cost-value">${fmt(value)}</span></td>`;
        }).join("")).join("");
        return `<td class="hexa-gap site-table-hover-gap" aria-hidden="true" role="presentation"></td>` + (type.id === "skill" && level === 1
          ? `<td colspan="${columns.length * 2}" class="hexa-unlocked site-table-rule-start site-table-rule-end" data-core="skill" headers="hexa-lv-1 hexa-skill">Unlocked at job advancement</td>`
          : costs);
      }).join("");
      return `<tr class="hexa-level-row ${level % 10 === 0 ? "is-milestone" : ""}"><th id="hexa-lv-${level}" scope="row" class="data-level site-table-rule-start site-table-rule-end">Lv.${level}</th>${cells}</tr>`;
    }).join("");
  }

  function hexaTable(types, mode) {
    const columns = hexaColumns(mode);
    const combined = mode === "combined";
    const span = columns.length * 2;
    const titleCard = title => `<div class="hexa-title-card glass-surface">${glassLayers()}<div class="liquid-surface-content">${esc(title)}</div></div>`;
    const gap = `<th class="hexa-gap site-table-hover-gap" aria-hidden="true" role="presentation"></th>`;
    const titles = `<div class="hexa-family-headings" aria-hidden="true"><span></span>${types.map(type => titleCard(type.title)).join("")}</div>`;
    const headers = types.map(type => `${gap}<th id="hexa-${type.id}" scope="colgroup" colspan="${span}"><span class="site-sr-only">${esc(type.title)}</span></th>`).join("");
    const bodySurfaces = Array.from({ length: 5 }, () => `<div class="hexa-body-card glass-surface">${glassLayers()}</div>`).join("");
    const materialHeaders = types.map(type => `<th class="hexa-gap site-table-hover-gap" rowspan="${combined ? 2 : 1}" aria-hidden="true" role="presentation"></th>` + hexaMaterials.map(material => `<th id="hexa-${type.id}-${material.id}" scope="${combined ? "colgroup" : "col"}" colspan="${columns.length}" class="${material.id === "fragments" ? "hexa-material-divider site-table-rule-end" : "site-table-rule-start"}" headers="hexa-${type.id}">${esc(material.label)}</th>`).join("")).join("");
    const demandHeaders = types.map(type => hexaMaterials.map(material => columns.map(column => {
      const group = `hexa-${type.id}-${material.id}`;
      const divider = column === columns[0] && material.id === "fragments" ? "hexa-material-divider" : "";
      const edge = material.id === "sol" && column === columns[0] ? " site-table-rule-start" : material.id === "fragments" && column === columns.at(-1) ? " site-table-rule-end" : "";
      const label = hexaModes.find(mode => mode.id === column).label;
      return `<th id="${group}-${column}" scope="col" class="hexa-${column} ${divider}${edge}" headers="hexa-${type.id} ${group}"><span class="hexa-cost-value">${label}</span></th>`;
    }).join("")).join("")).join("");
    const label = hexaModes.find(option => option.id === mode).label;
    const totals = combined ? "" : types.map(type => `<td class="hexa-gap site-table-hover-gap" aria-hidden="true" role="presentation"></td>` + hexaMaterials.map(material => {
      const group = `hexa-${type.id}-${material.id}`;
      const total = type[material.id].reduce((sum, value) => sum + value, 0);
      return columns.map(column => {
        const divider = material.id === "fragments" && column === columns[0] ? " hexa-material-divider" : "";
        const edge = material.id === "sol" && column === columns[0] ? " site-table-rule-start" : material.id === "fragments" && column === columns.at(-1) ? " site-table-rule-end" : "";
        return `<td class="hexa-total hexa-${column}${divider}${edge}" data-core="${type.id}" data-resource="${material.id}" headers="hexa-total-label hexa-${type.id} ${group}"><span class="hexa-cost-value">${fmt(total)}</span></td>`;
      }).join("");
    }).join("")).join("");
    return `<div class="hexa-body-surfaces" aria-hidden="true">${bodySurfaces}</div>${titles}<table class="hexa-table site-table-hover site-table-hover-segmented site-table-rules site-table-framed" aria-label="6th Job core requirements table, ${label}" aria-describedby="hexa-table-note"><colgroup><col class="hexa-level-column"></colgroup>${types.map(() => `<colgroup><col class="hexa-gap-column"></colgroup><colgroup span="${span}"></colgroup>`).join("")}<thead><tr class="hexa-family-row"><th scope="col"><span class="hexa-family-label">Level</span></th>${headers}</tr><tr class="hexa-material-row site-table-rule-fill-row"><th scope="col" rowspan="${combined ? 2 : 1}" class="hexa-level-heading site-table-rule-block"><div class="hexa-level-label">Level</div></th>${materialHeaders}</tr>${combined ? `<tr class="hexa-demand-row site-table-rule-fill-row">${demandHeaders}</tr>` : ""}</thead><tbody>${hexaRows(types, mode)}</tbody>${combined ? "" : `<tfoot><tr class="site-table-rule-fill-row"><th id="hexa-total-label" scope="row" class="site-table-rule-start site-table-rule-end">Total</th>${totals}</tr></tfoot>`}</table>`;
  }

  function hexaMobileTable(types, mode) {
    const columns = hexaColumns(mode);
    const combined = mode === "combined";
    const modeLabel = hexaModes.find(option => option.id === mode).label;
    const frame = table => `<div class="hexa-body-card glass-surface">${glassLayers()}<div class="liquid-surface-content site-table-frame-content">${table}</div></div>`;
    const levelRows = Array.from({ length: 30 }, (_, index) => `<tr class="hexa-level-row ${(index + 1) % 10 === 0 ? "is-milestone" : ""}"><th scope="row" class="data-level">Lv.${index + 1}</th></tr>`).join("");
    const levels = `<div class="hexa-mobile-levels"><span aria-hidden="true"></span>${frame(`<table class="hexa-mobile-table hexa-mobile-level-table site-data-table site-table-rules site-table-framed" aria-label="Fixed level column"><thead><tr><th scope="col">Level</th></tr></thead><tbody>${levelRows}</tbody>${combined ? "" : '<tfoot><tr class="site-table-rule-fill-row"><th scope="row">Total</th></tr></tfoot>'}</table>`)}</div>`;
    const core = type => {
      const prefix = `hexa-mobile-${type.id}`;
      const totals = { sol: 0, fragments: 0 };
      const materialHeaders = hexaMaterials.map(material => `<th id="${prefix}-${material.id}" scope="${combined ? "colgroup" : "col"}" colspan="${columns.length}">${esc(material.label)}</th>`).join("");
      const demandHeaders = hexaMaterials.map(material => columns.map(column => `<th id="${prefix}-${material.id}-${column}" scope="col" headers="${prefix}-${material.id}">${hexaModes.find(option => option.id === column).label}</th>`).join("")).join("");
      const rows = Array.from({ length: 30 }, (_, index) => {
        const level = index + 1;
        hexaMaterials.forEach(material => { totals[material.id] += type[material.id][level]; });
        const cells = type.id === "skill" && level === 1
          ? `<td class="hexa-mobile-unlocked" colspan="${columns.length * 2}" aria-label="Lv.1 Unlocked at job advancement">Unlocked at job advancement</td>`
          : hexaMaterials.map(material => columns.map(column => {
              const value = column === "current" ? type[material.id][level] : totals[material.id];
              const label = hexaModes.find(option => option.id === column).label;
              return `<td class="hexa-${column}" headers="${prefix}-${material.id}${combined ? ` ${prefix}-${material.id}-${column}` : ""}" aria-label="Lv.${level} ${esc(material.label)} ${label} ${fmt(value)}">${fmt(value)}</td>`;
            }).join("")).join("");
        return `<tr class="hexa-level-row" aria-label="Lv.${level}">${cells}</tr>`;
      }).join("");
      const totalRow = combined ? "" : `<tfoot><tr class="site-table-rule-fill-row">${hexaMaterials.map(material => `<td headers="${prefix}-${material.id}" aria-label="${esc(material.label)} total ${fmt(totals[material.id])}">${fmt(totals[material.id])}</td>`).join("")}</tr></tfoot>`;
      return `<div class="hexa-mobile-core"><div class="hexa-title-card glass-surface">${glassLayers()}<div class="liquid-surface-content">${esc(type.title)}</div></div>${frame(`<table class="hexa-mobile-table site-data-table site-table-hover site-table-rules site-table-framed" aria-label="${esc(type.title)}, ${modeLabel}" aria-describedby="hexa-table-note"><thead><tr class="hexa-material-row site-table-rule-fill-row">${materialHeaders}</tr>${combined ? `<tr class="hexa-demand-row site-table-rule-fill-row">${demandHeaders}</tr>` : ""}</thead><tbody>${rows}</tbody>${totalRow}</table>`)}</div>`;
    };
    const pairs = [types.slice(0, 2), types.slice(2, 4)].map(pair => `<div class="site-table-page site-table-page-grid" role="group" aria-label="${pair.map(type => esc(type.title)).join(", ")}">${pair.map(core).join("")}</div>`).join("");
    return `${levels}<div class="hexa-mobile-scroll site-table-scroll site-table-paged-scroll" tabindex="0" role="region" aria-label="Core requirements; swipe sideways to view two cores at a time"><div class="site-table-pages">${pairs}</div></div>`;
  }

  async function renderHexa(item, revision, controller) {
    root.classList.add("is-hexa-page");
    setNav(item.title);
    document.title = `${item.title} | Maybe-Useful Info`;
    app.innerHTML = `<div class="glass-panel loading">Loading data…</div>`;
    syncPageStyles();
    app.setAttribute("aria-busy", "true");
    try {
      const data = await fetchJson(item.data, controller.signal);
      if (revision !== routeRevision || controller.signal.aborted) return;
      const ids = ["skill", "mastery", "enhance", "common"];
      if (!Array.isArray(data.types) || data.types.length !== ids.length ||
          ids.some(id => !data.types.some(type => type.id === id &&
            [type.sol, type.fragments].every(values => Array.isArray(values) && values.length === 31 &&
              values[0] === 0 && values.every(value => Number.isSafeInteger(value) && value >= 0))))) {
        throw new Error("Core requirement data is incomplete");
      }
      const types = ids.map(id => data.types.find(type => type.id === id));
      const mode = savedHexaMode();
      root.dataset.hexaMode = mode;
      const controls = hexaModes.map(option => `<button id="hexa-mode-${option.id}" type="button" role="tab" class="hexa-mode-button site-interaction-exempt ${option.id === mode ? "is-active" : ""}" data-hexa-mode="${option.id}" aria-selected="${option.id === mode}" tabindex="${option.id === mode ? 0 : -1}" aria-controls="hexa-matrix hexa-mobile-matrix">${option.label}</button>`).join("");
      app.innerHTML = `<div class="hexa-view-toolbar" data-export-exclude><div class="hexa-mode-control" role="tablist" aria-label="View mode"><span class="hexa-mode-indicator site-summary-card" aria-hidden="true"></span>${controls}</div><p class="hexa-scroll-hint"><span class="hexa-desktop-hint">Scroll the table sideways to view all four core types.</span><span class="hexa-mobile-hint">Levels stay fixed; swipe to view two cores at a time.</span></p></div><div class="hexa-info-content site-tool-flow"><section class="hero-compact glass-surface">${glassLayers()}<div class="liquid-surface-content hero-surface-content"><div class="hero-copy"><div class="eyebrow">Growth · HEXA Matrix</div><h2>${esc(data.title)}</h2></div><div class="hero-actions"><button id="save-table-image" class="action-btn site-important-action" type="button" data-export-title="${esc(data.title)}">Save Image</button></div></div></section><section class="data-section requirements-panel"><div class="hexa-scroll hexa-desktop-scroll" tabindex="0" aria-label="6th Job core requirements table, scrollable sideways"><div id="hexa-matrix" class="hexa-matrix" data-mode="${mode}" role="tabpanel" aria-labelledby="hexa-mode-${mode}">${hexaTable(types, mode)}</div></div><div id="hexa-mobile-matrix" class="hexa-mobile-matrix site-table-paged-layout" data-mode="${mode}" role="tabpanel" aria-labelledby="hexa-mode-${mode}" data-export-exclude>${hexaMobileTable(types, mode)}</div></section><section class="note-panel site-tool-version site-note-left site-note-compact-mobile glass-surface">${glassLayers()}<div class="liquid-surface-content note-surface-content"><p id="hexa-table-note" class="note-only">Common cores are not released yet; KMSM requirements are used for now.<br class="site-note-mobile-break"><span class="site-note-version-inline">${esc(window.GMSMToolShell.dataNote("", data.source.gameVersion))}</span></p></div></section></div>`;
      function mountMobilePairs(pairIndex = 0) {
        const mobileScroll = app.querySelector(".hexa-mobile-scroll");
        mobileScroll.scrollLeft = pairIndex * Math.max(0, mobileScroll.scrollWidth - mobileScroll.clientWidth);
        mobileScroll.addEventListener("keydown", event => {
          if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
          event.preventDefault();
          const left = ["ArrowLeft", "Home"].includes(event.key) ? 0 : mobileScroll.scrollWidth - mobileScroll.clientWidth;
          mobileScroll.scrollTo({ left, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        });
      }
      app.querySelector(".hexa-mode-control").addEventListener("click", event => {
        const button = event.target.closest("[data-hexa-mode]");
        const selected = hexaModes.find(option => option.id === button?.dataset.hexaMode);
        const matrix = app.querySelector(".hexa-matrix");
        if (!selected || matrix.dataset.mode === selected.id) return;
        const scroll = app.querySelector(".hexa-scroll");
        const fraction = scroll.scrollLeft / Math.max(1, scroll.scrollWidth - scroll.clientWidth);
        const mobileScroll = app.querySelector(".hexa-mobile-scroll");
        const pairIndex = mobileScroll.scrollLeft > (mobileScroll.scrollWidth - mobileScroll.clientWidth) / 2 ? 1 : 0;
        root.dataset.hexaMode = selected.id;
        matrix.dataset.mode = selected.id;
        matrix.setAttribute("aria-labelledby", button.id);
        matrix.innerHTML = hexaTable(types, selected.id);
        const mobileMatrix = app.querySelector(".hexa-mobile-matrix");
        mobileMatrix.dataset.mode = selected.id;
        mobileMatrix.setAttribute("aria-labelledby", button.id);
        mobileMatrix.innerHTML = hexaMobileTable(types, selected.id);
        app.querySelectorAll("[data-hexa-mode]").forEach(control => {
          control.setAttribute("aria-selected", String(control === button));
          control.classList.toggle("is-active", control === button);
          control.tabIndex = control === button ? 0 : -1;
        });
        try { localStorage.setItem(hexaModeKey, selected.id); } catch (_) {}
        syncPageStyles();
        updateHexaModeIndicator();
        scroll.scrollLeft = fraction * Math.max(0, scroll.scrollWidth - scroll.clientWidth);
        mountMobilePairs(pairIndex);
      });
      if (new URL(location.href).searchParams.has("core")) {
        const url = new URL(location.href);
        url.searchParams.delete("core");
        history.replaceState({}, "", url);
      }
      syncPageStyles();
      mountHexaModeControl();
      mountMobilePairs();
      app.setAttribute("aria-busy", "false");
    } catch (e) {
      if (revision !== routeRevision || controller.signal.aborted) return;
      console.error("Failed to load core requirements", e);
      showLoadError("Core requirements", "page");
    }
  }

  async function renderGenesis(item, revision, controller) {
    root.classList.add("is-genesis-info-page");
    setNav(item.title);
    document.title = `${item.title} | Maybe-Useful Info`;
    app.innerHTML = `<div class="glass-panel loading">Loading data…</div>`;
    syncPageStyles();
    app.setAttribute("aria-busy", "true");
    try {
      const data = await fetchJson(item.data, controller.signal);
      if (revision !== routeRevision || controller.signal.aborted) return;
      const { stages, alchemy, stone, assets } = data;
      if (!Array.isArray(stages) || !stages.length || stages.some(s => !Number.isSafeInteger(s.traces) || s.traces < 0) ||
          stages.reduce((sum, s) => sum + s.traces, 0) !== data.totalTraces ||
          !Array.isArray(alchemy.requirements) || alchemy.requirements.length !== 30 || alchemy.requirements.some((r, i) => r.level !== i + 1 || ![r.attack, r.material, r.mesos].every(n => Number.isSafeInteger(n) && n > 0) || !Number.isFinite(r.damage) || r.damage < 0 || !Number.isFinite(r.rate) || r.rate <= 0 || r.rate > 100) || !Number.isSafeInteger(stone.afterimagesPerStone) || stone.afterimagesPerStone <= 0) {
        throw new Error("Genesis requirement data is incomplete");
      }
      const material = (src, name, amount) => `<span class="genesis-info-material"><img src="${esc(src)}" alt=""><span>${esc(name)}<b>× ${fmt(amount)}</b></span></span>`;
      let cumulative = 0;
      const rows = stages.map(stage => {
        cumulative += stage.traces;
        const quest = esc(stage.name);
        return `<tr class="genesis-info-row"><th scope="row" title="${esc(stage.name)}" aria-label="${esc(stage.phase)}, ${esc(stage.name)}"><span class="genesis-info-stage"><span class="genesis-info-phase">${esc(stage.phase)}</span><span class="genesis-info-quest">${quest}</span></span></th><td>${fmt(stage.traces)}</td><td>${fmt(cumulative)}</td></tr>`;
      }).join("");
      const requirements = alchemy.requirements;
      const alchemyRows = requirements.map(r => `<tr class="genesis-info-row"><th scope="row">Stage ${r.level}</th><td>${material(r.level === 1 ? assets.stone : assets.afterimage, r.level === 1 ? "Alchemy Stone" : "Afterimage", r.material)}</td><td>${r.rate}%</td><td>${fmt(r.attack)}</td><td>${r.damage}%</td></tr>`).join("");
      app.innerHTML = `<section class="hero-compact glass-surface">${glassLayers()}<div class="liquid-surface-content hero-surface-content"><div class="hero-copy"><div class="eyebrow">Growth · Genesis</div><h2>${esc(data.title)}</h2></div><div class="hero-actions"><button id="save-table-image" class="action-btn site-important-action" type="button" data-export-title="${esc(data.title)}">Save Image</button></div></div></section>
        <div class="genesis-info-grid">
          <section class="data-section genesis-info-liberation"><div class="genesis-info-card-content site-table-frame-content"><header class="genesis-info-card-heading"><div><h3>Liberation Requirements by Stage</h3><p>Traces of Darkness</p></div></header><table class="genesis-info-table site-table-hover site-table-rules" aria-label="Liberation Requirements by Stage"><colgroup><col style="width:52%"><col><col></colgroup><thead><tr><th scope="col">Stage</th><th scope="col">This Stage</th><th scope="col">Cumulative</th></tr></thead><tbody>${rows}</tbody><tfoot><tr class="site-table-rule-fill-row"><th scope="row">Full Liberation</th><td></td><td>${fmt(data.totalTraces)}</td></tr></tfoot></table></div></section>
          <section class="data-section genesis-info-alchemy"><div class="genesis-info-card-content site-table-frame-content"><header class="genesis-info-card-heading"><div><h3>Genesis Re-Alchemy Requirements</h3><p>Stages 1–30 · 500M Mesos per attempt</p></div></header><table class="genesis-info-table genesis-info-alchemy-table site-table-hover site-table-rules" aria-label="Genesis Re-Alchemy Requirements"><thead><tr><th scope="col">Stage</th><th scope="col">Required Material</th><th scope="col">Success Rate</th><th scope="col">Cumulative<br>PHY / MAG ATT</th><th scope="col">Cumulative<br>PHY / MAG DMG%</th></tr></thead><tbody>${alchemyRows}</tbody></table></div></section>
          <section class="data-section genesis-info-stone"><div class="genesis-info-card-content site-table-frame-content"><header class="genesis-info-card-heading"><div><h3>Genesis Alchemy Stone Requirements</h3><p>Exchange cost per stone</p></div></header><div class="genesis-info-exchange">${material(assets.afterimage, "Afterimage of Darkness", stone.afterimagesPerStone)}<span class="genesis-info-exchange-arrow" aria-label="exchanges for">→</span>${material(assets.stone, "Genesis Alchemy Stone", 1)}</div></div></section>
        </div><section class="note-panel site-tool-version site-note-left site-note-compact-mobile glass-surface">${glassLayers()}<div class="liquid-surface-content"><p>${esc(window.GMSMToolShell.dataNote(data.notice, data.source.gameVersion))}</p></div></section>`;
      syncPageStyles();
      app.setAttribute("aria-busy", "false");
    } catch (e) {
      if (revision !== routeRevision || controller.signal.aborted) return;
      console.error("Failed to load Genesis requirements", e);
      showLoadError("Genesis requirements", "page");
    }
  }

  async function renderPetFood(item, revision, controller) {
    const initialView = "table";
    if(new URL(location.href).searchParams.get("view")==="calculator"){const target=new URL("../calc-pet-food/",document.baseURI);if(target.protocol==="file:")target.pathname+="index.html";location.replace(target.href);return;}
    const initialTitle = initialView === "calculator" ? "Pet Food Calculator" : item.title;
    root.classList.add("is-pet-food-page");
    root.dataset.petFoodView = initialView;
    setNav(initialTitle);
    document.title = `${initialTitle} | Maybe-Useful Info`;
    app.innerHTML = `<div class="glass-panel loading">Loading data…</div>`;
    syncPageStyles();
    app.setAttribute("aria-busy", "true");
    try {
      const data = await fetchJson(item.data, controller.signal);
      if (revision !== routeRevision || controller.signal.aborted) return;
      if (!Array.isArray(data.levels) || !data.levels.length ||
          !Number.isSafeInteger(data.food?.experience) || data.food.experience <= 0) throw new Error("Pet level data not found");
      const packSizes = data.food.packSizes;
      if (!Array.isArray(packSizes) || packSizes.length !== 2 || packSizes.some(size => !Number.isSafeInteger(size) || size <= 0)) throw new Error("Pet food bundle data is incomplete");
      const splitAt = Math.ceil(data.levels.length / 2);
      const segments = [data.levels.slice(0, splitAt), data.levels.slice(splitAt)].filter(levels => levels.length);
      const tables = segments.map((levels, index) => {
        const segmentLabel = `Lv.${levels[0].fromLevel}～${levels[levels.length - 1].toLevel}`;
        const rows = levels.map(level => `<tr class="pet-food-row${[30, 40, 50].includes(level.toLevel) ? " pet-food-milestone site-table-rule-fill-row" : ""}"><th scope="row">Lv.${fmt(level.fromLevel)} → ${fmt(level.toLevel)}</th><td>${fmt(level.experience)}</td><td>${fmt(level.cumulativeExperience)}</td><td>${fmt(level.foodEquivalent)}</td><td>${fmt(level.cumulativeFoodEquivalent)}</td></tr>`).join("");
        const totalRow = index === segments.length - 1 ? `<tfoot><tr class="site-table-rule-fill-row"><th scope="row">Total</th><td colspan="2">${fmt(data.totalExperience)}</td><td colspan="2">${fmt(data.totalFoodEquivalent)}</td></tr></tfoot>` : "";
        return `<div class="pet-food-segment site-table-page">
          <table class="pet-food-table site-data-table site-table-hover site-table-rules site-table-framed"><caption class="site-sr-only">${esc(segmentLabel)} EXP and food requirements; cumulative values count from Lv.1 to each row's target level.</caption><colgroup><col class="pet-food-level-column"><col class="pet-food-exp-current-column"><col class="pet-food-exp-total-column"><col class="pet-food-food-current-column"><col class="pet-food-food-total-column"></colgroup>
            <thead><tr><th scope="col" rowspan="2">Level Range</th><th scope="colgroup" colspan="2">EXP</th><th scope="colgroup" colspan="2">Food (pcs)</th></tr><tr><th scope="col">This Level</th><th scope="col">Cumulative</th><th scope="col">This Level</th><th scope="col">Cumulative</th></tr></thead>
            <tbody>${rows}</tbody>${totalRow}
          </table></div>`;
      }).join("");
      app.innerHTML = `<nav class="pet-food-links site-view-switch" aria-label="Pet food features" data-export-exclude><a class="site-view-tab is-active" aria-current="page" href="?page=pet-food">Requirement Table</a><a class="site-view-tab "  href="../calc-pet-food/">Calculator</a></nav>
        <section class="hero-compact glass-surface">${glassLayers()}<div class="liquid-surface-content hero-surface-content"><div class="hero-copy"><div class="eyebrow">Growth · Pet Food</div><h2 id="pet-food-page-title">${esc(data.title)}</h2></div><div class="hero-actions"><button id="save-table-image" class="action-btn site-important-action" type="button">Save Image</button></div></div></section>
        <div id="pet-food-panel-table" class="pet-food-view-panel site-tool-flow" role="tabpanel" aria-labelledby="pet-food-tab-table">
          <section class="pet-food-summary site-stat-grid" aria-label="Total requirements Lv.1 to Lv.50">
            <div class="pet-food-summary-card glass-surface">${glassLayers()}<div class="liquid-surface-content site-stat-content"><h3>Total EXP Required</h3><div class="site-stat-value">${fmt(data.totalExperience)}</div></div></div>
            <div class="pet-food-summary-card glass-surface">${glassLayers()}<div class="liquid-surface-content site-stat-content site-stat-value" aria-label="Total food required; each ${esc(data.food.name)} gives ${fmt(data.food.experience)} EXP"><img src="${esc(data.food.icon)}" alt="${esc(data.food.name)}"><span>${fmt(data.totalFoodEquivalent)} pcs</span></div></div>
          </section>
          <section class="data-section glass-surface">${glassLayers()}<div class="liquid-surface-content site-table-frame-content">
            <p class="site-scroll-hint" data-scroll-at="wide" data-export-exclude>Swipe sideways to see all columns</p>
            <div class="site-table-scroll pet-food-scroll site-table-paged-scroll" tabindex="0" role="region" aria-label="Pet food requirement table; swipe to view one full section at a time">
              <div class="pet-food-pages site-table-pages">${tables}</div>
            </div>
          </div></section>
        </div>
        <section class="note-panel site-tool-version site-note-left site-note-compact-mobile glass-surface">${glassLayers()}<div class="liquid-surface-content"><p>Game version ${esc(data.gameVersion)}</p></div></section>`;
      syncPageStyles();
      // Measure the displayed strings once per font load. Both segments use the same column widths.
      const fitColumns = () => {
        if (revision !== routeRevision || controller.signal.aborted) return;
        const table = app.querySelector(".pet-food-table");
        if (!table || table.closest(".pet-food-view-panel")?.hidden) return;
        const probe = document.createElement("span");
        probe.className = "pet-food-size-probe";
        probe.setAttribute("aria-hidden", "true");
        probe.style.fontFamily = getComputedStyle(table).fontFamily;
        table.parentElement.append(probe);
        try {
          const room = 4 * (parseFloat(getComputedStyle(root).getPropertyValue("--site-space-field")) || 8);
          const measure = text => {
            probe.textContent = text;
            return Math.ceil(probe.getBoundingClientRect().width);
          };
          const shell = app.closest(".shell");
          const columns = [
            ["level", data.levels.map(level => `Lv.${fmt(level.fromLevel)} → ${fmt(level.toLevel)}`), "Level Range"],
            ["exp-current", data.levels.map(level => fmt(level.experience)), "This Level"],
            ["exp-total", data.levels.map(level => fmt(level.cumulativeExperience)), "Cumulative"],
            ["food-current", data.levels.map(level => fmt(level.foodEquivalent)), "This Level"],
            ["food-total", data.levels.map(level => fmt(level.cumulativeFoodEquivalent)), "Cumulative"]
          ];
          const widths = columns.map(([name, values, heading]) => {
            const width = Math.max(...values.map(measure)) + room;
            // Short numeric columns must also fit their two-character heading.
            return [name, Math.max(width, measure(heading) + 8)];
          });
          const totalWidth = widths.reduce((total, [, width]) => total + width, 0);
          for (const [name, width] of widths) {
            shell.style.setProperty(`--pet-food-${name}-width`, width + "px");
            // Mobile scales the same content-based proportions into one visible segment.
            shell.style.setProperty(`--pet-food-${name}-share`, (width / totalWidth * 100) + "%");
          }
        } finally {
          probe.remove();
        }
      };
      app.querySelector('#save-table-image').dataset.exportTitle=data.title;
      app.querySelector('#save-table-image').dataset.exportFilename=data.title+'_Lv1-50';
      fitColumns();document.fonts?.ready.then(fitColumns);app.setAttribute('aria-busy','false');
    } catch (e) {
      if (revision !== routeRevision || controller.signal.aborted) return;
      console.error("Failed to load pet food data", e);
      showLoadError("Pet food data", "page");
    }
  }

  async function renderSecondaryWeapon(item, revision, controller) {
    root.classList.add("is-secondary-weapon-page");
    setNav(item.title);
    document.title = `${item.title} | Maybe-Useful Info`;
    app.innerHTML = `<div class="glass-panel loading">Loading data…</div>`;
    syncPageStyles();
    app.setAttribute("aria-busy", "true");
    try {
      const data = await fetchJson(item.data, controller.signal);
      if (revision !== routeRevision || controller.signal.aborted) return;
      const abilityKeys = ["physicalAttack", "magicAttack", "bossAttackPercent", "finalDamagePercent"];
      if (data.costBasis !== "per-attempt" || data.abilityBasis !== "alchemy-added-total-excluding-item-base" ||
          !Array.isArray(data.grades) || !data.grades.length ||
          data.grades.some(grade => !Number.isInteger(grade.maxLevel) || grade.maxLevel < 1 ||
            !Array.isArray(grade.levels) || grade.levels.length !== grade.maxLevel ||
            grade.levels.some((row, index) => row.level !== index + 1 ||
              row.fromLevel !== (index === 0 ? null : index) ||
              ![row.materialCount, row.mesos].every(value => Number.isSafeInteger(value) && value >= 0) ||
              !Number.isFinite(row.successRatePercent) || row.successRatePercent <= 0 || row.successRatePercent > 100 ||
              abilityKeys.some(key => !Number.isFinite(row[key]) || row[key] < 0 ||
                !Number.isFinite(row.increase?.[key]) || row.increase[key] < 0)))) {
        throw new Error("Secondary weapon refinement data is incomplete");
      }
      const image = (src, className = "") => src ? `<img class="${esc(className)}" src="${esc(src)}" alt="" decoding="async">` : "";
      const gradeText = grade => `<span class="secondary-weapon-grade" data-grade="${esc(grade.id)}">${esc(grade.name)}</span>`;
      const range = row => `${row.level === 1 ? "First conversion" : `Lv.${row.fromLevel}`} → Lv.${row.level}`;
      const columns = [
        { key: "physicalAttack", label: "Physical ATT" },
        { key: "magicAttack", label: "Magic ATT" },
        { key: "bossAttackPercent", label: "Boss Damage", percent: true },
        { key: "finalDamagePercent", label: "Final Damage", percent: true },
        { key: "successRatePercent", label: "Success Rate", percent: true },
        { key: "materialCount", label: data.material.name, icon: data.material.icon },
        { key: "mesos", label: "Mesos", icon: data.mesosIcon }
      ];
      const cell = (row, column) => {
        const value = row[column.key] === 0 ? "" : fmt(row[column.key]);
        if (column.percent) {
          return `<span class="site-table-number site-table-number-unit"><span class="site-table-number-value" data-secondary-number="${esc(column.key)}">${value}</span><span class="site-table-number-unit-symbol">${value ? "%" : ""}</span></span>`;
        }
        return `<span class="site-table-number site-table-number-aligned" data-secondary-number="${esc(column.key)}">${value}</span>`;
      };
      const alignNumbers = () => {
        const slots = window.GMSMToolShell.tableNumberSlots(app, "[data-secondary-number]", "data-secondary-number");
        const desktop = app.querySelector(".secondary-weapon-table");
        const tableWidth = desktop?.getBoundingClientRect().width || 0;
        if (tableWidth) root.style.setProperty("--secondary-weapon-table-width", `${Math.ceil(tableWidth)}px`);
        return slots;
      };
      const header = column => `<th scope="col" aria-label="${esc(column.label)}" title="${esc(column.label)}"><span class="secondary-weapon-material-label">${column.icon ? image(column.icon) : esc(column.label)}</span></th>`;
      const rowClass = (row, maxLevel) => `secondary-weapon-row${row.level === 1 || row.level === maxLevel ? " site-table-rule-fill-row" : ""}`;
      const mobileTable = grade => {
        const fixed = `<table class="secondary-weapon-mobile-table site-data-table site-table-rules site-table-framed" aria-label="Fixed refinement range column"><thead><tr><th scope="col">Refinement</th></tr></thead><tbody>${grade.levels.map(row => `<tr class="${rowClass(row, grade.maxLevel)}"><th scope="row" aria-label="${range(row)}">${row.level === 1 ? "First → Lv.1" : range(row)}</th></tr>`).join("")}</tbody></table>`;
        const rows = group => grade.levels.map(row => `<tr class="${rowClass(row, grade.maxLevel)}" aria-label="${range(row)}">${group.map(column => `<td aria-label="Lv.${row.level} ${esc(column.label)} ${fmt(row[column.key])}${column.percent ? "%" : ""}">${cell(row, column)}</td>`).join("")}</tr>`).join("");
        return `${fixed}<div class="secondary-weapon-whole-scroll site-table-scroll site-table-paged-scroll" tabindex="0" role="region" aria-label="Secondary weapon stats and costs; swipe to see all columns"><div class="site-table-pages"></div></div><div class="secondary-weapon-column-probe" aria-hidden="true" inert><table class="secondary-weapon-mobile-table site-data-table site-table-intrinsic"><thead><tr>${columns.map(header).join("")}</tr></thead><tbody>${rows(columns)}</tbody></table></div>`;
      };
      const mountMobilePages = grade => {
        const host = app.querySelector("#secondary-weapon-mobile");
        const scroll = host.querySelector(".secondary-weapon-whole-scroll");
        const pages = scroll.querySelector(".site-table-pages");
        const probe = host.querySelector(".secondary-weapon-column-probe table");
        let frame = 0, disposed = false, signature = "", previousStep = 0;
        const fit = () => {
          frame = 0;
          if (disposed || !host.isConnected) return;
          const slots = alignNumbers();
          if (!scroll.clientWidth) return;
          // Round up intrinsic widths so fractional pixels never clip the last column.
          const widths = [...probe.tHead.rows[0].cells].map(cell => Math.ceil(cell.getBoundingClientRect().width));
          if (widths.some(width => width <= 0)) return;
          const available = Math.floor(Math.min(scroll.clientWidth, scroll.getBoundingClientRect().width));
          if (available <= 0) return;
          const groups = window.GMSMToolShell.columnPages(widths, available, { maxPages: 3 });
          const nextSignature = `${available}:${widths.join(",")}:${JSON.stringify([...slots])}`;
          if (nextSignature === signature) return;
          const previousPage = previousStep ? Math.round(scroll.scrollLeft / previousStep) : 0;
          const previousColumn = Number(pages.children[previousPage]?.dataset.firstColumn || 0);
          signature = nextSignature;
          pages.innerHTML = groups.map(indices => {
            const group = indices.map(index => columns[index]);
            const usedWidth = indices.reduce((sum, index) => sum + widths[index], 0);
            // Pack by minimum content width first, then fill the remaining page width evenly.
            const spare = Math.max(0, available - usedWidth);
            const share = Math.floor(spare / indices.length);
            const remainder = spare % indices.length;
            const colgroup = `<colgroup>${indices.map((index, position) => `<col style="width:${widths[index] + share + (position < remainder ? 1 : 0)}px">`).join("")}</colgroup>`;
            const rows = grade.levels.map(row => `<tr class="${rowClass(row, grade.maxLevel)}" aria-label="${range(row)}">${group.map(column => `<td aria-label="Lv.${row.level} ${esc(column.label)} ${fmt(row[column.key])}${column.percent ? "%" : ""}">${cell(row, column)}</td>`).join("")}</tr>`).join("");
            return `<div class="site-table-page" data-first-column="${indices[0]}" role="group" aria-label="${esc(group.map(column => column.label).join(", "))}"><table class="secondary-weapon-mobile-table site-data-table site-table-hover site-table-rules site-table-framed" style="width:100%" aria-label="${esc(grade.name)} Secondary Weapon ${esc(group.map(column => column.label).join(", "))}" aria-describedby="secondary-weapon-note">${colgroup}<thead><tr>${group.map(header).join("")}</tr></thead><tbody>${rows}</tbody></table></div>`;
          }).join("");
          alignNumbers();
          previousStep = pages.children[0].getBoundingClientRect().width + (parseFloat(getComputedStyle(pages).columnGap) || 0);
          const target = groups.findIndex(indices => indices.includes(previousColumn));
          scroll.scrollLeft = Math.max(0, target) * previousStep;
          syncPageStyles();
        };
        const schedule = () => {
          if (!disposed && !frame) frame = requestAnimationFrame(fit);
        };
        const resize = new ResizeObserver(schedule);
        resize.observe(scroll);
        document.fonts?.ready.then(schedule);
        document.fonts?.addEventListener("loadingdone", schedule);
        fit();
        cleanupSecondaryWeaponMobile = () => {
          disposed = true;
          cancelAnimationFrame(frame);
          resize.disconnect();
          document.fonts?.removeEventListener("loadingdone", schedule);
        };
      };
      app.innerHTML = `<div id="secondary-weapon-grade-switch" class="site-view-switch" style="--site-view-columns:${data.grades.length}" role="tablist" aria-label="Secondary weapon grade" data-export-exclude>
          ${data.grades.map((grade, index) => `<button id="secondary-weapon-tab-${esc(grade.id)}" class="site-view-tab" type="button" role="tab" aria-selected="${index === 0}" aria-controls="secondary-weapon-panel" data-grade="${esc(grade.id)}">${gradeText(grade)}</button>`).join("")}
        </div>
        <section class="hero-compact glass-surface">${glassLayers()}<div class="liquid-surface-content hero-surface-content"><div class="hero-copy"><div class="eyebrow">Growth · Secondary Weapon</div><h2>${esc(data.title)}</h2></div><div class="hero-actions"><button id="save-table-image" class="action-btn site-important-action" type="button">Save Image</button></div></div></section>
        <section id="secondary-weapon-panel" class="data-section glass-surface" role="tabpanel" aria-labelledby="secondary-weapon-tab-${esc(data.grades[0].id)}" tabindex="0">${glassLayers()}<div class="liquid-surface-content site-table-frame-content secondary-weapon-content site-tool-flow">
          <header class="secondary-weapon-heading"><div><h3 id="secondary-weapon-grade-title"></h3><p>Stats are cumulative refinement bonuses and exclude the weapon's base stats.</p></div></header>
          <p id="secondary-weapon-cost-note" class="secondary-weapon-cost-note"></p>
          <p class="site-scroll-hint" data-scroll-at="wide" data-export-exclude><span class="secondary-weapon-desktop-hint">Scroll the table sideways to see all stats and costs.</span><span class="secondary-weapon-mobile-hint">Refinement range stays fixed; swipe to see all columns.</span></p>
          <div class="secondary-weapon-desktop-scroll site-table-scroll" tabindex="0" aria-label="Secondary weapon refinement stats and per-attempt costs, scrollable sideways">
            <table class="secondary-weapon-table site-data-table site-table-intrinsic site-table-hover site-table-rules" aria-describedby="secondary-weapon-note">
              <thead><tr><th scope="col">Refinement</th>${columns.map(header).join("")}</tr></thead><tbody id="secondary-weapon-rows"></tbody>
            </table>
          </div>
          <div id="secondary-weapon-mobile" class="secondary-weapon-mobile-layout site-table-fixed-layout" data-export-exclude></div>
        </div></section>
        <section class="note-panel site-tool-version site-note-left site-note-compact-mobile glass-surface">${glassLayers()}<div class="liquid-surface-content note-surface-content"><p id="secondary-weapon-note" class="note-only">${esc(window.GMSMToolShell.dataNote(data.notice))}<span class="site-version-line">Data version ${esc(data.source.clientBuild.split("_")[0])} · Updated ${esc(data.updatedAt.replaceAll("-", "/"))}</span></p></div></section>`;
      const nav = app.querySelector("#secondary-weapon-grade-switch");
      const selectGrade = (gradeId, updateUrl = true) => {
        const grade = data.grades.find(candidate => candidate.id === gradeId) || data.grades[0];
        nav.querySelectorAll("[role=tab]").forEach(tab => {
          const selected = tab.dataset.grade === grade.id;
          tab.setAttribute("aria-selected", String(selected));
          tab.classList.toggle("is-active", selected);
          tab.tabIndex = selected ? 0 : -1;
        });
        app.querySelector("#secondary-weapon-panel").setAttribute("aria-labelledby", `secondary-weapon-tab-${grade.id}`);
        app.querySelector("#secondary-weapon-grade-title").innerHTML = `${gradeText(grade)} Secondary Weapon · Lv.1–${grade.maxLevel}`;
        app.querySelector("#secondary-weapon-cost-note").textContent = `Lv.1 is the base rate for first conversion and does not apply to all Lv.0 states; Lv.2–${grade.maxLevel} are refined one level at a time. Materials and Mesos are per attempt without cost discounts.`;
        app.querySelector(".secondary-weapon-table").setAttribute("aria-label", `${grade.name} Secondary Weapon refinement stats and per-attempt costs`);
        app.querySelector("#secondary-weapon-rows").innerHTML = grade.levels.map(row => `<tr class="${rowClass(row, grade.maxLevel)}"><th scope="row">${range(row)}</th>${columns.map(column => `<td>${cell(row, column)}</td>`).join("")}</tr>`).join("");
        cleanupSecondaryWeaponMobile();
        app.querySelector("#secondary-weapon-mobile").innerHTML = mobileTable(grade);
        app.querySelector("#save-table-image").dataset.exportTitle = `${data.title} - ${grade.name}`;
        if (updateUrl) {
          const url = new URL(location.href);
          url.searchParams.set("grade", grade.id);
          history.replaceState({}, "", url);
        }
        syncPageStyles();
        mountMobilePages(grade);
        secondaryWeaponGradeSwitch?.refresh();
      };
      nav.addEventListener("click", event => {
        const tab = event.target.closest("[data-grade]");
        if (tab && nav.contains(tab)) selectGrade(tab.dataset.grade);
      });
      selectGrade(new URL(location.href).searchParams.get("grade"), false);
      secondaryWeaponGradeSwitch = window.GMSMViewSwitch.mount(nav);
      app.setAttribute("aria-busy", "false");
    } catch (e) {
      if (revision !== routeRevision || controller.signal.aborted) return;
      console.error("Failed to load secondary weapon refinement data", e);
      showLoadError("Secondary weapon refinement data", "page");
    }
  }


  async function renderRuneRequirements(item, revision, controller) {
    root.classList.add("is-rune-requirements-page");
    setNav(item.title);
    document.title = `${item.title} | Maybe-Useful Info`;
    app.innerHTML = `<div class="glass-panel loading">Loading data…</div>`;
    app.setAttribute("aria-busy", "true");
    try {
      const data = await fetchJson(item.data, controller.signal);
      if (revision !== routeRevision || controller.signal.aborted) return;
      const renderTable = type => {
        const runeType = data.types[type];
        const rows = runeType.rows.map(row => `<tr class="rune-requirement-row"><th scope="row" class="rune-requirement-range">Lv.${fmt(row.from)} → ${fmt(row.to)}</th><td><span class="site-table-number rune-requirement-number">${fmt(row.runes)}</span></td><td><span class="site-table-number rune-requirement-number">${fmt(row.mesos)}</span></td></tr>`).join("");
        const highestLevel = runeType.rows.at(-1)?.to;
        const totalRunes = runeType.rows.reduce((sum, row) => sum + row.runes, 0);
        const totalMesos = runeType.rows.reduce((sum, row) => sum + row.mesos, 0);
        return `<section id="rune-requirements-panel-${type}" class="data-section glass-surface rune-requirement-panel" role="tabpanel" aria-labelledby="rune-requirements-tab-${type}" tabindex="0" ${type === selectedType ? "" : "hidden"}>${glassLayers()}<div class="liquid-surface-content site-table-frame-content"><header class="rune-requirement-heading"><h3 id="rune-requirements-heading-${type}" class="site-section-title">${esc(runeType.title)}</h3><div class="rune-requirement-symbols site-stat-content" role="group" aria-label="${esc(runeType.title)} regions">${runeType.symbols.map(symbol => `<img src="${esc(symbol.icon)}" alt="${esc(symbol.name)}" title="${esc(symbol.name)}" width="28" height="28">`).join("")}</div></header><table class="rune-requirement-table site-data-table site-table-hover site-table-rules site-table-framed" aria-label="${esc(runeType.title)} requirement table"><colgroup><col class="rune-requirement-range-column"><col class="rune-requirement-quantity-column"><col class="rune-requirement-cost-column"></colgroup><thead><tr><th scope="col">Level Range</th><th scope="col">Runes (pcs)</th><th scope="col">Upgrade Cost (Mesos)</th></tr></thead><tbody>${rows}</tbody><tfoot><tr class="site-table-rule-fill-row"><th scope="row" aria-label="Lv.1 to Lv.${fmt(highestLevel)}, total for one rune">Total (per rune)</th><td><span class="site-table-number rune-requirement-number">${fmt(totalRunes)}</span></td><td><span class="site-table-number rune-requirement-number">${fmt(totalMesos)}</span></td></tr></tfoot></table></div></section>`;
      };
      let selectedType = new URL(location.href).searchParams.get("type") === "authentic" ? "authentic" : "arcane";
      app.innerHTML = `<nav id="rune-requirements-switch" class="site-view-switch" role="tablist" aria-label="Rune type" data-export-exclude><button id="rune-requirements-tab-arcane" class="site-view-tab" type="button" role="tab" aria-selected="${selectedType === "arcane"}" aria-controls="rune-requirements-panel-arcane" data-rune-type="arcane">Arcane Runes</button><button id="rune-requirements-tab-authentic" class="site-view-tab" type="button" role="tab" aria-selected="${selectedType === "authentic"}" aria-controls="rune-requirements-panel-authentic" data-rune-type="authentic">Authentic Runes</button></nav>
        <section class="hero-compact glass-surface">${glassLayers()}<div class="liquid-surface-content hero-surface-content"><div class="hero-copy"><div class="eyebrow">Growth · Rune Requirements</div><h2>${esc(data.title)}</h2></div><div class="hero-actions"><button id="save-table-image" class="action-btn site-important-action" type="button" data-export-title="${esc(data.types[selectedType].title)} Requirement Table">Save Image</button></div></div></section>
        ${renderTable("arcane")}${renderTable("authentic")}
        <section class="note-panel site-tool-version site-note-left glass-surface">${glassLayers()}<div class="liquid-surface-content"><p>Game version ${esc(data.gameVersion)}</p></div></section>`;
      syncPageStyles();
      const nav = app.querySelector("#rune-requirements-switch");
      const selectType = type => {
        selectedType = type === "authentic" ? "authentic" : "arcane";
        for (const candidate of ["arcane", "authentic"]) {
          const selected = candidate === selectedType;
          app.querySelector(`#rune-requirements-tab-${candidate}`).setAttribute("aria-selected", String(selected));
          app.querySelector(`#rune-requirements-panel-${candidate}`).hidden = !selected;
        }
        app.querySelector("#save-table-image").dataset.exportTitle = `${data.types[selectedType].title} Requirement Table`;
        const url = new URL(location.href);
        if (url.searchParams.get("type") !== selectedType) {
          url.searchParams.set("type", selectedType);
          history.replaceState(history.state, "", url);
        }
      };
      nav.addEventListener("click", event => {
        const tab = event.target.closest("[data-rune-type]");
        if (tab && nav.contains(tab)) selectType(tab.dataset.runeType);
      });
      runeRequirementsSwitch = window.GMSMViewSwitch.mount(nav);
      selectType(selectedType);
      app.setAttribute("aria-busy", "false");
    } catch (e) {
      if (revision !== routeRevision || controller.signal.aborted) return;
      console.error("Failed to load rune requirement data", e);
      showLoadError("Rune requirement data", "page");
    }
  }

  async function renderFlameExpectations(item, revision, controller) {
    root.classList.add("is-flame-expectations-page");
    setNav(item.title);
    document.title = `${item.title} | Maybe-Useful Info`;
    app.innerHTML = `<div class="glass-panel loading">Loading data…</div>`;
    app.setAttribute("aria-busy", "true");
    try {
      const data = await fetchJson(item.data, controller.signal);
      if (revision !== routeRevision || controller.signal.aborted) return;
      if (!data.abilities?.length || data.abilities.some(ability => !ability.groups?.length)) throw new Error("Reincarnation Flame data not found");
      const percentFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 6 });
      const rateFormat = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      const topRateFormat = new Intl.NumberFormat("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
      const percent = (value, group, isTop) => `<span class="site-table-number site-table-number-unit"><span class="site-table-number-value" data-site-number-group="${group}">${(isTop ? topRateFormat : rateFormat).format(value)}</span><span class="site-table-number-unit-symbol">%</span></span>`;
      const modes = [{ id: "single", name: "Single Line" }, { id: "double", name: "Double Line" }, { id: "double-max", name: "Double Max" }];
      const renderValues = values => {
        const highest = Math.max(...values);
        return `<span class="flame-values">${values.map(value => `<span class="site-table-number"${value === highest ? ' title="Max value"' : ''}>${percentFormat.format(value)}</span>`).join('<span class="flame-value-divider">/</span>')}<span class="site-table-number">%</span></span>`;
      };
      const gradeIcons = { legendary: "../assets/flame/icon_傳說輪迴星火.png", mythic: "../assets/flame/icon_神話輪迴星火.png" };
      const partIcons = {
        "Weapon": [{ file: "武器_分類", label: "Weapon", category: true }],
        "Secondary Weapon": [{ file: "輔助武器_分類", label: "Secondary Weapon", category: true }],
        "Android": [{ file: "機器人_分類", label: "Android", category: true, className: "flame-part-icon-robot" }],
        "Hat": [{ file: "帽子_分類", label: "Hat", category: true }],
        "Top": [{ file: "上衣_分類", label: "Top", category: true }],
        "Overall": [{ file: "套服_分類", label: "Overall", category: true }],
        "Gloves": [{ file: "手套_分類", label: "Gloves", category: true }],
        "Cape": [{ file: "披風_分類", label: "Cape", category: true }],
        "Belt": [{ file: "腰帶_分類", label: "Belt", category: true }],
        "Shoulder": [{ file: "護肩_分類", label: "Shoulder", category: true }],
        "Shoes": [{ file: "鞋子_分類", label: "Shoes", category: true }],
        "Emblem": [{ file: "徽章_分類", label: "Emblem", category: true }],
        "Ring": [{ file: "戒指", label: "Ring" }],
        "Pocket": [{ file: "口袋_紅", label: "Pocket (Red)" }, { file: "口袋_藍", label: "Pocket (Blue)" }],
        "Earring": [{ file: "耳環", label: "Earring" }],
        "Badge": [{ file: "胸章", label: "Badge" }],
        "Face Accessory": [{ file: "臉飾", label: "Face Accessory" }],
        "Eye Accessory": [{ file: "眼飾", label: "Eye Accessory" }],
        "Pendant": [{ file: "項鍊", label: "Pendant" }]
      };
      const renderIcon = (icon, decorative = false) => `<span class="flame-genesis-icon-slot"><img class="flame-part-icon${icon.category ? " flame-part-icon-category" : ""}${icon.className ? ` ${esc(icon.className)}` : ""}" src="../assets/equipment/icon_${esc(icon.file)}.png" alt="${decorative ? "" : esc(icon.label)}"${decorative ? ' aria-hidden="true"' : ""} title="${esc(icon.label)}" width="28" height="28"></span>`;
      const dropPartOrder = ["Face Accessory", "Eye Accessory", "Ring", "Pendant", "Pocket", "Earring", "Badge"];
      const renderParts = (parts, abilityId) => {
        const ordered = abilityId === "item-drop" ? [...parts].sort((a, b) =>
          (dropPartOrder.indexOf(a) < 0 ? dropPartOrder.length : dropPartOrder.indexOf(a)) -
          (dropPartOrder.indexOf(b) < 0 ? dropPartOrder.length : dropPartOrder.indexOf(b))) : parts;
        const textParts = ordered.filter(part => !partIcons[part]);
        const illustrated = ordered.filter(part => partIcons[part]);
        const text = textParts.length ? `<span class="flame-parts-text">${textParts.map((part, index) => `<span>${esc(part)}${index < textParts.length - 1 ? ", " : ""}</span>`).join("")}</span>` : "";
        const renderIconGroup = part => `<span class="flame-part-icon-group site-stat-content" role="group" aria-label="${esc(part)}">${partIcons[part].map(icon => renderIcon(icon)).join("")}</span>`;
        const rowBreak = abilityId === "item-drop" ? 4
          : abilityId === "final-damage" ? illustrated.indexOf("Android") + 1
          : abilityId === "ignore-defense" && illustrated.includes("Shoulder") ? illustrated.indexOf("Shoulder") + 1 : 0;
        const hasRows = rowBreak > 0 && rowBreak < illustrated.length;
        const iconContent = hasRows
          ? [illustrated.slice(0,rowBreak), illustrated.slice(rowBreak)].map(row => `<span class="flame-part-icon-row site-stat-content">${row.map(renderIconGroup).join("")}</span>`).join("")
          : illustrated.map(renderIconGroup).join("");
        const icons = illustrated.length ? `<span class="flame-part-icons site-stat-content${hasRows ? " flame-part-icons-rows" : ""}">${iconContent}</span>` : "";
        return `<span class="flame-parts">${text}${icons}</span>`;
      };
      const guideParts = ["Weapon", "Secondary Weapon", "Android", "Belt", "Gloves", "Hat", "Shoes", "Cape", "Shoulder", "Overall", "Top", "Emblem"];
      const iconGuide = `<section class="data-section glass-surface flame-icon-guide" aria-labelledby="flame-icon-guide-title">${glassLayers()}<div class="liquid-surface-content site-table-frame-content"><h3 id="flame-icon-guide-title" class="site-section-title">Equipment Icons</h3><ul class="site-stat-grid flame-icon-guide-grid">${guideParts.map(part => `<li class="site-stat-content flame-icon-guide-item">${partIcons[part].map(icon => renderIcon(icon, true)).join("")}<span class="flame-icon-guide-label">${esc(part)}</span></li>`).join("")}</ul><p id="flame-result-note" class="site-entry-caption flame-result-note">Result: Expected Flames / Rate</p></div></section>`;
      let groupIndex = 0;
      const groups = data.abilities.map((ability, abilityIndex) => {
        const abilityId = `flame-ability-${abilityIndex}`;
        const representative = ability.groups[0];
        const sharedValues = ability.groups.every(group =>
          JSON.stringify(group.legendaryValues) === JSON.stringify(representative.legendaryValues) &&
          JSON.stringify(group.mythicValues) === JSON.stringify(representative.mythicValues));
        if (!sharedValues) throw new Error("Reincarnation Flame values are inconsistent for the same stat");
        const rows = ability.groups.map(group => {
          const index = groupIndex++;
          const rowCount = group.legendaryValues.length;
          if (rowCount !== group.mythicValues.length || rowCount !== group.targetValueCount) throw new Error("Reincarnation Flame value count mismatch");
          const partId = `flame-parts-${index}`;
          const pairedCells = modes.map(mode => `<td class="flame-mode-start" headers="${partId} ${abilityId}-${mode.id}"><span class="flame-result-slot"><span class="flame-result"><span class="site-table-number site-table-number-unit flame-result-mean"><span class="site-table-number-value" data-site-number-group="flame-${mode.id}-mean">${fmt(group[mode.id].expectedFlames)}</span><span class="site-table-number-unit-symbol">flames</span></span><span class="flame-result-divider" aria-hidden="true">/</span><span class="flame-result-rate">${percent(group[mode.id].probability * 100, `flame-${mode.id}-rate`, mode.id === "double-max")}</span></span></span></td>`).join("");
          return `<tr class="flame-result-row"><th id="${partId}" scope="row">${renderParts(group.parts, ability.id)}</th>${pairedCells}</tr>`;
        }).join("");
        const gradeMarkup = `<div class="flame-grade-footer site-table-rule-fill"><span class="site-table-number flame-grade-caption">Values</span><div class="flame-grade-pair" aria-label="Values"><div class="flame-grade"><img class="flame-grade-icon" src="${gradeIcons.legendary}" alt="Legendary Rebirth Flame" title="Legendary Rebirth Flame" width="22" height="22">${renderValues(representative.legendaryValues)}</div><div class="flame-grade"><img class="flame-grade-icon" src="${gradeIcons.mythic}" alt="Mythic Rebirth Flame" title="Mythic Rebirth Flame" width="22" height="22">${renderValues(representative.mythicValues)}</div></div></div>`;
        return `<section class="data-section glass-surface flame-ability-card" aria-labelledby="${abilityId}">${glassLayers()}<div class="liquid-surface-content site-table-frame-content site-table-rules"><div class="site-table-scroll flame-table-scroll" role="region" aria-label="${esc(ability.name)} expected flames and probability by slot"><table class="flame-table site-data-table site-table-hover site-table-rules site-table-framed" aria-labelledby="${abilityId}" aria-describedby="flame-result-note flame-table-note"><colgroup><col class="flame-parts-column"></colgroup><colgroup span="3" class="flame-result-column"></colgroup><thead><tr><th scope="col" aria-label="${esc(ability.name)} applicable slots"><h3 id="${abilityId}" class="site-section-title flame-ability-title">${esc(ability.name)}</h3><span class="site-entry-caption flame-parts-caption">Slots</span></th>${modes.map(mode => `<th id="${abilityId}-${mode.id}" class="flame-mode-start" scope="col">${mode.name}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>${gradeMarkup}</div></section>`;
      }).join("");
      app.innerHTML = `<section class="hero-compact glass-surface">${glassLayers()}<div class="liquid-surface-content hero-surface-content"><div class="hero-copy"><div class="eyebrow">Probability · Reincarnation Flame</div><h2>${esc(data.title)}</h2></div><div class="hero-actions"><button id="save-table-image" class="action-btn site-important-action" type="button" data-export-title="${esc(data.title)}">Save Image</button></div></div></section>
        ${iconGuide}
        ${groups}
        <section class="note-panel site-tool-version site-note-left flame-info-note glass-surface">${glassLayers()}<div class="liquid-surface-content"><p id="flame-table-note">Based on rerolling equipment that already has 2 lines; expected values are averages, not guarantees.</p><p>Single-line probability is calculated per individual line; double-line means both lines roll the specified stat regardless of value.</p><p>The last value in each list is the maximum for that rank; Double Max requires both lines to roll the specified stat at its maximum value.</p><p>Probabilities are shown to 2 decimal places, or 3 decimal places for Double Max; expected flames are calculated with full precision using an equal-weight candidate pool with two independent lines where duplicate stats are allowed.</p><p>Game version ${esc(data.gameVersion)}</p></div></section>`;
      const url = new URL(location.href);
      url.searchParams.delete("ability");
      url.searchParams.delete("goal");
      history.replaceState(history.state, "", url);
      syncPageStyles();
      cleanupFlameNumbers = window.GMSMToolShell.tableNumbers(app);
      app.setAttribute("aria-busy", "false");
    } catch (e) {
      if (revision !== routeRevision || controller.signal.aborted) return;
      cleanupFlameNumbers();
      cleanupFlameNumbers = () => {};
      console.error("Failed to load Reincarnation Flame data", e);
      showLoadError("Reincarnation Flame data", "page");
    }
  }


  async function renderHyperStatRequirements(item, revision, controller) {
    root.classList.add("is-hyper-stat-requirements-page");
    setNav(item.title);
    document.title = `${item.title} | Maybe-Useful Info`;
    app.innerHTML = `<div class="glass-panel loading">Loading data…</div>`;
    app.setAttribute("aria-busy", "true");
    try {
      const data = await fetchJson(item.data, controller.signal);
      if (revision !== routeRevision || controller.signal.aborted) return;
      if (!Array.isArray(data.abilities) || !data.abilities.length || data.abilities.some(ability => !ability.levels?.length)) throw new Error("Hyper Stats data not found");
      const requestedId = new URL(location.href).searchParams.get("stat");
      const selectedAbility = data.abilities.find(ability => ability.id === requestedId) || data.abilities[0];
      const additionalSkill = data.abilities.find(ability => ability.id === "additional-skill-damage");
      const skillTiming = row => String(row.effect ?? "").match(/\/\s*(\d+(?:\.\d+)?)\s*sec$/i)?.[1];
      const learnedSkillRows = additionalSkill?.levels.filter(row => row.level > 0) || [];
      const sharedSkillTiming = learnedSkillRows.length && learnedSkillRows.every(row => skillTiming(row) === skillTiming(learnedSkillRows[0]))
        ? skillTiming(learnedSkillRows[0]) : null;
      const renderEffect = (effect, id) => String(effect ?? "").split(/\s*\/\s*/).map((part, index) => {
        const match = part.trim().match(/^([+-]?\d+(?:\.\d+)?)\s*(%|hits|sec)?$/i);
        if (!match) return esc(part);
        if (id === "additional-skill-damage" && sharedSkillTiming && match[2]?.toLowerCase() === "sec") return "";
        const compactDamage = id === "max-damage" && !match[2];
        const value = fmt(Number(match[1]) / (compactDamage ? 1000 : 1));
        const group = `${id}-${index}`;
        const unit = compactDamage ? "K" : { hits: " hits", sec: " sec", "%": "%" }[(match[2] || "").toLowerCase()];
        const original = compactDamage ? ` title="${fmt(Number(match[1]))}" aria-label="Max Damage ${fmt(Number(match[1]))}"` : "";
        return unit
          ? `<span class="site-table-number site-table-number-unit"${original}><span class="site-table-number-value" data-site-number-group="${esc(group)}">${value}</span><span class="site-table-number-unit-symbol">${unit}</span></span>`
          : `<span class="site-table-number site-table-number-aligned" data-site-number-group="${esc(group)}">${value}</span>`;
      }).join("");
      const renderRows = ability => ability.levels.map(row => `<tr class="hyper-stat-requirement-row${row.level === ability.maxLevel ? " site-table-rule-fill-row" : ""}"><th scope="row">Lv.${fmt(row.level)}</th><td><span class="hyper-stat-effect-parts${ability.id === "additional-skill-damage" && sharedSkillTiming ? " hyper-stat-skill-effect" : ""}">${renderEffect(row.effect, ability.id)}</span></td><td><span class="site-table-number hyper-stat-cost">${fmt(row.nextLevelCost)}</span></td><td><span class="site-table-number hyper-stat-cost">${fmt(row.cumulativeCost)}</span></td></tr>`).join("");
      const options = data.abilities.map(ability => `<option value="${esc(ability.id)}" title="${esc(ability.sourceName)}"${ability.id === selectedAbility.id ? " selected" : ""}>${esc(ability.name)}</option>`).join("");
      app.innerHTML = `<section class="hero-compact glass-surface">${glassLayers()}<div class="liquid-surface-content hero-surface-content"><div class="hero-copy"><div class="eyebrow">Growth · Hyper Stats</div><h2>${esc(data.title)}</h2></div><div class="hero-actions"><button id="save-table-image" class="action-btn site-important-action" type="button">Save Image</button></div></div></section>
        <section class="data-section glass-surface hyper-stat-ability-picker" data-export-exclude>${glassLayers()}<div class="liquid-surface-content site-table-frame-content"><label for="hyper-stat-ability-select" class="site-section-title">Stat</label><select id="hyper-stat-ability-select">${options}</select></div></section>
        <section class="data-section glass-surface">${glassLayers()}<div class="liquid-surface-content site-table-frame-content"><table class="hyper-stat-requirement-table site-data-table site-table-hover site-table-rules site-table-framed" aria-label="${esc(selectedAbility.name)} effects and costs"><colgroup><col style="width:14%"><col style="width:28%"><col style="width:29%"><col style="width:29%"></colgroup><thead><tr><th scope="col">Level</th><th scope="col">Current Effect</th><th scope="col">Next Level (Mesos)</th><th scope="col">Cumulative Mesos</th></tr></thead><tbody id="hyper-stat-requirement-rows">${renderRows(selectedAbility)}</tbody></table><p id="hyper-stat-skill-note" class="site-entry-caption hyper-stat-skill-note" hidden></p></div></section>
        <section class="note-panel site-tool-version site-note-left glass-surface">${glassLayers()}<div class="liquid-surface-content"><p>Game version ${esc(data.gameVersion)}</p></div></section>`;
      syncPageStyles();
      const select = app.querySelector("#hyper-stat-ability-select");
      window.GMSMGlass.decorateSelect(select, { fitContent: true });
      const setAbility = id => {
        const ability = data.abilities.find(candidate => candidate.id === id);
        if (!ability) return;
        select.value = ability.id;
        app.querySelector("#hyper-stat-requirement-rows").innerHTML = renderRows(ability);
        const table = app.querySelector(".hyper-stat-requirement-table");
        table.setAttribute("aria-label", `${ability.name} effects and costs`);
        const skillNote = app.querySelector("#hyper-stat-skill-note");
        const showSkillNote = ability.id === "additional-skill-damage" && Boolean(sharedSkillTiming);
        skillNote.hidden = !showSkillNote;
        if (showSkillNote) {
          skillNote.textContent = `Lv.${learnedSkillRows[0].level}–${ability.maxLevel} all have a ${fmt(Number(sharedSkillTiming))} sec cooldown; Lv.0 is ${fmt(Number(skillTiming(ability.levels.find(row => row.level === 0))))} sec.`;
          table.setAttribute("aria-describedby", skillNote.id);
        } else {
          table.removeAttribute("aria-describedby");
          skillNote.textContent = "";
        }
        app.querySelector("#save-table-image").dataset.exportTitle = `${data.title} | ${ability.name}`;
        const url = new URL(location.href);
        url.searchParams.delete("view");
        url.searchParams.set("stat", ability.id);
        history.replaceState(history.state, "", url);
        cleanupTableRules();
        cleanupTableRules = window.GMSMToolShell.tableRules(app);
      };
      select.addEventListener("change", () => setAbility(select.value));
      setAbility(selectedAbility.id);
      cleanupHyperStatNumbers = window.GMSMToolShell.tableNumbers(app.querySelector(".hyper-stat-requirement-table"));
      app.setAttribute("aria-busy", "false");
    } catch (e) {
      if (revision !== routeRevision || controller.signal.aborted) return;
      console.error("Failed to load Hyper Stats data", e);
      showLoadError("Hyper Stats data", "page");
    }
  }

  async function renderStarforceRequirements(item, revision, controller) {
    root.classList.add("is-starforce-requirements-page");
    setNav(item.title);
    document.title = `${item.title} | Maybe-Useful Info`;
    app.innerHTML = `<div class="glass-panel loading">Loading data…</div>`;
    app.setAttribute("aria-busy", "true");
    try {
      const data = await fetchJson(item.data, controller.signal);
      if (revision !== routeRevision || controller.signal.aborted) return;
      const requestedCost = new URL(location.href).searchParams.get("cost");
      let selectedProfileId = data.costProfiles.some(profile => profile.id === requestedCost) ? requestedCost : data.costProfiles[0].id;
      const rateCell = value => value === 0 ? '<span class="site-table-number">-</span>' : `<span class="site-table-number site-table-number-unit starforce-rate-number"><span class="site-table-number-value">${fmt(value)}</span><span class="site-table-number-unit-symbol">%</span></span>`;
      const renderRows = profile => data.rows.map((row, index) => {
        const milestone = data.milestones.includes(row.toStar) ? " site-table-rule-fill-row" : "";
        const cost = profile.costs[index];
        const costCell = cost == null ? "—" : `<span class="site-table-number">${fmt(cost)}</span>`;
        return `<tr class="starforce-requirement-row${milestone}"${row.toStar > profile.displayMaxTarget ? " hidden" : ""}><th scope="row">${fmt(row.fromStar)} → ${fmt(row.toStar)}</th><td>${rateCell(row.success)}</td><td>${rateCell(row.maintain)}</td><td>${rateCell(row.decrease)}</td><td>${rateCell(row.destroy)}</td><td>${costCell}</td></tr>`;
      }).join("");
      const tabLabel = profile => profile.id === "standard" ? "Standard Equipment" : profile.id === "root-abyss-cap-weapon" ? '<span class="starforce-cost-family">Root Abyss</span> <span class="starforce-cost-parts">Hat / Weapon</span>' : '<span class="starforce-cost-family">Root Abyss</span> <span class="starforce-cost-parts">Top / Bottom</span>';
      const tabs = data.costProfiles.map(profile => `<button id="starforce-cost-tab-${esc(profile.id)}" class="site-view-tab" type="button" role="tab" aria-selected="${profile.id === selectedProfileId}" aria-controls="starforce-requirement-panel" data-starforce-cost="${esc(profile.id)}">${tabLabel(profile)}</button>`).join("");
      const selectedProfile = data.costProfiles.find(profile => profile.id === selectedProfileId);
      app.innerHTML = `<nav id="starforce-cost-switch" class="site-view-switch" role="tablist" aria-label="Star Force cost type" data-export-exclude>${tabs}</nav>
        <section class="hero-compact glass-surface">${glassLayers()}<div class="liquid-surface-content hero-surface-content"><div class="hero-copy"><div class="eyebrow">Growth · Starforce</div><h2>${esc(data.title)}</h2></div><div class="hero-actions"><button id="save-table-image" class="action-btn site-important-action" type="button" data-export-title="${esc(data.title)}｜${esc(selectedProfile.title)}">Save Image</button></div></div></section>
        <section id="starforce-requirement-panel" class="data-section glass-surface" role="tabpanel" aria-labelledby="starforce-cost-tab-${esc(selectedProfile.id)}" tabindex="0">${glassLayers()}<div class="liquid-surface-content site-table-frame-content"><h3 id="starforce-requirements-profile-title" class="site-section-title starforce-requirement-heading">${esc(selectedProfile.title)}</h3><table class="starforce-requirement-table site-data-table site-table-hover site-table-rules site-table-framed" aria-label="${esc(data.title)}"><colgroup><col class="starforce-level-column"><col class="starforce-rate-column"><col class="starforce-rate-column"><col class="starforce-rate-column"><col class="starforce-rate-column"><col class="starforce-cost-column"></colgroup><thead><tr><th scope="col">Star</th><th scope="col">Success</th><th scope="col">Maintain</th><th scope="col">Decrease</th><th scope="col">Destroy</th><th scope="col">Mesos (per attempt)</th></tr></thead><tbody id="starforce-requirement-rows">${renderRows(selectedProfile)}</tbody></table></div></section>
        <section class="data-section glass-surface starforce-reminder">${glassLayers()}<div class="liquid-surface-content site-table-frame-content"><h3 class="site-section-title starforce-reminder-heading">Enhancement Notes</h3><ul class="starforce-reminder-list"><li>This table does not apply Star Catching, Lucky Day, Safeguard, Protection Scrolls or cost discounts.</li><li>Cost per attempt varies by equipment type; accessories, secondary weapons and other event equipment are not included.</li><li>Having cost data does not mean every item can reach that star; 36 stars depends on equipment caps and expansion conditions.</li></ul></div></section>
        <section class="note-panel site-tool-version site-note-left glass-surface">${glassLayers()}<div class="liquid-surface-content"><p>Game version ${esc(data.gameVersion)}</p></div></section>`;
      syncPageStyles();
      const nav = app.querySelector("#starforce-cost-switch");
      const selectProfile = profileId => {
        const profile = data.costProfiles.find(candidate => candidate.id === profileId) || data.costProfiles[0];
        selectedProfileId = profile.id;
        app.querySelector("#starforce-requirement-panel").setAttribute("aria-labelledby", `starforce-cost-tab-${profile.id}`);
        for (const candidate of data.costProfiles) {
          app.querySelector(`#starforce-cost-tab-${candidate.id}`).setAttribute("aria-selected", String(candidate.id === selectedProfileId));
        }
        app.querySelector("#starforce-requirements-profile-title").textContent = profile.title;
        app.querySelectorAll(".starforce-requirement-row").forEach((row, index) => {
          row.hidden = data.rows[index].toStar > profile.displayMaxTarget;
          const cost = profile.costs[index];
          const cell = row.lastElementChild;
          if (cost == null) {
            cell.textContent = "—";
            return;
          }
          const value = document.createElement("span");
          value.className = "site-table-number";
          value.textContent = fmt(cost);
          cell.replaceChildren(value);
        });
        app.querySelector("#save-table-image").dataset.exportTitle = `${data.title}｜${profile.title}`;
        const url = new URL(location.href);
        if (url.searchParams.get("cost") !== selectedProfileId) {
          url.searchParams.set("cost", selectedProfileId);
          history.replaceState(history.state, "", url);
        }
      };
      nav.addEventListener("click", event => {
        const tab = event.target.closest("[data-starforce-cost]");
        if (tab && nav.contains(tab)) selectProfile(tab.dataset.starforceCost);
      });
      starforceRequirementsSwitch = window.GMSMViewSwitch.mount(nav);
      selectProfile(selectedProfileId);
      app.setAttribute("aria-busy", "false");
    } catch (e) {
      if (revision !== routeRevision || controller.signal.aborted) return;
      console.error("Failed to load Star Force data", e);
      showLoadError("Star Force data", "page");
    }
  }

  async function renderRoute() {
    cleanupFlameNumbers();
    cleanupFlameNumbers = () => {};
    cleanupHyperStatNumbers();
    cleanupHyperStatNumbers = () => {};
    cleanupHexaModeControl();
    secondaryWeaponGradeSwitch?.destroy();
    secondaryWeaponGradeSwitch = null;
    runeRequirementsSwitch?.destroy();
    runeRequirementsSwitch = null;
    starforceRequirementsSwitch?.destroy();
    starforceRequirementsSwitch = null;
    cleanupSecondaryWeaponMobile();
    cleanupSecondaryWeaponMobile = () => {};
    root.style.removeProperty("--secondary-weapon-table-width");
    delete root.dataset.petFoodView;
    const revision = ++routeRevision;
    routeRequest?.abort();
    routeRequest = null;
    root.classList.remove("is-info-home", "is-genesis-info-page", "is-light-sanctum-page", "is-hexa-page", "is-constellation-page", "is-hieros-page", "is-pet-food-page", "is-secondary-weapon-page", "is-rune-requirements-page", "is-starforce-requirements-page", "is-hyper-stat-requirements-page", "is-flame-expectations-page");
    if (!catalog) return;
    const id = currentPageId();
    if (!id) { renderHome(); return; }
    const item = catalog.items.find(x => x.id === id && x.status === "ready");
    if (!item) { setRoute("", true); return; }
    markInfoBadgeAsRead(item);
    if (item.id === "flame-expectations") {
      routeRequest = new AbortController();
      await renderFlameExpectations(item, revision, routeRequest);
      return;
    }
    if (item.id === "secondary-weapon") {
      routeRequest = new AbortController();
      await renderSecondaryWeapon(item, revision, routeRequest);
      return;
    }
    if (item.id === "rune-requirements") {
      routeRequest = new AbortController();
      await renderRuneRequirements(item, revision, routeRequest);
      return;
    }
    if (item.id === "hyper-stat-requirements") {
      routeRequest = new AbortController();
      await renderHyperStatRequirements(item, revision, routeRequest);
      return;
    }
    if (item.id === "starforce-requirements") {
      routeRequest = new AbortController();
      await renderStarforceRequirements(item, revision, routeRequest);
      return;
    }
    if (item.id === "pet-food") {
      routeRequest = new AbortController();
      await renderPetFood(item, revision, routeRequest);
      return;
    }
    if (item.id === "genesis-liberation") {
      routeRequest = new AbortController();
      await renderGenesis(item, revision, routeRequest);
      return;
    }
    if (item.id === "light-sanctum-pray-exp") {
      routeRequest = new AbortController();
      await renderLightSanctum(item, revision, routeRequest);
      return;
    }
    if (item.id === "hexa-core") {
      routeRequest = new AbortController();
      await renderHexa(item, revision, routeRequest);
      return;
    }
    if (item.id === "constellation-core") {
      routeRequest = new AbortController();
      await renderConstellation(item, revision, routeRequest);
      return;
    }
    if (item.id === "helos-seal") {
      routeRequest = new AbortController();
      await renderHieros(item, revision, routeRequest);
      return;
    }
    renderHome();
  }

  async function loadCatalog() {
    catalogRequest?.abort();
    const controller = new AbortController();
    catalogRequest = controller;
    app.innerHTML = `<div class="glass-panel loading">Loading info…</div>`;
    syncPageStyles();
    app.setAttribute("aria-busy", "true");
    try {
      const data = await fetchJson("data/catalog.json", controller.signal);
      if (controller.signal.aborted) return;
      catalog = data;
      await renderRoute();
    } catch (e) {
      if (controller.signal.aborted) return;
      root.classList.remove("is-info-home", "is-genesis-info-page", "is-light-sanctum-page", "is-hexa-page", "is-constellation-page", "is-hieros-page", "is-pet-food-page", "is-secondary-weapon-page", "is-starforce-requirements-page", "is-hyper-stat-requirements-page", "is-flame-expectations-page");
      setNav("");
      console.error("Failed to load the info center", e);
      showLoadError("Info center", "catalog");
    }
  }

  addEventListener("popstate", renderRoute);
  app.addEventListener("click", event => {
    const button = event.target.closest("[data-retry]");
    if (!button) return;
    button.dataset.retry === "catalog" ? loadCatalog() : renderRoute();
  });

  loadCatalog();
})();
