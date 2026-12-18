const frequencies = { a: 261.63, b: 329.63, c: 392, d: 523.25 };

export function echoToneRack() {
  let context;
  const playing = new Map();

  async function resume() {
    const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!Audio) return;
    try {
      context ??= new Audio();
      if (context.state === "suspended") await context.resume();
    } catch { /* Visual playback is always available. */ }
  }

  function sound(note, duration) {
    const frequency = frequencies[note];
    if (!frequency || context?.state !== "running") return;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    const start = context.currentTime;
    const end = start + Math.min(duration / 1000, .65);
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    envelope.gain.setValueAtTime(.001, start);
    envelope.gain.exponentialRampToValueAtTime(.14, start + .025);
    envelope.gain.exponentialRampToValueAtTime(.001, end);
    oscillator.connect(envelope);
    envelope.connect(context.destination);
    playing.set(oscillator, envelope);
    oscillator.onended = () => {
      oscillator.disconnect();
      envelope.disconnect();
      playing.delete(oscillator);
    };
    oscillator.start(start);
    oscillator.stop(end);
  }

  function silence() {
    for (const [oscillator, envelope] of playing) {
      oscillator.onended = null;
      oscillator.stop();
      oscillator.disconnect();
      envelope.disconnect();
    }
    playing.clear();
  }

  function dispose() {
    silence();
    if (context?.state !== "closed") context?.close().catch(() => {});
    context = undefined;
  }

  return { resume, sound, silence, dispose };
}
