import { chat } from "./ollama.js";
import { runAgentLoop, SYSTEM } from "./agent-loop.js";
import { stats, compact } from "./context.js";
import { bindSpeech } from "./speech.js";
const $ = (id) => document.getElementById(id),
  history = [{ role: "system", content: SYSTEM }],
  log = $("log"),
  prompt = $("prompt");
let busy = false;
const labels = {
  user: "Вы",
  assistant: "Модель",
  step: "Шаг",
  tool: "Вызов инструмента",
  result: "Результат",
  error: "Ошибка",
  info: "Контекст",
};
function appendLog(kind, text) {
  log.querySelector(".hint")?.remove();
  const p = document.createElement("p"),
    k = document.createElement("span");
  p.className = "line";
  p.dataset.kind = kind;
  k.className = "kind";
  k.textContent = labels[kind] || kind;
  p.append(k, document.createTextNode(text));
  log.append(p);
  log.scrollTop = log.scrollHeight;
}
const onChange = () => ($("ctxInfo").textContent = stats(history)),
  request = (m) => chat(m, $("model").value.trim());
function lock(v) {
  busy = v;
  for (const id of ["send", "summarize", "model"]) $(id).disabled = v;
}
$("chatForm").onsubmit = async (e) => {
  e.preventDefault();
  const userText = prompt.value.trim();
  if (busy || !userText) return;
  if (!$("model").value.trim()) {
    appendLog("error", "Укажите тег модели из ollama list.");
    return;
  }
  prompt.value = "";
  appendLog("user", userText);
  lock(true);
  try {
    await runAgentLoop({
      userText,
      messages: history,
      appendLog,
      chat: request,
      onChange,
    });
  } catch (e) {
    appendLog("error", e.message);
  } finally {
    lock(false);
    prompt.focus();
  }
};
$("summarize").onclick = async () => {
  if (busy) return;
  lock(true);
  try {
    const s = await compact(history, request);
    appendLog(
      "info",
      s ? "История сжата: " + s : "История уже короткая, сжатие не требуется.",
    );
    onChange();
  } catch (e) {
    appendLog("error", e.message);
  } finally {
    lock(false);
  }
};
bindSpeech(prompt, $("mic"), appendLog);
onChange();
