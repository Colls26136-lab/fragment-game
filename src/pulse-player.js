// The round owns the clock. Stopping a playback cancels its pending pulse.
export function pulsePlayer(onPulse, onFinish, clock = globalThis) {
  let timer;
  let running = false;
  let generation = 0;

  function stop() {
    generation++;
    running = false;
    clock.clearTimeout(timer);
    timer = undefined;
  }

  function play(durations) {
    stop();
    const run = generation;
    let next = 0;
    running = true;
    function advance() {
      if (run !== generation) return;
      if (next === durations.length) {
        stop();
        onFinish();
        return;
      }
      const index = next++;
      onPulse(index);
      if (run === generation) timer = clock.setTimeout(advance, durations[index]);
    }
    advance();
  }

  return { play, stop, running: () => running };
}
