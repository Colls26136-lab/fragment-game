import { programInstructions, runNumberProgram } from "../src/number-program.js";

const originalRoute = ["fossil", "telescope", "painting"];

export function evaluateBoardProposal(id, proposal, { tool, route = originalRoute, evaluate }) {
  if (!Array.isArray(proposal)) return { correct: false };
  if (id === "museum-route") {
    const matches = proposal.length === route.length && route.every((stop, index) => proposal[index] === stop);
    if (!matches) return { correct: false };
    return evaluate(route[1]);
  }
  if (id === "compile-club" && proposal.length === programInstructions(tool).length) {
    const trace = runNumberProgram(tool, proposal);
    return trace ? evaluate(String(trace.at(-1))) : { correct: false };
  }
  return { correct: false };
}
