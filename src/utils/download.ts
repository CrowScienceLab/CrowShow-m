import { saveBlob } from './saveBlob';
export async function downloadBytes(data:Uint8Array|string,name:string,type:string,destination?:{key:string;saveAs:boolean}):Promise<boolean> {
  const blob=new Blob([typeof data==='string'?data:new Uint8Array(data)],{type});
  try { return await saveBlob(blob,name,destination); } catch(error) { alert(`저장 실패: ${String(error)}`); return false; }
}
export function encodePdf(bytes:Uint8Array) { let result=''; for(let i=0;i<bytes.length;i+=32768) result+=String.fromCharCode(...bytes.subarray(i,i+32768));return btoa(result); }
export function decodePdf(base64:string) {return Uint8Array.from(atob(base64),c=>c.charCodeAt(0));}
