export function bridgeNetwork({ islands, routes, budget }, selected) {
  let spent = 0;
  const neighbors = islands.map(() => []);
  for (const index of selected) {
    const route = routes[index];
    if (!route) continue;
    const [start, end, cost] = route;
    spent += cost;
    neighbors[start].push(end);
    neighbors[end].push(start);
  }
  const connected = new Set([0]);
  for (const island of connected) {
    for (const neighbor of neighbors[island]) connected.add(neighbor);
  }
  return { connected, remaining: budget - spent, complete: spent <= budget && connected.size === islands.length };
}
