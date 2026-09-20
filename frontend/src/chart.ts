import type { Point } from "./types";
export function rangePoints(points: Point[], days: number): Point[] {
  if (!days || !points.length) return points;
  const last = Date.parse(points[points.length - 1]!.date);
  return points.filter(
    (p) => Date.parse(p.date) >= last - (days - 1) * 86400000,
  );
}
export function segments(points: Point[]): Point[][] {
  const result: Point[][] = [];
  let current: Point[] = [];
  let previous = 0;
  for (const point of points) {
    const day = Date.parse(point.date);
    if (point.value === null || (previous && day - previous > 86400000)) {
      if (current.length) result.push(current);
      current = [];
    }
    if (point.value !== null) current.push(point);
    previous = day;
  }
  if (current.length) result.push(current);
  return result;
}
