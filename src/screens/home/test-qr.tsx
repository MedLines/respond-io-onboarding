/**
 * A stand-in QR code for the hosted test page. Decorative: it is drawn from a fixed seed and opens nothing.
 * The caption next to it says what it does, and "Open the test page" is the working route.
 */
const SIZE = 21;

/** The three corner squares every QR code has. */
function inFinder(x: number, y: number) {
  const corners = [
    [0, 0],
    [SIZE - 7, 0],
    [0, SIZE - 7],
  ];
  return corners.some(([cx, cy]) => x >= cx - 1 && x <= cx + 7 && y >= cy - 1 && y <= cy + 7);
}

function buildModules() {
  const cells: [number, number][] = [];
  let seed = 7;
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      if (!inFinder(x, y) && seed % 100 < 47) cells.push([x, y]);
    }
  }
  return cells;
}

const MODULES = buildModules();
const FINDERS = [
  [0, 0],
  [SIZE - 7, 0],
  [0, SIZE - 7],
];

export function TestQr() {
  return (
    <span className="flex size-32 shrink-0 items-center justify-center rounded-md bg-bg-raised p-2.5 text-text-strong">
      <svg aria-hidden viewBox={`0 0 ${SIZE} ${SIZE}`} className="size-full" shapeRendering="crispEdges">
        {MODULES.map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" className="fill-current" />
        ))}
        {FINDERS.map(([x, y]) => (
          <g key={`${x}-${y}`} className="fill-current">
            <path d={`M${x} ${y}h7v7h-7z M${x + 1} ${y + 1}v5h5v-5z`} fillRule="evenodd" />
            <rect x={x + 2} y={y + 2} width="3" height="3" />
          </g>
        ))}
      </svg>
    </span>
  );
}
