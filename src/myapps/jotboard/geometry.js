export const INITIAL_CANVAS = { left: 0, top: 0, right: 960, bottom: 640 };

export function boundsOf(points) {
  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;

  for (const { x, y } of points) {
    left = Math.min(left, x);
    top = Math.min(top, y);
    right = Math.max(right, x);
    bottom = Math.max(bottom, y);
  }

  return { left, top, right, bottom };
}

export function growCanvas(canvas, bounds) {
  const margin = 48;
  const chunk = 384;
  const extension = (distance) => Math.max(0, Math.ceil((distance + margin) / chunk)) * chunk;
  const next = {
    left: canvas.left - extension(canvas.left - bounds.left),
    top: canvas.top - extension(canvas.top - bounds.top),
    right: canvas.right + extension(bounds.right - canvas.right),
    bottom: canvas.bottom + extension(bounds.bottom - canvas.bottom),
  };
  return Object.keys(canvas).every((edge) => next[edge] === canvas[edge]) ? canvas : next;
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function distanceToSegment(point, start, end) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  if (!lengthSquared) return distance(point, start);

  const ratio = ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared;
  const t = Math.min(1, Math.max(0, ratio));
  return distance(point, { x: start.x + dx * t, y: start.y + dy * t });
}

function polygonError(point, vertices) {
  return Math.min(...vertices.map((vertex, index) =>
    distanceToSegment(point, vertex, vertices[(index + 1) % vertices.length])));
}

function simplifyStroke(points, tolerance) {
  if (points.length < 3) return points;
  let furthest = 0;
  let split = 0;
  for (let index = 1; index < points.length - 1; index += 1) {
    const error = distanceToSegment(points[index], points[0], points[points.length - 1]);
    if (error > furthest) {
      furthest = error;
      split = index;
    }
  }
  if (furthest <= tolerance) return [points[0], points[points.length - 1]];
  return [
    ...simplifyStroke(points.slice(0, split + 1), tolerance).slice(0, -1),
    ...simplifyStroke(points.slice(split), tolerance),
  ];
}

export function isZStroke(points) {
  const { left, right, top, bottom } = boundsOf(points);
  const width = right - left;
  const height = bottom - top;
  if (width < 18 || height < 12) return false;

  const corners = simplifyStroke(points, Math.hypot(width, height) * .10);
  if (corners.length !== 4) return false;
  if (corners[0].y > corners[3].y) corners.reverse();
  const [start, topRight, bottomLeft, end] = corners;
  return topRight.x - start.x > width * .6 &&
    topRight.x - bottomLeft.x > width * .6 &&
    end.x - bottomLeft.x > width * .6 &&
    Math.abs(topRight.y - start.y) < height * .35 &&
    Math.abs(end.y - bottomLeft.y) < height * .35 &&
    bottomLeft.y - topRight.y > height * .55;
}

function hitItem(item, point, padding) {
  const { left, top, right, bottom } = item.type === "text" ? textBounds(item) : boundsOf(item.points);
  if (point.x < left - padding || point.x > right + padding ||
      point.y < top - padding || point.y > bottom + padding) return false;

  if (item.type === "pen" || item.type === "line") {
    if (item.points.length === 1) return distance(point, item.points[0]) <= padding;
    return item.points.some((end, index) =>
      index > 0 && distanceToSegment(point, item.points[index - 1], end) <= padding);
  }

  if (item.type === "ellipse") {
    const width = right - left;
    const height = bottom - top;
    return Math.hypot(
      (point.x - left - width / 2) / (width / 2 + padding),
      (point.y - top - height / 2) / (height / 2 + padding),
    ) <= 1;
  }

  const x = (point.x - left + padding) / (right - left + padding * 2);
  const y = (point.y - top + padding) / (bottom - top + padding * 2);
  if (item.type === "triangle") return Math.abs(x - .5) * 2 <= y;
  if (item.type === "diamond") return Math.abs(x - .5) + Math.abs(y - .5) <= .5;
  return true;
}

export function itemsAlongStroke(items, points) {
  const radius = 8;
  const samples = [points[0]];
  for (let index = 1; index < points.length; index += 1) {
    const start = points[index - 1];
    const end = points[index];
    const steps = Math.max(1, Math.ceil(distance(start, end) / (radius / 2)));
    for (let step = 1; step <= steps; step += 1) {
      samples.push({
        x: start.x + (end.x - start.x) * step / steps,
        y: start.y + (end.y - start.y) * step / steps,
      });
    }
  }
  return items.filter((item) => samples.some((point) => hitItem(item, point, radius)));
}

const rectangle = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }];
const triangle = [{ x: .5, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }];
const diamond = [{ x: .5, y: 0 }, { x: 1, y: .5 }, { x: .5, y: 1 }, { x: 0, y: .5 }];

export function recognizeShape(points) {
  if (points.length < 3) return null;
  const first = points[0];
  const last = points[points.length - 1];
  const bounds = boundsOf(points);
  const width = bounds.right - bounds.left;
  const height = bounds.bottom - bounds.top;
  const diagonal = Math.hypot(width, height);
  if (diagonal < 16) return null;

  if (distance(first, last) > diagonal * .78 &&
      points.every((point) => distanceToSegment(point, first, last) < diagonal * .055)) {
    return { type: "line", points: [first, last] };
  }

  if (Math.min(width, height) < 14 || distance(first, last) > diagonal * .24) return null;

  const normalized = points.map(({ x, y }) => ({
    x: (x - bounds.left) / width,
    y: (y - bounds.top) / height,
  }));

  const candidates = [
    ["rectangle", (point) => polygonError(point, rectangle)],
    ["ellipse", ({ x, y }) => Math.abs(Math.hypot(x - .5, y - .5) - .5)],
    ["triangle", (point) => polygonError(point, triangle)],
    ["diamond", (point) => polygonError(point, diamond)],
  ];
  const matches = candidates.map(([type, error]) => ({
    type,
    error: normalized.reduce((sum, point) => sum + error(point), 0) / normalized.length,
  }));
  matches.sort((a, b) => a.error - b.error);

  const best = matches[0];
  return best.error < .085 ? { type: best.type, points: [
    { x: bounds.left, y: bounds.top },
    { x: bounds.right, y: bounds.bottom },
  ] } : null;
}

export function textBounds(item) {
  const { left, top, right, bottom } = boundsOf(item.points);
  if (item.type === "text") return { left, top, right: left + 220, bottom: top + 82 };
  const centerX = (left + right) / 2;
  const centerY = (top + bottom) / 2;
  const narrowShape = item.type === "triangle" || item.type === "diamond";
  const width = Math.max(64, (right - left) * (narrowShape ? .5 : .82));
  const height = Math.max(32, (bottom - top) * (narrowShape ? .4 : .72));
  const y = centerY + (item.type === "triangle" ? (bottom - top) * .14 : 0);
  return { left: centerX - width / 2, top: y - height / 2, right: centerX + width / 2, bottom: y + height / 2 };
}
