const directions = [
  { port: 1, back: 4, row: -1, column: 0 },
  { port: 2, back: 8, row: 0, column: 1 },
  { port: 4, back: 1, row: 1, column: 0 },
  { port: 8, back: 2, row: 0, column: -1 },
];

export function circuitPorts(mask, turns) {
  return ((mask << turns) | (mask >> (4 - turns))) & 15;
}

export function traceCircuit({ width, tiles }, turns) {
  const positions = new Set([tiles.findIndex(tile => tile?.role === "source")]);
  const ports = tiles.map((tile, index) => tile ? circuitPorts(tile.mask, turns[index]) : 0);
  for (const index of positions) {
    const row = Math.floor(index / width);
    const column = index % width;
    for (const direction of directions) {
      const nextColumn = column + direction.column;
      const next = (row + direction.row) * width + nextColumn;
      if (nextColumn < 0 || nextColumn >= width) continue;
      if ((ports[index] & direction.port) && (ports[next] & direction.back)) positions.add(next);
    }
  }
  return {
    active: positions,
    complete: tiles.every((tile, index) => tile?.role !== "receiver" || positions.has(index)),
  };
}
