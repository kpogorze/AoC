import {
  bfs,
  dfs,
  eq,
  getPointValue,
  getStrictNeighbors,
  hash,
  map,
  mul,
  parseGrid,
  pipe,
  priorityQueue,
  scan,
  split,
  spreadGrid,
  start,
  strictNeighborDirs,
  sum,
  translate,
} from 'utils';

const parseInput = pipe(split('\n\n'), map(parseGrid));

export const first = pipe(
  parseInput,
  map((grid) => {
    const robots = spreadGrid(grid).filter(([pos, el]) => eq(el, '@'));

    return robots.flatMap(([pos]) =>
      dfs({
        toCheck: [[pos, 0]],
        traversalFn: ([point, len]) =>
          getStrictNeighbors(point)
            .filter((p) => getPointValue(grid, p) !== '#')
            .map((p) => [p, len + 1]),
        backtrackCheck: (current, checked) => eq(current[0], checked[0]),
        stopCondition: ([point, len]) =>
          getPointValue(grid, point) === 'S' ? len : null,
        returnFirst: true,
      }),
    );
  }),
  map(sum),
  scan(mul),
);

export const second = pipe(
  parseInput,
  map((grid) => {
    const initialRobots = spreadGrid(grid)
      .filter(([pos, el]) => eq(el, '@'))
      .map(start);

    const bestCost = new Map(
      spreadGrid(grid)
        .filter(([pos, el]) => !eq(el, '#'))
        .map(([pos]) => [hash(pos), Infinity]),
    );

    const shelters = spreadGrid(grid)
      .filter(([pos, el]) => eq(el, 'S'))
      .map(start);

    shelters.forEach((shelter) => {
      bfs({
        toCheck: [[shelter, 0]],
        traversalFn: ([pos, len]) => {
          if (bestCost.get(hash(pos)) <= len) {
            return [];
          }
          bestCost.set(hash(pos), len);

          return getStrictNeighbors(pos)
            .filter((p) => getPointValue(grid, p) !== '#')
            .map((p) => [p, len + 1]);
        },
        backtrackCheck: (current, checked) => eq(current[0], checked[0]),
        stopCondition: () => null,
      });
    });

    function getMaxCost(robotsPos) {
      return Math.max(...robotsPos.map((robot) => bestCost.get(hash(robot))));
    }

    /** @type {import('utils').PriorityQueue<[import('utils').Point2D[], number]>} */
    const toCheck = priorityQueue([
      [[initialRobots, 0], getMaxCost(initialRobots)],
    ]);

    const visited = new Map([[hash(initialRobots), 0]]);

    while (toCheck.hasAny()) {
      const [robots, len] = toCheck.get();

      if (eq(robots, shelters)) {
        return len;
      }

      if (visited.get(hash(robots)) ?? Infinity < len) {
        continue;
      }

      visited.set(hash(robots), len);

      strictNeighborDirs
        .map((dir) =>
          robots
            .map((robot) => translate(robot, dir))
            .map((robot, i) =>
              getPointValue(grid, robot) === '#' ? robots[i] : robot,
            ),
        )
        .filter((newRobots) =>
          newRobots.some((robot, i) => !eq(robot, robots[i])),
        )
        .filter((newRobots) =>
          newRobots.some(
            (robot, i) =>
              bestCost.get(hash(robot)) <= bestCost.get(hash(robots[i])),
          ),
        )
        .forEach((newRobots) => {
          const heuristic = Math.max(
            ...newRobots.map((robot) => bestCost.get(hash(robot))),
          );
          // console.log(hash(robots), hash(newRobots), len, heuristic);
          toCheck.add([[newRobots, len + 1], heuristic + len + 1]);
        });
    }
  }),
  scan(mul),
);
