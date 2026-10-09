import type { TextStyle } from '../types/annotation';
import { ColorPalette } from './ColorPalette';
import { PopoverPortal } from './PopoverPortal';
export function TextStyleControls({style,onChange}:{style:TextStyle;onChange:(s:TextStyle)=>void}){
 const fields=[['bold','B','볼드체'],['outline','A','외곽선'],['shadow','S','그림자'],['italic','I','이탤릭'],['underline','U','밑줄']] as const;
 return <div className="text-style-controls"><div className="tool-option-row">{fields.map(([key,label,title])=><button key={key} title={title} aria-pressed={style[key]} className={style[key]?'active':''} onClick={()=>onChange({...style,[key]:!style[key]})}>{label}</button>)}<input type="number" aria-label="폰트 크기" min={8} max={96} value={style.fontSize} onChange={e=>{const size=Number(e.target.value);if(size>=8&&size<=96)onChange({...style,fontSize:size});}}/><select aria-label="글꼴" value={style.fontFamily} onChange={e=>onChange({...style,fontFamily:e.target.value})}><option value="system-ui, sans-serif">기본</option><option value="serif">명조</option><option value="monospace">고정폭</option></select></div><ColorPalette color={style.color} onChange={color=>onChange({...style,color})}/></div>;
}
export function TextToolPopover({style,onChange,onClose}:{style:TextStyle;onChange:(s:TextStyle)=>void;onClose:()=>void}){return <PopoverPortal onClose={onClose}><div className="text-tool-popover tool-specific-menu"><TextStyleControls style={style} onChange={onChange}/><button onClick={onClose}>닫기</button></div></PopoverPortal>;}
