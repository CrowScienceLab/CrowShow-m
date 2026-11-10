interface AndroidFileSaver {
  saveFile(requestId: string, name: string, mime: string, base64: string): void;
  saveNotebook(requestId: string, name: string, mime: string, base64: string, key: string, saveAs: boolean): void;
}

export async function saveBlob(blob: Blob, name: string, destination?: {key:string;saveAs:boolean}): Promise<boolean> {
  const bridge = (window as Window & { CrowShowAndroid?: AndroidFileSaver }).CrowShowAndroid;
  if (!bridge) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  }
  const base64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
  const requestId = crypto.randomUUID();
  return new Promise<boolean>((resolve, reject) => {
    const finish = (event: Event) => {
      const detail = (event as CustomEvent<{ requestId: string; error?: string; cancelled?: boolean }>).detail;
      if (detail.requestId !== requestId) return;
      window.removeEventListener('crowshow-save-result', finish);
      if (detail.error) reject(new Error(detail.error));
      else resolve(!detail.cancelled);
    };
    window.addEventListener('crowshow-save-result', finish);
    // Android otherwise appends .json to custom .crowshow filenames.
    const mime = /\.crow(show|notebook)$/i.test(name) ? 'application/octet-stream' : blob.type || 'application/octet-stream';
    try { if(destination&&bridge.saveNotebook)bridge.saveNotebook(requestId,name,mime,base64,destination.key,destination.saveAs);else bridge.saveFile(requestId, name, mime, base64); }
    catch (error) { window.removeEventListener('crowshow-save-result', finish); reject(error); }
  });
}
