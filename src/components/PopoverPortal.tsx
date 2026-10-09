import { useCallback, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

// Scrollable toolbars clip absolutely positioned children. Keep menus outside
// that scroll container and inside the visible viewport, including landscape.
export function PopoverPortal({ children, onClose, anchorElement }: { children: ReactNode; onClose: () => void; anchorElement?: HTMLElement | null }) {
  const origin = useRef<HTMLSpanElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ left: 8, top: 8 });
  const closeRef = useRef(onClose);
  useLayoutEffect(() => { closeRef.current = onClose; }, [onClose]);
  const timer = useRef<number | undefined>(undefined);
  const pause = useCallback(() => window.clearTimeout(timer.current), []);
  const schedule = useCallback(() => { pause(); const hide = () => { if(document.querySelector('.custom-color-dialog'))timer.current=window.setTimeout(hide,2500); else closeRef.current(); }; timer.current=window.setTimeout(hide,2500); }, [pause]);
  useLayoutEffect(() => {
    const anchor = anchorElement ?? origin.current?.closest('.popover-anchor');
    const update = () => {
      if (!anchor || !menu.current) return;
      const a = anchor.getBoundingClientRect();
      const m = menu.current.getBoundingClientRect();
      const below = a.bottom + 6;
      const top = below + m.height <= window.innerHeight - 8 ? below : a.top - m.height - 6;
      setPosition({ left: Math.max(8, Math.min(a.left, window.innerWidth - m.width - 8)), top: Math.max(8, top) });
    };
    update();
    const observer = new ResizeObserver(update);
    if (menu.current) observer.observe(menu.current);
    window.addEventListener('resize', update);
    // Follow the button even when the browser finishes scrolling it into view.
    const onScroll = (event: Event) => { if (!(event.target instanceof Node) || !menu.current?.contains(event.target)) update(); };
    window.addEventListener('scroll', onScroll, true);
    const outside = (event: PointerEvent) => { if(document.querySelector('.custom-color-dialog'))return; if (event.target instanceof Node && !menu.current?.contains(event.target) && !anchor?.contains(event.target)) closeRef.current(); };
    document.addEventListener('pointerdown', outside, true);
    schedule();
    const escape = (event: KeyboardEvent) => { if(document.querySelector('.custom-color-dialog'))return; if (event.key === 'Escape') { event.stopPropagation(); closeRef.current(); } };
    window.addEventListener('keydown', escape, true);
    return () => { pause(); observer.disconnect(); document.removeEventListener('pointerdown', outside, true); window.removeEventListener('resize', update); window.removeEventListener('scroll', onScroll, true); window.removeEventListener('keydown', escape, true); };
  }, [anchorElement, pause, schedule]);
  return <><span ref={origin} style={{ display: 'none' }} />{createPortal(
    <div className="popover-shade" onPointerDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div ref={menu} className="anchored-submenu" style={position} onPointerEnter={pause} onPointerLeave={schedule} onPointerDown={pause} onPointerUp={schedule} onKeyDown={schedule}>{children}</div>
    </div>, document.body)}</>;
}
