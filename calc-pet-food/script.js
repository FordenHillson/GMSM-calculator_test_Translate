(()=>{ 'use strict';const root=document.documentElement,app=document.getElementById('app'),nf=new Intl.NumberFormat('en-US'),routeRevision=1;
const fmt=v=>v==null?'—':nf.format(v);
async function fetchJson(path,signal){const response=await fetch(path,{cache:'no-store',signal});if(!response.ok)throw Error(response.status);return response.json();}
function setNav(){document.getElementById('nav-title').textContent='Pet Food Calculator';}
function showLoadError(){app.innerHTML='<p role="alert">Failed to load pet food data. Please refresh the page.</p>';app.setAttribute('aria-busy','false');}
  function esc(v) {
    return String(v ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function glassLayers() {
    return `<div class="liquid_glass-cover" aria-hidden="true"></div><div class="liquid_glass-sharp" aria-hidden="true"></div><div class="liquid_glass-reflect" aria-hidden="true"></div>`;
  }function syncPageStyles(){
 const G=window.GMSMGlass;
 app.querySelectorAll('.glass-panel,.hero-compact,.data-section,.note-panel,.pet-food-summary-card').forEach(n=>{G.decorate(n);G.setCardRole(n,'info');});
 app.querySelectorAll('.hero-compact').forEach(n=>{n.classList.add('site-content-heading');n.dataset.headingLayout='compact';});
 for(const [selector,shared]of [['.hero-surface-content','site-heading-content'],['.hero-copy','site-heading-copy'],['.hero-actions','site-heading-actions'],['.eyebrow','site-heading-kicker']])app.querySelectorAll(selector).forEach(n=>n.classList.add(shared));
 app.querySelectorAll('.pet-food-settings-title,.pet-food-panel-heading h3,.pet-food-price-reference > .liquid-surface-content > h3').forEach(n=>n.classList.add('site-section-title'));
 app.querySelectorAll('.action-btn').forEach(n=>G.decorateAction(n));G.decorateControls(app);window.GMSMToolShell.spacing(app);
}
  async function renderPetFood(item, revision, controller) {
    const initialView = "calculator";
    const initialTitle = initialView === "calculator" ? "Pet Food Calculator" : item.title;
    root.classList.add("is-pet-food-page");
    root.dataset.petFoodView = initialView;
    setNav(initialTitle);
    document.title = `${initialTitle} | MapleStory M Maybe-Useful Tools`;
    app.innerHTML = `<div class="glass-panel loading">Loading data…</div>`;
    syncPageStyles();
    app.setAttribute("aria-busy", "true");
    try {
      const data = await fetchJson(item.data, controller.signal);
      data.food.icon = new URL(data.food.icon, new URL("../game-info/", document.baseURI)).href;
      if (revision !== routeRevision || controller.signal.aborted) return;
      if (!Array.isArray(data.levels) || !data.levels.length ||
          !Number.isSafeInteger(data.food?.experience) || data.food.experience <= 0) throw new Error("Pet level data not found");
      const packSizes = data.food.packSizes;
      if (!Array.isArray(packSizes) || packSizes.length !== 2 || packSizes.some(size => !Number.isSafeInteger(size) || size <= 0)) throw new Error("Pet food bundle data is incomplete");
      const packageCards = packSizes.map(size => `<div class="pet-food-summary-card pet-food-package-card glass-surface">${glassLayers()}<div class="liquid-surface-content"><h3>${fmt(size)} Vouchers</h3><div class="pet-food-price-field" data-export-exclude><label for="pet-food-pack-${size}-price">Reference price per pack</label><input id="pet-food-pack-${size}-price" class="site-field site-glass-field" type="text" inputmode="decimal" maxlength="18" placeholder="Enter" autocomplete="off" aria-describedby="pet-food-price-note pet-food-pack-${size}-cost"></div><div class="site-stat-content site-stat-value"><img src="${esc(data.food.icon)}" alt=""><span id="pet-food-pack-${size}-count">0 packs</span></div><p id="pet-food-pack-${size}-surplus">Get 0, 0 left over</p><p id="pet-food-pack-${size}-cost">No price entered</p></div></div>`).join("");
      const priceLimitCards = packSizes.map(size => `<div class="pet-food-summary-card glass-surface">${glassLayers()}<div class="liquid-surface-content"><h3>${fmt(size)} Vouchers</h3><div id="pet-food-pack-${size}-limit" class="site-stat-value">—</div><p>or less is worth buying</p></div></div>`).join("");
      const firstLevel = data.levels[0].fromLevel;
      const lastLevel = data.levels.at(-1).toLevel;
      if (!Number.isSafeInteger(firstLevel) || data.levels.some((level, index) =>
        level.fromLevel !== firstLevel + index || level.toLevel !== level.fromLevel + 1 ||
        !Number.isSafeInteger(level.experience) || level.experience < 0)) throw new Error("Pet level data is incomplete");
      const levelOptions = selected => Array.from({ length: lastLevel - firstLevel + 1 }, (_, index) => {
        const level = firstLevel + index;
        return `<option value="${level}"${level === selected ? " selected" : ""}>Lv.${level}</option>`;
      }).join("");
      const petFields = Array.from({ length: 3 }, (_, index) => {
        const id = index + 1;
        return `<div class="pet-food-pet-row" data-pet="${id}"><label class="site-toggle-control pet-food-pet-toggle" for="pet-food-pet-${id}-enabled"><input id="pet-food-pet-${id}-enabled" type="checkbox"${index === 0 ? " checked" : ""} aria-label="Include pet ${id}"><span>Pet ${id}</span></label><div class="pet-food-level-fields"><div><label class="site-sr-only" for="pet-food-pet-${id}-start">Pet ${id} start level</label><select id="pet-food-pet-${id}-start">${levelOptions(firstLevel)}</select></div><span class="pet-food-level-arrow" aria-hidden="true">→</span><div><label class="site-sr-only" for="pet-food-pet-${id}-target">Pet ${id} target level</label><select id="pet-food-pet-${id}-target">${levelOptions(lastLevel)}</select></div></div><p class="pet-food-pet-demand" id="pet-food-pet-${id}-demand"></p></div>`;
      }).join("");
      app.innerHTML = `<nav class="pet-food-links site-view-switch" aria-label="Pet food features" data-export-exclude><a class="site-view-tab "  href="../game-info/?page=pet-food">Requirement Table</a><a class="site-view-tab is-active" aria-current="page" href="./">Calculator</a></nav>
        <section class="hero-compact glass-surface">${glassLayers()}<div class="liquid-surface-content hero-surface-content"><div class="hero-copy"><div class="eyebrow">Growth · Pet Food</div><h2 id="pet-food-page-title">Pet Food Calculator</h2></div><div class="hero-actions"><button id="save-table-image" class="action-btn site-important-action" type="button">Save Image</button></div></div></section>
        <div id="pet-food-panel-calculator" class="pet-food-view-panel site-tool-flow">
          <section class="data-section glass-surface">${glassLayers()}<div class="liquid-surface-content site-table-frame-content">
            <h3 class="pet-food-settings-title" data-export-exclude>Pets & Inventory</h3>
            <div class="pet-food-settings-layout">
              <form id="pet-food-calculator-form" class="pet-food-calculator-form" data-export-exclude>
                <div class="pet-food-pet-header" aria-hidden="true"><span>Include</span><div class="pet-food-level-header"><span>Start Level</span><span></span><span>Target Level</span></div><span>Food Needed</span></div>
                <div class="pet-food-pet-list">${petFields}</div>
              </form>
              <div class="pet-food-inventory-panel">
                <div class="pet-food-stock-field" data-export-exclude><label for="pet-food-owned-food">Food Owned</label><input id="pet-food-owned-food" form="pet-food-calculator-form" class="site-field site-glass-field" type="text" inputmode="numeric" maxlength="20" value="0" placeholder="0" autocomplete="off" aria-describedby="pet-food-stock-error"><span>pcs</span></div>
                <p id="pet-food-stock-error" class="pet-food-stock-error" role="alert" hidden data-export-exclude>Enter 0 or a positive integer.</p>
                <div class="pet-food-settings-summary" role="status" aria-live="polite" aria-atomic="true">
                  <header class="pet-food-panel-heading"><h3 id="pet-food-calculator-range">Total Needed (1 pet)</h3><p id="pet-food-stock-balance" class="pet-food-stock-balance"></p></header>
                  <section id="pet-food-calculator-summary" class="pet-food-summary-card glass-surface" aria-label="Food requirement and inventory">${glassLayers()}<div class="liquid-surface-content site-stat-content site-stat-value"><img src="${esc(data.food.icon)}" alt="${esc(data.food.name)}"><h3>Missing</h3><span id="pet-food-calculator-food">${fmt(data.totalFoodEquivalent)} pcs</span></div></section>
                  <p id="pet-food-selected-ranges" class="pet-food-selected-ranges"></p>
                </div>
              </div>
            </div>
          </div></section>
          <div id="pet-food-calculator-result" class="pet-food-calculator-result site-tool-flow" role="status" aria-live="polite" aria-atomic="true">
            <section class="data-section pet-food-package-options glass-surface">${glassLayers()}<div class="liquid-surface-content site-table-frame-content">
              <header class="pet-food-panel-heading"><h3>Bundles & Prices</h3><p id="pet-food-price-note" class="pet-food-price-note">Use the same unit for prices; pack counts assume buying only that bundle, and totals are for reference only.</p></header><section class="pet-food-summary site-stat-grid" aria-label="Packs needed, leftover food and reference total when buying each bundle alone">${packageCards}</section>
            </div></section>
            <section class="data-section pet-food-price-reference glass-surface">${glassLayers()}<div class="liquid-surface-content site-table-frame-content"><h3>Price Reference</h3><p id="pet-food-reference-status">Enter reference prices for both bundles.</p><section id="pet-food-price-limits" class="pet-food-summary site-stat-grid" aria-label="Maximum worthwhile price per pack for each bundle" hidden>${priceLimitCards}</section><p id="pet-food-reference-detail"></p></div></section>
          </div>
        </div>
        <section class="note-panel site-tool-version site-note-left site-note-compact-mobile glass-surface">${glassLayers()}<div class="liquid-surface-content"><p>Game version ${esc(data.gameVersion)}</p></div></section>`;
      app.querySelectorAll(".pet-food-level-fields select").forEach(field => window.GMSMGlass.decorateSelect(field, { fitContent: true })?.classList.add("site-select-centered"));
      syncPageStyles();
      const pets = Array.from({ length: 3 }, (_, index) => {
        const id = index + 1;
        return { id, row: app.querySelector(`[data-pet="${id}"]`), enabled: app.querySelector(`#pet-food-pet-${id}-enabled`), start: app.querySelector(`#pet-food-pet-${id}-start`), target: app.querySelector(`#pet-food-pet-${id}-target`), demand: app.querySelector(`#pet-food-pet-${id}-demand`) };
      });
      let selectedPets = [];
      const stockInput = app.querySelector("#pet-food-owned-food");
      let inventory = { owned: 0, required: 0, missing: 0, valid: true };
      const exportButton = app.querySelector("#save-table-image");
      let activeView = "calculator";
      const updateExportTitle = () => {
        const title = activeView === "table" ? data.title : "Pet Food Calculator";
        exportButton.dataset.exportTitle = title;
        exportButton.dataset.exportFilename = activeView === "table" ? `${title}_Lv${firstLevel}-${lastLevel}` : `${title}_${selectedPets.length}_pets`;
      };
      const priceInputs = new Map(packSizes.map(size => [size, app.querySelector(`#pet-food-pack-${size}-price`)]));
      // Compare unit costs as integer ratios; round purchase limits down to hundredths.
      const formatPrice = cents => {
        const decimal = (cents % 100n).toString().padStart(2, "0").replace(/0+$/, "");
        return fmt(cents / 100n) + (decimal ? "." + decimal : "");
      };
      const readPrice = input => {
        const raw = input.value.trim().replaceAll(",", "");
        if (!raw) return { state: "empty" };
        if (!/^(?:[0-9]+(?:[.][0-9]{0,2})?|[.][0-9]{1,2})$/.test(raw)) return { state: "invalid" };
        const [whole, fraction = ""] = raw.split(".");
        return { state: "valid", cents: BigInt(whole || "0") * 100n + BigInt(fraction.padEnd(2, "0")) };
      };
      const updatePriceComparison = food => {
        const prices = packSizes.map(size => {
          const input = priceInputs.get(size);
          const price = readPrice(input);
          input.setAttribute("aria-invalid", String(price.state === "invalid"));
          const cost = app.querySelector(`#pet-food-pack-${size}-cost`);
          if (price.state === "valid") cost.dataset.petFoodUnitPrice = formatPrice(price.cents);
          else delete cost.dataset.petFoodUnitPrice;
          cost.textContent = food === null ? "Fix the inventory amount first" : price.state === "valid"
            ? `Reference total ${formatPrice(BigInt(Math.ceil(food / size)) * price.cents)}`
            : price.state === "empty" ? "No price entered" : "Enter a non-negative price with up to two decimals.";
          return price;
        });
        const status = app.querySelector("#pet-food-reference-status");
        const limits = app.querySelector("#pet-food-price-limits");
        const detail = app.querySelector("#pet-food-reference-detail");
        limits.hidden = true;
        detail.textContent = "";
        for (const size of packSizes) app.querySelector(`#pet-food-pack-${size}-limit`).textContent = "—";
        if (food === null) {
          status.textContent = "Fix the owned food amount first.";
          return;
        }
        if (food === 0) {
          status.textContent = !selectedPets.length ? "Select the pets to calculate first." : inventory.required > 0 ? "Your inventory is enough; no bundles needed." : "No bundles needed.";
          if (selectedPets.length) detail.textContent = `After using ${fmt(inventory.required)}, ${fmt(inventory.owned - inventory.required)} remain in inventory.`;
          return;
        }
        if (prices.some(price => price.state !== "valid")) {
          status.textContent = prices.some(price => price.state === "invalid") ? "Fix the prices before comparing." : "Enter reference prices for both bundles.";
          return;
        }
        // Cross multiplication keeps the comparison exact, without rounding the unit price.
        const firstCost = prices[0].cents * BigInt(packSizes[1]);
        const secondCost = prices[1].cents * BigInt(packSizes[0]);
        const baseIndex = firstCost <= secondCost ? 0 : 1;
        const baseSize = BigInt(packSizes[baseIndex]);
        const basePrice = prices[baseIndex].cents;
        for (const size of packSizes) {
          const limit = basePrice * BigInt(size) / baseSize;
          app.querySelector(`#pet-food-pack-${size}-limit`).textContent = formatPrice(limit);
        }
        status.textContent = firstCost === secondCost
          ? "Both bundles have the same cost per food; purchase limits are based on that price."
          : `Purchase limits are based on the lower per-food cost of the ${fmt(packSizes[baseIndex])}-voucher bundle.`;
        detail.textContent = "Any seller's pack price at or below these amounts matches the reference cost; buy in batches based on your actual inventory.";
        limits.hidden = false;
      };
      const updateCalculation = () => {
        selectedPets = [];
        for (const pet of pets) {
          const included = pet.enabled.checked;
          pet.start.disabled = !included;
          pet.target.disabled = !included;
          pet.row.classList.toggle("is-excluded", !included);
          const from = Number(pet.start.value);
          if (Number(pet.target.value) < from) pet.target.value = String(from);
          for (const option of pet.target.options) option.disabled = Number(option.value) < from;
          const to = Number(pet.target.value);
          const experience = data.levels.reduce((sum, level) => sum + (level.fromLevel >= from && level.toLevel <= to ? level.experience : 0), 0);
          const food = Math.ceil(experience / data.food.experience);
          pet.demand.textContent = included ? `${fmt(food)} pcs` : "Excluded";
          pet.demand.title = included ? `Pet ${pet.id}: Lv.${from} → Lv.${to}` : "Not included";
          if (included) selectedPets.push({ id: pet.id, from, to, food });
        }
        // Round each pet independently: leftover experience cannot be transferred between pets.
        const food = selectedPets.reduce((sum, pet) => sum + pet.food, 0);
        const rawStock = stockInput.value.trim().replaceAll(",", "");
        const owned = rawStock === "" ? 0 : Number(rawStock);
        const validStock = (rawStock === "" || /^[0-9]+$/.test(rawStock)) && Number.isSafeInteger(owned) && owned >= 0;
        stockInput.setAttribute("aria-invalid", String(!validStock));
        app.querySelector("#pet-food-stock-error").hidden = validStock;
        const missing = validStock ? Math.max(0, food - owned) : null;
        inventory = { owned, required: food, missing, valid: validStock };
        for (const size of packSizes) {
          const packs = missing === null ? null : Math.ceil(missing / size);
          const totalFood = packs === null ? null : packs * size;
          app.querySelector(`#pet-food-pack-${size}-count`).textContent = `${fmt(packs)} packs`;
          app.querySelector(`#pet-food-pack-${size}-surplus`).textContent = missing === null ? "Fix the inventory amount first" : `Get ${fmt(totalFood)}, ${fmt(Math.max(0, inventory.owned + totalFood - inventory.required))} left over`;
        }
        app.querySelector("#pet-food-calculator-range").textContent = `Total Needed (${selectedPets.length} pets)`;
        app.querySelector("#pet-food-selected-ranges").textContent = selectedPets.map(pet => `Pet ${pet.id}: Lv.${pet.from} → Lv.${pet.to}`).join("; ");
        app.querySelector("#pet-food-calculator-food").textContent = `${fmt(missing)} pcs`;
        app.querySelector("#pet-food-stock-balance").textContent = validStock ? `Total ${fmt(food)} · Owned ${fmt(owned)}` : `Total ${fmt(food)} · Inventory amount needs fixing`;
        app.querySelector("#pet-food-calculator-summary").setAttribute("aria-label", `${selectedPets.length} pets selected, ${fmt(food)} food needed in total, ${validStock ? `${fmt(owned)} owned, ${fmt(missing)} missing` : "inventory amount needs fixing"}`);
        updateExportTitle();
        updatePriceComparison(missing);
      };
      stockInput.addEventListener("input", updateCalculation);
      for (const input of priceInputs.values()) input.addEventListener("input", updateCalculation);
      for (const pet of pets) {
        for (const control of [pet.enabled, pet.start, pet.target]) control.addEventListener("change", updateCalculation);
      }
      app.querySelector("#pet-food-calculator-form").addEventListener("submit", event => { event.preventDefault(); updateCalculation(); });
      app.querySelectorAll(".pet-food-view-panel,.pet-food-calculator-result").forEach(panel => window.GMSMToolShell.spacing(panel));
      updateCalculation();
      app.setAttribute("aria-busy", "false");
    } catch (e) {
      if (revision !== routeRevision || controller.signal.aborted) return;
      console.error("Failed to load pet food data", e);
      showLoadError("Pet food data", "page");
    }
  }

document.addEventListener('DOMContentLoaded',()=>{renderPetFood({title:'Pet Food Requirement Table',data:'../game-info/data/pet-food.json'},1,new AbortController());window.GMSMAnalytics?.viewMain('pet-food-calculator');});})();
