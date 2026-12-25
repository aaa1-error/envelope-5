export const BASE = "http://127.0.0.1:11434";
export const MODEL = "qwen2.5:1.5b";
// Four framing examples for small local models. They are never executed.
// Keep the sample 8*7 distinct from the task a person enters.
function withProtocolExample(messages) {
  if (messages[0]?.role !== "system" || !messages[0].content.includes("<<<TOOL>>>")) return messages;
  return [messages[0],
    {role:"user",content:"Сколько будет восемь умножить на семь? Используй инструмент."},
    {role:"assistant",content:'<<<TOOL>>>\n{"name":"run_js","arguments":{"code":"8*7"}}\n<<<END>>>'},
    {role:"user",content:'TOOL_RESULT {"name":"run_js","result":"56"}'},
    {role:"assistant",content:"56"},
    ...messages.slice(1)];
}
export async function chat(messages, model = MODEL) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 120000);
  try {
    const response = await fetch(BASE + "/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        stream: false,
        ...(/^qwen3(:|$)/i.test(model) ? { think: false } : {}),
        messages: withProtocolExample(messages),
        options: { temperature: 0, num_ctx: 4096 },
      }),
      signal: controller.signal,
    });
    if (!response.ok) {
      const txt = await response.text();
      throw new Error("Ollama " + response.status + ": " + txt.slice(0, 250));
    }
    const data = await response.json();
    const s = data.message?.content;
    if (typeof s !== "string" || !s.trim())
      throw new Error(
        "Ollama вернула пустой ответ. Проверьте модель и контекст.",
      );
    return s.trim();
  } catch (e) {
    if (e.name === "AbortError")
      throw new Error("Ollama не ответила за 120 секунд.");
    if (e instanceof TypeError)
      throw new Error(
        "Нет связи с Ollama. Проверьте запуск, тег модели и OLLAMA_ORIGINS.",
      );
    throw e;
  } finally {
    clearTimeout(timeout);
  }
}
