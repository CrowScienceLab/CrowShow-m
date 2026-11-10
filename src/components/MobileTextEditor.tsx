import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

/** Keep text controls above the Android IME, outside the zoomed page surface. */
export function MobileTextEditor({children}:{children:ReactNode}) {
  if(!window.CrowShowAndroid&&!window.matchMedia('(pointer: coarse)').matches)return children;
  return createPortal(<div className="mobile-text-editor-host">{children}</div>,document.querySelector('.app-container')||document.body);
}
