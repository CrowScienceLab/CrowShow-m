export interface AndroidPdfBridge {
  takePendingPdf(): string;
  readPdfChunk(id: string, offset: number, length: number): string;
  releasePdf(id: string): void;
  openAppSettings(): void;
  openExternalUrl(url: string): void;
  printHtml(html: string): void;
  setSlidePreview?(visible: boolean): void;
  showAudienceDisplay(): boolean;
  updateAudienceFrame(base64: string): void;
}

declare global {
  interface Window { CrowShowAndroid?: AndroidPdfBridge; }
}

export const isAndroidApp = () => Boolean(window.CrowShowAndroid);

export function onAndroidOpenPdf(callback: (payload: { name: string; size: number; bytes: Uint8Array }) => void) {
  const bridge = window.CrowShowAndroid;
  if (!bridge) return () => {};
  let disposed = false;
  let busy = false;
  const poll = async () => {
    if (busy || disposed) return;
    busy = true;
    let id: string | undefined;
    try {
      const raw = bridge.takePendingPdf();
      if (!raw) return;
      const payload = JSON.parse(raw) as { id?: string; name: string; size: number; error?: string };
      if (payload.error) throw new Error(payload.error);
      id = payload.id;
      if (!id || !Number.isSafeInteger(payload.size) || payload.size <= 0 || payload.size > 256 * 1024 * 1024) {
        throw new Error('PDF 파일 크기를 확인할 수 없습니다. (최대 256MB)');
      }
      const bytes = new Uint8Array(payload.size);
      for (let offset = 0; offset < bytes.length;) {
        if (disposed) return;
        const chunk = atob(bridge.readPdfChunk(id, offset, Math.min(256 * 1024, bytes.length - offset)));
        if (!chunk.length || offset + chunk.length > bytes.length) throw new Error('PDF 파일을 끝까지 읽을 수 없습니다.');
        for (let i = 0; i < chunk.length; i++) bytes[offset + i] = chunk.charCodeAt(i);
        offset += chunk.length;
        await new Promise<void>(resolve => window.setTimeout(resolve, 0));
      }
      if (!disposed) callback({ name: payload.name, size: bytes.length, bytes });
    } catch (error) {
      if (!disposed) alert(`파일 앱에서 받은 PDF를 열 수 없습니다.\n${error instanceof Error ? error.message : String(error)}`);
    } finally {
      if (id) bridge.releasePdf(id);
      busy = false;
    }
  };
  const timer = window.setInterval(() => { void poll(); }, 350);
  // Let React finish mounting before consuming the native one-shot payload.
  return () => { disposed = true; window.clearInterval(timer); };
}
