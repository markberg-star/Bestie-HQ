/* Bestie HQ
   Static, offline-first, on-device PWA for keeping Bestie lore.
   Data lives in IndexedDB only. No backend, no accounts, no libraries. */

const DB_NAME = "bestie-hq-db";
const DB_VERSION = 1;
const RECORD_STORE = "records";
const META_STORE = "meta";
const BACKUP_VERSION = 1;

const SECTIONS = [
  {
    id: "home",
    title: "Home",
    nav: "Home",
    crumb: "Goldfish dossier",
    theme: "home",
    icon: "goldfish",
    accent: "#f47f2c",
    summary: "Cover screen, mascot, and known facts."
  },
  {
    id: "dating",
    title: "Dating Life",
    nav: "Dating Life",
    crumb: "Plenty of Fish",
    theme: "dating",
    icon: "fish",
    accent: "#0f8fa3",
    summary: "Longer-term situations, dates, and aquarium-grade lore."
  },
  {
    id: "karma",
    title: "Bestie Karma",
    nav: "Bestie Karma",
    crumb: "Reddit ledger",
    theme: "karma",
    icon: "arrows",
    accent: "#ff5c23",
    summary: "All-time custom plus and minus points."
  },
  {
    id: "review",
    title: "Friendship Review",
    nav: "Friendship Review",
    crumb: "Friendship market",
    theme: "review",
    icon: "chart",
    accent: "#d6ad4f",
    summary: "Current friend rating, logged over time."
  },
  {
    id: "lexicon",
    title: "The Bestie Lexicon",
    nav: "Lexicon",
    crumb: "Ivy dictionary",
    theme: "lexicon",
    icon: "book",
    accent: "#1f6f46",
    summary: "Expressions, translations, and academic footnotes."
  },
  {
    id: "quotes",
    title: "Quotes",
    nav: "Quotes",
    crumb: "Debrief quotes",
    theme: "quotes",
    icon: "chat",
    accent: "#111111",
    summary: "Goofy things he spills during debriefs."
  },
  {
    id: "flush",
    title: "Never Live It Down",
    nav: "Never Live It Down",
    crumb: "Refuses to flush",
    theme: "flush",
    icon: "flush",
    accent: "#2e98c6",
    summary: "Dumb decisions preserved in porcelain."
  },
  {
    id: "credit",
    title: "Credit Where Due",
    nav: "Credit Where Due",
    crumb: "Launchpad praise",
    theme: "credit",
    icon: "rocket",
    accent: "#ff7d33",
    summary: "Nice gestures and good-friend moments."
  },
  {
    id: "quirks",
    title: "Quirks",
    nav: "Quirks",
    crumb: "Field notes",
    theme: "quirks",
    icon: "notebook",
    accent: "#566b3f",
    summary: "Odd recurring details from the observation deck."
  },
  {
    id: "qualities",
    title: "Best & Worst Qualities",
    nav: "Best & Worst",
    crumb: "Hockey board",
    theme: "qualities",
    icon: "hockey",
    accent: "#1d65d8",
    summary: "A scoreboard with both benches visible."
  },
  {
    id: "friends",
    title: "His Friends",
    nav: "His Friends",
    crumb: "Roster room",
    theme: "friends",
    icon: "roster",
    accent: "#a6192e",
    summary: "Starters, bench, and Maryland accent scouting."
  },
  {
    id: "trips",
    title: "Trips & Travel",
    nav: "Trips & Travel",
    crumb: "Passport desk",
    theme: "trips",
    icon: "passport",
    accent: "#0b6b73",
    summary: "Boarding passes for trips, visits, and side quests."
  },
  {
    id: "memories",
    title: "Best Memories",
    nav: "Best Memories",
    crumb: "Golden hour",
    theme: "memories",
    icon: "memory",
    accent: "#d67232",
    summary: "Polaroid-style finale cards for the good stuff."
  }
];

const SECTION_BY_ID = Object.fromEntries(SECTIONS.map((section) => [section.id, section]));
const RECORD_TYPES = new Set([
  "dating",
  "datingLog",
  "karma",
  "review",
  "lexicon",
  "quotes",
  "flush",
  "credit",
  "quirks",
  "quality",
  "friends",
  "trips",
  "memories"
]);

const FACTS = [
  ["diploma", "Dartmouth grad", "Ivy League paperwork, goldfish-level mystery."],
  ["map", "Grew up in Maryland", "Accent jurisdiction: under review."],
  ["rocket", "Works at Relativity", "Space-company aura, launchpad excuses."],
  ["hockey", "Men's night hockey league", "Friendship rating subject to rink conditions."],
  ["tank", "Fish tank nerd", "Aquarium opinions likely held with confidence."],
  ["wheat", "Gluten free", "Bread crimes logged separately."],
  ["reddit", "Lives on Reddit", "Karma economy already understood too well."]
];

const FORM_DEFS = {
  dating: {
    title: "Add a dating situation",
    button: "Add to tank",
    fields: [
      { name: "name", label: "Name", placeholder: "Name from the debrief", required: true },
      { name: "dates", label: "Number of dates", type: "number", min: "0", step: "1", placeholder: "0", value: "0" },
      { name: "status", label: "Current status", placeholder: "Still swimming, archived, unclear..." },
      { name: "notes", label: "Initial read", type: "textarea", placeholder: "The first lore hook." }
    ]
  },
  karma: {
    title: "Add karma",
    button: "Post karma",
    fields: [
      { name: "title", label: "What happened", placeholder: "Good deed or certified nonsense", required: true },
      { name: "value", label: "Point value", type: "number", step: "1", placeholder: "+5 or -3", required: true },
      { name: "notes", label: "Context", type: "textarea", placeholder: "Why the karma court ruled this way." }
    ]
  },
  lexicon: {
    title: "Add expression",
    button: "File definition",
    fields: [
      { name: "term", label: "Expression", placeholder: "Bestie phrase", required: true },
      { name: "meaning", label: "Translation", type: "textarea", placeholder: "What normal people think it means." },
      { name: "context", label: "Context", placeholder: "Where it escaped into the world." }
    ]
  },
  quotes: {
    title: "Add quote",
    button: "Save quote",
    fields: [
      { name: "quote", label: "Quote", type: "textarea", placeholder: "Put the debrief line here.", required: true },
      { name: "context", label: "Context", placeholder: "Where, when, why everyone froze." }
    ]
  },
  flush: {
    title: "Add mistake",
    button: "Refuse to flush",
    fields: [
      { name: "title", label: "Incident", placeholder: "The thing he cannot outgrow", required: true },
      { name: "severity", label: "Flush resistance", type: "number", min: "1", max: "10", step: "1", value: "5" },
      { name: "notes", label: "Receipts", type: "textarea", placeholder: "Why this remains permanently buoyant." }
    ]
  },
  credit: {
    title: "Give credit",
    button: "Launch praise",
    fields: [
      { name: "title", label: "Good thing", placeholder: "Nice gesture, clutch moment, rare wisdom", required: true },
      { name: "notes", label: "Why it counts", type: "textarea", placeholder: "The sincere part. He did earn it." }
    ]
  },
  quirks: {
    title: "Add field note",
    button: "Log quirk",
    fields: [
      { name: "title", label: "Quirk", placeholder: "Observed behavior", required: true },
      { name: "evidence", label: "Evidence", type: "textarea", placeholder: "Small detail, repeated pattern, aquarium hypothesis." }
    ]
  },
  quality: {
    title: "Add quality",
    button: "Update board",
    fields: [
      {
        name: "side",
        label: "Side",
        type: "select",
        options: [
          ["best", "Best quality"],
          ["worst", "Worst quality"]
        ]
      },
      { name: "title", label: "Quality", placeholder: "The scouting report headline", required: true },
      { name: "notes", label: "Color commentary", type: "textarea", placeholder: "Why it belongs on this side." }
    ]
  },
  friends: {
    title: "Add friend",
    button: "Set roster",
    fields: [
      { name: "name", label: "Name", placeholder: "Friend name", required: true },
      {
        name: "role",
        label: "Roster slot",
        type: "select",
        options: [
          ["starter", "Starter"],
          ["bench", "Benched"]
        ]
      },
      { name: "accent", label: "Maryland accent note", placeholder: "How this person sounds in the scouting report." },
      { name: "notes", label: "Notes", type: "textarea", placeholder: "Why they are starting or sitting." }
    ]
  },
  trips: {
    title: "Add trip",
    button: "Stamp passport",
    fields: [
      { name: "place", label: "Place", placeholder: "Destination or visit", required: true },
      { name: "date", label: "Date", type: "date" },
      { name: "code", label: "Trip code", placeholder: "Optional fake boarding-pass code" },
      { name: "notes", label: "Travel lore", type: "textarea", placeholder: "What happened, who survived, what snack carried the day." }
    ]
  },
  memories: {
    title: "Add memory",
    button: "Pin memory",
    fields: [
      { name: "title", label: "Memory", placeholder: "Golden-hour headline", required: true },
      { name: "date", label: "Date", type: "date" },
      { name: "notes", label: "Why it belongs here", type: "textarea", placeholder: "The warm, funny, actually-good part." }
    ]
  }
};

const state = {
  db: null,
  records: [],
  route: "home",
  detailId: "",
  lastRouteKey: ""
};

const els = {
  app: document.getElementById("app"),
  main: document.getElementById("main"),
  crumb: document.getElementById("sectionCrumb"),
  drawer: document.getElementById("drawer"),
  drawerNav: document.getElementById("drawerNav"),
  scrim: document.getElementById("scrim"),
  toast: document.getElementById("toast"),
  modal: document.getElementById("modal"),
  modalTitle: document.getElementById("modalTitle"),
  modalBody: document.getElementById("modalBody"),
  modalActions: document.getElementById("modalActions"),
  importFile: document.getElementById("importFile")
};

document.addEventListener("DOMContentLoaded", init);

async function init() {
  state.db = await openDatabase();
  await requestPersistentStorageOnce();
  state.records = await getAllRecords();
  bindEvents();
  registerServiceWorker();
  navigateFromHash();
  window.addEventListener("hashchange", navigateFromHash);
}

function bindEvents() {
  document.getElementById("menuButton").addEventListener("click", openDrawer);
  document.getElementById("closeDrawerButton").addEventListener("click", closeDrawer);
  els.scrim.addEventListener("click", closeDrawer);
  document.getElementById("backupButton").addEventListener("click", exportBackup);
  document.getElementById("importButton").addEventListener("click", () => els.importFile.click());
  els.importFile.addEventListener("change", handleImportPick);

  document.addEventListener("click", async (event) => {
    const actionEl = event.target.closest("[data-action]");
    if (!actionEl) return;

    const action = actionEl.dataset.action;
    if (action === "go") {
      event.preventDefault();
      go(actionEl.dataset.route || "home");
      closeDrawer();
    }

    if (action === "open-dating") {
      event.preventDefault();
      go(`dating/${actionEl.dataset.id}`);
    }

    if (action === "delete") {
      event.preventDefault();
      await confirmAndDelete(actionEl.dataset.id);
    }
  });

  document.addEventListener("submit", async (event) => {
    const form = event.target.closest("form[data-form-type]");
    if (!form) return;
    event.preventDefault();
    await handleFormSubmit(form);
  });

  document.addEventListener("input", (event) => {
    if (event.target.matches("[data-rating-input]")) {
      const output = document.querySelector("[data-rating-output]");
      if (output) output.textContent = event.target.value;
    }
  });
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(RECORD_STORE)) {
        const records = db.createObjectStore(RECORD_STORE, { keyPath: "id" });
        records.createIndex("type", "type", { unique: false });
        records.createIndex("createdAt", "createdAt", { unique: false });
      }
      if (!db.objectStoreNames.contains(META_STORE)) {
        db.createObjectStore(META_STORE, { keyPath: "key" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function tx(storeName, mode = "readonly") {
  return state.db.transaction(storeName, mode).objectStore(storeName);
}

function requestToPromise(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function getAllRecords() {
  return requestToPromise(tx(RECORD_STORE).getAll()).then((records) =>
    records.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  );
}

function putRecord(record) {
  return requestToPromise(tx(RECORD_STORE, "readwrite").put(record));
}

function deleteRecord(id) {
  return requestToPromise(tx(RECORD_STORE, "readwrite").delete(id));
}

function getMeta(key) {
  return requestToPromise(tx(META_STORE).get(key));
}

function setMeta(key, value) {
  return requestToPromise(tx(META_STORE, "readwrite").put({ key, value }));
}

async function requestPersistentStorageOnce() {
  if (!navigator.storage || !navigator.storage.persist) return;
  const attempted = await getMeta("persistAttempted");
  if (attempted) return;

  let granted = false;
  try {
    granted = (await navigator.storage.persisted()) || (await navigator.storage.persist());
  } catch (error) {
    granted = false;
  }
  await setMeta("persistAttempted", { granted, at: new Date().toISOString() });
}

function navigateFromHash() {
  const raw = window.location.hash.replace(/^#\/?/, "") || "home";
  const [route, detailId = ""] = raw.split("/");
  state.route = SECTION_BY_ID[route] ? route : "home";
  state.detailId = detailId;
  render();
}

function go(route) {
  window.location.hash = `#${route}`;
  if (window.location.hash === `#${route}`) navigateFromHash();
}

function render() {
  const section = SECTION_BY_ID[state.route] || SECTION_BY_ID.home;
  const routeKey = `${state.route}/${state.detailId}`;
  els.app.dataset.theme = section.theme;
  els.crumb.textContent = state.detailId && state.route === "dating" ? "Dating detail" : section.crumb;
  updateThemeColor(section.theme);
  renderDrawer();

  let html = "";
  if (state.route === "home") html = renderHome();
  if (state.route === "dating") html = state.detailId ? renderDatingDetail(state.detailId) : renderDating();
  if (state.route === "karma") html = renderKarma();
  if (state.route === "review") html = renderReview();
  if (state.route === "lexicon") html = renderGeneric("lexicon", renderLexiconCard);
  if (state.route === "quotes") html = renderGeneric("quotes", renderQuoteCard);
  if (state.route === "flush") html = renderGeneric("flush", renderFlushCard);
  if (state.route === "credit") html = renderGeneric("credit", renderCreditCard);
  if (state.route === "quirks") html = renderGeneric("quirks", renderQuirkCard);
  if (state.route === "qualities") html = renderQualities();
  if (state.route === "friends") html = renderGeneric("friends", renderFriendCard);
  if (state.route === "trips") html = renderGeneric("trips", renderTripCard);
  if (state.route === "memories") html = renderGeneric("memories", renderMemoryCard);

  els.main.innerHTML = html;
  if (state.lastRouteKey !== routeKey) {
    els.main.scrollTo({ top: 0, behavior: "instant" in document.documentElement.style ? "instant" : "auto" });
    state.lastRouteKey = routeKey;
  }
}

function renderDrawer() {
  els.drawerNav.innerHTML = SECTIONS.map((section) => {
    const count = section.id === "home" ? state.records.length : countForSection(section.id);
    return `
      <button class="nav-item" type="button" data-action="go" data-route="${section.id}" aria-current="${state.route === section.id ? "page" : "false"}">
        ${icon(section.icon)}
        <span><strong>${escapeHtml(section.nav)}</strong><small>${escapeHtml(section.crumb)}</small></span>
        <span class="nav-count">${count}</span>
      </button>`;
  }).join("");
}

function renderHome() {
  const totalLore = state.records.length;
  return `
    <section class="screen hero">
      <div class="cover">
        <div>
          <div class="cover-stamp">${icon("fish")} Bestie Tracker, but with governance</div>
          <h1>Bestie HQ</h1>
          <p>A home-screen command center for Ty, nicknamed Bestie: goldfish mascot, friendship receipts, Reddit math, and enough lore categories to make a normal person nervous.</p>
        </div>
        <div class="mascot-stage" aria-hidden="true">${icon("goldfishMascot")}</div>
        <div class="toolbar-row">
          <article class="metric-card">
            <strong>Total lore items</strong>
            <span class="big-number">${totalLore}</span>
            <span>Stored only on this device.</span>
          </article>
          <article class="metric-card">
            <strong>Current rating</strong>
            <span class="big-number">${latestReviewRating()}</span>
            <span>Friendship Review score, not karma.</span>
          </article>
          <article class="metric-card">
            <strong>Karma total</strong>
            <span class="big-number ${karmaToneClass()}">${signedNumber(karmaTotal())}</span>
            <span>Separate all-time ledger.</span>
          </article>
        </div>
      </div>

      <div class="dossier-grid">
        ${FACTS.map((fact, index) => `
          <article class="fact-card" style="--delay:${index * 45}ms">
            ${icon(fact[0])}
            <span><strong>${escapeHtml(fact[1])}</strong><span>${escapeHtml(fact[2])}</span></span>
          </article>
        `).join("")}
      </div>

      <div class="hub-grid" aria-label="Bestie HQ sections">
        ${SECTIONS.filter((section) => section.id !== "home").map((section, index) => `
          <button class="hub-card" type="button" data-action="go" data-route="${section.id}" style="--card-accent:${section.accent};--delay:${index * 45}ms">
            <span class="section-icon">${icon(section.icon)}</span>
            <span>
              <strong>${escapeHtml(section.title)}</strong>
              <p>${escapeHtml(section.summary)}</p>
            </span>
            <span class="count">${countForSection(section.id)}</span>
          </button>
        `).join("")}
      </div>
    </section>`;
}

function renderSectionHead(sectionId, altText = "") {
  const section = SECTION_BY_ID[sectionId];
  return `
    <div class="section-head">
      <span class="section-icon">${icon(section.icon)}</span>
      <div class="section-title">
        <h1>${escapeHtml(section.title)}</h1>
        <p>${escapeHtml(altText || section.summary)}</p>
      </div>
    </div>`;
}

function renderGeneric(type, cardRenderer) {
  const section = SECTION_BY_ID[type];
  const records = recordsOf(type);
  return `
    <section class="screen">
      ${renderSectionHead(type)}
      <div class="two-column">
        ${renderForm(type)}
        <div class="stack">
          ${records.length ? records.map(cardRenderer).join("") : renderEmpty(type)}
        </div>
      </div>
    </section>`;
}

function renderForm(type, overrides = {}) {
  const def = overrides.def || FORM_DEFS[type];
  const formType = overrides.formType || type;
  const hiddenFields = overrides.hiddenFields || {};
  return `
    <article class="form-card">
      <h2>${escapeHtml(overrides.title || def.title)}</h2>
      <form class="entry-form" data-form-type="${escapeHtml(formType)}">
        ${Object.entries(hiddenFields).map(([name, value]) => `<input type="hidden" name="${escapeHtml(name)}" value="${escapeHtml(value)}">`).join("")}
        <div class="form-grid">
          ${def.fields.map((field) => renderField(field)).join("")}
        </div>
        <button class="button" type="submit">${icon("plus")} ${escapeHtml(overrides.button || def.button)}</button>
      </form>
    </article>`;
}

function renderField(field) {
  const id = `field-${field.name}-${Math.random().toString(36).slice(2, 8)}`;
  const common = `name="${escapeHtml(field.name)}" id="${id}" ${field.required ? "required" : ""}`;
  const value = field.value ? `value="${escapeHtml(field.value)}"` : "";
  const placeholder = field.placeholder ? `placeholder="${escapeHtml(field.placeholder)}"` : "";

  if (field.type === "textarea") {
    return `
      <div class="field">
        <label for="${id}">${escapeHtml(field.label)}</label>
        <textarea ${common} ${placeholder}></textarea>
      </div>`;
  }

  if (field.type === "select") {
    return `
      <div class="field">
        <label for="${id}">${escapeHtml(field.label)}</label>
        <select ${common}>
          ${field.options.map(([optionValue, label]) => `<option value="${escapeHtml(optionValue)}">${escapeHtml(label)}</option>`).join("")}
        </select>
      </div>`;
  }

  const min = field.min ? `min="${escapeHtml(field.min)}"` : "";
  const max = field.max ? `max="${escapeHtml(field.max)}"` : "";
  const step = field.step ? `step="${escapeHtml(field.step)}"` : "";
  const type = field.type || "text";
  return `
    <div class="field">
      <label for="${id}">${escapeHtml(field.label)}</label>
      <input ${common} type="${escapeHtml(type)}" ${placeholder} ${value} ${min} ${max} ${step}>
    </div>`;
}

function renderEmpty(type) {
  const copy = {
    dating: "No fish in the tank yet. Add a name when the debrief provides one.",
    karma: "The karma court is waiting for evidence.",
    review: "No rating history yet. Slide with care.",
    lexicon: "No expressions filed. Dartmouth linguistics remains calm, for now.",
    quotes: "No quotes yet. The next debrief may fix that.",
    flush: "Nothing refusing to flush yet. Suspiciously clean.",
    credit: "No launchpad praise yet. Give credit when credit is due.",
    quirks: "No field notes yet. Observation goggles on.",
    qualities: "No qualities scored yet. The rink clock is running.",
    friends: "No roster names yet. Starters and bench are empty.",
    trips: "No travel stamps yet. Passport desk is open.",
    memories: "No memories pinned yet. Save the good ones here."
  };
  return `
    <article class="empty-card">
      <span class="empty-art">${icon(SECTION_BY_ID[type]?.icon || "goldfish")}</span>
      <h2>Awaiting lore</h2>
      <p>${escapeHtml(copy[type] || "Nothing here yet.")}</p>
    </article>`;
}

function renderDating() {
  const situations = recordsOf("dating");
  return `
    <section class="screen">
      ${renderSectionHead("dating", "Plenty of Fish, but the aquarium has receipts. Tap a name to open the detail log.")}
      <div class="two-column">
        ${renderForm("dating")}
        <div class="stack">
          ${situations.length ? situations.map(renderDatingCard).join("") : renderEmpty("dating")}
        </div>
      </div>
    </section>`;
}

function renderDatingCard(record, index = 0) {
  const v = record.values;
  const logCount = state.records.filter((item) => item.type === "datingLog" && item.values.parentId === record.id).length;
  return `
    <article class="list-card interactive" data-action="open-dating" data-id="${escapeHtml(record.id)}" style="--delay:${index * 45}ms">
      <div>
        <strong>${escapeHtml(v.name || "Unnamed situation")}</strong>
        <span>${numberOrZero(v.dates)} date${numberOrZero(v.dates) === 1 ? "" : "s"} logged. ${logCount} lore entr${logCount === 1 ? "y" : "ies"}.</span>
        ${v.status ? `<span class="meta-line">${escapeHtml(v.status)}</span>` : ""}
        ${v.notes ? `<p>${formatText(v.notes)}</p>` : ""}
      </div>
      <div class="card-actions">
        ${icon("chevron")}
        <button class="delete-link" type="button" data-action="delete" data-id="${escapeHtml(record.id)}">Delete</button>
      </div>
    </article>`;
}

function renderDatingDetail(id) {
  const record = state.records.find((item) => item.id === id && item.type === "dating");
  if (!record) {
    return `
      <section class="screen">
        ${renderSectionHead("dating", "That dating file is not on this device.")}
        <button class="button secondary" type="button" data-action="go" data-route="dating">${icon("back")} Back to tank</button>
      </section>`;
  }

  const logs = state.records.filter((item) => item.type === "datingLog" && item.values.parentId === id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const updateDef = {
    title: "Update situation",
    button: "Save update",
    fields: [
      { name: "dates", label: "Number of dates", type: "number", min: "0", step: "1", value: String(numberOrZero(record.values.dates)) },
      { name: "status", label: "Current status", placeholder: "Still swimming, archived, unclear...", value: record.values.status || "" },
      { name: "notes", label: "Summary notes", type: "textarea", placeholder: "Latest read." }
    ]
  };
  const logDef = {
    title: "Add detail log",
    button: "Add lore",
    fields: [
      {
        name: "kind",
        label: "Log type",
        type: "select",
        options: [
          ["Memorable lore", "Memorable lore"],
          ["Funny moment", "Funny moment"],
          ["Joke", "Joke"],
          ["Ongoing bit", "Ongoing bit"],
          ["Other", "Other"]
        ]
      },
      { name: "body", label: "Entry", type: "textarea", placeholder: "What happened?", required: true }
    ]
  };

  return `
    <section class="screen">
      <div class="detail-top">
        <div>
          <button class="button secondary" type="button" data-action="go" data-route="dating">${icon("back")} Tank</button>
          <h1>${escapeHtml(record.values.name || "Dating detail")}</h1>
          ${record.values.status ? `<p class="meta-line">${escapeHtml(record.values.status)}</p>` : ""}
        </div>
        <div class="detail-count">${numberOrZero(record.values.dates)}<span>dates</span></div>
      </div>
      <div class="two-column">
        <div class="stack">
          ${renderForm("datingLog", { def: logDef, formType: "datingLog", hiddenFields: { parentId: id } })}
          ${renderForm("datingUpdate", { def: updateDef, formType: "datingUpdate", hiddenFields: { id } })}
        </div>
        <div class="stack">
          ${logs.length ? logs.map(renderDatingLogCard).join("") : renderEmpty("dating")}
        </div>
      </div>
    </section>`;
}

function renderDatingLogCard(record, index = 0) {
  return `
    <article class="list-card" style="--delay:${index * 45}ms">
      <strong>${escapeHtml(record.values.kind || "Lore")}</strong>
      <span>${formatDate(record.createdAt)}</span>
      <p>${formatText(record.values.body || "")}</p>
      <div class="card-actions">
        <button class="delete-link" type="button" data-action="delete" data-id="${escapeHtml(record.id)}">Delete</button>
      </div>
    </article>`;
}

function renderKarma() {
  const records = recordsOf("karma");
  const total = karmaTotal();
  return `
    <section class="screen">
      ${renderSectionHead("karma", "A Reddit-style ledger where good moves earn points and nonsense gets downvoted by history.")}
      <div class="toolbar-row">
        <article class="metric-card">
          <strong>All-time karma</strong>
          <span class="big-number ${karmaToneClass()}">${signedNumber(total)}</span>
          <span>${total >= 0 ? "Currently above water." : "Currently in comment-section danger."}</span>
        </article>
      </div>
      <div class="two-column">
        ${renderForm("karma")}
        <div class="stack">
          ${records.length ? records.map(renderKarmaCard).join("") : renderEmpty("karma")}
        </div>
      </div>
    </section>`;
}

function renderKarmaCard(record, index = 0) {
  const value = Number(record.values.value || 0);
  const tone = value > 0 ? "positive" : value < 0 ? "negative" : "neutral";
  return `
    <article class="list-card interactive" style="--delay:${index * 45}ms">
      <div>
        <strong>${escapeHtml(record.values.title || "Karma entry")}</strong>
        <span>${formatDate(record.createdAt)}</span>
        ${record.values.notes ? `<p>${formatText(record.values.notes)}</p>` : ""}
      </div>
      <div class="card-actions">
        <span class="karma-value ${tone}">${signedNumber(value)}</span>
        <button class="delete-link" type="button" data-action="delete" data-id="${escapeHtml(record.id)}">Delete</button>
      </div>
    </article>`;
}

function renderReview() {
  const records = recordsOf("review").sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  const latest = latestReviewRating();
  return `
    <section class="screen">
      ${renderSectionHead("review", "The slider tracks current friend rating over time. Karma remains a separate all-time market.")}
      <div class="two-column">
        <article class="form-card">
          <h2>Log rating</h2>
          <form class="entry-form" data-form-type="review">
            <div class="review-meter">
              <div class="field">
                <label for="rating">Friend rating</label>
                <div class="slider-line">
                  <input id="rating" name="rating" type="range" min="1" max="10" step="1" value="${escapeHtml(String(latest === "N/A" ? 7 : latest))}" data-rating-input>
                  <output class="rating-output" data-rating-output>${escapeHtml(String(latest === "N/A" ? 7 : latest))}</output>
                </div>
              </div>
              <div class="field">
                <label for="showingUp">Showing up</label>
                <textarea id="showingUp" name="showingUp" placeholder="Did he show up, or just emotionally buffer?"></textarea>
              </div>
              <div class="field">
                <label for="understanding">Seeing and understanding her</label>
                <textarea id="understanding" name="understanding" placeholder="Evidence that he actually gets it."></textarea>
              </div>
              <div class="field">
                <label for="notes">Analyst note</label>
                <textarea id="notes" name="notes" placeholder="Finance-bro commentary, but useful."></textarea>
              </div>
            </div>
            <button class="button" type="submit">${icon("plus")} Log rating</button>
          </form>
        </article>
        <div class="stack">
          <article class="metric-card">
            <strong>Trend</strong>
            ${renderSparkline(records)}
            <span>${records.length ? `${records.length} rating${records.length === 1 ? "" : "s"} logged.` : "No rating history yet."}</span>
          </article>
          ${records.length ? records.slice().reverse().map(renderReviewCard).join("") : renderEmpty("review")}
        </div>
      </div>
    </section>`;
}

function renderReviewCard(record, index = 0) {
  return `
    <article class="list-card" style="--delay:${index * 45}ms">
      <strong>Friend rating: ${escapeHtml(String(record.values.rating || "N/A"))}/10</strong>
      <span>${formatDate(record.createdAt)}</span>
      ${record.values.showingUp ? `<p><strong>Showing up:</strong> ${formatText(record.values.showingUp)}</p>` : ""}
      ${record.values.understanding ? `<p><strong>Understanding:</strong> ${formatText(record.values.understanding)}</p>` : ""}
      ${record.values.notes ? `<p>${formatText(record.values.notes)}</p>` : ""}
      <div class="card-actions">
        <button class="delete-link" type="button" data-action="delete" data-id="${escapeHtml(record.id)}">Delete</button>
      </div>
    </article>`;
}

function renderSparkline(records) {
  if (!records.length) {
    return `
      <svg class="sparkline" viewBox="0 0 320 110" role="img" aria-label="No ratings yet">
        <path d="M20 86 C 82 60, 122 84, 168 62 S 250 38, 300 48" opacity="0.28"></path>
      </svg>`;
  }
  const points = records.map((record, index) => {
    const x = records.length === 1 ? 160 : 20 + (index * 280) / (records.length - 1);
    const rating = clamp(Number(record.values.rating || 1), 1, 10);
    const y = 92 - ((rating - 1) / 9) * 74;
    return [x, y];
  });
  const d = points.map((point, index) => `${index === 0 ? "M" : "L"} ${point[0].toFixed(1)} ${point[1].toFixed(1)}`).join(" ");
  return `
    <svg class="sparkline" viewBox="0 0 320 110" role="img" aria-label="Friendship rating trend">
      <path d="${d}"></path>
      ${points.map((point) => `<circle cx="${point[0].toFixed(1)}" cy="${point[1].toFixed(1)}" r="5"></circle>`).join("")}
    </svg>`;
}

function renderQualities() {
  const best = recordsOf("quality").filter((record) => record.values.side === "best");
  const worst = recordsOf("quality").filter((record) => record.values.side !== "best");
  return `
    <section class="screen">
      ${renderSectionHead("qualities", "Hockey scoreboard logic: best qualities on one side, worst qualities staring back from the other.")}
      <div class="two-column">
        ${renderForm("quality")}
        <div class="scoreboard">
          <section class="split-panel best">
            <h2>Best qualities</h2>
            <div class="stack">${best.length ? best.map(renderQualityCard).join("") : renderPanelEmpty("No best qualities scored yet. The home bench is available.")}</div>
          </section>
          <section class="split-panel worst">
            <h2>Worst qualities</h2>
            <div class="stack">${worst.length ? worst.map(renderQualityCard).join("") : renderPanelEmpty("No worst qualities scored yet. The penalty box is calm.")}</div>
          </section>
        </div>
      </div>
    </section>`;
}

function renderPanelEmpty(message) {
  return `<p class="panel-empty">${escapeHtml(message)}</p>`;
}

function renderLexiconCard(record, index = 0) {
  return `
    <article class="list-card dictionary-card" style="--delay:${index * 45}ms">
      <strong>${escapeHtml(record.values.term || "Untitled expression")}</strong>
      ${record.values.meaning ? `<p>${formatText(record.values.meaning)}</p>` : ""}
      ${record.values.context ? `<span>Context: ${escapeHtml(record.values.context)}</span>` : ""}
      ${deleteButton(record.id)}
    </article>`;
}

function renderQuoteCard(record, index = 0) {
  return `
    <article class="list-card" style="--delay:${index * 45}ms">
      <blockquote>"${formatText(record.values.quote || "")}"</blockquote>
      ${record.values.context ? `<span>${escapeHtml(record.values.context)}</span>` : ""}
      ${deleteButton(record.id)}
    </article>`;
}

function renderFlushCard(record, index = 0) {
  const severity = clamp(Number(record.values.severity || 5), 1, 10);
  return `
    <article class="list-card" style="--delay:${index * 45}ms">
      <strong>${escapeHtml(record.values.title || "Unflushable incident")}</strong>
      <span>Flush resistance: ${severity}/10</span>
      ${record.values.notes ? `<p>${formatText(record.values.notes)}</p>` : ""}
      ${deleteButton(record.id)}
    </article>`;
}

function renderCreditCard(record, index = 0) {
  return `
    <article class="list-card" style="--delay:${index * 45}ms">
      <strong>${escapeHtml(record.values.title || "Good thing")}</strong>
      <span>${formatDate(record.createdAt)}</span>
      ${record.values.notes ? `<p>${formatText(record.values.notes)}</p>` : ""}
      ${deleteButton(record.id)}
    </article>`;
}

function renderQuirkCard(record, index = 0) {
  return `
    <article class="list-card" style="--delay:${index * 45}ms">
      <strong>${escapeHtml(record.values.title || "Field note")}</strong>
      ${record.values.evidence ? `<p>${formatText(record.values.evidence)}</p>` : ""}
      ${deleteButton(record.id)}
    </article>`;
}

function renderQualityCard(record, index = 0) {
  return `
    <article class="list-card" style="--delay:${index * 45}ms">
      <strong>${escapeHtml(record.values.title || "Quality")}</strong>
      ${record.values.notes ? `<p>${formatText(record.values.notes)}</p>` : ""}
      ${deleteButton(record.id)}
    </article>`;
}

function renderFriendCard(record, index = 0) {
  const role = record.values.role === "bench" ? "Benched" : "Starter";
  return `
    <article class="list-card" style="--delay:${index * 45}ms">
      <strong>${escapeHtml(record.values.name || "Unnamed friend")}</strong>
      <span class="roster-role">${escapeHtml(role)}</span>
      ${record.values.accent ? `<span>Maryland accent note: ${escapeHtml(record.values.accent)}</span>` : ""}
      ${record.values.notes ? `<p>${formatText(record.values.notes)}</p>` : ""}
      ${deleteButton(record.id)}
    </article>`;
}

function renderTripCard(record, index = 0) {
  return `
    <article class="list-card boarding-pass" style="--delay:${index * 45}ms">
      <strong>${escapeHtml(record.values.place || "Trip")}</strong>
      <span>${record.values.date ? formatDate(record.values.date) : formatDate(record.createdAt)} ${record.values.code ? `- ${escapeHtml(record.values.code)}` : ""}</span>
      ${record.values.notes ? `<p>${formatText(record.values.notes)}</p>` : ""}
      ${deleteButton(record.id)}
    </article>`;
}

function renderMemoryCard(record, index = 0) {
  return `
    <article class="list-card polaroid" style="--delay:${index * 45}ms;--tilt:${index % 2 ? "1.3deg" : "-1deg"}">
      <strong>${escapeHtml(record.values.title || "Memory")}</strong>
      <span>${record.values.date ? formatDate(record.values.date) : formatDate(record.createdAt)}</span>
      ${record.values.notes ? `<p>${formatText(record.values.notes)}</p>` : ""}
      ${deleteButton(record.id)}
    </article>`;
}

function deleteButton(id) {
  return `
    <div class="card-actions">
      <button class="delete-link" type="button" data-action="delete" data-id="${escapeHtml(id)}">Delete</button>
    </div>`;
}

async function handleFormSubmit(form) {
  const formType = form.dataset.formType;
  const values = Object.fromEntries(new FormData(form).entries());

  if (formType === "datingUpdate") {
    await updateDating(values);
    return;
  }

  const type = formType === "quality" ? "quality" : formType;
  if (!RECORD_TYPES.has(type)) return;

  const normalized = normalizeValues(type, values);
  const record = {
    id: makeId(),
    type,
    values: normalized,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  await putRecord(record);
  state.records = await getAllRecords();
  form.reset();
  showToast(toastForType(type));
  render();
}

async function updateDating(values) {
  const record = state.records.find((item) => item.id === values.id && item.type === "dating");
  if (!record) return;
  record.values = {
    ...record.values,
    dates: numberOrZero(values.dates),
    status: values.status || "",
    notes: values.notes || record.values.notes || ""
  };
  record.updatedAt = new Date().toISOString();
  await putRecord(record);
  state.records = await getAllRecords();
  showToast("Dating situation updated.");
  render();
}

function normalizeValues(type, values) {
  const clean = {};
  Object.entries(values).forEach(([key, value]) => {
    clean[key] = typeof value === "string" ? value.trim() : value;
  });

  if (type === "karma") clean.value = Number(clean.value || 0);
  if (type === "review") clean.rating = clamp(Number(clean.rating || 1), 1, 10);
  if (type === "dating") clean.dates = numberOrZero(clean.dates);
  if (type === "flush") clean.severity = clamp(Number(clean.severity || 5), 1, 10);
  return clean;
}

async function confirmAndDelete(id) {
  const record = state.records.find((item) => item.id === id);
  if (!record) return;
  const extra = record.type === "dating"
    ? state.records.filter((item) => item.type === "datingLog" && item.values.parentId === id).length
    : 0;
  const body = extra
    ? `This permanently removes this dating situation and ${extra} attached detail entr${extra === 1 ? "y" : "ies"} from this device. Back up first if you might want it later.`
    : "This permanently removes this entry from this device. Back up first if you might want it later.";

  const ok = await askModal({
    title: "Delete entry?",
    body,
    confirmText: "Delete",
    cancelText: "Keep it",
    danger: true
  });
  if (!ok) return;

  if (record.type === "dating") {
    const attached = state.records.filter((item) => item.type === "datingLog" && item.values.parentId === id);
    await Promise.all(attached.map((item) => deleteRecord(item.id)));
  }
  await deleteRecord(id);
  state.records = await getAllRecords();
  showToast("Entry deleted.");
  render();
}

async function exportBackup() {
  const payload = {
    app: "Bestie HQ",
    backupVersion: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    records: state.records
  };
  const json = JSON.stringify(payload, null, 2);
  const fileName = `bestie-hq-backup-${new Date().toISOString().slice(0, 10)}.json`;
  const file = new File([json], fileName, { type: "application/json" });

  try {
    if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
      await navigator.share({
        title: "Bestie HQ Backup",
        text: "Bestie HQ on-device data backup.",
        files: [file]
      });
      showToast("Backup sent to the share sheet.");
      return;
    }
  } catch (error) {
    if (error && error.name === "AbortError") return;
  }

  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast("Backup downloaded.");
}

async function handleImportPick(event) {
  const file = event.target.files && event.target.files[0];
  event.target.value = "";
  if (!file) return;

  let parsed;
  try {
    parsed = JSON.parse(await file.text());
  } catch (error) {
    showToast("That backup file could not be read.");
    return;
  }

  const incoming = normalizeImportPayload(parsed);
  if (!incoming.length) {
    showToast("No Bestie HQ records found in that file.");
    return;
  }

  const plan = buildImportPlan(incoming);
  const ok = await askModal({
    title: "Import backup?",
    body: `${plan.add.length} new, ${plan.copyConflicts.length} conflicting cop${plan.copyConflicts.length === 1 ? "y" : "ies"}, ${plan.skip.length} exact duplicate${plan.skip.length === 1 ? "" : "s"}. Nothing will be deleted or overwritten.`,
    confirmText: "Merge safely",
    cancelText: "Cancel"
  });
  if (!ok) return;

  await Promise.all([...plan.add, ...plan.copyConflicts].map((record) => putRecord(record)));
  state.records = await getAllRecords();
  showToast("Import merged safely.");
  render();
}

function normalizeImportPayload(payload) {
  const rawRecords = Array.isArray(payload?.records) ? payload.records : Array.isArray(payload) ? payload : [];
  return rawRecords.map(normalizeImportedRecord).filter(Boolean);
}

function normalizeImportedRecord(raw) {
  if (!raw || typeof raw !== "object" || !RECORD_TYPES.has(raw.type)) return null;
  const now = new Date().toISOString();
  const values = raw.values && typeof raw.values === "object" ? JSON.parse(JSON.stringify(raw.values)) : {};
  return {
    id: typeof raw.id === "string" && raw.id.length ? raw.id.slice(0, 120) : makeId(),
    type: raw.type,
    values,
    createdAt: validDate(raw.createdAt) ? raw.createdAt : now,
    updatedAt: validDate(raw.updatedAt) ? raw.updatedAt : now
  };
}

function buildImportPlan(incoming) {
  const existingById = new Map(state.records.map((record) => [record.id, record]));
  const seen = new Set();
  const plan = { add: [], copyConflicts: [], skip: [] };

  incoming.forEach((record) => {
    if (seen.has(record.id)) {
      record = { ...record, id: makeId() };
    }
    seen.add(record.id);
    const existing = existingById.get(record.id);
    if (!existing) {
      plan.add.push(record);
      return;
    }
    if (recordSignature(existing) === recordSignature(record)) {
      plan.skip.push(record);
      return;
    }
    plan.copyConflicts.push({
      ...record,
      id: makeId(),
      values: { ...record.values, restoredFromId: record.id },
      updatedAt: new Date().toISOString()
    });
  });

  return plan;
}

function recordSignature(record) {
  return JSON.stringify({
    type: record.type,
    values: record.values,
    createdAt: record.createdAt
  });
}

function askModal({ title, body, confirmText = "Confirm", cancelText = "Cancel", danger = false }) {
  return new Promise((resolve) => {
    els.modalTitle.textContent = title;
    els.modalBody.textContent = body;
    els.modalActions.innerHTML = `
      <button class="button secondary" type="button" data-modal-choice="cancel">${escapeHtml(cancelText)}</button>
      <button class="button ${danger ? "danger" : ""}" type="button" data-modal-choice="confirm">${escapeHtml(confirmText)}</button>
    `;
    els.modal.classList.add("open");
    els.modal.setAttribute("aria-hidden", "false");

    const onClick = (event) => {
      const choice = event.target.closest("[data-modal-choice]");
      if (!choice) return;
      els.modal.classList.remove("open");
      els.modal.setAttribute("aria-hidden", "true");
      els.modalActions.removeEventListener("click", onClick);
      resolve(choice.dataset.modalChoice === "confirm");
    };
    els.modalActions.addEventListener("click", onClick);
  });
}

function openDrawer() {
  els.scrim.hidden = false;
  // Do not depend on requestAnimationFrame here; backgrounded iOS PWAs can
  // throttle it, leaving the scrim visible while the drawer stays closed.
  void els.scrim.offsetHeight;
  els.scrim.classList.add("visible");
  els.drawer.classList.add("open");
  els.drawer.setAttribute("aria-hidden", "false");
}

function closeDrawer() {
  els.scrim.classList.remove("visible");
  els.drawer.classList.remove("open");
  els.drawer.setAttribute("aria-hidden", "true");
  window.setTimeout(() => {
    if (!els.drawer.classList.contains("open")) els.scrim.hidden = true;
  }, 260);
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator) || location.protocol === "file:") return;

  let refreshing = false;
  let hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController) {
      hadController = true;
      return;
    }
    if (refreshing) return;
    refreshing = true;
    window.location.reload();
  });

  const startRegistration = async () => {
    try {
      const registration = await navigator.serviceWorker.register("./sw.js");
      registration.update();
    } catch (error) {
      console.warn("Bestie HQ service worker registration failed", error);
    }
  };

  if (document.readyState === "complete") {
    startRegistration();
  } else {
    window.addEventListener("load", startRegistration, { once: true });
  }
}

function updateThemeColor(theme) {
  const colors = {
    home: "#f47f2c",
    dating: "#0f8fa3",
    karma: "#ff5c23",
    review: "#061c34",
    lexicon: "#1f6f46",
    quotes: "#ffef56",
    flush: "#2e98c6",
    credit: "#070b21",
    quirks: "#566b3f",
    qualities: "#1d65d8",
    friends: "#a6192e",
    trips: "#0b6b73",
    memories: "#d67232"
  };
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = colors[theme] || colors.home;
}

function recordsOf(type) {
  return state.records.filter((record) => record.type === type)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function countForSection(id) {
  if (id === "dating") return recordsOf("dating").length;
  if (id === "review") return recordsOf("review").length;
  if (id === "qualities") return recordsOf("quality").length;
  return recordsOf(id).length;
}

function latestReviewRating() {
  const latest = recordsOf("review")[0];
  return latest ? Number(latest.values.rating || 0) : "N/A";
}

function karmaTotal() {
  return recordsOf("karma").reduce((sum, record) => sum + Number(record.values.value || 0), 0);
}

function karmaToneClass() {
  const total = karmaTotal();
  if (total > 0) return "positive";
  if (total < 0) return "negative";
  return "";
}

function toastForType(type) {
  const copy = {
    dating: "Dating situation added.",
    datingLog: "Dating lore added.",
    karma: "Karma ledger updated.",
    review: "Friendship rating logged.",
    lexicon: "Expression filed.",
    quotes: "Quote saved.",
    flush: "Unflushable item saved.",
    credit: "Credit launched.",
    quirks: "Field note logged.",
    quality: "Scoreboard updated.",
    friends: "Roster updated.",
    trips: "Passport stamped.",
    memories: "Memory pinned."
  };
  return copy[type] || "Saved.";
}

let toastTimer = 0;
function showToast(message) {
  window.clearTimeout(toastTimer);
  els.toast.textContent = message;
  els.toast.classList.add("visible");
  toastTimer = window.setTimeout(() => els.toast.classList.remove("visible"), 2400);
}

function icon(name) {
  const icons = {
    plus: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"></path></svg>`,
    back: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6 9 12l6 6"></path></svg>`,
    chevron: `<svg class="mini-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"></path></svg>`,
    goldfish: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 32c8-12 25-17 39-7l10-7v28l-10-7C33 49 16 44 8 32Z"></path><path d="M31 35c-5 1-8 4-11 8 0-7 2-12 7-15 2 2 3 4 4 7Z"></path><circle cx="42" cy="29" r="3"></circle><path d="M13 31c3 2 7 3 11 3"></path></svg>`,
    goldfishMascot: `<svg viewBox="0 0 420 280" aria-hidden="true">
      <path d="M45 143c45-73 159-94 255-37l69-50v168l-69-50c-96 57-210 36-255-31Z" fill="#f47f2c" stroke="#241b15" stroke-width="12" stroke-linejoin="round"></path>
      <path d="M185 159c-31 12-54 34-72 67 1-54 17-91 52-111 12 17 19 33 20 44Z" fill="#f4c542" stroke="#241b15" stroke-width="10" stroke-linejoin="round"></path>
      <path d="M78 138c26 15 58 20 96 16" fill="none" stroke="#241b15" stroke-width="10" stroke-linecap="round"></path>
      <circle cx="264" cy="119" r="18" fill="#fff" stroke="#241b15" stroke-width="9"></circle>
      <circle cx="269" cy="118" r="7" fill="#241b15"></circle>
      <path d="M293 150c15 8 32 8 48 0" fill="none" stroke="#241b15" stroke-width="9" stroke-linecap="round"></path>
      <path d="M353 82c20 32 20 75 0 111" fill="none" stroke="#241b15" stroke-width="8" stroke-linecap="round"></path>
    </svg>`,
    fish: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12c4-6 11-7 16-2l3-3v10l-3-3c-5 5-12 4-16-2Z"></path><circle cx="15" cy="10" r="1"></circle><path d="M6 12c2 1 4 1 6 0"></path></svg>`,
    arrows: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 4-5 5h10l-5-5Z"></path><path d="m12 20 5-5H7l5 5Z"></path><path d="M12 9v6"></path></svg>`,
    chart: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19h16"></path><path d="M6 16V9"></path><path d="M12 16V5"></path><path d="M18 16v-7"></path></svg>`,
    book: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h7a4 4 0 0 1 4 4v13a4 4 0 0 0-4-4H5Z"></path><path d="M19 4h-3a4 4 0 0 0-4 4"></path><path d="M19 4v17h-3"></path></svg>`,
    chat: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6h14v10H9l-4 4Z"></path><path d="M8 10h8M8 13h5"></path></svg>`,
    flush: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v4H7Z"></path><path d="M5 8h14c0 8-3 13-7 13S5 16 5 8Z"></path><path d="M9 13c2 2 5 2 7 0"></path></svg>`,
    rocket: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4c3 1 5 3 6 6-2 5-6 8-12 9l-3-3c1-6 4-10 9-12Z"></path><path d="M14 4c0 3 3 6 6 6"></path><circle cx="14" cy="10" r="2"></circle><path d="M7 17 4 20"></path></svg>`,
    notebook: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h13v18H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z"></path><path d="M8 7h8M8 11h8M8 15h5"></path><path d="M6 3v18"></path></svg>`,
    hockey: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4v12c0 2 1 3 3 3h6"></path><path d="M16 19h4"></path><path d="M15 5 8 19"></path></svg>`,
    roster: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"></path><path d="M3 21a5 5 0 0 1 10 0"></path><path d="M16 8h5M16 13h5M16 18h5"></path></svg>`,
    passport: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h11a2 2 0 0 1 2 2v16H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z"></path><circle cx="12" cy="11" r="3"></circle><path d="M9 16h7"></path></svg>`,
    memory: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6h14v14H5Z"></path><path d="M8 6V4h8v2"></path><path d="m8 16 3-3 2 2 3-4 3 5"></path></svg>`,
    diploma: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 9 9-4 9 4-9 4Z"></path><path d="M7 11v5c3 2 7 2 10 0v-5"></path></svg>`,
    map: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 6 5-2 6 2 5-2v16l-5 2-6-2-5 2Z"></path><path d="M9 4v16M15 6v16"></path></svg>`,
    tank: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v14H4Z"></path><path d="M7 14c2-2 5-2 7 0 2 2 4 2 6 0"></path><path d="M8 10c2-2 5-2 7 0"></path></svg>`,
    wheat: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21V4"></path><path d="M8 7c0-2 2-4 4-4 0 3-1 5-4 7"></path><path d="M16 10c0-2-2-4-4-4 0 3 1 5 4 7"></path><path d="M8 13c0-2 2-4 4-4 0 3-1 5-4 7"></path><path d="M16 16c0-2-2-4-4-4 0 3 1 5 4 7"></path></svg>`,
    reddit: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11a7 5 0 0 0 10 0"></path><circle cx="8" cy="12" r="1"></circle><circle cx="16" cy="12" r="1"></circle><path d="M9 16c2 1 4 1 6 0"></path><path d="M12 7l2-4 4 1"></path><circle cx="19" cy="9" r="2"></circle><circle cx="5" cy="9" r="2"></circle></svg>`
  };
  return icons[name] || icons.goldfish;
}

function makeId() {
  if (crypto && crypto.randomUUID) return crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatText(value) {
  return escapeHtml(value).replace(/\n/g, "<br>");
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Undated";
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function validDate(value) {
  return typeof value === "string" && !Number.isNaN(new Date(value).getTime());
}

function numberOrZero(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? Math.round(number) : 0;
}

function signedNumber(value) {
  const number = Number(value || 0);
  return number > 0 ? `+${number}` : String(number);
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
