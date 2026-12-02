import {
  apply,
  count,
  eq,
  flip,
  map,
  pairwise,
  pipe,
  split,
  sub,
  sum,
} from 'utils';

const waypoints = ['r', 'o', 'y', 'g', 'b', 'v'];

const parseInput = pipe(split(''));

export const first = pipe(
  parseInput,
  (input) => ['r', ...input],
  map((el) => waypoints.indexOf(el)),
  pairwise,
  map(apply(flip(sub))),
  map((distance) => (distance < 1 ? distance + waypoints.length : distance)),
  sum,
);

export const second = pipe(parseInput, (input) => {
  const remaining = count(input);
  const correction = waypoints.findIndex((el) => {
    if (eq(el, 'r')) return false;
    return !!remaining[el];
  });
  return input.length * 6 - (6 - correction);
});
