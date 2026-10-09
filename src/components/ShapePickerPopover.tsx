import React, { useId } from 'react';
import { ColorPalette } from './ColorPalette';
import { crowHeadUrl } from '../annotations/shapeAssets';
import { PopoverPortal } from './PopoverPortal';
import type { ShapeType } from '../types/annotation';
import {
  Square,
  Circle,
  Minus,
  Star,
  Heart,
  MessageSquare,
} from 'lucide-react';

interface ShapePickerPopoverProps {
  color: string;
  onColorChange: (color: string) => void;
  currentShape: ShapeType;
  isFilled: boolean;
  onSelectShape: (shape: ShapeType) => void;
  onToggleFill: (filled: boolean) => void;
  onClose: () => void;
  placement?: 'bottom' | 'top';
}

function CheckStamp({size=20,className}:{size?:number;className?:string}){const id=useId();return <svg width={size} height={size} viewBox="0 0 100 100" className={className}><defs><linearGradient id={id} x2="0" y2="1"><stop stopColor="#bbf7d0"/><stop offset=".35" stopColor="#22c55e"/><stop offset="1" stopColor="#166534"/></linearGradient></defs><path d="M8 53 L25 36 L43 58 L79 14 L95 28 L44 96 Z" fill="#14532d"/><path d="M8 48 L25 31 L43 53 L79 9 L95 23 L44 91 Z" fill={`url(#${id})`} stroke="#dcfce7" strokeWidth="1.5"/></svg>;}
function CrowStamp({size=20,className}:{size?:number;className?:string}){return <img src={crowHeadUrl} width={size} height={size} className={className} alt="노란 부리 까마귀 얼굴"/>;}

const SHAPES: { type: ShapeType; label: string; icon: React.FC<{ size?: number; className?: string }> }[] = [
  { type: 'rectangle', label: '사각형', icon: Square },
  { type: 'circle', label: '원 / 타원', icon: Circle },
  { type: 'line', label: '직선', icon: Minus },
  { type: 'star', label: '별', icon: Star },
  { type: 'heart', label: '하트', icon: Heart },
  { type: 'speech-bubble', label: '말풍선', icon: MessageSquare },
  { type: 'check-mark', label: '입체 체크 표시', icon: CheckStamp },
  { type: 'crow', label: '까마귀 얼굴', icon: CrowStamp },
];

export const ShapePickerPopover: React.FC<ShapePickerPopoverProps> = ({
  currentShape,
  isFilled,
  onSelectShape,
  onToggleFill,
  onClose,
  color, onColorChange,
  placement = 'bottom',
}) => {
  return (
    <PopoverPortal onClose={onClose}>
    <div className={`shape-popover-card placement-${placement}`} onClick={(e) => e.stopPropagation()}>
      <div className="popover-header-row">
        <span className="popover-section-title">도형 선택</span>
        {/* Fill / Outline Toggle */}
        <div className="fill-toggle-group">
          <button
            className={`btn-fill-toggle ${!isFilled ? 'active' : ''}`}
            onClick={() => onToggleFill(false)}
            title="테두리만 그리기"
          >
            테두리
          </button>
          <button
            className={`btn-fill-toggle ${isFilled ? 'active' : ''}`}
            onClick={() => onToggleFill(true)}
            title="면 채우기"
          >
            채우기
          </button>
        </div>
        <button className="btn-text-sm" onClick={onClose}>닫기</button>
      </div>

      <ColorPalette color={color} onChange={onColorChange}/>

      {/* Shapes Grid */}
      <div className="shape-grid">
        {SHAPES.map((item) => {
          const Icon = item.icon;
          const isSelected = currentShape === item.type;
          return (
            <button
              key={item.type}
              className={`shape-select-item ${isSelected ? 'active' : ''}`}
              onClick={() => onSelectShape(item.type)}
              title={`${item.label} (드래그하여 그리기, Shift: 정비율)`}
              aria-label={item.label}
            >
              <Icon size={20} className="shape-item-icon" />
              <span className="shape-item-label">{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="shape-popover-hint">
        💡 드래그하여 슬라이드에 그리고, Shift를 누르면 1:1 정비율로 고정됩니다.
      </div>

    </div>
    </PopoverPortal>
  );
};
