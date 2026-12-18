import type { PDFDocumentProxy } from 'pdfjs-dist';
import type { SlideAnnotationMap } from '../types/annotation';
import { prepareImages } from '../annotations/media';
import { StrokeEngine } from '../annotations/strokeEngine';
type Job = { pdf: PDFDocumentProxy; page: number; annotations: SlideAnnotationMap };
let previewing = false;
let active=false, running=false, pending:Job|undefined;
window.addEventListener('crowshow-audience-closed',()=>{active=false;pending=undefined;});
export function openAndroidAudience():boolean {
  active=window.CrowShowAndroid?.showAudienceDisplay()??false;
  return active;
}
export function updateAndroidAudience(job:Job) {
  if(!active)return;
  pending=job;
  if(running)return;
  running=true;
  void(async()=>{
    try { while(pending){
      const current=pending;pending=undefined;
      const page=await current.pdf.getPage(current.page),base=page.getViewport({scale:1});
      const viewport=page.getViewport({scale:Math.min(1600/base.width,1200/base.height)});
      const canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
      const context=canvas.getContext('2d')!;
      await page.render({canvas,canvasContext:context,viewport}).promise;
      const strokes=current.annotations[current.page]||[];await prepareImages(strokes);
      StrokeEngine.renderStrokes(context,strokes,canvas.width,canvas.height);
      if(active && !previewing && !pending)window.CrowShowAndroid?.updateAudienceFrame(canvas.toDataURL('image/png').split(',')[1]);
      canvas.width=canvas.height=0;
    }}catch(error){console.warn('외부 발표 화면 갱신 실패',error)}finally{running=false;}
  })();
}

export function showAudiencePreview(image?: HTMLImageElement) {
  previewing = true;
  pending = undefined;
  if (!active) return;
  const canvas = document.createElement('canvas');
  const scale = image ? Math.min(1600 / image.naturalWidth, 1200 / image.naturalHeight) : 1;
  canvas.width = image ? Math.round(image.naturalWidth * scale) : 1;
  canvas.height = image ? Math.round(image.naturalHeight * scale) : 1;
  const context = canvas.getContext('2d')!;
  context.fillRect(0, 0, canvas.width, canvas.height);
  if (image) context.drawImage(image, 0, 0, canvas.width, canvas.height);
  window.CrowShowAndroid?.updateAudienceFrame(canvas.toDataURL('image/png').split(',')[1]);
}

export function endAudiencePreview() {
  previewing = false;
}
