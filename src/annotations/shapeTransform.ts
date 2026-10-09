import type { AnnotationStroke, NormalizedPoint } from '../types/annotation';
export type ShapeEdge = 'left' | 'right' | 'top' | 'bottom';

export function rotateFromDrag(stroke: AnnotationStroke, start: NormalizedPoint,
  point: NormalizedPoint, width: number, height: number) {
  const a = stroke.points[0], b = stroke.points[stroke.points.length - 1];
  const cx = (a.x + b.x) * width / 2, cy = (a.y + b.y) * height / 2;
  const begin = Math.atan2(start.y * height - cy, start.x * width - cx);
  const end = Math.atan2(point.y * height - cy, point.x * width - cx);
  return (stroke.rotation || 0) + Math.atan2(Math.sin(end - begin), Math.cos(end - begin));
}

/** Signed endpoints retain reflection when an edge crosses the opposite edge. */
export function resizeShapeEdge(stroke: AnnotationStroke, edge: ShapeEdge,
  start: NormalizedPoint, point: NormalizedPoint, width: number, height: number): NormalizedPoint[] {
  const points = [ { ...stroke.points[0] }, { ...stroke.points[stroke.points.length - 1] } ];
  const [a,b] = points;
  const angle = stroke.rotation || 0, cos = Math.cos(angle), sin = Math.sin(angle);
  const dx = (point.x - start.x) * width, dy = (point.y - start.y) * height;
  const localX = dx * cos + dy * sin, localY = -dx * sin + dy * cos;
  const oldX = (a.x + b.x) * width / 2, oldY = (a.y + b.y) * height / 2;
  if (edge === 'left' || edge === 'right') {
    const target = (edge === 'left') === (a.x <= b.x) ? a : b;
    target.x += localX / width;
  } else {
    const target = (edge === 'top') === (a.y <= b.y) ? a : b;
    target.y += localY / height;
  }
  // Keep the opposite edge fixed in world coordinates for rotated objects.
  const centerX = (a.x + b.x) * width / 2 - oldX, centerY = (a.y + b.y) * height / 2 - oldY;
  const shiftX = centerX * cos - centerY * sin - centerX;
  const shiftY = centerX * sin + centerY * cos - centerY;
  for (const p of points) { p.x += shiftX / width; p.y += shiftY / height; }
  return points;
}
