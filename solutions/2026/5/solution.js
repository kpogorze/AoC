import {
  asc,
  cartesian,
  eq,
  exec,
  flatMap,
  flatten,
  log,
  map,
  match,
  pipe,
  sort,
  split,
  sum,
  toInts,
  unique,
} from 'utils';

const parseInput = pipe(
  split(' '),
  log,
  map(
    match([
      [eq('[bksp]'), () => (n) => Math.floor(n / 10)],
      [eq('[oct]'), () => (n) => parseInt(n.toString(8))],
      [
        (s) => s.includes('->'),
        (s) => {
          const [from, to] = toInts(s);
          return (n) =>
            parseInt(n.toString().replaceAll(from.toString(), to.toString()));
        },
      ],
      [(s) => s.includes('/'), (s) => (n) => Math.floor(n / toInts(s)[0])],
      [(s) => s.includes('*'), (s) => (n) => n * toInts(s)[0]],
      [(s) => s.length === 3, (s) => (n) => n * 10 + toInts(s)[0]],
    ]),
  ),
);

export const first = pipe(parseInput, (instructions) => {
  return exec(
    cartesian(cartesian(instructions, instructions), instructions),
    map(flatten),
    flatMap((fns) => [
      exec(0, fns[0]),
      exec(0, fns[0], fns[1]),
      exec(0, fns[0], fns[1], fns[2]),
    ]),
    unique,
    sort(asc),
    sum,
  );
});

export const second = pipe(parseInput, (instructions) => {
  const checklist = [0];
  const checked = [];

  while (checklist.length) {
    const current = checklist.shift();
    if (checked.includes(current)) {
      continue;
    }

    checked.push(current);

    instructions
      .map((ins) => ins(current))
      .filter((n) => n.toString().length <= 4)
      .forEach((el) => checklist.push(el));
  }

  return sum(checked);
});
