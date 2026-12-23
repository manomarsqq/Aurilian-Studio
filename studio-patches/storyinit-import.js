"use strict";
/* Aurillian Studio: "Import from StoryInit" for Character sheet and Game systems.

   Reads the plain <<set $x to value>> lines in StoryInit and in the passages it <<include>>s,
   lets the author tick which ones become fields, and hands them back to the panel.
   Imported fields are hidden and have no limits. Story values keep priority, so importing
   changes nothing about how the game plays until the author edits a field.

   Only unconditional literals are imported: numbers, true/false and quoted text. A set
   inside <<if>>, <<for>>, a link and so on, a computed value (+=, expressions, arrays,
   null) and anything set more than once with different kinds of value is skipped. */
(function () {
  const GROUPS = [
    [/trust|rep$|reputation|affection|friend|bond|respect|love|loyal|opinion|relation|notoriety/i, "Relationship"],
    [/health|^hp$|stamina|energy|mana|money|cash|gold|coins|ammo|fuel|supplies|pts$|points/i, "Resource"],
    [/skill|control|xp$|level|rank|brawl|athletic|stealth|streetwise|perception/i, "Skill"],
  ];
  const SAFE_CONTAINERS = ["nobr", "silently"];

  function blank(text) {
    const keep = (m) => m.replace(/[^\n]/g, " ");
    return text.replace(/\/\*[\s\S]*?\*\//g, keep).replace(/<!--[\s\S]*?-->/g, keep);
  }

  function splitTop(s) {
    // Split on commas that are outside quotes and brackets.
    const parts = [];
    let depth = 0, quote = "", start = 0;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (quote) { if (c === "\\") i++; else if (c === quote) quote = ""; continue; }
      if (c === '"' || c === "'" || c === "`") quote = c;
      else if ("([{".includes(c)) depth++;
      else if (")]}".includes(c)) depth--;
      else if (c === "," && depth === 0) { parts.push(s.slice(start, i)); start = i + 1; }
    }
    parts.push(s.slice(start));
    return parts.map((p) => p.trim()).filter(Boolean);
  }

  function literal(v) {
    v = v.trim();
    if (/^-?\d+(\.\d+)?$/.test(v)) return { ok: true, value: Number(v) };
    if (v === "true" || v === "false") return { ok: true, value: v === "true" };
    if (/^"(?:[^"\\]|\\.)*"$/.test(v)) { try { return { ok: true, value: JSON.parse(v) }; } catch { return { ok: false }; } }
    const single = /^'((?:[^'\\]|\\.)*)'$/.exec(v);
    if (single) return { ok: true, value: single[1].replace(/\\(.)/g, "$1") };
    return { ok: false };
  }

  function labelOf(key) {
    const s = key.replace(/_/g, " ").replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
      .trim().toLowerCase().replace(/\bxp\b/g, "XP").replace(/\bhp\b/g, "HP").replace(/\bpts\b/g, "points");
    return (s.charAt(0).toUpperCase() + s.slice(1)).slice(0, 100) || key;
  }

  function groupOf(key, value) {
    if (typeof value === "boolean") return "Flag";
    if (typeof value === "string") return "Profile";
    for (const [re, group] of GROUPS) if (re.test(key)) return group;
    return "Attribute";
  }

  // Walk StoryInit in order, following unconditional <<include>>s, and collect the last
  // unconditional literal each variable gets.
  function collect(passages) {
    const story = passages.filter((p) => p.origin === "story" || p.origin === undefined);
    const byName = new Map(story.map((p) => [p.name, p]));
    const found = new Map(), spoiled = new Set(), order = [];
    const visited = new Set();
    function walk(name, depth) {
      const p = byName.get(name);
      if (!p || visited.has(name) || depth > 4) return;
      visited.add(name);
      order.push(name);
      const body = blank(p.text || "");
      const re = /<<(\/?)([A-Za-z][\w-]*)((?:[^>]|>(?!>))*)>>/g;
      const stack = [];
      let m;
      while ((m = re.exec(body))) {
        const close = m[1], tag = m[2], rest = m[3];
        if (close) { const i = stack.lastIndexOf(tag); if (i >= 0) stack.length = i; continue; }
        const guarded = stack.some((t) => !SAFE_CONTAINERS.includes(t));
        if (tag === "set") {
          for (const part of splitTop(rest)) {
            const a = /^\$([A-Za-z_]\w*)\s*(to|=|\+=|-=|\*=|\/=|%=|\+\+|--)\s*([\s\S]*)$/.exec(part);
            if (!a) continue;
            const key = a[1], lit = a[2] === "to" || a[2] === "=" ? literal(a[3]) : { ok: false };
            if (guarded || !lit.ok) {
              // A conditional or computed set means the starting value isn't a plain literal.
              if (!guarded || found.has(key)) spoiled.add(key);
              continue;
            }
            const prev = found.get(key);
            if (prev && typeof prev.value !== typeof lit.value) spoiled.add(key);
            found.set(key, { key, value: lit.value, passage: prev ? prev.passage : name });
          }
        } else if ((tag === "include" || tag === "display") && !guarded) {
          const t = /^\s*(?:"([^"]+)"|'([^']+)'|\[\[([^\]|]+)\]\])/.exec(rest);
          if (t) walk(t[1] || t[2] || t[3], depth + 1);
        }
        if (body.indexOf("<</" + tag + ">>", re.lastIndex) >= 0) stack.push(tag);
      }
    }
    walk("StoryInit", 0);
    return { found, spoiled, order, hasInit: byName.has("StoryInit") };
  }

  function el(tag, props, children) {
    const e = document.createElement(tag);
    if (props) for (const [k, v] of Object.entries(props)) {
      if (k === "class") e.className = v; else if (k === "text") e.textContent = v; else if (k in e) e[k] = v; else e.setAttribute(k, v);
    }
    for (const c of children || []) if (c) e.append(c);
    return e;
  }

  function show(value) {
    return typeof value === "boolean" ? (value ? "Yes" : "No") : typeof value === "string" ? (value ? "\u201C" + value + "\u201D" : "empty text") : String(value);
  }

  window.studioImportStoryInit = function ({ passages, fields, snapshot, done }) {
    const { found, spoiled, order, hasInit } = collect(passages);
    if (!hasInit) return done([], "This story has no StoryInit passage to import from.", true);
    const taken = new Set((fields || []).map((f) => f.key));
    const live = (snapshot && snapshot.live) || {}, complex = (snapshot && snapshot.readonly) || {};
    const candidates = [];
    let skipped = 0, already = 0;
    for (const c of found.values()) {
      if (taken.has(c.key)) { already++; continue; }
      if (spoiled.has(c.key) || Object.hasOwn(complex, c.key) || (typeof c.value === "string" && c.value.length > 4096) ||
          (Object.hasOwn(live, c.key) && typeof live[c.key] !== typeof c.value)) { skipped++; continue; }
      candidates.push(c);
    }
    if (!candidates.length)
      return done([], already ? "Every plain value set in StoryInit is already a field." : "StoryInit has no plain numbers, yes/no values or text to import.", !already);

    const dialog = el("dialog", { class: "si-import", "aria-label": "Import from StoryInit" });
    const count = el("span", { class: "si-count" });
    const importBtn = el("button", { class: "primary", type: "button" });
    const filter = el("input", { type: "search", placeholder: "Filter variables", "aria-label": "Filter variables" });
    const groups = el("div", { class: "si-groups" });
    const rows = [];

    for (const passage of order) {
      const items = candidates.filter((c) => c.passage === passage);
      if (!items.length) continue;
      const isInit = passage === "StoryInit";
      const all = el("input", { type: "checkbox", checked: isInit, "aria-label": "Select all from " + passage });
      const list = el("div", { class: "si-rows" });
      const mine = [];
      for (const c of items) {
        const box = el("input", { type: "checkbox", checked: isInit });
        const row = el("label", { class: "si-row" }, [box, el("code", { text: "$" + c.key }), el("span", { class: "si-value", text: show(c.value) }), el("em", { text: groupOf(c.key, c.value) })]);
        list.append(row);
        const r = { c, box, row, passage };
        rows.push(r); mine.push(r);
        box.addEventListener("change", update);
      }
      all.addEventListener("change", () => { for (const r of mine) if (!r.row.hidden) r.box.checked = all.checked; update(); });
      const details = el("details", { class: "si-group", open: isInit }, [
        el("summary", null, [all, el("b", { text: passage }), el("small", { text: items.length + (items.length === 1 ? " variable" : " variables") + (isInit ? "" : " \u00B7 included from StoryInit") })]),
        list,
      ]);
      all.addEventListener("click", (e) => e.stopPropagation());
      details._all = all; details._rows = mine;
      groups.append(details);
    }

    function update() {
      const n = rows.filter((r) => r.box.checked).length;
      count.textContent = n + " of " + rows.length + " selected";
      importBtn.textContent = n === 1 ? "Import 1 field" : "Import " + n + " fields";
      importBtn.disabled = !n;
      for (const d of groups.children) {
        const on = d._rows.filter((r) => r.box.checked).length;
        d._all.checked = on > 0 && on === d._rows.length;
        d._all.indeterminate = on > 0 && on < d._rows.length;
      }
    }
    filter.addEventListener("input", () => {
      const q = filter.value.trim().toLowerCase();
      for (const d of groups.children) {
        let any = false;
        for (const r of d._rows) { r.row.hidden = !!q && !r.c.key.toLowerCase().includes(q); any = any || !r.row.hidden; }
        d.hidden = !any;
        if (q && any) d.open = true;
      }
    });

    function close(result, message) {
      dialog.close();
      dialog.remove();
      done(result, message, false);
    }
    const cancel = el("button", { type: "button", text: "Cancel" });
    cancel.addEventListener("click", () => close([], ""));
    dialog.addEventListener("cancel", (e) => { e.preventDefault(); close([], ""); });
    importBtn.addEventListener("click", () => {
      const picked = rows.filter((r) => r.box.checked).map(({ c }) => ({ key: c.key, label: labelOf(c.key), group: groupOf(c.key, c.value), initial: c.value, visible: false }));
      close(picked, "Imported " + picked.length + (picked.length === 1 ? " field" : " fields") +
        " from StoryInit. They are hidden with no limits, so the game plays the same. Review them, then choose Save.");
    });

    const note = [];
    if (already) note.push(already + " already " + (already === 1 ? "is a field" : "are fields"));
    if (skipped) note.push(skipped + " skipped because their starting value is computed, conditional or complex");
    dialog.append(...[
      el("header", null, [el("h2", { text: "Import from StoryInit" })]),
      el("p", { class: "si-intro", text: "Pick the variables to add as fields. Studio reads the plain values StoryInit sets, including passages it includes. Fields are added hidden with no limits, and your story's own values still take priority." }),
      filter,
      groups,
      note.length ? el("p", { class: "si-note", text: note.join(" \u00B7 ") + "." }) : null,
      el("footer", null, [count, el("div", { class: "spacer" }), cancel, importBtn]),
    ].filter(Boolean));
    update();
    document.body.append(dialog);
    dialog.showModal();
  };
  window.studioImportStoryInit.collect = collect; // for tests
  window.studioImportStoryInit.fieldFor = (c) => ({ key: c.key, label: labelOf(c.key), group: groupOf(c.key, c.value), initial: c.value, visible: false });
})();
