import {
  join,
  K,
  log,
  map,
  mul,
  pipe,
  split,
  splitByLine,
  toInts,
  translate,
} from 'utils';

const parseInput = pipe(splitByLine, map(split(' ')), log);

export const first = pipe(
  parseInput,
  (lines) => {
    /** @type Record<string, () => import('utils').Point2D> */
    const instructions = {};

    lines.forEach((line) => {
      if (line.includes('at')) {
        instructions[line[0]] = K(toInts(line[3]));
      }
      if (line.includes('from')) {
        instructions[line[0]] = () =>
          translate(instructions[line[4]](), toInts(line[2]));
      }
      if (line.includes('between')) {
        instructions[line[0]] = () =>
          translate(instructions[line[3]](), instructions[line[5]]()).map(
            (el) => el / 2,
          );
      }
    });

    return instructions;
  },
  (instructions) => instructions['SHOVEL'](),
  join(','),
);

export const second = pipe(parseInput, (lines) => {
  /**
   * @typedef {{
   *  coefs: Map<string, number>
   *  constant: import('utils').Point2D
   * }} Equation
   */

  /**
   * @type Map<string, Equation>
   */
  const equations = new Map();

  /** @type (line: string[]) => Equation */
  function getEquation(line) {
    if (line.includes('at')) {
      const [a, , , dirs] = line;

      return { coefs: new Map([[a, 1]]), constant: toInts(dirs) };
    }
    if (line.includes('from')) {
      const [a, , dirs, , b] = line;
      return {
        coefs: new Map([
          [a, 1],
          [b, -1],
        ]),
        constant: toInts(dirs),
      };
    }
    if (line.includes('between')) {
      const [a, , , b, , c] = line;
      return {
        coefs: new Map([
          [a, 2],
          [b, -1],
          [c, -1],
        ]),
        constant: [0, 0],
      };
    }
  }

  /** @type (targetEq: Equation, pivotEq: Equation, pivot: string) => void */
  function eliminate(targetEq, pivotEq, pivot) {
    const factor = targetEq.coefs.get(pivot) ?? 0;
    if (factor) {
      for (const [coef, val] of pivotEq.coefs) {
        const existingVal = targetEq.coefs.get(coef) ?? 0;
        const newVal = existingVal - factor * val;

        if (Math.abs(newVal) <= 1e-9) {
          targetEq.coefs.delete(coef);
        } else {
          targetEq.coefs.set(coef, newVal);
        }
      }
      targetEq.constant = translate(
        targetEq.constant,
        pivotEq.constant.map(mul(factor * -1)),
      );
    }
  }

  lines.forEach((line) => {
    /** @type Equation */
    const newEq = getEquation(line);

    for (const [pivot, equation] of equations) {
      eliminate(newEq, equation, pivot);
    }

    const newPivot = Array.from(newEq.coefs.entries()).find(([p, v]) => v)?.[0];

    if (newPivot) {
      const newPivotValue = newEq.coefs.get(newPivot);

      for (const [p, v] of newEq.coefs) {
        newEq.coefs.set(p, v / newPivotValue);
      }

      newEq.constant = newEq.constant.map((v) => v / newPivotValue);

      for (const equation of equations.values()) {
        eliminate(equation, newEq, newPivot);
      }

      equations.set(newPivot, newEq);
    }
  });

  return equations.get('X').constant.join();
});
