import {
  eq,
  exec,
  flatMap,
  getPointValue,
  getStrictNeighbors,
  hash,
  map,
  mapFn,
  parseGrid,
  pick,
  pipe,
  priorityQueue,
  sequence,
  split,
  sum,
  translate,
} from 'utils';

/** @typedef {'west' | 'south' | 'east' | 'north'} Directions*/
/** @typedef {Record<Directions, { [K in Directions]?: number }>} Costs*/

/** @type {Record<Directions, import('utils').Point2D>} */
const directions = {
  north: [-1, 0],
  east: [0, 1],
  south: [1, 0],
  west: [0, -1],
};

/** @type {Record<Directions, Directions>} */
const reverseDirections = {
  west: 'east',
  south: 'north',
  east: 'west',
  north: 'south',
};

/** @type {[Directions, Directions][]} */
const searchPaths = [
  ['west', 'south'],
  ['west', 'east'],
  ['west', 'north'],
  ['south', 'east'],
  ['south', 'north'],
  ['east', 'north'],
];
/** @type {<T extends any[]>(...args: T) => T} */
const tuple = (...args) => args;

const manhattan = (a, b) => {
  return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
};

const parseInput = pipe(
  split('\n\n\n'),
  map(split('\n\n')),
  map(
    mapFn([
      pipe(pick(0), pick(6)),
      pipe(pick(1), parseGrid),
      pipe(pick(2), parseGrid),
    ]),
  ),
  map(([name, recursive, mundane]) => [name, { recursive, mundane, cost: [] }]),
);

export const first = pipe(parseInput, (roomsList) => {
  /** @type {Record<string, {
   * recursive: import('utils').Grid<string>,
   * mundane: import('utils').Grid<string>,
   * cost: Record<Directions, Record<Directions, number | null> | null>[],
   * }>} */
  const rooms = Object.fromEntries(roomsList);
  const roomSize = rooms['T'].mundane.length;
  const middle = Math.floor(roomSize / 2);

  const getPositionFromDir = (dir) => {
    if (eq(dir, 'west')) return tuple(middle, 0);
    if (eq(dir, 'south')) return tuple(roomSize - 1, middle);
    if (eq(dir, 'east')) return tuple(middle, roomSize - 1);
    if (eq(dir, 'north')) return tuple(0, middle);
  };

  roomsList.forEach(([id, { mundane }]) => {
    /** @type {Costs} */
    const costs = {
      west: {},
      south: {},
      east: {},
      north: {},
    };
    searchPaths.forEach(([startDir, endDir]) => {
      const startPos = getPositionFromDir(startDir);
      const endPos = getPositionFromDir(endDir);

      const toCheck = [tuple(startPos, 0)];
      const visited = new Set();
      while (toCheck.length) {
        const [currentPos, len] = toCheck.shift();

        if (eq(currentPos, endPos)) {
          costs[startDir][endDir] = len + 1;
          costs[endDir][startDir] = len + 1;
          break;
        }

        visited.add(hash(currentPos));

        getStrictNeighbors(currentPos)
          .filter((pos) => getPointValue(mundane, pos) === '.')
          .filter((pos) => !visited.has(hash(pos)))
          .forEach((pos) => toCheck.push([pos, len + 1]));
      }
    });
    rooms[id].cost.push(costs);
  });

  sequence(1, 9).forEach((iteration) => {
    const averageCost = exec(
      rooms,
      Object.values,
      map((room) => room.cost[iteration - 1]),
      flatMap(Object.values),
      flatMap(Object.values),
      (val) => sum(val) / val.length,
    );

    roomsList.forEach(([id]) => {
      /** @type {Costs} */
      const costs = {
        west: {},
        south: {},
        east: {},
        north: {},
      };

      searchPaths.forEach(([startDir, endDir]) => {
        const startPos = getPositionFromDir(startDir);
        const endPos = getPositionFromDir(endDir);

        const toCheck = priorityQueue([
          [
            tuple(startPos, startDir, 0),
            manhattan(startPos, endPos) * averageCost,
          ],
        ]);

        while (toCheck.hasAny()) {
          const [currentPos, enteringDirection, len] = toCheck.get();
          const currentRoom = getPointValue(rooms[id].recursive, currentPos);
          const currentEntryCosts =
            rooms[currentRoom].cost[iteration - 1][enteringDirection];

          if (eq(currentPos, endPos) && currentEntryCosts[endDir]) {
            costs[startDir][endDir] = len + currentEntryCosts[endDir];
            costs[endDir][startDir] = len + currentEntryCosts[endDir];
            break;
          }

          Object.entries(currentEntryCosts).forEach(([dir, dirCost]) => {
            const nextPos = translate(currentPos, directions[dir]);
            if (!getPointValue(rooms[id].recursive, nextPos)) return;

            toCheck.add([
              tuple(nextPos, reverseDirections[dir], len + dirCost),
              len + dirCost + manhattan(nextPos, endPos) * averageCost,
            ]);
          });
        }
      });
      rooms[id].cost.push(costs);
    });
  });

  return rooms['T'].cost[9]['west']['east'] - 1;
});

export const second = pipe(parseInput);
