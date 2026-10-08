import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

// Scrollable toolbars clip absolutely positioned children. Keep menus outside
// that scroll container and inside the visible viewport, including landscape.
export function PopoverPortal({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return createPortal(
    <div className="popover-shade" onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      {children}
    </div>, document.body);
}
