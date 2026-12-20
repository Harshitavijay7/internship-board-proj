(() => {
  const $ = (id) => document.getElementById(id);
  const form = $("filters"), searchEl = $("search"), domainEl = $("domain"), modeEl = $("mode");
  const listEl = $("list"), statusEl = $("status");
  const loadingEl = $("loading"), emptyEl = $("empty"), errorEl = $("error");

  let internships = [];
  const saved = new Set();

  // Pretends to be a network request so loading and error states are real.
  // Add ?error=1 to the URL to test the error state.
  function loadInternships() {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const forceError = new URLSearchParams(location.search).has("error");
        if (forceError || !Array.isArray(window.INTERNSHIPS)) reject(new Error("Failed to load"));
        else resolve(window.INTERNSHIPS);
      }, 500);
    });
  }

  function showOnly(which) {
    loadingEl.hidden = which !== "loading";
    emptyEl.hidden = which !== "empty";
    errorEl.hidden = which !== "error";
    listEl.hidden = which !== "list";
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function formatDate(iso) {
    return new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  }

  // One function builds every card from data, so the card is reusable.
  function createCard(item) {
    const li = el("li");
    const card = el("article", "card");
    card.setAttribute("aria-labelledby", `title-${item.id}`);

    const h2 = el("h2", "", item.title);
    h2.id = `title-${item.id}`;
    card.append(h2, el("p", "company", item.company));

    const badges = el("ul", "badges");
    badges.setAttribute("aria-label", "Tags");
    badges.append(el("li", "badge", item.domain), el("li", "badge mode", item.mode));
    card.append(badges);

    const dl = el("dl", "meta");
    [["Location", item.location], ["Duration", item.duration], ["Stipend", item.stipend], ["Apply by", formatDate(item.deadline)]]
      .forEach(([k, v]) => { dl.append(el("dt", "", k), el("dd", "", v)); });
    card.append(dl);

    card.append(el("p", "desc", item.description));
    card.append(el("p", "company", "Skills: " + item.skills.join(", ")));

    const actions = el("div", "card-actions");
    const save = el("button", "btn btn-secondary btn-save", saved.has(item.id) ? "Saved" : "Save");
    save.type = "button";
    save.setAttribute("aria-pressed", String(saved.has(item.id)));
    save.setAttribute("aria-label", `Save ${item.title} at ${item.company}`);
    save.addEventListener("click", () => {
      saved.has(item.id) ? saved.delete(item.id) : saved.add(item.id);
      const on = saved.has(item.id);
      save.setAttribute("aria-pressed", String(on));
      save.textContent = on ? "Saved" : "Save";
      statusEl.textContent = `${on ? "Saved" : "Removed"}: ${item.title}. ${saved.size} saved in total.`;
    });
    actions.append(save);
    card.append(actions);

    li.append(card);
    return li;
  }

  function getFiltered() {
    const q = searchEl.value.trim().toLowerCase();
    return internships.filter((i) => {
      const text = [i.title, i.company, i.domain, ...i.skills].join(" ").toLowerCase();
      return (!q || text.includes(q))
        && (domainEl.value === "all" || i.domain === domainEl.value)
        && (modeEl.value === "all" || i.mode === modeEl.value);
    });
  }

  function render() {
    const results = getFiltered();
    listEl.replaceChildren(...results.map(createCard));
    if (results.length === 0) {
      showOnly("empty");
      statusEl.textContent = "No internships match your filters.";
    } else {
      showOnly("list");
      statusEl.textContent = `Showing ${results.length} of ${internships.length} internships.`;
    }
  }

  function fillDomains() {
    [...new Set(internships.map((i) => i.domain))].sort().forEach((d) => {
      const opt = el("option", "", d);
      opt.value = d;
      domainEl.append(opt);
    });
  }

  async function init() {
    showOnly("loading");
    statusEl.textContent = "Loading internships…";
    try {
      internships = await loadInternships();
      if (domainEl.options.length === 1) fillDomains();
      render();
    } catch (err) {
      showOnly("error");
      statusEl.textContent = "Could not load internships.";
      $("retry").focus();
    }
  }

  function clearFilters() {
    form.reset();
    render();
    searchEl.focus();
  }

  // Events
  form.addEventListener("submit", (e) => e.preventDefault());
  form.addEventListener("input", render);
  form.addEventListener("change", render);
  form.addEventListener("reset", () => setTimeout(render, 0));
  $("empty-clear").addEventListener("click", clearFilters);
  $("retry").addEventListener("click", () => {
    // remove the ?error=1 flag so retry can succeed
    history.replaceState(null, "", location.pathname);
    init();
  });

  // Keyboard: "/" focuses search, Escape clears the search box
  document.addEventListener("keydown", (e) => {
    const typing = /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName);
    if (e.key === "/" && !typing) { e.preventDefault(); searchEl.focus(); }
  });
  searchEl.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && searchEl.value) { searchEl.value = ""; render(); }
  });

  init();
})();
