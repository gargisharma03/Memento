let last = { text: '', at: 0 };

/** Speaks text, skipping repeats within `gap` ms. */
export function speak(text: string, gap = 4000) {
  if (!('speechSynthesis' in window)) return;
  const now = Date.now();
  if (text === last.text && now - last.at < gap) return;
  last = { text, at: now };
  speechSynthesis.cancel();
  speechSynthesis.speak(new SpeechSynthesisUtterance(text));
}
