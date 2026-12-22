(() => {
  "use strict";
  const paths = {
    upload: "M12 16V3m-5 5 5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4",
    download: "M12 3v13m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4",
    print: "M6 9V3h12v6M6 17H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M6 14h12v7H6zM18 11.5h.1",
    check: "m5 12 4.5 4.5L19 7", saved: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Zm-14 0 3 3 5-6",
    plus: "M12 5v14M5 12h14", close: "m6 6 12 12M6 18 18 6",
    edit: "m4 15-1 6 6-1L21 8l-5-5Zm10-10 5 5",
    eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
    expand: "M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5",
    briefcase: "M4 7h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Zm4 0V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M2 12q10 4 20 0m-10 1v3",
    layers: "m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
    chevron: "m6 9 6 6 6-6", trash: "M3 6h18M9 6V3h6v3M5 6l1 14a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l1-14M10 10v7m4-7v7",
    exclude: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM8 12h8",
    calendar: "M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18M7 14h1m3 0h1m3 0h1M7 17h1m3 0h1",
    terms: "M14 2H6q-2 0-2 2v16q0 2 2 2h12q2 0 2-2V8Zm0 0v6h6M8 12h8m-8 4h6",
    arrow: "M3 12h18m-7-7 7 7-7 7"
  };
  function icon(key) {
    return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + paths[key] + '"/></svg>';
  }
  document.querySelectorAll("[data-icon]").forEach(el => { el.outerHTML = icon(el.dataset.icon); });
  const flower = '<svg viewBox="0 0 40 40" aria-hidden="true">' + Array.from({length:12}, (_,i) =>
    '<path fill="currentColor" d="M17.6 0h4.8v15.5h-4.8z" transform="rotate('+ i*30 +' 20 20)"/>').join("") + '</svg>';
  const wave = '<svg class="wave" viewBox="0 0 320 145" fill="none" stroke="currentColor" aria-hidden="true">' +
    Array.from({length:34}, (_,i) => {
      const t = i / 33;
      return '<path d="M' + (-12+188*t) + ' -25 C' + (115+85*t) + ' ' + (5+234*t) +
        ' ' + (136+75*t) + ' ' + (220-288*t) + ' 340 ' + (4+138*t) + '"/>';
    }).join("") + '</svg>';
  const escape = value => value.trim().replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
  const block = (heading, body) => body ? '<section'+(body.length < 450 ? ' class="short"' : '')+'><h3>'+heading+'</h3>'+body+'</section>' : "";
  const paragraph = value => value.trim() ? '<p>'+escape(value)+'</p>' : "";
  const meta = (key, value) => value.trim() ? '<div><dt>'+key+'</dt><dd>'+escape(value)+'</dd></div>' : "";
  function proposalHTML(d) {
    const {money, decimal, calculate, parseUnits} = ScopeKit;
    const quote = calculate(d.items);
    const cash = (amount, fixed) => money(amount, d.currency, fixed);
    const date = d.date ? new Date(d.date + "T00:00:00Z").toLocaleDateString("en-US",
      {month:"short", day:"numeric", year:"numeric", timeZone:"UTC"}) : "";
    const lines = d.items.map((row,i) => {
      if (!row.name.trim() && !row.hours && !row.rate) return "";
      return '<tr><td>'+(escape(row.name) || "Untitled deliverable")+'</td><td>'+decimal(parseUnits(row.hours,"hours"))+
        '</td><td>'+cash(parseUnits(row.rate,"rate"))+'</td><td>'+cash(quote.amounts[i])+'</td></tr>';
    }).join("");
    const table = lines ? '<table aria-label="Quote in '+d.currency+'"><thead><tr><th>Deliverable</th><th>Hours</th><th>Rate</th><th>Amount</th></tr></thead><tbody>'+
      lines+'</tbody></table><div class="estimate">Total estimate <span>'+d.currency+'</span><strong>'+cash(quote.total,true)+'</strong></div>' : "";
    const exclusions = d.exclusions.split("\n").filter(s=>s.trim()).map(s => "<li>"+escape(s)+"</li>").join("");
    const milestones = d.milestones.filter(m=>m.name.trim() || m.due.trim()).map(m =>
      '<li><span>'+escape(m.name)+'</span><b>'+escape(m.due)+'</b></li>').join("");
    return '<header>'+wave+'<div class="kicker">'+flower+'Project proposal</div><h2>'+
      (escape(d.project) || "Untitled project")+'</h2><dl>'+
      meta("Prepared for",d.client)+meta("Prepared by",d.author)+meta("Proposal date",date)+'</dl></header>'+
      block("Project overview",paragraph(d.overview))+
      block("Scope of work",table)+
      block("Out of scope",exclusions ? '<ul>'+exclusions+'</ul>' : "")+
      block("Milestones",milestones ? '<ol>'+milestones+'</ol>' : "")+
      block("Revisions",paragraph(d.revisions))+block("Terms",paragraph(d.terms));
  }
  globalThis.ScopeUI = {icon, proposalHTML};
})();
