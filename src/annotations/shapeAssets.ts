import crowHeadUrl from '../assets/crow-head.png';
export { crowHeadUrl };
export const crowHead = new Image();
export const shapeAssetsReady = new Promise<void>((resolve,reject)=>{
 crowHead.onload=()=>{window.dispatchEvent(new Event('crowshow-shape-assets-ready'));resolve();};
 crowHead.onerror=()=>reject(new Error('Crow head asset failed to load'));
});
void shapeAssetsReady.catch(()=>{});
crowHead.src=crowHeadUrl;
