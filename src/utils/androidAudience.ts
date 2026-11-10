import type { PDFDocumentProxy } from 'pdfjs-dist';
import type { SlideAnnotationMap } from '../types/annotation';
import { prepareImages } from '../annotations/media';
import { StrokeEngine } from '../annotations/strokeEngine';
type Job = { pdf: PDFDocumentProxy; page: number; annotations: SlideAnnotationMap };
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
      if(!pending)window.CrowShowAndroid?.updateAudienceFrame(canvas.toDataURL('image/png').split(',')[1]);
      canvas.width=canvas.height=0;
    }}catch(error){console.warn('외부 발표 화면 갱신 실패',error)}finally{running=false;}
  })();
}
