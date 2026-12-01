import {
  count,
  map,
  mul,
  pipe,
  scan,
  sort,
  splitByLine,
  start,
  take,
  toInt,
} from 'utils';

const parseInput = pipe(splitByLine);

export const first = pipe(
  parseInput,
  count,
  Object.entries,
  sort(([, c1], [, c2]) => c2 - c1),
  take(3),
  map(start),
  map(toInt),
  scan(mul),
);

export const second = pipe(
  parseInput,
  count,
  Object.entries,
  sort(([, c1], [, c2]) => c1 - c2),
  take(3),
  map(start),
  map(toInt),
  scan(mul),
);
