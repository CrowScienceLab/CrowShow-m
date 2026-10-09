import { PopoverPortal } from './PopoverPortal';
import { ColorPalette } from './ColorPalette';
export interface ColorPickerPopoverProps {
  anchorElement?: HTMLElement|null; penColor:string;penWidth:number;highlighterColor:string;highlighterWidth:number;laserColor:string;laserWidth:number;onLaserWidthChange:(width:number)=>void;
  placement?:'bottom'|'top';initialTab?:'pen'|'highlighter'|'laser';
  onPenColorChange:(c:string)=>void;onPenWidthChange:(w:number)=>void;onHighlighterColorChange:(c:string)=>void;onHighlighterWidthChange:(w:number)=>void;onLaserColorChange:(c:string)=>void;onClose:()=>void;
}
export function ColorPickerPopover(p:ColorPickerPopoverProps){
 const tool=p.initialTab??'pen';const color=tool==='pen'?p.penColor:tool==='highlighter'?p.highlighterColor:p.laserColor;
 const change=tool==='pen'?p.onPenColorChange:tool==='highlighter'?p.onHighlighterColorChange:p.onLaserColorChange;
 const width=tool==='highlighter'?p.highlighterWidth:tool==='laser'?p.laserWidth:p.penWidth;
 const changeWidth=tool==='highlighter'?p.onHighlighterWidthChange:tool==='laser'?p.onLaserWidthChange:p.onPenWidthChange;
 return <PopoverPortal onClose={p.onClose} anchorElement={p.anchorElement}><div className="color-popover-card tool-specific-menu"><ColorPalette color={color} onChange={change}/><div className="tool-option-row"><input type="range" aria-label="선 굵기" min={tool==='highlighter'?10:1} max={tool==='highlighter'?48:24} value={width} onChange={e=>changeWidth(Number(e.target.value))}/><output>{width}px</output><button onClick={p.onClose}>닫기</button></div></div></PopoverPortal>;
}
