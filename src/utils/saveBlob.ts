interface AndroidFileSaver {
  saveFile(requestId: string, name: string, mime: string, base64: string): void;
}

export async function saveBlob(blob: Blob, name: string): Promise<void> {
  const bridge = (window as Window & { CrowShowAndroid?: AndroidFileSaver }).CrowShowAndroid;
  if (!bridge) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }
  const base64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
  const requestId = crypto.randomUUID();
  await new Promise<void>((resolve, reject) => {
    const finish = (event: Event) => {
      const detail = (event as CustomEvent<{ requestId: string; error?: string }>).detail;
      if (detail.requestId !== requestId) return;
      window.removeEventListener('crowshow-save-result', finish);
      if (detail.error) reject(new Error(detail.error));
      else resolve();
    };
    window.addEventListener('crowshow-save-result', finish);
    // Android otherwise appends .json to custom .crowshow filenames.
    const mime = name.endsWith('.crowshow') ? 'application/octet-stream' : blob.type || 'application/octet-stream';
    try { bridge.saveFile(requestId, name, mime, base64); }
    catch (error) { window.removeEventListener('crowshow-save-result', finish); reject(error); }
  });
}
