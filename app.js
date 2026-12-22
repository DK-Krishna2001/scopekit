(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const {icon, proposalHTML} = ScopeUI;
  const {limits, colors, currencies, calculate, decimal, money, parseUnits, maxRows} = ScopeKit;
  const form = $("details");
  const fields = Array.from(form.querySelectorAll("[name]"));
  let draft, pending, paused = false, timer;
  const alertUser = text => {
    $("notice").hidden = !text;
    $("notice").textContent = text;
  };
  function toast(text) {
    clearTimeout(timer);
    $("toast").textContent = text;
    timer = setTimeout(() => { $("toast").textContent = ""; }, 3800);
  }
  function status(saved) {
    const target = $("save");
    if (target.dataset.saved === String(saved)) return;
    target.dataset.saved = String(saved);
    target.innerHTML = saved ? icon("saved") + "Saved locally" : "Unsaved";
  }
  try {
    draft = ScopeKit.load(localStorage);
  } catch {
    draft = ScopeKit.create(true);
    paused = true;
    alertUser("Couldn’t open local storage or read the saved draft. Autosave is paused. Export JSON to keep your work. Starting a new proposal or importing a backup will retry saving.");
  }
  function persist() {
    if (paused) return status(false);
    try {
      ScopeKit.save(localStorage, draft);
      status(true);
    } catch {
      paused = true;
      status(false);
      alertUser("This browser couldn’t save the draft. Export JSON to keep your work before leaving.");
    }
  }
  window.addEventListener("storage", event => {
    if ((event.key === ScopeKit.key || event.key === null) && event.newValue !== JSON.stringify(draft)) {
      paused = true;
      status(false);
      alertUser("The saved draft changed in another tab. Autosave here is paused. Export this copy to keep it, then reload to see the saved version.");
      toast("Another tab changed the draft. Autosave paused.");
    }
  });

  for (const [code, label] of Object.entries(currencies)) {
    form.elements.currency.add(new Option(code + " – " + label, code));
  }
  fields.forEach(field => {
    if (limits[field.name]) field.maxLength = limits[field.name];
    field.addEventListener("input", () => {
      if (field.name === "date" && !field.validity.valid) return;
      draft[field.name] = field.value;
      refresh();
    });
  });
  form.addEventListener("submit", e => e.preventDefault());
  for (const [name, color] of Object.entries(colors)) {
    const button = document.createElement("button");
    button.title = name;
    button.setAttribute("aria-label", name);
    button.style.setProperty("--swatch",color);
    button.innerHTML = icon("check");
    button.onclick = () => { draft.color = name; refresh(); };
    $("colors").append(button);
  }

  const lists = {
    items: {add: $("add-item"), blank: ScopeKit.item, label:"deliverable",
      keys: {name:"Deliverable", hours:"Hours", rate:"Hourly rate"}, className:"item-grid"},
    milestones: {add: $("add-milestone"), blank: ScopeKit.milestone, label:"milestone",
      keys: {name:"Milestone", due:"Target date or period"}, className:"milestone-grid"}
  };
  function renderList(list) {
    const holder = $(list), spec = lists[list];
    holder.replaceChildren();
    spec.add.disabled = draft[list].length >= maxRows;
    draft[list].forEach((row, i) => {
      const group = document.createElement("div");
      group.className = spec.className;
      for (const [key,label] of Object.entries(spec.keys)) {
        const input = document.createElement("input");
        const numeric = key === "rate" || key === "hours";
        input.setAttribute("aria-label",label+" "+(i+1));
        input.value = row[key];
        input.maxLength = limits[key];
        input.placeholder = numeric ? "0" : label;
        if (numeric) {
          input.inputMode = "decimal";
          input.dataset.field = key;
          input.setAttribute("aria-describedby","number-error");
        }
        input.oninput = () => { row[key] = input.value; refresh(); };
        group.append(input);
      }
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "remove";
      remove.title = "Remove " + spec.label + " " + (i+1);
      remove.setAttribute("aria-label",remove.title);
      remove.innerHTML = icon("trash");
      remove.onclick = () => {
        draft[list].splice(i,1);
        renderList(list);
        refresh();
        (holder.children[i]?.lastElementChild || spec.add).focus();
      };
      group.append(remove);
      holder.append(group);
    });
  }
  for (const [list,spec] of Object.entries(lists)) {
    spec.add.onclick = () => {
      if (draft[list].length >= maxRows) return;
      const row = spec.blank();
      if (list === "items") row.rate = draft.items.at(-1)?.rate || "";
      draft[list].push(row);
      renderList(list);
      refresh();
      $(list).lastElementChild.firstElementChild.focus();
    };
  }

  function refresh(save = true) {
    const quote = calculate(draft.items);
    $("rate-label").textContent = "Rate (" + money(0n,draft.currency).replace(/[0\s]/g,"") + ")";
    for (const row of $("items").children) row.dataset.rate = $("rate-label").textContent;
    $("hours").textContent = decimal(quote.hours) + " hours";
    $("total").textContent = money(quote.total,draft.currency,true);
    $("number-error").hidden = quote.total !== null;
    for (const input of $("items").querySelectorAll("[data-field]")) {
      const invalid = parseUnits(input.value, input.dataset.field) === null;
      input.setAttribute("aria-invalid",String(invalid));
      if (invalid) input.setAttribute("aria-describedby","number-error");
      else input.removeAttribute("aria-describedby");
    }
    for (const button of $("colors").children) {
      button.setAttribute("aria-pressed",String(draft.color === button.title));
    }
    $("proposal").style.setProperty("--accent",colors[draft.color]);
    $("proposal").innerHTML = proposalHTML(draft);
    if (save) persist();
  }
  function load() {
    fields.forEach(field => { field.value = draft[field.name]; });
    renderList("items");
    renderList("milestones");
    refresh();
  }
  function valid() {
    const bad = form.querySelector('[aria-invalid="true"], :invalid');
    if (!bad) return true;
    if ($("full").open) $("full").close();
    switchView(false);
    bad.closest("details").open = true;
    bad.focus();
    bad.reportValidity();
    toast("Correct the highlighted field to continue.");
    return false;
  }
  function switchView(preview) {
    const switched = $("workspace").classList.toggle("show-preview",preview);
    $("edit-tab").setAttribute("aria-pressed",String(!switched));
    $("preview-tab").setAttribute("aria-pressed",String(switched));
    if (matchMedia("(max-width: 850px)").matches) window.scrollTo(0,0);
  }
  $("edit-tab").onclick = () => switchView(false);
  $("preview-tab").onclick = () => switchView(true);
  $("expand").onclick = () => {
    const pane = $("full").querySelector(".paper");
    pane.replaceChildren($("proposal").cloneNode(true));
    pane.firstElementChild.removeAttribute("id");
    $("full").showModal();
    pane.parentElement.scrollTop = 0;
  };
  $("close").onclick = () => $("full").close();
  $("full").onclick = e => { if (e.target === $("full")) $("full").close(); };
  $("print").onclick = $("full-print").onclick = () => {
    if (!valid()) return;
    if ($("full").open) $("full").close();
    const original = document.title;
    document.title = draft.project.trim() || "ScopeKit Proposal";
    window.print();
    document.title = original;
  };

  function ask(label,next) {
    $("question").textContent = label;
    pending = next;
    $("confirm").showModal();
  }
  $("new").onclick = () => ask("Start a new proposal?", ScopeKit.create());
  $("example").onclick = () => ask("Load the example proposal?", ScopeKit.create(true));
  $("cancel").onclick = () => $("confirm").close();
  $("replace").onclick = () => {
    draft = pending;
    paused = false;
    alertUser("");
    $("confirm").close();
    load();
    form.querySelectorAll("details").forEach(d => d.open = true);
    switchView(false);
    $("paper").parentElement.scrollTop = 0;
    window.scrollTo(0,0);
    form.elements.project.focus({preventScroll:true});
  };
  $("import").onclick = () => $("file").click();
  $("file").onchange = async e => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > ScopeKit.maxBytes) return toast("Choose a ScopeKit JSON backup under 1 MB.");
    try {
      const next = ScopeKit.importProposal(await file.text());
      ask("Import “"+ (next.project.trim() || "Untitled project") +"”?", next);
    } catch {
      toast("Invalid ScopeKit backup. Your current draft is unchanged.");
    }
  };
  $("export").onclick = () => {
    if (!valid()) return;
    const file = new Blob([JSON.stringify(draft,null,2)], {type:"application/json"});
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = (draft.project.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"") || "proposal") + ".scopekit.json";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  };
  load();
})();
