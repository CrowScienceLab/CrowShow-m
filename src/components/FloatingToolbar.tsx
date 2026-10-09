import React, { useEffect, useState, useRef } from 'react';
import type { ToolType, ShapeType, TextStyle } from '../types/annotation';
import type { ScreenCurtain } from '../types/presentation';
import { ColorPickerPopover } from './ColorPickerPopover';
import { TextToolPopover } from './TextToolPopover';
import { ShapePickerPopover } from './ShapePickerPopover';
import {
  MousePointer,
  PenTool,
  Highlighter,
  Eraser,
  Dot,
  Search,
  Undo2,
  Redo2,
  ChevronLeft,
  ChevronRight,
  Minimize2,
  Trash2,
  Square,
  Volume2,
  VolumeX,
  Shapes,
  Type,
  Play,
  Pause,
  ChevronUp,
  ChevronDown,
  ZoomIn, ZoomOut,
} from 'lucide-react';

interface FloatingToolbarProps {
  zoom: number; onZoomIn: () => void; onZoomOut: () => void; onFitPage: () => void;
  textStyle: TextStyle; onTextStyleChange: (style: TextStyle) => void;
  currentSlide: number;
  totalSlides: number;
  activeTool: ToolType;
  penColor: string;
  penWidth: number;
  highlighterColor: string;
  highlighterWidth: number;
  laserColor: string;
  laserWidth: number;
  onLaserWidthChange: (width: number) => void;
  shapeType: ShapeType;
  shapeFill: boolean;
  screenCurtain: ScreenCurtain;
  canUndo: boolean;
  canRedo: boolean;
  isSoundEnabled?: boolean;
  onToggleSound?: () => void;
  onSelectTool: (tool: ToolType) => void;
  onPenColorChange: (color: string) => void;
  onPenWidthChange: (width: number) => void;
  onHighlighterColorChange: (color: string) => void;
  onHighlighterWidthChange: (width: number) => void;
  onLaserColorChange: (color: string) => void;
  onShapeTypeChange: (shape: ShapeType) => void;
  onShapeFillChange: (fill: boolean) => void;
  onNavigate: (slideNumber: number) => void;
  onToggleCurtain: (curtain: 'black' | 'white') => void;
  onUndo: () => void;
  onRedo: () => void;
  onClearSlide: () => void;
  onExitFullscreen: () => void;
  onGoToSlide: () => void;
  autoHideDelayMs?: number;
  isAutoPlaying?: boolean;
  onToggleAutoPlay?: () => void;
}

export const FloatingToolbar: React.FC<FloatingToolbarProps> = ({
  zoom, onZoomIn, onZoomOut, onFitPage,
  textStyle, onTextStyleChange,
  currentSlide,
  totalSlides,
  activeTool,
  penColor,
  penWidth,
  highlighterColor,
  highlighterWidth,
  laserColor,
  laserWidth, onLaserWidthChange,
  shapeType,
  shapeFill,
  screenCurtain,
  canUndo,
  canRedo,
  isSoundEnabled,
  onToggleSound,
  onSelectTool,
  onPenColorChange,
  onPenWidthChange,
  onHighlighterColorChange,
  onHighlighterWidthChange,
  onLaserColorChange,
  onShapeTypeChange,
  onShapeFillChange,
  onNavigate,
  onToggleCurtain,
  onUndo,
  onRedo,
  onClearSlide,
  onExitFullscreen,
  onGoToSlide,
  autoHideDelayMs = 2500,
  isAutoPlaying = false,
  onToggleAutoPlay,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [showColorPopover, setShowColorPopover] = useState(false);
  const [showShapePopover, setShowShapePopover] = useState(false);
  const [showTextPopover, setShowTextPopover] = useState(false);
  const hideTimerRef = useRef<number | null>(null);
  const mobileRuntime = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  const swipeStart = useRef(0);
  const swiped = useRef(false);
  const keepVisible = () => {
    setIsVisible(true);
    if (hideTimerRef.current !== null) clearTimeout(hideTimerRef.current);
    if (!showColorPopover && !showShapePopover && !showTextPopover) hideTimerRef.current = window.setTimeout(() => setIsVisible(false), autoHideDelayMs);
  };

  // Mouse movement listener to auto-hide / auto-show (don't auto-hide when popover is open)
  useEffect(() => {
    const handleMouseMove = () => {
      if (mobileRuntime) return;
      setIsVisible(true);
      if (hideTimerRef.current !== null) {
        clearTimeout(hideTimerRef.current);
      }
      if (!showColorPopover && !showShapePopover && !showTextPopover) {
        hideTimerRef.current = window.setTimeout(() => {
          setIsVisible(false);
        }, autoHideDelayMs);
      }
    };

    window.addEventListener('pointermove', handleMouseMove);
    if (isVisible && !showColorPopover && !showShapePopover && !showTextPopover) {
      hideTimerRef.current = window.setTimeout(() => {
        setIsVisible(false);
      }, autoHideDelayMs);
    }

    return () => {
      window.removeEventListener('pointermove', handleMouseMove);
      if (hideTimerRef.current !== null) {
        clearTimeout(hideTimerRef.current);
      }
    };
  }, [autoHideDelayMs, showColorPopover, showShapePopover, showTextPopover, mobileRuntime, isVisible]);

  const [colorAnchor, setColorAnchor] = useState<HTMLButtonElement | null>(null);
  const initialColorTab =
    activeTool === 'highlighter'
      ? 'highlighter'
      : activeTool === 'laser'
      ? 'laser'
      : 'pen';

  return (
    <>
    <button className="presentation-toolbar-handle" title={isVisible ? '발표 도구 접기' : '발표 도구 펼치기'} aria-expanded={isVisible}
      onPointerDown={(event) => { swiped.current = false; swipeStart.current = event.clientY; event.currentTarget.setPointerCapture(event.pointerId); }}
      onPointerUp={(event) => { if (Math.abs(event.clientY - swipeStart.current) > 12) { swiped.current = true; setIsVisible(event.clientY < swipeStart.current); } }}
      onClick={() => { if (!swiped.current) setIsVisible((visible) => !visible); }}>{isVisible ? <ChevronDown size={16} /> : <ChevronUp size={16} />}</button>
    <div
      className={`floating-toolbar-wrapper ${isVisible ? 'visible' : 'hidden'}`}
      inert={!isVisible}
      onPointerDown={keepVisible}
      onMouseEnter={() => {
        setIsVisible(true);
        if (hideTimerRef.current !== null) clearTimeout(hideTimerRef.current);
      }}
      onMouseLeave={() => {
        if (mobileRuntime) return;
        if (!showColorPopover && !showShapePopover && !showTextPopover) {
          hideTimerRef.current = window.setTimeout(() => {
            setIsVisible(false);
          }, 1500);
        }
      }}
    >
      <div className="floating-toolbar-pill">
        {/* Navigation */}
        <div className="float-nav-group">
          <button
            className="float-btn"
            disabled={currentSlide <= 1}
            onClick={() => onNavigate(currentSlide - 1)}
            title="이전 슬라이드 (←, PageUp)"
          >
            <ChevronLeft size={18} />
          </button>

          <button
            className="float-slide-counter-btn"
            onClick={onGoToSlide}
            title="특정 슬라이드로 직접 이동 (Ctrl + G)"
          >
            <span className="current">{currentSlide}</span>
            <span className="sep">/</span>
            <span className="total">{totalSlides}</span>
          </button>

          <button
            className="float-btn"
            disabled={currentSlide >= totalSlides}
            onClick={() => onNavigate(currentSlide + 1)}
            title="다음 슬라이드 (→, Space, 마우스 휠 아래)"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="float-divider" />

        {/* Tools */}
        <div className="float-tools-group">
          <button className="float-btn" title="축소" onClick={onZoomOut}><ZoomOut size={16}/></button>
          <button className="float-btn presentation-zoom-value" title="100%로 초기화" onClick={onFitPage}>{Math.round(zoom * 100)}%</button>
          <button className="float-btn" title="확대" onClick={onZoomIn}><ZoomIn size={16}/></button>
          <button
            className={`float-btn ${activeTool === 'select' ? 'active' : ''}`}
            onClick={() => {
              onSelectTool('select');
              setShowTextPopover(false);
              setShowShapePopover(false);
              setShowColorPopover(false);
            }}
            title="선택 / 일반 포인터 (V)"
          >
            <MousePointer size={17} />
          </button>

          <button
            className={`float-btn ${activeTool === 'pen' ? 'active' : ''}`}
            onClick={(event) => {
              setColorAnchor(event.currentTarget);
              setShowColorPopover(true);
              onSelectTool('pen');
              setShowTextPopover(false);
              setShowShapePopover(false);
            }}
            title="펜 필기 (P)"
          >
            <PenTool size={17} />
            <span className="tool-indicator-dot" style={{ backgroundColor: penColor }} />
          </button>

          <button
            className={`float-btn ${activeTool === 'highlighter' ? 'active' : ''}`}
            onClick={(event) => {
              setColorAnchor(event.currentTarget);
              setShowColorPopover(true);
              onSelectTool('highlighter');
              setShowTextPopover(false);
              setShowShapePopover(false);
            }}
            title="형광펜 (H)"
          >
            <Highlighter size={17} />
            <span className="tool-indicator-dot" style={{ backgroundColor: highlighterColor }} />
          </button>

          <div className="popover-anchor"><button className={`float-btn ${activeTool === 'text' ? 'active' : ''}`} title="텍스트 입력 (T)" onClick={() => { onSelectTool('text'); setShowTextPopover(!showTextPopover); setShowColorPopover(false); setShowShapePopover(false); }}><Type size={17}/></button>{showTextPopover && <TextToolPopover style={textStyle} onChange={onTextStyleChange} onClose={() => setShowTextPopover(false)}/>}</div>
          {/* Shape Tool Button */}
          <div className="popover-anchor" style={{ position: 'relative' }}>
            <button
              className={`float-btn ${activeTool === 'shape' ? 'active' : ''}`}
              onClick={() => {
                onSelectTool('shape');
                setShowTextPopover(false);
                setShowShapePopover(!showShapePopover);
                setShowColorPopover(false);
              }}
              title="도형 그리기 (원, 사각, 직선, 별, 하트, 말풍선, 체크 표시, 까마귀 얼굴)"
            >
              <Shapes size={17} />
              <span
                className="tool-indicator-dot"
                style={{ backgroundColor: penColor, borderRadius: shapeFill ? '2px' : '50%' }}
              />
            </button>

            {showShapePopover && (
              <div style={{ position: 'absolute', bottom: '110%', left: '50%', transform: 'translateX(-50%)' }}>
                <ShapePickerPopover
                  color={penColor} onColorChange={onPenColorChange}
                  currentShape={shapeType}
                  isFilled={shapeFill}
                  placement="top"
                  onSelectShape={(s) => {
                    onShapeTypeChange(s);
                    onSelectTool('shape');
                  }}
                  onToggleFill={onShapeFillChange}
                  onClose={() => setShowShapePopover(false)}
                />
              </div>
            )}
          </div>

          <button
            className={`float-btn ${activeTool === 'eraser' ? 'active' : ''}`}
            onClick={() => {
              onSelectTool('eraser');
              setShowTextPopover(false);
              setShowColorPopover(false);
              setShowShapePopover(false);
            }}
            title="획 단위 지우개 (E)"
          >
            <Eraser size={17} />
          </button>

          <button
            className={`float-btn ${activeTool === 'laser' ? 'active' : ''}`}
            onClick={(event) => {
              setColorAnchor(event.currentTarget);
              setShowColorPopover(true);
              onSelectTool('laser');
              setShowTextPopover(false);
              setShowShapePopover(false);
              setShowShapePopover(false);
            }}
            title="레이저 포인터 (L) - 잔상 궤적"
          >
            <Dot size={24} style={{ color: laserColor }} />
          </button>

          <button
            className={`float-btn ${activeTool === 'spotlight' ? 'active' : ''}`}
            onClick={() => {
              onSelectTool('spotlight');
              setShowTextPopover(false);
              setShowColorPopover(false);
              setShowShapePopover(false);
            }}
            title="스포트라이트 조명 (S)"
          >
            <Search size={17} />
          </button>

          {/* Color Popover Button */}
          <div className="popover-anchor" style={{ position: 'relative' }}>

            {showColorPopover && (
              <div style={{ position: 'absolute', bottom: '110%', left: '50%', transform: 'translateX(-50%)' }}>
                <ColorPickerPopover key={activeTool} anchorElement={colorAnchor}
                  penColor={penColor}
                  penWidth={penWidth}
                  highlighterColor={highlighterColor}
                  highlighterWidth={highlighterWidth}
                  laserColor={laserColor}
                  laserWidth={laserWidth} onLaserWidthChange={onLaserWidthChange}
                  initialTab={initialColorTab}
                  onPenColorChange={onPenColorChange}
                  onPenWidthChange={onPenWidthChange}
                  onHighlighterColorChange={onHighlighterColorChange}
                  onHighlighterWidthChange={onHighlighterWidthChange}
                  onLaserColorChange={onLaserColorChange}
                  placement="top"
                  onClose={() => setShowColorPopover(false)}
                />
              </div>
            )}
          </div>
        </div>

        <div className="float-divider" />

        {/* Undo / Redo & Clear */}
        <div className="float-actions-group">
          <button
            className="float-btn"
            disabled={!canUndo}
            onClick={onUndo}
            title="실행 취소 (Ctrl+Z)"
          >
            <Undo2 size={16} />
          </button>

          <button
            className="float-btn"
            disabled={!canRedo}
            onClick={onRedo}
            title="다시 실행 (Ctrl+Y)"
          >
            <Redo2 size={16} />
          </button>

          <button
            className="float-btn"
            onClick={onClearSlide}
            title="현재 슬라이드 필기 지우기"
          >
            <Trash2 size={16} />
          </button>
        </div>

        <div className="float-divider" />

        {/* Sound & Curtains & Fullscreen Toggle */}
        <div className="float-misc-group">
          {onToggleAutoPlay && (
            <button
              className={`float-btn ${isAutoPlaying ? 'active' : ''}`}
              onClick={onToggleAutoPlay}
              title={isAutoPlaying ? '자동 재생 일시정지' : '자동 재생 시작'}
            >
              {isAutoPlaying ? <Pause size={16} /> : <Play size={16} />}
            </button>
          )}
          {onToggleSound && (
            <button
              className={`float-btn ${isSoundEnabled ? 'active' : ''}`}
              onClick={onToggleSound}
              title={isSoundEnabled ? '효과음 끄기' : '효과음 켜기'}
            >
              {isSoundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>
          )}

          <button
            className={`float-btn ${screenCurtain === 'black' ? 'active' : ''}`}
            onClick={() => onToggleCurtain('black')}
            title="블랙 스크린 토글 (B)"
          >
            <Square size={16} fill="currentColor" />
          </button>

          <button
            className="float-btn exit-btn"
            onClick={onExitFullscreen}
            title="슬라이드 쇼 종료 (ESC)"
          >
            <Minimize2 size={16} />
          </button>
        </div>
      </div>
    </div>
    </>
  );
};
