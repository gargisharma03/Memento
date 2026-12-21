export interface SpeakOptions {
  interrupt?: boolean;
  rate?: number;
  pitch?: number;
}

let speakTimer: number | null = null;

export function speak(text: string, options: SpeakOptions = {}): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    console.warn("Speech synthesis is not supported in this browser.");
    return;
  }

  const synth = window.speechSynthesis;
  const { interrupt = true, rate = 1, pitch = 1 } = options;

  if (speakTimer !== null) {
    window.clearTimeout(speakTimer);
    speakTimer = null;
  }

  const runSpeak = () => {
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = synth.getVoices();
    const englishVoice =
      voices.find((v) => v.lang.startsWith("en-")) ?? voices[0];

    if (englishVoice) {
      utterance.voice = englishVoice;
      utterance.lang = englishVoice.lang;
    } else {
      utterance.lang = "en-US";
    }

    utterance.rate = rate;
    utterance.pitch = pitch;

    utterance.onerror = (event) => {
        if (event.error === "canceled" || event.error === "interrupted") return;
        if (event.error === "not-allowed") {
            console.warn("Speech blocked until user interacts with the page.");
            return;
        }
        console.error("Speech synthesis error:", event.error);
    };

    if (synth.paused) {
      synth.resume();
    }

    synth.speak(utterance);
  };

  if (interrupt && synth.speaking) {
    synth.cancel();
    speakTimer = window.setTimeout(runSpeak, 50);
  } else {
    runSpeak();
  }
}

export function stopSpeech(): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return;
  }
  if (speakTimer !== null) {
    window.clearTimeout(speakTimer);
    speakTimer = null;
  }
  window.speechSynthesis.cancel();
}