// Только вычислительное подмножество JS. Ни eval, ни доступ к DOM, сети и файлам.
function arithmetic(s) {
  const parts = s.match(/\d+(?:\.\d+)?|[()+*/%\-]/g) || [];
  if (
    !parts.length ||
    parts.join("") !== s.replace(/\s+/g, "") ||
    /\d\s+\d/.test(s)
  )
    throw Error("неподдерживаемое выражение");
  let i = 0;
  function atom() {
    const t = parts[i++];
    if (t === "+") return atom();
    if (t === "-") return -atom();
    if (t === "(") {
      const n = sum();
      if (parts[i++] !== ")") throw Error("нет закрывающей скобки");
      return n;
    }
    if (!t || !/^\d/.test(t)) throw Error("ожидалось число");
    return Number(t);
  }
  function product() {
    let n = atom();
    while (["*", "/", "%"].includes(parts[i])) {
      const op = parts[i++],
        v = atom();
      n = op === "*" ? n * v : op === "/" ? n / v : n % v;
    }
    return n;
  }
  function sum() {
    let n = product();
    while (["+", "-"].includes(parts[i])) {
      const op = parts[i++],
        v = product();
      n = op === "+" ? n + v : n - v;
    }
    return n;
  }
  const n = sum();
  if (i !== parts.length || !Number.isFinite(n))
    throw Error("неверное выражение или нечисловой результат");
  return n;
}
export function runJs(code, now = new Date()) {
  try {
    if (typeof code !== "string" || code.length > 380)
      throw Error("код пуст или слишком длинный");
    let s = code.trim().replace(/;$/, "").trim();
    if (s === "daysUntilNewYear()") {
      const y = now.getFullYear();
      return String(
        (Date.UTC(y + 1, 0, 1) - Date.UTC(y, now.getMonth(), now.getDate())) /
          86400000,
      );
    }
    const m = /^countLetter\((.*)\)$/su.exec(s);
    if (m) {
      const a = JSON.parse("[" + m[1] + "]");
      if (
        a.length !== 2 ||
        a.some((x) => typeof x !== "string") ||
        Array.from(a[1]).length !== 1
      )
        throw Error("нужны строка и один символ");
      return String(Array.from(a[0]).filter((c) => c === a[1]).length);
    }
    return String(arithmetic(s));
  } catch (e) {
    return "ERROR: " + e.message;
  }
}
export const toolsAllowed = () =>
  !!document.getElementById("allowTools")?.checked;
export function executeTool(name, args, allowed = toolsAllowed()) {
  if (!allowed) return "ERROR: tool execution denied by user";
  if (name === "get_time") return new Date().toISOString();
  if (name === "run_js") return runJs(args?.code);
  return "ERROR: unknown tool";
}
