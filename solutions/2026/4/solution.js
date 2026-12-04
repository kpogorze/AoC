import {
  construct,
  eq,
  exec,
  map,
  pipe,
  scan,
  sequence,
  split,
  splitByLine,
  sum,
  unique,
} from 'utils';

const parseInput = pipe(splitByLine);

export const first = pipe(
  parseInput,
  map(split('')),
  map((code) => {
    /** @type {Record<string,number[]>} */
    const positions = {};
    code.forEach((el, index) => {
      if (eq(el, '?')) return;
      if (positions[el]) positions[el].push(index);
      else positions[el] = [index];
    });

    return sequence(1, code.length).find((index) => {
      const offsets =
        exec(
          positions,
          Object.values,
          map(map((id) => id % index)),
          map(unique),
          scan((acc, curr) => acc.concat(curr)),
        ) ?? [];

      return eq(offsets.length, unique(offsets).length);
    });
  }),
  sum,
);

export const second = pipe(
  parseInput,
  scan((acc, curr) => acc.concat(curr)),
  split(''),
  (code) => {
    /** @type {Record<string,number[]>} */
    const positions = {};
    code.forEach((el, index) => {
      if (eq(el, '?')) return;
      if (positions[el]) positions[el].push(index);
      else positions[el] = [index];
    });

    return sequence(1, code.length).find((index) => {
      const offsets = exec(
        positions,
        Object.values,
        map(map((id) => id % index)),
        map(construct(Set)),
        map((s) => [...s.values()]),
        scan((acc, curr) => acc.concat(curr)),
      );

      return eq(offsets.length, new Set(offsets).size);
    });
  },
);
