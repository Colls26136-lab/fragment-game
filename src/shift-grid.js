export function rotatePiece(cells, turns) {
  let footprint = cells;
  for (let turn = 0; turn < turns; turn++) {
    const height = 1 + Math.max(...footprint.map(([row]) => row));
    footprint = footprint.map(([row, column]) => [column, height - 1 - row]);
  }
  return footprint;
}

export function placeCells(tool, placement) {
  if (!placement || !Number.isInteger(placement.row) || !Number.isInteger(placement.column)
    || !Number.isInteger(placement.rotation) || placement.rotation < 0 || placement.rotation > 3) return null;
  const piece = tool.pieces.find(({ id }) => id === placement.id);
  if (!piece) return null;
  return rotatePiece(piece.cells, placement.rotation)
    .map(([row, column]) => [row + placement.row, column + placement.column]);
}

export function inspectAssembly(tool, placements) {
  if (!Array.isArray(placements) || placements.length > tool.pieces.length) return null;
  const covered = new Map();
  const placed = new Set();
  for (const placement of placements) {
    const footprint = placeCells(tool, placement);
    if (!footprint || placed.has(placement.id)) return null;
    for (const [row, column] of footprint) {
      const cell = `${row},${column}`;
      if (tool.target[row]?.[column] !== "#" || covered.has(cell)) return null;
      covered.set(cell, placement.id);
    }
    placed.add(placement.id);
  }
  return covered;
}

export function matchesSilhouette(tool, placements) {
  const covered = inspectAssembly(tool, placements);
  const targets = tool.target.reduce((sum, row) => sum + [...row].filter(cell => cell === "#").length, 0);
  return covered?.size === targets && placements.length === tool.pieces.length;
}
