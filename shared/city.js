export const cityIndicators = ["water", "energy", "education", "mobility", "environment"];

export function simulateCity(board, selections) {
  const values = Object.fromEntries(cityIndicators.map(key => [key, 0]));
  let spent = 0;
  for (const [index, project] of board.projects.entries()) {
    if (selections[index] !== 1) continue;
    spent += project.cost;
    for (const [key, change] of Object.entries(project.effects)) values[key] += change;
  }
  const balance = board.budget - spent;
  const ready = cityIndicators.filter(key => values[key] >= board.targets[key]).length;
  return { values, spent, balance, ready, succeeds: balance >= 0 && ready === cityIndicators.length };
}
