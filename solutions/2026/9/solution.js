import {
  construct,
  end,
  eq,
  exec,
  filter,
  getPointValue,
  getStrictNeighbors,
  hash,
  map,
  parseGrid,
  pipe,
  spreadGrid,
  start,
  sum,
  translate,
} from 'utils';

const directions = {
  north: [-1, 0],
  east: [0, 1],
  south: [1, 0],
  west: [0, -1],
};

const acceptableElements = {
  east: '-7J',
  south: '|LJ',
  west: '-LF',
  north: '|7F',
};

const tileCost = {
  '|': 2,
  '-': 3,
  F: 5,
  7: 7,
  L: 11,
  J: 13,
};

const elementDirs = {
  '|': ['north', 'south'],
  '-': ['east', 'west'],
  F: ['east', 'south'],
  7: ['south', 'west'],
  L: ['east', 'north'],
  J: ['north', 'west'],
};

function fitToNeigbors(dirs) {
  const sorted = dirs.toSorted();

  return Object.entries(elementDirs).find(([el, dir]) => eq(sorted, dir))?.[0];
}

const parseInput = pipe(parseGrid);

export const first = pipe(
  parseInput,
  (grid) => {
    const toCheck = spreadGrid(grid).map(start);

    while (toCheck.length) {
      const current = toCheck.shift();

      if (getPointValue(grid, current) !== '.') {
        continue;
      }

      const matchingDirs = Object.entries(directions)
        .map(([dir, delta]) => [dir, translate(current, delta)])
        .filter(([dir, pos]) =>
          acceptableElements[dir].includes(getPointValue(grid, pos)),
        )
        .map(start);
      const unknownDirs = Object.entries(directions)
        .map(([dir, delta]) => [dir, translate(current, delta)])
        .filter(([dir, pos]) => getPointValue(grid, pos) === '.')
        .map(start);

      if (matchingDirs.length === 2) {
        const foundElement = fitToNeigbors(matchingDirs);
        grid[current[0]][current[1]] = foundElement;

        toCheck.push(...getStrictNeighbors(current));
        continue;
      }

      if (matchingDirs.length + unknownDirs.length === 2) {
        const foundElement = fitToNeigbors(matchingDirs.concat(unknownDirs));
        grid[current[0]][current[1]] = foundElement;

        toCheck.push(...getStrictNeighbors(current));
        continue;
      }
    }

    return grid;
  },
  spreadGrid,
  filter(([, el]) => el !== '.'),
  filter(([, el]) => el !== '#'),
  map(([[x, y], el]) => tileCost[el] * (1 + x + 1000 * y)),
  sum,
);

export const second = pipe(
  parseInput,
  (grid) => {
    const toCheck = spreadGrid(grid).map(start);

    while (toCheck.length) {
      const current = toCheck.shift();

      if (getPointValue(grid, current) !== '.') {
        continue;
      }

      const matchingDirs = Object.entries(directions)
        .map(([dir, delta]) => [dir, translate(current, delta)])
        .filter(([dir, pos]) =>
          acceptableElements[dir].includes(getPointValue(grid, pos)),
        )
        .map(start);
      const unknownDirs = Object.entries(directions)
        .map(([dir, delta]) => [dir, translate(current, delta)])
        .filter(([dir, pos]) => getPointValue(grid, pos) === '.')
        .map(start);

      if (matchingDirs.length === 2) {
        const foundElement = fitToNeigbors(matchingDirs);
        grid[current[0]][current[1]] = foundElement;

        toCheck.push(...getStrictNeighbors(current));
        continue;
      }

      if (matchingDirs.length + unknownDirs.length === 2) {
        const foundElement = fitToNeigbors(matchingDirs.concat(unknownDirs));
        grid[current[0]][current[1]] = foundElement;

        toCheck.push(...getStrictNeighbors(current));
        continue;
      }
    }

    return grid;
  },
  (grid) => {
    const pointsToFill = exec(
      grid,
      spreadGrid,
      filter(pipe(end, eq('.'))),
      map(start),
    );

    const pairings = exec(
      pointsToFill,
      map((pos) => {
        const matchingNeighbors = Object.entries(directions)
          .map(([dir, delta]) => [dir, translate(pos, delta)])
          .filter(([dir, pos]) =>
            acceptableElements[dir].includes(getPointValue(grid, pos)),
          )
          .map(end);

        if (matchingNeighbors.length === 1) {
          const visited = new Set([hash(pos)]);
          let currentPos = matchingNeighbors[0];
          let currentEl = getPointValue(grid, currentPos);

          while (!eq(currentEl, '.')) {
            visited.add(hash(currentPos));
            currentPos = elementDirs[currentEl]
              .map((dir) => directions[dir])
              .map((delta) => translate(currentPos, delta))
              .filter((pos) => !visited.has(hash(pos)))[0];
            currentEl = getPointValue(grid, currentPos);
          }

          return [hash(pos), currentPos];
        }

        return [pos];
      }),
      filter((el) => el.length === 2),
      construct(Map),
    );

    while (pointsToFill.length) {
      const currentPos = pointsToFill.shift();

      const matchingDirs = Object.entries(directions)
        .map(([dir, delta]) => [dir, translate(currentPos, delta)])
        .filter(([dir, pos]) =>
          acceptableElements[dir].includes(getPointValue(grid, pos)),
        )
        .map(start);
      const unknownDirs = Object.entries(directions)
        .map(([dir, delta]) => [dir, translate(currentPos, delta)])
        .filter(([dir, pos]) => getPointValue(grid, pos) === '.')
        .filter(([dir, pos]) =>
          pairings.size > 2 ? !eq(pairings.get(hash(pos)), currentPos) : true,
        )
        .map(start);

      if (matchingDirs.length > 2) throw 'should not happen';
      if (matchingDirs.length + unknownDirs.length < 2)
        throw 'should not happen';

      if (matchingDirs.length === 2) {
        grid[currentPos[0]][currentPos[1]] = fitToNeigbors(matchingDirs);
        continue;
      }
      if (matchingDirs.length === 1 && unknownDirs.length === 1) {
        grid[currentPos[0]][currentPos[1]] = fitToNeigbors(
          matchingDirs.concat(unknownDirs),
        );
        const connection = translate(currentPos, directions[unknownDirs[0]]);

        if (pairings.has(hash(connection))) {
          const newStart = pairings.get(hash(currentPos));
          const newEnd = pairings.get(hash(connection));

          pairings.delete(hash(currentPos));
          pairings.delete(hash(connection));
          pairings.set(hash(newStart), newEnd);
          pairings.set(hash(newEnd), newStart);
        } else {
          const currentStart = pairings.get(hash(currentPos));

          pairings.set(hash(currentStart), connection);
          pairings.set(hash(connection), currentStart);
          pairings.delete(hash(currentPos));
        }

        continue;
      }
      if (matchingDirs.length === 0 && unknownDirs.length === 2) {
        const [a, b] = unknownDirs.map((dir) =>
          translate(currentPos, directions[dir]),
        );

        if (pairings.has(hash(a)) && pairings.has(hash(b))) {
          if (eq(pairings.get(hash(a)), b)) {
            pointsToFill.push(currentPos);
            continue;
          }

          const newStart = pairings.get(hash(a));
          const newEnd = pairings.get(hash(b));

          pairings.delete(hash(a));
          pairings.delete(hash(b));
          pairings.set(hash(newStart), newEnd);
          pairings.set(hash(newEnd), newStart);
        } else if (pairings.has(hash(a))) {
          const newStart = pairings.get(hash(a));
          pairings.delete(hash(a));
          pairings.set(hash(newStart), b);
          pairings.set(hash(b), newStart);
        } else if (pairings.has(hash(b))) {
          const newEnd = pairings.get(hash(b));
          pairings.delete(hash(b));
          pairings.set(hash(newEnd), a);
          pairings.set(hash(a), newEnd);
        } else {
          pairings.set(hash(a), b);
          pairings.set(hash(b), a);
        }
        grid[currentPos[0]][currentPos[1]] = fitToNeigbors(unknownDirs);

        continue;
      }

      pointsToFill.push(currentPos);
    }

    return grid;
  },
  spreadGrid,
  filter(([, el]) => el !== '.'),
  filter(([, el]) => el !== '#'),
  map(([[x, y], el]) => tileCost[el] * (1 + x + 1000 * y)),
  sum,
);
