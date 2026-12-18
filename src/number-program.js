const limit = 9_999;

export function programInstructions(config) {
  return config?.target !== undefined ? ["double", "minusOne", "plusThree"] : ["double", "add"];
}

// The allowed instructions run once each, in the order the player sets.
export function runNumberProgram(config, instructions) {
  const start = config?.start ?? 2;
  const operations = programInstructions(config);
  if (!Number.isSafeInteger(start) || !Array.isArray(instructions)
    || new Set(instructions).size !== instructions.length
    || !instructions.every(id => operations.includes(id))) return null;

  const trace = [start];
  for (const instruction of instructions) {
    const last = trace.at(-1);
    if (instruction === "add") trace.push(last + (config?.word ?? "code").length);
    else if (instruction === "double") trace.push(last * 2);
    else if (instruction === "plusThree") trace.push(last + 3);
    else trace.push(last - 1);
  }
  return trace.every(value => Math.abs(value) <= limit) ? trace : null;
}
