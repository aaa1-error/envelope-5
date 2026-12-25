export function bindSpeech(input, button, log) {
  const C = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!C) {
    button.disabled = true;
    button.title = "Распознавание речи недоступно";
    return;
  }
  let listening = false;
  const rec = new C();
  rec.lang = "ru-RU";
  rec.continuous = false;
  rec.interimResults = false;
  rec.onresult = (e) => {
    const t = Array.from(e.results)
      .filter((r) => r.isFinal)
      .map((r) => r[0].transcript)
      .join(" ");
    input.value = (input.value + " " + t).trim();
    input.focus();
  };
  rec.onerror = (e) => log("error", "Диктовка: " + e.error);
  rec.onend = () => {
    listening = false;
    button.textContent = "Диктовать";
  };
  button.onclick = () => {
    try {
      if (listening) rec.stop();
      else {
        rec.start();
        listening = true;
        button.textContent = "Остановить";
      }
    } catch (e) {
      log("error", e.message);
    }
  };
}
