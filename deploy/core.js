(function (root) {
  "use strict";

  const key = "scopekit.proposal.v1";
  const colors = { Violet: "#6845ea", Blue: "#2563db", Teal: "#087669", Coral: "#bb4031" };
  const currencies = {
    USD: "US Dollar", EUR: "Euro", GBP: "British Pound", INR: "Indian Rupee",
    CAD: "Canadian Dollar", AUD: "Australian Dollar", NZD: "New Zealand Dollar",
    SGD: "Singapore Dollar", CHF: "Swiss Franc", BRL: "Brazilian Real",
    MXN: "Mexican Peso", ZAR: "South African Rand", AED: "UAE Dirham",
    PHP: "Philippine Peso", SEK: "Swedish Krona", HKD: "Hong Kong Dollar",
    PLN: "Polish Zloty", NOK: "Norwegian Krone", DKK: "Danish Krone"
  };
  const limits = {
    project: 160, client: 120, author: 120, overview: 4000, exclusions: 4000,
    revisions: 1000, terms: 6000, name: 200, due: 80, hours: 8, rate: 11
  };
  const maxRows = 100;
  const maxBytes = 1024 * 1024;
  const item = () => ({name: "", hours: "", rate: ""});
  const milestone = () => ({name: "", due: ""});

  function create(sample = false, today = new Date()) {
    const date = [today.getFullYear(), String(today.getMonth()+1).padStart(2,"0"),
      String(today.getDate()).padStart(2,"0")].join("-");
    const base = {version: 1, project: "", client: "", author: "", date, currency: "USD",
      color: "Violet", overview: "", items: [item()], exclusions: "", milestones: [],
      revisions: "", terms: ""};
    if (!sample) return base;
    return {...base, project: "Website Redesign", client: "Example Studio", author: "Sample Designer",
      overview: "A complete redesign of the Example Studio website, with a focus on visual storytelling, responsive layouts, and a seamless user experience.",
      items: [
        {name: "Discovery & strategy", hours: "6", rate: "85"},
        {name: "Wireframes & UI design", hours: "18", rate: "85"},
        {name: "Development", hours: "24", rate: "85"},
        {name: "Testing & launch", hours: "4", rate: "85"}
      ],
      exclusions: "Copywriting and photography\nDomain, hosting, and third-party licenses",
      milestones: [
        {name: "Discovery & direction", due: "Week 1"},
        {name: "Design approval", due: "Week 2"},
        {name: "Development & launch", due: "Weeks 3–4"}
      ],
      revisions: "Two rounds of revisions are included in the design phase.",
      terms: "Work begins after written approval. The client will provide final copy and images before development. Changes to the scope or timeline require a separate written estimate and approval."};
  }

  // Quantities and rates use hundredths. Round each line once, half up, to cents.
  function parseUnits(value, field) {
    if (!value) return 0n;
    if (!/^(?:\d+\.?\d{0,2}|\.\d{1,2})$/.test(value)) return null;
    const [whole, fraction = ""] = value.split(".");
    if (whole.length > limits[field] - 3) return null;
    return BigInt(whole || "0") * 100n + BigInt(fraction.padEnd(2, "0"));
  }
  function calculate(items) {
    let total = 0n, hours = 0n;
    const amounts = items.map(row => {
      const h = parseUnits(row.hours, "hours"), rate = parseUnits(row.rate, "rate");
      if (h === null || rate === null) return null;
      hours += h;
      const cents = (h * rate + 50n) / 100n;
      total += cents;
      return cents;
    });
    return amounts.includes(null) ? {amounts, hours: null, total: null} : {amounts, hours, total};
  }
  function decimal(n, fixed = false) {
    if (n === null) return "—";
    const fraction = String(n % 100n).padStart(2, "0");
    return String(n / 100n) + (fixed ? "." + fraction : ("." + fraction).replace(/\.?0+$/, ""));
  }
  function money(n, currency, fixed = false) {
    if (n === null) return "—";
    // Use Intl for grouping and symbol placement, keeping large amounts exact.
    const parts = new Intl.NumberFormat("en-US", {style: "currency", currency,
      maximumFractionDigits: 0, minimumFractionDigits: 0}).formatToParts(n / 100n);
    const fraction = decimal(n, fixed).split(".")[1];
    return parts.map(p => p.value).join("") + (fraction ? "." + fraction.padEnd(2,"0") : "");
  }
  function readJSON(raw) {
    const src = JSON.parse(raw);
    const requireValid = ok => { if (!ok) throw Error("Invalid ScopeKit proposal"); };
    requireValid(src && src.version === 1 && Object.hasOwn(colors, src.color) &&
      Object.hasOwn(currencies, src.currency) && typeof src.currency === "string" && typeof src.color === "string");
    requireValid(typeof src.date === "string" && (!src.date ||
      (/^\d{4}-\d{2}-\d{2}$/.test(src.date) && !src.date.startsWith("0000") &&
       new Date(src.date).toISOString().slice(0,10) === src.date)));
    function fields(obj, names) {
      const out = {};
      for (const name of names) {
        requireValid(obj && typeof obj[name] === "string" && obj[name].length <= limits[name]);
        out[name] = obj[name];
      }
      return out;
    }
    function rows(list, names) {
      requireValid(Array.isArray(list) && list.length <= maxRows);
      return list.map(row => fields(row, names));
    }
    return {version: 1, ...fields(src, ["project","client","author","overview","exclusions","revisions","terms"]),
      date: src.date, currency: src.currency, color: src.color,
      items: rows(src.items, ["name","hours","rate"]), milestones: rows(src.milestones, ["name","due"])};
  }
  function importProposal(raw) {
    const proposal = readJSON(raw);
    if (calculate(proposal.items).total === null) throw Error("Invalid numbers");
    return proposal;
  }
  function load(storage) {
    const raw = storage.getItem(key);
    return raw === null ? create(true) : readJSON(raw);
  }
  function save(storage, proposal) {
    storage.setItem(key, JSON.stringify(proposal));
  }
  const api = {key, colors, currencies, limits, maxRows, maxBytes, item, milestone, create,
    parseUnits, calculate, decimal, money, readJSON, importProposal, load, save};
  if (typeof module !== "undefined") module.exports = api;
  else root.ScopeKit = api;
})(globalThis);
