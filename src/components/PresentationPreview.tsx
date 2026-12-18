import { showAudiencePreview, endAudiencePreview } from '../utils/androidAudience';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { parse, slideToSvgFile, type Presentation } from '@web-ppt/core';
import './presentationPreview.css';

export default function PresentationPreview({ file, onClose }: { file: File; onClose: () => void }) {
  const [deck, setDeck] = useState<Presentation>();
  const [page, setPage] = useState(0);
  const [image, setImage] = useState('');
  const [error, setError] = useState('');
  const touch = useRef<number | null>(null);
  const count = deck?.slides.length ?? 0;
  const move = (step: number) => {
    if (page + step < 0 || page + step >= count) return;
    setPage(page + step);
    showAudiencePreview();
    setImage('');
    setError('');
  };

  useEffect(() => {
    let active = true;
    showAudiencePreview();
    let parsed: Presentation | undefined;
    void (async () => {
      const buffer = await file.arrayBuffer();
      if (!active) return;
      parsed = await parse(new Uint8Array(buffer));
      if (!active) return parsed.dispose?.();
      if (!parsed.slides.length) throw Error('Empty presentation');
      setDeck(parsed);
    })().catch(() => {
      if (active) setError('파일을 열 수 없습니다. 손상 또는 암호 보호 여부를 확인해 주세요.');
    });
    return () => { active = false; endAudiencePreview(); parsed?.dispose?.(); };
  }, [file]);

  useEffect(() => {
    if (!deck) return;
    let active = true;
    let url = '';
    void slideToSvgFile(deck, deck.slides[page]).then(svg => {
      if (!active) return;
      url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
      setImage(url);
    }).catch(() => { if (active) setError('이 슬라이드를 표시할 수 없습니다.'); });
    return () => { active = false; if (url) URL.revokeObjectURL(url); };
  }, [deck, page]);

  const onStep = useEffectEvent((event: Event) => {
    const step = (event as CustomEvent<number>).detail;
    if (step === 1 || step === -1) move(step);
  });
  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    switch (event.key) {
      case 'Escape': onClose(); break;
      case 'ArrowRight': case 'PageDown': move(1); break;
      case 'ArrowLeft': case 'PageUp': move(-1); break;
      default: return;
    }
    event.preventDefault();
  });
  useEffect(() => {
    const handle = (event: KeyboardEvent) => onKey(event);
    window.addEventListener('keydown', handle);
    const nativeStep = (event: Event) => onStep(event);
    window.addEventListener('crowshow-slide-step', nativeStep);
    window.CrowShowAndroid?.setSlidePreview?.(true);
    return () => {
      window.CrowShowAndroid?.setSlidePreview?.(false);
      window.removeEventListener('crowshow-slide-step', nativeStep);
      window.removeEventListener('keydown', handle);
    };
  }, []);

  return <main className="ppt-reader">
    <div className="ppt-title"><strong>{file.name}</strong>
      <button autoFocus onClick={onClose}>닫기</button>
    </div>
    <div className="ppt-stage"
      onTouchStart={e => { touch.current = e.touches.length === 1 ? e.touches[0].clientX : null; }}
      onTouchEnd={e => {
        const start = touch.current;
        touch.current = null;
        if (start === null) return;
        const dx = e.changedTouches[0].clientX - start;
        if (Math.abs(dx) > 48) move(dx < 0 ? 1 : -1);
      }}>
      {error ? <p role="alert">{error}</p> : image
        ? <img src={image} onLoad={event => showAudiencePreview(event.currentTarget)} alt={`슬라이드 ${page + 1}`} onError={() => setError('슬라이드 이미지 오류')} />
        : <p role="status">슬라이드 준비 중…</p>}
    </div>
    <nav aria-label="슬라이드 이동">
      <button disabled={!page} onClick={() => move(-1)}>이전</button>
      <span aria-live="polite">{count ? page + 1 : 0} / {count}</span>
      <button disabled={page + 1 >= count} onClick={() => move(1)}>다음</button>
    </nav>
  </main>;
}
