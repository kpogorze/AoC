import {
  add,
  allNeighborDirs,
  and,
  apply,
  asc,
  bfs,
  call,
  cartesian,
  construct,
  copy,
  count,
  desc,
  dfs,
  difference,
  div,
  divideWether,
  end,
  enumerate,
  eq,
  every,
  exec,
  filter,
  find,
  flatMap,
  flatten,
  flip,
  gcd,
  getAllNeighbors,
  getPointValue,
  getStrictNeighbors,
  hash,
  I,
  intersection,
  invoke,
  join,
  K,
  lcm,
  log,
  map,
  mapFn,
  mapObject,
  match,
  max,
  memoize,
  min,
  mul,
  multiply,
  negate,
  or,
  orElse,
  pairwise,
  parseGrid,
  pick,
  pipe,
  pluck,
  priorityQueue,
  range,
  reduce,
  reverse,
  rotate,
  scan,
  sequence,
  shift,
  some,
  sort,
  split,
  splitByLine,
  splitEvery,
  spreadGrid,
  start,
  strictNeighborDirs,
  sub,
  sum,
  symmetricDifference,
  take,
  toArray,
  toInt,
  toInts,
  translate,
  transpose,
  traverse,
  union,
  unique,
  zip,
} from 'utils';

const directions = {
  north: [-1, 0],
  east: [0, 1],
  south: [1, 0],
  west: [0, -1],
};

const reverseDirections = {
  north: 'south',
  east: 'west',
  south: 'north',
  west: 'east',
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

function getReachableFromStart(grid) {
  const visited = new Set();
  const toCheck = [[0, 0]];

  while (toCheck.length) {
    const currentPos = toCheck.pop();
    const currentEl = getPointValue(grid, currentPos);

    if (currentEl === '.') continue;

    visited.add(hash(currentPos));
    elementDirs[currentEl]
      .map((dir) => translate(currentPos, directions[dir]))
      .filter((pos) => !visited.has(hash(pos)))
      .forEach((pos) => toCheck.push(pos));
  }

  return visited;
}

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
    const fullGridSize = spreadGrid(grid).filter(([, el]) => el !== '#').length;
    const toCheck = [[copy(grid), getReachableFromStart(grid)]];

    while (toCheck.length) {
      const [currentGrid, path] = toCheck.pop();

      console.log(currentGrid.map((row) => row.join('')).join('\n'));

      const nextToMatch = spreadGrid(currentGrid).find(([, el]) => el === '.');

      if (!nextToMatch) {
        // const fullGridSize = spreadGrid(grid).filter(
        //   ([, el]) => el !== '#',
        // ).length;
        // const visited = new Set([hash([0, 0])]);
        // let currentPos = [0, 1];
        // let count = 1;

        // while (!eq(currentPos, [1, 0])) {
        //   const currentEl = getPointValue(currentGrid, currentPos);
        //   visited.add(hash(currentPos));
        //   currentPos = elementDirs[currentEl]
        //     .map((dir) => directions[dir])
        //     .map((delta) => translate(currentPos, delta))
        //     .filter((pos) => !visited.has(hash(pos)))[0];
        //   count += 1;
        // }
        // console.log(currentGrid.map((row) => row.join('')).join('\n'));
        // console.log(count, fullGridSize);
        // if (count != fullGridSize - 1) continue;
        return currentGrid;
      }

      const [currentPos] = nextToMatch;

      const matchingDirs = Object.entries(directions)
        .map(([dir, delta]) => [dir, translate(currentPos, delta)])
        .filter(([dir, pos]) =>
          acceptableElements[dir].includes(getPointValue(currentGrid, pos)),
        )
        .map(start);
      const unknownDirs = Object.entries(directions)
        .map(([dir, delta]) => [dir, translate(currentPos, delta)])
        .filter(([dir, pos]) => getPointValue(currentGrid, pos) === '.')
        .map(start);

      if (matchingDirs.length > 2) continue;
      if (matchingDirs.length + unknownDirs.length < 2) continue;

      if (matchingDirs.length === 2) {
        if (
          matchingDirs
            .map((dir) => translate(currentPos, directions[dir]))
            .every((pos) => path.has(hash(pos))) &&
          path.size < fullGridSize - 1
        ) {
          continue;
        }
        const nextGrid = copy(currentGrid);
        nextGrid[currentPos[0]][currentPos[1]] = fitToNeigbors(matchingDirs);
        toCheck.push([nextGrid, getReachableFromStart(nextGrid)]);
        continue;
      }
      if (matchingDirs.length === 1) {
        unknownDirs
          .map((d) => fitToNeigbors([matchingDirs[0], d]))
          .forEach((el) => {
            const nextGrid = copy(currentGrid);
            nextGrid[currentPos[0]][currentPos[1]] = el;
            toCheck.push([nextGrid, getReachableFromStart(nextGrid)]);
          });
      }
      if (matchingDirs.length === 0) {
        cartesian(unknownDirs, unknownDirs)
          .map(fitToNeigbors)
          .filter(Boolean)
          .forEach((el) => {
            const nextGrid = copy(currentGrid);
            nextGrid[currentPos[0]][currentPos[1]] = el;
            toCheck.push([nextGrid, getReachableFromStart(nextGrid)]);
          });
      }
    }
  },
  log,
  spreadGrid,
  filter(([, el]) => el !== '.'),
  filter(([, el]) => el !== '#'),
  map(([[x, y], el]) => tileCost[el] * (1 + x + 1000 * y)),
  sum,
  // (grid) => {
  //   const fullGridSize = spreadGrid(grid).filter(([, el]) => el !== '#').length;

  //   log(spreadGrid(grid).filter(([, el]) => el === '.').length);

  //   // position, path length, previous dir, cost
  //   const toCheck = [
  //     [
  //       [0, 1],
  //       'east',
  //       tileCost[getPointValue(grid, [0, 0])],
  //       new Set([hash([0, 0])]),
  //     ],
  //   ];

  //   while (toCheck.length) {
  //     // while (false) {
  //     const [currentPos, dir, totalCost, visited] = toCheck.shift();

  //     const previousElDir = reverseDirections[dir];

  //     const matchingDirs = Object.entries(directions)
  //       .map(([dir, delta]) => [dir, translate(currentPos, delta)])
  //       .filter(([dir, pos]) => !visited.has(hash(pos)))
  //       .filter(([dir, pos]) =>
  //         acceptableElements[dir].includes(getPointValue(grid, pos)),
  //       )
  //       .map(start);
  //     const unknownDirs = Object.entries(directions)
  //       .map(([dir, delta]) => [dir, translate(currentPos, delta)])
  //       .filter(([dir, pos]) => !visited.has(hash(pos)))
  //       .filter(([dir, pos]) => getPointValue(grid, pos) === '.')
  //       .map(start);

  //     if (eq(currentPos, [1, 0]) && visited.size === fullGridSize - 1) {
  //       const currentEl = fitToNeigbors([previousElDir, 'north']);

  //       return totalCost + tileCost[currentEl] * 2;
  //     }

  //     const currentEl = getPointValue(grid, currentPos);

  //     if (currentEl === '.') {
  //       matchingDirs.concat(unknownDirs).forEach((dir) => {
  //         const currentEl = fitToNeigbors([previousElDir, dir]);
  //         const nextPos = translate(currentPos, directions[dir]);
  //         toCheck.push([
  //           nextPos,
  //           dir,
  //           totalCost +
  //             tileCost[currentEl] * (1 + currentPos[0] + 1000 * currentPos[1]),
  //           new Set([...visited.values(), hash(currentPos)]),
  //         ]);
  //       });
  //     } else {
  //       const nextDir = elementDirs[currentEl].filter(
  //         (dir) => dir !== previousElDir,
  //       )[0];
  //       const nextPos = translate(currentPos, directions[nextDir]);
  //       toCheck.push([
  //         nextPos,
  //         nextDir,
  //         totalCost +
  //           tileCost[currentEl] * (1 + currentPos[0] + 1000 * currentPos[1]),
  //         new Set([...visited.values(), hash(currentPos)]),
  //       ]);
  //     }
  //   }
  // },
);
