const offsets = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] };
const reflections = [
  { n: "w", e: "s", s: "e", w: "n" },
  { n: "e", e: "n", s: "w", w: "s" },
];

export const opticalCell = ({ x, y }) => `${x},${y}`;

export function traceOptics(board, orientations) {
  const mirrors = new Map(board.mirrors.map((cell, index) => [opticalCell(cell), orientations[index]]));
  const targets = new Set(board.targets.map(opticalCell));
  const obstacles = new Set(board.obstacles.map(opticalCell));
  const lit = new Set();
  const paths = [];
  for (const source of board.sources) {
    let { x, y, direction } = source;
    const points = [{ x, y }];
    const visited = new Set();
    let end = "boundary";
    // Each beam can visit at most four outgoing states per traversable cell.
    while (true) {
      const state = `${x},${y},${direction}`;
      if (visited.has(state)) {
        end = "loop";
        break;
      }
      visited.add(state);
      const [dx, dy] = offsets[direction];
      x += dx;
      y += dy;
      if (x < 0 || y < 0 || x >= board.width || y >= board.height) break;
      const position = { x, y };
      points.push(position);
      const cell = opticalCell(position);
      if (obstacles.has(cell)) {
        end = "obstacle";
        break;
      }
      if (targets.has(cell)) {
        lit.add(cell);
        end = "target";
        break;
      }
      const mirror = mirrors.get(cell);
      if (mirror !== undefined) direction = reflections[mirror][direction];
    }
    paths.push({ points, end });
  }
  return { lit, paths };
}
