import {
  end,
  exec,
  join,
  map,
  pipe,
  sequence,
  split,
  splitByLine,
  toInt,
} from 'utils';

const parseInput = pipe(splitByLine, map(split(': ')), map(end));

export const first = pipe(parseInput, ([seed, rawStart, rawLen]) => {
  const start = toInt(rawStart);
  const len = toInt(rawLen);
  let s = seed;
  let step = 1;

  while (s.length < start + len) {
    s =
      s +
      Array.from(s.slice(step - 1, 2 * step - 1))
        .toReversed()
        .join('');
    step++;
  }

  return s.slice(start - 1, start - 1 + len);
});

export const second = pipe(parseInput, ([seed, rawStart, rawLen]) => {
  const start = toInt(rawStart);
  const len = toInt(rawLen);
  const offset = 100000000000000;

  function getIteration(id) {
    let iterations = 0;
    let size = seed.length;

    while (size <= id) {
      iterations++;
      size = seed.length + (iterations * (iterations + 1)) / 2;
    }

    return [size, iterations];
  }

  function findPosition(id) {
    const [size, iter] = getIteration(id);
    if (iter === 0) {
      return id;
    }
    const newId = iter - 1 + size - id - 1;
    return findPosition(newId);
  }

  return exec(
    sequence(offset + start - 1, offset + start + len - 2),
    map(findPosition),
    map((id) => seed[id]),
    join(''),
  );
});
