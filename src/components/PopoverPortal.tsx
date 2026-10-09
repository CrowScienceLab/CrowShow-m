import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

// Scrollable toolbars clip absolutely positioned children. Keep menus outside
// that scroll container and inside the visible viewport, including landscape.
export function PopoverPortal({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  const origin = useRef<HTMLSpanElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ left: 8, top: 8 });
  useLayoutEffect(() => {
    const anchor = origin.current?.closest('.popover-anchor');
    const compact = window.matchMedia('(orientation: landscape) and (max-height: 600px)');
    const update = () => {
      if (!anchor || !menu.current) return;
      document.documentElement.classList.toggle('landscape-submenu-open', compact.matches);
      if (compact.matches) {
        const header = document.querySelector('.fluent-command-bar')?.getBoundingClientRect();
        setPosition({ left: window.innerWidth - 184, top: header?.bottom ?? 0 });
        return;
      }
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
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.stopPropagation(); onClose(); } };
    window.addEventListener('keydown', escape, true);
    return () => { document.documentElement.classList.remove('landscape-submenu-open'); observer.disconnect(); window.removeEventListener('resize', update); window.removeEventListener('scroll', onScroll, true); window.removeEventListener('keydown', escape, true); };
  }, [onClose]);
  return <><span ref={origin} style={{ display: 'none' }} />{createPortal(
    <div className="popover-shade" onPointerDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div ref={menu} className="anchored-submenu" style={position}>{children}</div>
    </div>, document.body)}</>;
}
