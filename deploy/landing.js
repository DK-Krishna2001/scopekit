const example = ScopeKit.create(true);
const article = document.querySelector("article");
article.innerHTML = ScopeUI.proposalHTML(example);
article.querySelectorAll("section:nth-of-type(n+3)").forEach(section => section.remove());
