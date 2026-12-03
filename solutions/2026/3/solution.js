import {
  construct,
  end,
  eq,
  exec,
  filter,
  hash,
  map,
  parseGrid,
  pipe,
  spreadGrid,
  start,
} from 'utils';

const parseInput = pipe(
  parseGrid,
  spreadGrid,
  filter(pipe(end, eq('#'))),
  map(start),
);

export const first = pipe(parseInput, (points) => {
  const allPoints = exec(
    points,
    map((el) => hash(el)),
    construct(Set),
  );

  let squares = 0;

  points.forEach(([x, y]) => {
    const candidates = points.filter(([px, py]) => px === x && py > y);

    candidates.forEach(([px, py]) => {
      const length = py - y;
      if (
        allPoints.has(hash([x + length, y])) &&
        allPoints.has(hash([px + length, py]))
      ) {
        squares += 1;
      }
    });
  });
  return squares;
});

export const second = pipe(parseInput, (points) => {
  const allPoints = exec(
    points,
    map((el) => hash(el)),
    construct(Set),
  );

  let squares = 0;

  points.forEach(([x, y]) => {
    const candidates = points.filter(([px, py]) => px >= x && py > y);

    candidates.forEach(([px, py]) => {
      const skewx = px - x;
      const skewy = py - y;
      if (
        allPoints.has(hash([x + skewy, y - skewx])) &&
        allPoints.has(hash([px + skewy, py - skewx]))
      ) {
        squares += 1;
      }
    });
  });
  return squares;
});
