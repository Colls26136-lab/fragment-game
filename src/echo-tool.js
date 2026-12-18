import { formatNumber, getLocale } from "./i18n/index.js";
import { echoToneRack } from "./echo-tone.js";
import { pulsePlayer } from "./pulse-player.js";
import "./echo.css";

const labels = {
  en: {
    board: "Pulse recorder", track: "Recording", play: "Play recording", stop: "Stop",
    step: "Step through pulses", sound: "Sound", ready: "Play the recording or step through it.",
    finished: "Playback finished. Rebuild the pattern with the pads.",
    current: (slot, total, shape, length) => `Pulse ${slot} of ${total} · ${shape} · ${length}`,
    short: "short", long: "long", missing: "missing pulse",
    pads: "Sound pads", sequence: "Your sequence", empty: "Empty slot", undo: "Undo last pulse", reset: "Clear",
    count: (size, total) => `${size} of ${total} pulses placed`, submit: "Restore melody",
    a: "Circle", b: "Square", c: "Triangle", d: "Diamond",
  },
  fr: {
    board: "Enregistreur d’impulsions", track: "Enregistrement", play: "Lire l’enregistrement", stop: "Arrêter",
    step: "Avancer pas à pas", sound: "Son", ready: "Lisez l’enregistrement ou avancez pas à pas.",
    finished: "Lecture terminée. Rejouez le motif sur les touches.",
    current: (slot, total, shape, length) => `Impulsion ${slot} sur ${total} · ${shape} · ${length}`,
    short: "courte", long: "longue", missing: "impulsion manquante",
    pads: "Touches musicales", sequence: "Votre séquence", empty: "Emplacement vide", undo: "Retirer la dernière", reset: "Effacer",
    count: (size, total) => `${size} impulsions sur ${total} placées`, submit: "Restaurer la mélodie",
    a: "Cercle", b: "Carré", c: "Triangle", d: "Losange",
  },
  ja: {
    board: "パルスレコーダー", track: "記録", play: "記録を再生", stop: "停止",
    step: "1つずつ進める", sound: "音声", ready: "記録を再生するか、1つずつ進めてください。",
    finished: "再生終了。パッドでパターンを再現してください。",
    current: (slot, total, shape, length) => `${slot} / ${total} 番目 · ${shape} · ${length}`,
    short: "短い", long: "長い", missing: "パルス欠損",
    pads: "音楽パッド", sequence: "入力した順番", empty: "空き", undo: "最後の入力を取り消す", reset: "クリア",
    count: (size, total) => `${size} / ${total} 入力済み`, submit: "メロディーを復元",
    a: "丸", b: "四角", c: "三角", d: "ひし形",
  },
};

const glyphs = { a: "●", b: "■", c: "▲", d: "◆", missing: "?" };

function element(tag, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}

function action(className, handle) {
  const button = element("button", className);
  button.type = "button";
  button.onclick = handle;
  return button;
}

function track(length, className) {
  const list = element("ol", className);
  list.setAttribute("role", "list");
  const slots = Array.from({ length }, () => element("li", "echo-slot"));
  list.style.setProperty("--slots", length);
  list.append(...slots);
  return { list, slots };
}

export function echoTool(input, saved, { pads, pulses, beats }) {
  const valid = Array.isArray(saved?.sequence) && saved.sequence.length <= pulses.length && saved.sequence.every(pad => pads.includes(pad));
  const sequence = valid ? [...saved.sequence] : [];
  const durations = beats.map(beat => beat * 360);
  const copy = () => labels[getLocale()];
  const soundRack = echoToneRack();
  const listeners = new AbortController();
  let current = -1;
  let finished = false;
  let soundCue = 0;

  const panel = element("fieldset", "echo-panel");
  const legend = element("legend");
  const player = element("div", "echo-player");
  const broadcasts = track(pulses.length, "echo-recording");
  broadcasts.slots.forEach((slot, index) => { slot.dataset.beat = beats[index]; });
  const status = element("p", "echo-playback-status");
  status.setAttribute("role", "status");
  status.setAttribute("aria-atomic", "true");
  const play = action("echo-play", togglePlayback);
  const step = action("", advance);
  const soundLabel = element("label", "echo-sound");
  const useSound = element("input");
  useSound.type = "checkbox";
  useSound.checked = saved?.sound === true;
  useSound.onchange = () => { stop(); commit(); };
  const soundText = element("span");
  soundLabel.append(useSound, soundText);
  const playbackActions = element("div", "echo-actions");
  playbackActions.append(play, step, soundLabel);
  player.append(broadcasts.list, status, playbackActions);

  const padButtons = new Map();
  const padGrid = element("div", "echo-pads");
  padGrid.setAttribute("role", "group");
  for (const pad of pads) {
    const key = action("echo-pad", () => {
      if (input.readOnly || sequence.length === pulses.length) return;
      if (!recording.running() && useSound.checked) soundFromGesture(pad, 170);
      sequence.push(pad);
      commit();
    });
    const symbol = element("span", "echo-glyph");
    symbol.setAttribute("aria-hidden", "true");
    symbol.textContent = glyphs[pad];
    const name = element("span", "echo-pad-name");
    key.dataset.pulse = pad;
    key.append(symbol, name);
    padGrid.append(key);
    padButtons.set(pad, { key, name });
  }
  const yourSequence = track(pulses.length, "echo-sequence");
  const output = element("p", "echo-sequence-title");
  const sequenceStatus = element("p", "visually-hidden");
  sequenceStatus.setAttribute("role", "status");
  const undo = action("", () => {
    if (!input.readOnly && sequence.length) {
      sequence.pop();
      commit();
    }
  });
  const reset = action("", () => {
    if (!input.readOnly && sequence.length) {
      sequence.length = 0;
      commit();
    }
  });
  const editing = element("div", "echo-actions echo-edit");
  editing.append(undo, reset);
  panel.append(legend, player, output, yourSequence.list, sequenceStatus, padGrid, editing);

  const recording = pulsePlayer(index => reveal(index, index === 0), () => {
    current = -1;
    finished = true;
    renderRecording();
  });

  function silence() {
    soundCue++;
    soundRack.silence();
  }

  function soundFromGesture(note, duration) {
    silence();
    const cue = soundCue;
    void soundRack.resume().then(() => {
      if (cue === soundCue && panel.isConnected && !input.readOnly && useSound.checked) soundRack.sound(note, duration);
    });
  }

  function reveal(index, gesture) {
    current = index;
    if (useSound.checked) {
      const duration = durations[index] - 65;
      if (gesture) soundFromGesture(pulses[index], duration);
      else {
        silence();
        soundRack.sound(pulses[index], duration);
      }
    }
    renderRecording();
  }

  function togglePlayback() {
    if (input.readOnly) return;
    if (recording.running()) return stop();
    stop();
    recording.play(durations);
  }

  function advance() {
    if (input.readOnly) return;
    recording.stop();
    silence();
    finished = false;
    const index = (current + 1) % pulses.length;
    reveal(index, true);
  }

  function stop() {
    recording.stop();
    silence();
    current = -1;
    finished = false;
    renderRecording();
  }

  function renderRecording() {
    const words = copy();
    play.textContent = recording.running() ? words.stop : words.play;
    broadcasts.slots.forEach((slot, index) => {
      const pulse = index === current ? pulses[index] ?? "missing" : "";
      slot.dataset.pulse = pulse;
      slot.textContent = pulse ? glyphs[pulse] : formatNumber(index + 1);
    });
    const beat = beats[current] === 2 ? words.long : words.short;
    const message = current === -1 ? (finished ? words.finished : words.ready) :
      words.current(formatNumber(current + 1), formatNumber(pulses.length), words[pulses[current] ?? "missing"], beat);
    if (status.textContent !== message) status.textContent = message;
  }

  function commit() {
    input.value = sequence.join(",");
    input.dispatchEvent(new Event("input", { bubbles: true }));
    refresh();
  }

  function refresh() {
    const words = copy();
    panel.disabled = input.readOnly;
    if (panel.disabled && current !== -1) stop();
    legend.textContent = words.board;
    step.textContent = words.step;
    soundText.textContent = words.sound;
    undo.textContent = words.undo;
    reset.textContent = words.reset;
    undo.setAttribute("aria-disabled", String(!sequence.length));
    reset.setAttribute("aria-disabled", String(!sequence.length));
    output.textContent = words.sequence;
    broadcasts.list.setAttribute("aria-label", words.track);
    yourSequence.list.setAttribute("aria-label", words.sequence);
    padGrid.setAttribute("aria-label", words.pads);
    for (const [pad, { key, name }] of padButtons) {
      name.textContent = words[pad];
      key.setAttribute("aria-disabled", String(sequence.length === pulses.length));
    }
    yourSequence.slots.forEach((slot, index) => {
      const pulse = sequence[index];
      slot.dataset.pulse = pulse ?? "";
      slot.textContent = glyphs[pulse] ?? "·";
      slot.setAttribute("aria-label", `${formatNumber(index + 1)} · ${words[pulse] ?? words.empty}`);
    });
    const count = words.count(formatNumber(sequence.length), formatNumber(pulses.length));
    if (sequenceStatus.textContent !== count) sequenceStatus.textContent = count;
    renderRecording();
  }

  const theme = new MutationObserver(stop);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  window.addEventListener("fragment:localechange", stop, { signal: listeners.signal });
  window.addEventListener("pagehide", stop, { signal: listeners.signal });
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); }, { signal: listeners.signal });
  input.value = sequence.join(",");
  refresh();
  return {
    panel, refresh, stop,
    state: () => ({ sequence: [...sequence], sound: useSound.checked }),
    ready: () => sequence.length === pulses.length,
    submitLabel: () => copy().submit,
    answerLabel: () => sequence.map(pad => copy()[pad]).join(" → "),
    dispose() {
      stop();
      soundRack.dispose();
      listeners.abort();
      theme.disconnect();
    },
  };
}
