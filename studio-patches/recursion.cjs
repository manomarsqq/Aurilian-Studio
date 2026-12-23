"use strict";
/* Aurillian Studio: infinite-recursion checks for SugarCube widgets and <<include>>.

   analyze(passages)  runs in the compiler's lint step, before the story plays. It finds
                      widgets that call themselves (or each other in a loop) and passages
                      that include themselves, and says how to fix them.
   runtimeSource      is appended to the preview bridge. When SugarCube reports a nested
                      "<<x>>: error within widget code (Error: <<x>>: ..." wall, it turns it
                      into one readable warning with the cause and fixes.

   Every rc* function is self-contained (no module-level state) because runtimeSource
   injects them into the preview as source text. Keep them free of "</script". */

function rcBlank(text) {
  // Blank out comments but keep every character position and newline, so line numbers still match.
  const keep = (m) => m.replace(/[^\n]/g, " ");
  return text.replace(/\/\*[\s\S]*?\*\//g, keep).replace(new RegExp("<" + "!--[\\s\\S]*?--" + ">", "g"), keep);
}

function rcScan(body, wanted) {
  // Walk the macros in body. For every macro wanted(tag) accepts, report the innermost <<if>>
  // branch around it and whether it sits in a container that only runs later (a link, a timer).
  const deferred = ["link", "button", "linkappend", "linkprepend", "linkreplace", "timed", "repeat", "click", "actions", "choice", "choose", "option", "cycle", "listbox", "done"];
  const out = [], stack = [];
  const re = /<<(\/?)([A-Za-z][\w-]*)((?:[^>]|>(?!>))*)>>/g;
  let m;
  while ((m = re.exec(body))) {
    const tok = m[0], close = m[1], tag = m[2], rest = m[3].trim();
    if (close) {
      const i = stack.map((f) => f.tag).lastIndexOf(tag);
      if (i >= 0) stack.length = i;
      continue;
    }
    const top = stack[stack.length - 1];
    if ((tag === "elseif" || tag === "else") && top && top.tag === "if") {
      Object.assign(top, { cond: tag === "else" ? null : rest, branch: tag, tok, at: m.index });
      continue;
    }
    if (wanted(tag)) {
      const g = stack.filter((f) => f.tag === "if").pop();
      out.push({ tag, args: rest, tok, at: m.index, deferred: stack.some((f) => f.deferred),
        guard: g ? { cond: g.cond, branch: g.branch, tok: g.tok, at: g.at } : null });
    }
    // Any macro with a matching close tag further on is a container.
    if (body.indexOf("<</" + tag + ">>", re.lastIndex) >= 0)
      stack.push({ tag, cond: tag === "if" ? rest : null, branch: tag, tok, at: m.index, deferred: deferred.includes(tag) });
  }
  return out;
}

function rcAlwaysTrue(cond) {
  if (cond == null) return "";
  const c = cond.trim();
  if (c === "true" || c === "1") return "is always true";
  const m = /^(.+?)\s+(is|eq|==|===|gte|lte|>=|<=)\s+(.+)$/.exec(c);
  if (m && m[1].trim() === m[3].trim()) return "compares " + m[1].trim() + " with itself, so it is always true";
  return "";
}

function rcLine(p, text, index) {
  if (!p.line) return "";
  return ", line " + (p.line + 1 + (text.slice(0, index).match(/\n/g) || []).length);
}

function rcWidgets(passages) {
  const list = [];
  for (const p of passages) {
    if (!(p.tags || []).includes("widget")) continue;
    const text = rcBlank(p.text || "");
    const re = /<<widget\s+(["'])(.+?)\1[^>]*>>/g;
    let m;
    while ((m = re.exec(text))) {
      const start = re.lastIndex, end = text.indexOf("<</widget>>", start);
      list.push({ name: m[2], passage: p, text, start, body: text.slice(start, end < 0 ? text.length : end) });
    }
  }
  return list;
}

function rcEdge(w, call) {
  // How sure are we that this call keeps going? 2 = certain, 1 = likely, null = looks fine.
  // w is a widget { name, body } or, with w.label set, a passage.
  if (call.deferred) return null;
  const g = call.guard;
  const label = w.label || "<<" + w.name + ">>";
  if (!g) return { level: 2, why: call.tok + " isn't inside any <<if>>, so it runs every time " + label + " does." };
  if (g.branch === "else") return { level: 1, why: call.tok + " runs whenever the <<if>> above it is false. Make sure that can't stay false forever." };
  const always = rcAlwaysTrue(g.cond);
  if (always) return { level: 2, why: call.tok + " sits inside " + g.tok + ", which " + always + "." };
  const vars = (g.cond.match(/[$_][A-Za-z_]\w*/g) || []).filter((v) => v !== "_args");
  const changes = vars.some((v) => new RegExp("<<(?:set|unset|run)\\b(?:[^>]|>(?!>))*" + v.replace("$", "\\$") + "\\b").test(w.body));
  const usesArgs = /_args\b/.test(g.cond);
  const passthrough = usesArgs && !w.label && call.tag === w.name && call.args.split(/\s+/).every((a, i) => a === "_args[" + i + "]");
  if (!changes && (usesArgs ? passthrough : vars.length > 0))
    return { level: 1, why: call.tok + " sits inside " + g.tok + ", but nothing in " + label + " changes " +
      (usesArgs ? "the arguments it passes back" : vars.join(", ")) + " before calling again, so once that condition is true it stays true." };
  return null;
}

function rcFixes(w, call, edge, selfCall) {
  const fixes = [];
  const g = call.guard;
  if (g && g.cond && edge.why.indexOf("with itself") >= 0) {
    const m = /^(.+?)\s+(is|eq|==|===|gte|lte|>=|<=)\s+/.exec(g.cond.trim());
    const sets = Array.from(w.body.slice(0, g.at).matchAll(/<<set\s+([$_][A-Za-z_]\w*)\s+(?:to|=)/g), (s) => s[1]).filter((v) => g.cond.indexOf(v) < 0);
    const cand = sets[sets.length - 1];
    fixes.push(cand
      ? "Compare with the value you meant, probably " + cand + " (set just above): <<if " + m[1] + " " + m[2] + " " + cand + ">>."
      : "Compare " + m[1] + " with the value you meant, not with itself.");
  }
  if (!g) fixes.push("Put " + call.tok + " inside an <<if>> that eventually becomes false, for example <<if $tries lt 3>>" + call.tok + "<</if>>, and change $tries each time.");
  if (selfCall) {
    const used = Array.from(w.body.matchAll(/_args\[(\d+)\]/g), (s) => +s[1]);
    const n = used.length ? Math.max(...used) + 1 : 0;
    const counter = "(_args[" + n + "] or 0)";
    fixes.push("Cap the depth with a counter: call <<" + w.name + (call.args ? " " + call.args : "") + " `" + counter + " + 1`>> and only do it inside <<if " + counter + " lt 10>>.");
    fixes.push("If the repeat should wait for the player (a \"Play again\" button, say), put it behind a link so it only runs when clicked: <<linkreplace \"Play again\">>" + call.tok + "<</linkreplace>>.");
  } else {
    fixes.push("Break the chain: at least one widget in the loop has to stop calling the next, either behind an <<if>> that becomes false or behind a link the player clicks.");
  }
  return fixes;
}

function rcCycles(edges) {
  // edges: Map node -> [{ to, ... }]. Returns each simple cycle (up to 4 nodes) once, as a list of edges.
  const cycles = [], seen = new Set();
  for (const s of edges.keys()) {
    const dfs = (node, path) => {
      for (const e of edges.get(node) || []) {
        const step = Object.assign({ from: node }, e);
        if (e.to === s) {
          const key = path.concat(step).map((c) => c.from).join("\u0000");
          if (!seen.has(key)) { seen.add(key); cycles.push(path.concat(step)); }
        } else if (path.length < 3 && e.to > s && edges.has(e.to) && !path.some((c) => c.from === e.to)) {
          dfs(e.to, path.concat(step));
        }
      }
    };
    dfs(s, []);
  }
  return cycles;
}

function rcAnalyze(passages) {
  const findings = [];

  // Widgets that call themselves or each other.
  const byName = new Map();
  for (const w of rcWidgets(passages)) if (!byName.has(w.name)) byName.set(w.name, w);
  const wEdges = new Map();
  for (const w of byName.values()) {
    const list = [];
    for (const call of rcScan(w.body, (t) => byName.has(t))) {
      const edge = rcEdge(w, call);
      if (edge) list.push({ to: call.tag, call, edge });
    }
    wEdges.set(w.name, list);
  }
  for (const cycle of rcCycles(wEdges)) {
    const level = Math.min(...cycle.map((c) => c.edge.level));
    const w = byName.get(cycle[0].from);
    const self = cycle.length === 1;
    const chain = self ? "<<" + w.name + ">> calls itself" : cycle.map((c) => "<<" + c.from + ">>").join(" -> ") + " -> <<" + w.name + ">> call each other";
    const lines = [(level === 2 ? "Infinite recursion: " + chain + " with nothing to stop it." : "Possible infinite recursion: " + chain + ".")];
    for (const c of cycle) {
      const cw = byName.get(c.from);
      lines.push("In <<" + c.from + ">> (\"" + cw.passage.name + "\"" + rcLine(cw.passage, cw.text, cw.start + c.call.at) + "): " + c.edge.why);
    }
    const fixes = [];
    for (const c of cycle) for (const f of rcFixes(byName.get(c.from), c.call, c.edge, self)) if (!fixes.includes(f)) fixes.push(f);
    lines.push("How to fix:");
    for (const f of fixes) lines.push("- " + f);
    findings.push({ name: w.passage.name, widgets: cycle.map((c) => c.from), level, message: lines.join("\n") });
  }

  // Passages that <<include>> themselves or each other.
  const names = new Set(passages.map((p) => p.name));
  const iEdges = new Map(), texts = new Map();
  for (const p of passages) {
    if ((p.tags || []).some((t) => t === "script" || t === "stylesheet" || t === "widget")) continue;
    const text = rcBlank(p.text || "");
    texts.set(p.name, text);
    const list = [];
    for (const call of rcScan(text, (t) => t === "include" || t === "display")) {
      const m = /^(?:"([^"]+)"|'([^']+)'|\[\[([^\]|]+)\]\])/.exec(call.args);
      const to = m && (m[1] || m[2] || m[3]);
      if (!to || !names.has(to)) continue;
      const edge = rcEdge({ name: p.name, label: "\"" + p.name + "\"", body: text }, call);
      if (edge) list.push({ to, call, edge });
    }
    iEdges.set(p.name, list);
  }
  const byPassage = new Map(passages.map((p) => [p.name, p]));
  for (const cycle of rcCycles(iEdges)) {
    const level = Math.min(...cycle.map((c) => c.edge.level));
    const first = cycle[0].from;
    const chain = cycle.length === 1 ? "\"" + first + "\" includes itself" : cycle.map((c) => "\"" + c.from + "\"").join(" -> ") + " -> \"" + first + "\" include each other";
    const lines = [(level === 2 ? "Infinite recursion: " + chain + " with nothing to stop it." : "Possible infinite recursion: " + chain + ".")];
    for (const c of cycle) {
      const p = byPassage.get(c.from);
      lines.push("In \"" + c.from + "\"" + rcLine(p, texts.get(c.from), c.call.at) + ": " + c.edge.why);
    }
    lines.push("How to fix:");
    lines.push("- Move the shared text into its own passage and include that instead.");
    lines.push("- Or put the <<include>> inside an <<if>> that eventually becomes false.");
    lines.push("- If the next part should wait for the player, use a link: <<linkreplace \"Continue\">>" + cycle[0].call.tok + "<</linkreplace>>.");
    findings.push({ name: first, passages: cycle.map((c) => c.from), level, message: lines.join("\n") });
  }
  return findings;
}

function rcRuntime(text, passages) {
  // Explain SugarCube's nested "<<x>>: error within widget code (Error: <<x>>: ..." wall.
  const names = Array.from(text.matchAll(/<<([A-Za-z][\w-]*)>>: error within widget code/g), (m) => m[1]);
  const overflow = /maximum call stack|too much recursion|call stack size/i.test(text);
  const tail = names.slice(-60);
  let cycle = null;
  for (let k = 1; k <= 4 && !cycle; k++)
    if (tail.length >= Math.max(8, 3 * k) && tail.every((n, i) => i < k || n === tail[i - k])) cycle = tail.slice(0, k);
  if (!cycle && !overflow) return null;
  if (!cycle)
    return "Infinite recursion: this passage ran out of stack space because something keeps calling itself.\n" +
      "How to fix:\n- Check <<include>>s, widgets and JavaScript functions that call themselves, and make sure each one stops behind an <<if>> that eventually becomes false.";
  const head = "Infinite recursion: " + (cycle.length === 1 ? "<<" + cycle[0] + ">> kept calling itself"
    : cycle.map((c) => "<<" + c + ">>").join(" -> ") + " kept calling each other") + " (" + names.length + " nested calls before SugarCube gave up).";
  const found = rcAnalyze(passages).find((f) => f.widgets && f.widgets.length === cycle.length && cycle.every((c) => f.widgets.includes(c)));
  if (found) return [head].concat(found.message.split("\n").slice(1)).join("\n");
  return head + "\nHow to fix:\n- Put the call inside an <<if>> that eventually becomes false.\n" +
    "- Or cap the depth with a counter argument, or put the repeat behind a link the player clicks.";
}

function analyze(passages) {
  try { return rcAnalyze(passages); } catch { return []; }
}

// SugarCube draws the error message as an inline-block with no width limit, so a long
// message (like a recursion wall) lays out thousands of pixels wide and spills out of the
// story column. Keep it inside the error box in the preview.
const errorBoxCss = ".error-view{box-sizing:border-box}" +
  ".error-view>.error{max-width:calc(100% - 1.75em);overflow-wrap:anywhere;vertical-align:top}";

const runtimeSource = "\n;(function(){\n" +
  "var css=document.createElement(\"style\");css.id=\"studio-error-box\";css.textContent=" + JSON.stringify(errorBoxCss) + ";document.head.appendChild(css);\n" +
  [rcBlank, rcScan, rcAlwaysTrue, rcLine, rcWidgets, rcEdge, rcFixes, rcCycles, rcAnalyze, rcRuntime].map(String).join("\n") +
  "\nwindow.studioDiagnose=function(text){try{" +
  // SugarCube 2.37 keeps widget passages out of Story.lookup; older versions only have lookup.
  "var raw=typeof Story.getWidgets===\"function\"?Story.getWidgets():Story.lookup(\"tags\",\"widget\");" +
  "var ws=raw.map(function(p){return {name:p.name||p.title,text:p.text,tags:[\"widget\"]};});" +
  "return (rcRuntime(text,ws)||text.slice(0,300)).slice(0,4000);}catch(e){return text.slice(0,300);}};\n})();\n";

module.exports = { analyze, runtimeSource, rcRuntime };
