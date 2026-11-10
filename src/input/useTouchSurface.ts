import { useEffect, useRef } from 'react';
import type { PointerEvent, RefObject } from 'react';
import { TouchGesture } from './touchGesture';

/** Only document surfaces receive these handlers; the surrounding UI never scales. */
export function useTouchSurface(ref: RefObject<HTMLDivElement | null>, zoom: number,
  onZoom: (zoom: number) => void, onSwipe?: (direction: number) => void, penOnly = false) {
  const gesture = useRef(new TouchGesture());
  const base = useRef({ zoom, left: 0, top: 0 });
  const pen = useRef<number | null>(null), penUntil = useRef(0), frame = useRef(0);
  const suppressed = useRef(new Set<number>());
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const cancelInk = () => ref.current?.querySelectorAll('canvas.annotation-canvas')
    .forEach(canvas => canvas.dispatchEvent(new Event('crowshow-cancel-ink')));
  const block = (event: PointerEvent<HTMLDivElement>) => { event.preventDefault(); event.stopPropagation(); };
  const end = (event: PointerEvent<HTMLDivElement>, cancelled = false) => {
    if (event.pointerType === 'pen') { pen.current = null; penUntil.current = Date.now() + 700; return; }
    if (event.pointerType !== 'touch') return;
    if (suppressed.current.delete(event.pointerId)) { block(event); return; }
    const result = gesture.current.up(event.pointerId, cancelled);
    if (result.blocked || penOnly) block(event);
    if (result.direction) onSwipe?.(result.direction);
  };
  return {
    onPointerDownCapture(event: PointerEvent<HTMLDivElement>) {
      if ((event.target as HTMLElement).closest('button,input,textarea,select,a')) return;
      if (event.pointerType === 'pen') { cancelInk(); gesture.current.reset(); pen.current = event.pointerId; return; }
      if (event.pointerType !== 'touch') return;
      if (pen.current !== null || Date.now() < penUntil.current) { suppressed.current.add(event.pointerId); block(event); return; }
      const blocked = gesture.current.down(event.pointerId, { x: event.clientX, y: event.clientY });
      if (blocked) {
        cancelInk(); const element = ref.current!;
        if(gesture.current.points.size===2)base.current = { zoom, left: element.scrollLeft, top: element.scrollTop };
        block(event); element.setPointerCapture(event.pointerId);
      } else if (penOnly) block(event);
    },
    onPointerMoveCapture(event: PointerEvent<HTMLDivElement>) {
      if (event.pointerType !== 'touch') return;
      if (suppressed.current.has(event.pointerId)) { block(event); return; }
      gesture.current.move(event.pointerId, { x: event.clientX, y: event.clientY });
      if (!gesture.current.blocked) { if (penOnly) block(event); return; }
      block(event); cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        const sample = gesture.current.sample(), element = ref.current;
        if (!sample || !element) return;
        if (sample.pinching) onZoom(base.current.zoom * sample.ratio);
        else if (!onSwipe) { element.scrollLeft = base.current.left - sample.dx; element.scrollTop = base.current.top - sample.dy; }
      });
    },
    onPointerUpCapture(event: PointerEvent<HTMLDivElement>) { end(event); },
    onPointerCancelCapture(event: PointerEvent<HTMLDivElement>) { end(event, true); },
  };
}
