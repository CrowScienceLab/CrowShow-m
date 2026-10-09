import React, { useState } from 'react';
import type { ShapeType, ToolType, TextStyle } from '../types/annotation';
import { Dot, Eraser, Highlighter, MousePointer, PenTool, Search, Shapes, Type } from 'lucide-react';
import { ColorPickerPopover } from './ColorPickerPopover';
import { ShapePickerPopover } from './ShapePickerPopover';
import { TextToolPopover } from './TextToolPopover';
interface ToolDockProps {
 laserWidth:number;onLaserWidthChange:(width:number)=>void;
 activeTool:ToolType;penColor:string;penWidth:number;highlighterColor:string;highlighterWidth:number;laserColor:string;shapeType:ShapeType;shapeFill:boolean;
 textStyle:TextStyle;onTextStyleChange:(style:TextStyle)=>void;
 onSelectTool:(tool:ToolType)=>void;onPenColorChange:(color:string)=>void;onPenWidthChange:(width:number)=>void;onHighlighterColorChange:(color:string)=>void;onHighlighterWidthChange:(width:number)=>void;onLaserColorChange:(color:string)=>void;onShapeTypeChange:(shape:ShapeType)=>void;onShapeFillChange:(fill:boolean)=>void;
}
export function ToolDock(p:ToolDockProps){
 const [colors,setColors]=useState(false),[shapes,setShapes]=useState(false),[text,setText]=useState(false);
 const [anchor,setAnchor]=useState<HTMLButtonElement|null>(null);
 const button=(tool:ToolType,icon:React.ReactNode,title:string)=><button className={`status-tool ${p.activeTool===tool?'active':''}`} title={title} onClick={e=>{p.onSelectTool(tool);setShapes(false);setText(false);if(tool==='pen'||tool==='highlighter'||tool==='laser'){setAnchor(e.currentTarget);setColors(true);}else setColors(false);}}>{icon}</button>;
 return <div className="bottom-tool-dock" aria-label="도구 모음">
 {button('select',<MousePointer size={16}/>,'선택 (V)')}{button('pen',<><PenTool size={16}/><i style={{background:p.penColor}}/></>,'펜 (P)')}{button('highlighter',<><Highlighter size={16}/><i style={{background:p.highlighterColor}}/></>,'형광펜 (H)')}
 <div className="popover-anchor"><button className={`status-tool ${p.activeTool==='text'?'active':''}`} title="텍스트 (T)" onClick={()=>{p.onSelectTool('text');setText(!text);setColors(false);setShapes(false);}}><Type size={16}/></button>{text&&<TextToolPopover style={p.textStyle} onChange={p.onTextStyleChange} onClose={()=>setText(false)}/>}</div>
 <div className="popover-anchor"><button className={`status-tool ${p.activeTool==='shape'?'active':''}`} title="도형" onClick={()=>{p.onSelectTool('shape');setShapes(!shapes);setColors(false);setText(false);}}><Shapes size={16}/></button>{shapes&&<ShapePickerPopover currentShape={p.shapeType} isFilled={p.shapeFill} color={p.penColor} onColorChange={p.onPenColorChange} onSelectShape={s=>{p.onShapeTypeChange(s);p.onSelectTool('shape');}} onToggleFill={p.onShapeFillChange} onClose={()=>setShapes(false)}/>}</div>
 {button('eraser',<Eraser size={16}/>,'지우개 (E)')}{button('laser',<Dot size={23} style={{color:p.laserColor}}/>,'레이저 (L)')}{button('spotlight',<Search size={16}/>,'스포트라이트 (S)')}
 {colors&&<ColorPickerPopover key={p.activeTool} anchorElement={anchor} penColor={p.penColor} penWidth={p.penWidth} highlighterColor={p.highlighterColor} highlighterWidth={p.highlighterWidth} laserColor={p.laserColor} laserWidth={p.laserWidth} onLaserWidthChange={p.onLaserWidthChange} initialTab={p.activeTool==='highlighter'?'highlighter':p.activeTool==='laser'?'laser':'pen'} onPenColorChange={p.onPenColorChange} onPenWidthChange={p.onPenWidthChange} onHighlighterColorChange={p.onHighlighterColorChange} onHighlighterWidthChange={p.onHighlighterWidthChange} onLaserColorChange={p.onLaserColorChange} onClose={()=>setColors(false)}/>}
 </div>;
}
