import {
  eq,
  exec,
  filter,
  getPointValue,
  join,
  map,
  mul,
  pairwise,
  pipe,
  pluck,
  sequence,
  split,
  splitByLine,
  spreadGrid,
  start,
  translate,
  transpose,
} from 'utils';

const correctOrientation = exec(
  [
    [47, 30],
    [29, 59],
    [56, 35],
  ],
  pairwise,
  map(([a, b]) => translate(a, b.map(mul(-1)))),
);

const parseInput = pipe(
  splitByLine,
  map(split('-')),
  map(([first, rest]) => [first, rest.split(',')]),
  (input) => {
    /** @type Record<string, string[]> */
    const connections = {};

    input.forEach(([from, tos]) => {
      tos.forEach((to) => {
        connections[from]
          ? connections[from].push(to)
          : (connections[from] = [to]);
        connections[to]
          ? connections[to].push(from)
          : (connections[to] = [from]);
      });
    });

    return connections;
  },
);

export const first = pipe(parseInput, (connections) => {
  const corners = exec(
    connections,
    Object.entries,
    filter(([, tos]) => tos.length === 2),
  );

  let [nextFirst, firstSearch] = corners[0];
  let [nextSecond, secondSearch] = corners[1];

  do {
    nextFirst = exec(
      firstSearch,
      map((id) => connections[id]),
      ([a1, a2]) => a1.filter((el) => a2.includes(el) && el !== nextFirst),
      start,
    );
    firstSearch = connections[nextFirst].filter(
      (el) => !firstSearch.includes(el),
    );
    nextSecond = exec(
      secondSearch,
      map((id) => connections[id]),
      ([a1, a2]) => a1.filter((el) => a2.includes(el) && el !== nextSecond),
      start,
    );
    secondSearch = connections[nextSecond].filter(
      (el) => !secondSearch.includes(el),
    );
  } while (nextFirst !== nextSecond);

  return nextFirst;
});

export const second = pipe(
  parseInput,
  (connections) => {
    const corners = exec(
      connections,
      Object.entries,
      filter(([, tos]) => tos.length === 2),
    );

    const size = exec(connections, Object.values, pluck('length'), Math.sqrt);

    const grid = sequence(1, size).map(() =>
      sequence(1, size).map(() => undefined),
    );
    const placed = new Set();
    grid[0][0] = corners[0][0];
    placed.add(grid[0][0]);

    for (let i = 1; i < size; i++) {
      const prev = getPointValue(grid, [0, i - 1]);

      grid[0][i] = connections[prev].filter(
        (el) => connections[el].length < 4 && !placed.has(el),
      )[0];

      placed.add(grid[0][i]);
    }

    for (let i = 1; i < size; i++) {
      for (let j = 0; j < size; j++) {
        grid[i][j] = connections[getPointValue(grid, [i - 1, j])].filter(
          (el) => !placed.has(el),
        )[0];

        placed.add(grid[i][j]);
      }
    }
    return grid;
  },
  (grid) => {
    let newGrid;
    let currentOrientation;
    let currentPoints;
    do {
      newGrid = transpose(grid).map((row) => row.toReversed());
      currentPoints = spreadGrid(newGrid);
      currentOrientation = exec(
        ['1', '2', '3'],
        map((el) => currentPoints.find(([, id]) => id === el)),
        map(start),
        pairwise,
        map(([a, b]) => translate(a, b.map(mul(-1)))),
      );
    } while (!eq(currentOrientation, correctOrientation));

    const referencePoint = currentPoints.find(([, id]) => id === '1')[0];
    const targetPoint = currentPoints.find(([, id]) => id === '2026')[0];

    const delta = translate(targetPoint, referencePoint.map(mul(-1)));

    return translate([47, 30], delta);
  },
  join(','),
);
