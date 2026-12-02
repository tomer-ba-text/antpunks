/* AntPunks site: shared helpers, header, footer, and per-page renderers. Data comes from data.js. */
(function () {
  const D = window.AP_DATA;
  const TYPES = D.types;            // rarest first
  const TRAITS = D.traits;          // rarest first
  const P = D.punks;                // [typeIndex, toneIndex, [traitIndex...]]
  const fmt = (n) => n.toLocaleString("en-US");
  const pct = (n) => (n / P.length * 100).toFixed(2) + "%";
  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // counts
  const typeCount = TYPES.map(() => 0);
  const traitCount = TRAITS.map(() => 0);
  const attrCount = {};
  const byType = TYPES.map(() => []);
  const byTrait = TRAITS.map(() => []);
  P.forEach(([t, , tr], id) => {
    typeCount[t]++; byType[t].push(id);
    tr.forEach((i) => { traitCount[i]++; byTrait[i].push(id); });
    attrCount[tr.length] = (attrCount[tr.length] || 0) + 1;
  });

  function punk(id, opts = {}) {
    const tag = opts.link === false ? "span" : "a";
    const href = opts.link === false ? "" : ` href="details.html?id=${id}"`;
    const size = opts.size ? `--s:${opts.size}px;` : "";
    return `<${tag} class="punk"${href} title="AntPunk #${id}" aria-label="AntPunk #${id}" style="${size}--x:${id % 100};--y:${Math.floor(id / 100)}"></${tag}>`;
  }
  const describe = (id) => {
    const [t, , tr] = P[id];
    return { type: TYPES[t], traits: tr.map((i) => TRAITS[i]) };
  };
  const searchLink = (q, label) => `<a href="search.html?q=${encodeURIComponent(q)}">${esc(label || q)}</a>`;

  function header(crumbs) {
    const c = crumbs ? `<ol class="crumbs">${crumbs.map(([l, h]) => `<li>${h ? `<a href="${h}">${esc(l)}</a>` : esc(l)}</li>`).join("")}</ol>` : "";
    return `<header class="site-header"><div class="wrap"><a class="logo" href="index.html"><img src="assets/logo.svg" alt="AntPunks"></a></div></header>
      ${c ? `<div class="wrap">${c}</div>` : ""}`;
  }

  function footer() {
    return `<footer class="site-footer"><div class="wrap">
      <div class="foot-cols">
        <div><h4>Explore</h4><ul><li><a href="all.html">All AntPunks</a></li><li><a href="search.html">Search</a></li><li><a href="index.html#qa">Q&amp;A</a></li></ul></div>
        <div><h4>Types and Attributes</h4><ul><li><a href="attributes.html#types">Types</a></li><li><a href="attributes.html#attributes">Attributes</a></li><li><a href="attributes.html#counts">Attribute Counts</a></li></ul></div>
        <div><h4>The Colony</h4><ul><li>${searchLink("Agent-Ant", "Agent-Ants")}</li><li>${searchLink("Ant Female", "Ant Females")}</li><li>${searchLink("Glitch")}</li></ul></div>
      </div>
      <p class="disclaimer"><b>Community project.</b> AntPunks is an independent community project. It is not part of AntSeed and is not made, endorsed or run by the AntSeed team. It is also not affiliated with CryptoPunks, Larva Labs, Yuga Labs or the NODE Foundation. All AntPunks art is original. AntPunks are not minted on any blockchain, and nothing on this site is for sale.</p>
      <div class="foot-bottom"><span>AntPunks · a community project</span><span>10,000 AntPunks · not minted</span></div>
    </div></footer>`;
  }

  function mount(crumbs) {
    document.body.insertAdjacentHTML("afterbegin", header(crumbs));
    document.body.insertAdjacentHTML("beforeend", footer());
  }

  function strip(ids, n = 26) {
    return `<div class="strip">${ids.slice(0, n).map((id) => punk(id)).join("")}</div>`;
  }
  function thumbs(ids, n, size = 48) {
    return `<div class="grid-thumbs">${ids.slice(0, n).map((id) => punk(id, { size })).join("")}</div>`;
  }

  // ------------------------------------------------------------------ pages
  const pages = {
    home() {
      mount();
      const rare = [...byType[0], ...P.map((p, i) => [p[2].length, i]).filter(([n]) => n >= 6).sort((a, b) => b[0] - a[0]).map(([, i]) => i)].slice(0, 12);
      $("#strip-top").innerHTML = strip(seeded(P.length, 7), 30);
      $("#stats").innerHTML = [
        ["Total AntPunks", "10,000"], ["Types", "5"], ["Traits", "87"],
        ["Rarest type", `Agent-Ant · ${typeCount[0]}`], ["Most traits on one AntPunk", "7"], ["Claim", "Free · not minted yet"],
      ].map(([l, v]) => `<div class="stat"><div class="label">${l}</div><div class="value">${v}</div></div>`).join("");
      $("#rarest").innerHTML = rare.map((id, i) => {
        const d = describe(id);
        return `<div class="card"><span class="rank">${i + 1}</span>${punk(id)}<a class="num" href="details.html?id=${id}">#${id}</a>
          <div class="meta">${d.type}<br>${d.traits.length} ${d.traits.length === 1 ? "trait" : "traits"}</div></div>`;
      }).join("");
      const sec = (el, t, label) => {
        $(el).innerHTML = thumbs(byType[TYPES.indexOf(t)], 48);
        $(el + "-link").innerHTML = searchLink(t, `click here to see all ${fmt(typeCount[TYPES.indexOf(t)])}`);
      };
      sec("#ants", "Ant"); sec("#agents", "Agent"); sec("#agentf", "Agent Female"); sec("#antf", "Ant Female");
      $("#glitch").innerHTML = thumbs(byTrait[TRAITS.indexOf("Glitch")], 48);
      $("#mosaic").addEventListener("click", (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const x = Math.floor((e.clientX - r.left) / r.width * 100), y = Math.floor((e.clientY - r.top) / r.height * 100);
        location.href = `details.html?id=${Math.min(9999, y * 100 + x)}`;
      });
      wireSearch();
    },

    all() {
      mount([["AntPunks", "index.html"], ["All AntPunks"]]);
      $("#count").textContent = fmt(P.length);
      $("#all").innerHTML = P.map((_, id) => punk(id, { size: 48 })).join("");
    },

    attributes() {
      mount([["AntPunks", "index.html"], ["Types and Attributes"]]);
      const ex = (ids) => `<div class="ex">${ids.slice(0, 5).map((id) => punk(id, { size: 40 })).join("")}</div>`;
      $("#types tbody").innerHTML = TYPES.map((t, i) =>
        `<tr><td>${searchLink(t)}</td><td class="n">${fmt(typeCount[i])}</td><td class="n">${pct(typeCount[i])}</td><td>${ex(byType[i])}</td></tr>`).join("");
      const order = TRAITS.map((t, i) => i).sort((a, b) => traitCount[a] - traitCount[b] || TRAITS[a].localeCompare(TRAITS[b]));
      $("#attributes tbody").innerHTML = order.map((i) =>
        `<tr><td>${searchLink(TRAITS[i])}</td><td class="n">${fmt(traitCount[i])}</td><td class="n">${pct(traitCount[i])}</td><td>${ex(byTrait[i])}</td></tr>`).join("");
      $("#counts tbody").innerHTML = Object.keys(attrCount).map(Number).sort((a, b) => a - b).map((n) => {
        const ids = P.map((p, i) => [p[2].length, i]).filter(([k]) => k === n).map(([, i]) => i);
        return `<tr><td>${searchLink(n + (n === 1 ? " attribute" : " attributes"))}</td><td class="n">${fmt(attrCount[n])}</td><td class="n">${pct(attrCount[n])}</td><td>${ex(ids)}</td></tr>`;
      }).join("");
    },

    details() {
      const id = Math.max(0, Math.min(9999, parseInt(new URLSearchParams(location.search).get("id") || "0", 10) || 0));
      mount([["AntPunks", "index.html"], ["All AntPunks", "all.html"], [`#${id}`]]);
      const [t, tone, tr] = P[id];
      document.title = `AntPunk #${id} · AntPunks`;
      $("#hero").innerHTML = punk(id, { link: false });
      $("#title").textContent = `AntPunk #${id}`;
      $("#kind").innerHTML = `One of ${fmt(typeCount[t])} ${searchLink(TYPES[t], TYPES[t] + (typeCount[t] === 1 ? "" : "s"))}.${tone >= 0 ? ` ${cap(D.tones[tone])} ${tone < 4 ? "shell" : "finish"}.` : ""}`;
      $("#attr-head").textContent = tr.length ? `This AntPunk has ${tr.length} ${tr.length === 1 ? "attribute" : "attributes"}` : "This AntPunk has no attributes";
      $("#attrs").innerHTML = tr.map((i) => `<li><div class="t">${searchLink(TRAITS[i])}</div><div class="c">${fmt(traitCount[i])} AntPunks have this (${pct(traitCount[i])})</div></li>`).join("")
        || `<li><div class="t">${searchLink("0 attributes", "No attributes")}</div><div class="c">${fmt(attrCount[0])} AntPunks are like this</div></li>`;
      $("#prev").href = `details.html?id=${(id + 9999) % 10000}`;
      $("#next").href = `details.html?id=${(id + 1) % 10000}`;
      const same = byType[t].filter((x) => x !== id);
      const similar = [...new Set([...same.filter((x) => P[x][2].some((i) => tr.includes(i))), ...same])].slice(0, 12);
      $("#similar").innerHTML = similar.map((x) => `<figure>${punk(x)}<figcaption><a href="details.html?id=${x}">#${x}</a></figcaption></figure>`).join("");
    },

    search() {
      mount([["AntPunks", "index.html"], ["Search"]]);
      const q = (new URLSearchParams(location.search).get("q") || "").trim();
      $("#q").value = q;
      wireSearch();
      if (!q) { $("#found").textContent = "Search AntPunks"; return; }
      if (/^#?\d{1,4}$/.test(q)) { location.replace(`details.html?id=${parseInt(q.replace("#", ""), 10)}`); return; }
      const ids = run(q);
      $("#found").textContent = `${fmt(ids.length)} AntPunk${ids.length === 1 ? "" : "s"} Found`;
      $("#results").innerHTML = ids.length
        ? ids.slice(0, 2000).map((x) => `<figure>${punk(x)}<figcaption><a href="details.html?id=${x}">#${x}</a></figcaption></figure>`).join("")
        : `<p class="note">No AntPunks matched "${esc(q)}". Try a number, a type like "ant female", or a trait like "agent and earpiece".</p>`;
      if (ids.length > 2000) $("#results").insertAdjacentHTML("afterend", `<p class="note">Showing the first 2,000.</p>`);
    },
  };

  // search: terms joined by "and"; each term is a type, a trait, or "N attributes"
  function run(q) {
    const terms = q.toLowerCase().split(/\s+and\s+|\s*,\s*|\s*&\s*/).map((s) => s.replace(/^"|"$/g, "").trim()).filter(Boolean);
    let set = null;
    for (const term of terms) {
      let ids = null;
      const n = term.match(/^(\d)\s+(attribute|attributes|traits?)$/);
      const singular = term.replace(/s$/, "");
      const ti = TYPES.findIndex((t) => t.toLowerCase() === term || t.toLowerCase() === singular);
      const tr = TRAITS.findIndex((t) => t.toLowerCase() === term);
      if (n) ids = P.map((p, i) => [p[2].length, i]).filter(([k]) => k === +n[1]).map(([, i]) => i);
      else if (ti >= 0) ids = byType[ti];
      else if (tr >= 0) ids = byTrait[tr];
      else {
        const hits = TRAITS.map((t, i) => [t.toLowerCase(), i]).filter(([t]) => t.includes(term)).map(([, i]) => i);
        ids = [...new Set(hits.flatMap((i) => byTrait[i]))];
      }
      const s = new Set(ids);
      set = set ? new Set([...set].filter((x) => s.has(x))) : s;
    }
    return [...(set || [])].sort((a, b) => a - b);
  }
  function wireSearch() {
    const f = $("#search-form");
    if (f) f.addEventListener("submit", (e) => { e.preventDefault(); location.href = `search.html?q=${encodeURIComponent($("#q").value)}`; });
  }
  function seeded(n, seed) { const out = []; let x = seed; for (let i = 0; i < 40; i++) { x = (x * 1103515245 + 12345) % 2147483648; out.push((x >>> 8) % n); } return out; }
  const cap = (s) => s[0].toUpperCase() + s.slice(1);

  window.AP = { page: (name) => pages[name]() };
})();
