import { validBook } from './projectValidation';
import type { NotebookData } from '../types/notebook';
import { loadInk, queueInk } from './inkStorage';
export async function loadNotebook(id:string):Promise<NotebookData|null> {
 const value=await loadInk<NotebookData>(`notebook/${id}`,`crowshow_notebook_${id}`);
 if (value === null) return null;
 const invalid = new Error('저장된 노트를 읽지 못해 문서 전환을 중단했습니다. 원본 저장 자료는 유지됩니다.');
 if (value.books === undefined) {
   if (!validBook(value)) throw invalid;
   return value;
 }
 if (!Array.isArray(value.books) || !value.books.length ||
     !value.books.every(book => book && typeof book.id === 'string' && typeof book.title === 'string' && validBook(book))) {
   throw invalid;
 }
 const active=value.books.find(b=>b.id===value.activeBookId)||value.books[0];return {...value,pages:active.pages,annotations:active.annotations,view:active.view};
}
export function saveNotebook(id:string,data:NotebookData,done:(error?:unknown)=>void) {
 // Active fields are reconstructed on load, avoiding a second copy of every point.
 const value=data.books?.length?{books:data.books,activeBookId:data.activeBookId}:data;
 queueInk(`notebook/${id}`,value,done);
}
