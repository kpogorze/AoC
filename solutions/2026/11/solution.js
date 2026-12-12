import {
  asc,
  difference,
  intersection,
  map,
  mul,
  pick,
  pipe,
  range,
  reverse,
  shift,
  sort,
  split,
  splitByLine,
  sum,
  toInt,
  union,
} from 'utils';

const parseInput = pipe(
  splitByLine,
  map(split(' = ')),
  map(pick(1)),
  map(split(' if ')),
  map(map(split(' '))),
  map(map(map((el) => (Number.isNaN(toInt(el)) ? el : toInt(el))))),
);

export const first = pipe(parseInput, (instructions) => {
  let acc = 2026;

  const getValue = (token) => {
    return token === 'acc' ? acc : token;
  };
  instructions.forEach(([ins, condition]) => {
    if (condition) {
      const lhs = getValue(condition[0]);
      const rhs = getValue(condition[2]);

      const passed = condition[1] === '<' ? lhs < rhs : lhs > rhs;
      if (!passed) return;
    }

    if (ins[1] === '+') acc = getValue(ins[0]) + getValue(ins[2]);
    if (ins[1] === '-') acc = getValue(ins[0]) - getValue(ins[2]);
  });

  return acc;
});

export const second = pipe(
  parseInput,
  reverse,
  (instructions) => {
    let solution = range(2026, 2027);

    instructions.forEach(([ins, condition], id) => {
      /** @type {import('utils').RangeSet} */
      let expected;

      if (ins[1] === '+') {
        const offset = ins[0] === 'acc' ? ins[2] : ins[0];
        expected = shift(-offset, solution);
      }

      if (ins[1] === '-') {
        if (ins[0] === 'acc') {
          expected = shift(ins[2], solution);
        } else {
          expected = shift(
            ins[0] + 1,
            solution.map(map(mul(-1))).map(sort(asc)),
          );
        }
      }

      if (condition) {
        if (condition[1] === '<') {
          const conditionRange = range(-Infinity, condition[2]);
          solution = union(
            intersection(expected, conditionRange),
            difference(solution, conditionRange),
          );
        } else {
          const conditionRange = range(condition[2] + 1, Infinity);
          solution = union(
            intersection(expected, conditionRange),
            difference(solution, conditionRange),
          );
        }
      } else {
        solution = expected;
      }
    });

    return solution;
  },
  map(([a, b]) => b - a),
  sum,
);
