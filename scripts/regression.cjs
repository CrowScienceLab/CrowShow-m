const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');
const ts = require('typescript');

function load(source, dependencies = {}, globals = {}) {
  const exports = {};
  const code = ts.transpileModule(fs.readFileSync(source, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  vm.runInNewContext(code, {
    exports, require: (name) => dependencies[name], crypto: webcrypto,
    console, Uint8Array, ArrayBuffer, Date, URL, queueMicrotask,
    document: { baseURI: 'http://localhost:5173/' },
    structuredClone,
    ...globals,
  }, { filename: source });
  return exports;
}

async function main() {
  const { TouchGesture } = load('src/input/touchGesture.ts');
  const gesture = new TouchGesture();
  assert.equal(gesture.down(1, {x:100,y:100}), false);
  assert.equal(gesture.down(2, {x:200,y:100}), true);
  gesture.move(1,{x:20,y:100}); gesture.move(2,{x:120,y:100});
  assert.equal(gesture.sample().pinching,false);
  assert.equal(gesture.up(1).direction,1,'two fingers left must navigate once');
  assert.equal(gesture.up(2).direction,0);
  gesture.down(1,{x:100,y:100});gesture.down(2,{x:200,y:100});
  gesture.move(2,{x:300,y:100});assert.equal(gesture.sample().ratio,2);
  gesture.move(1,{x:20,y:100});gesture.move(2,{x:120,y:100});
  assert.equal(gesture.up(1).direction,0,'pinching must never turn into a page swipe');gesture.up(2);
  gesture.down(1,{x:100,y:100});gesture.down(2,{x:200,y:100});
  gesture.move(1,{x:180,y:100});gesture.move(2,{x:280,y:100});
  assert.equal(gesture.up(1,true).direction,0,'cancelled touch must not navigate');gesture.up(2);
  const { getPdfLayout, getZoomScroll, getRenderDensity } = load('src/pdf/pdfViewport.ts');
  const actualSize = getPdfLayout(1376, 768, 1600, 900, 'custom', 1);
  assert.equal(actualSize.width, 1835, '100% must use PDF points at 96 CSS pixels/inch');
  assert.equal(actualSize.height, 1024);
  const fitted = getPdfLayout(1376, 768, 1600, 900, 'fit-page', 1);
  assert(fitted.width < actualSize.width && fitted.zoom < 1, 'fit-page must report its real scale');
  const portrait = getPdfLayout(595, 842, 1200, 800, 'fit-width', 1);
  assert.equal(portrait.width, 1176);
  assert(portrait.height > 800, 'width-fit portrait pages must remain scrollable');
  const anchored = getZoomScroll(600, 800, 1200, 1600, 800, 600, 0, 112, 400, 300);
  assert.equal(anchored.left, 212);
  assert.equal(anchored.top, 512, 'zoom must preserve the document point under the centre');
  assert.equal(getRenderDensity(1200, 800, 1), 2);
  const boundedDensity = getRenderDensity(10000, 10000, 2);
  assert(10000 * 10000 * boundedDensity ** 2 <= 16_000_001, 'render pixels must be bounded');
  assert(getRenderDensity(100, 100000, 1) * 100000 <= 16384, 'very tall pages must stay within canvas dimension limits');
  const viewportModule = { getPdfLayout, getZoomScroll, getRenderDensity };
  const { PdfCache } = load('src/pdf/pdfCache.ts', { './pdfViewport': viewportModule });
  const cache = new PdfCache();
  const a = {}, b = {}, canvasA = {}, canvasB = {};
  cache.set(a, 1, 1, canvasA, 100, 100);
  assert.equal(cache.get(b, 1, 1), undefined, 'another PDF must not reuse the first PDF page');
  cache.set(b, 1, 1, canvasB, 100, 100);
  assert.equal(cache.get(a, 1, 1).canvas, canvasA);
  assert.equal(cache.get(b, 1, 1).canvas, canvasB);
  assert.equal(cache.get(a, 1, 1.001), undefined, 'different scales must not share rounded keys');
  for (let p = 2; p <= 15; p++) cache.set(a, p, 1, {}, 100, 100);
  cache.set(a, 15, 1, canvasA, 100, 100);
  assert.equal(cache.cache.size, 16, 'replacing an entry must not evict another page');
  cache.clear();
  assert.equal(cache.get(a, 1, 1), undefined);
  for (let p = 1; p <= 8; p++) cache.set(a, p, 2, {}, 3000, 3000);
  assert([...cache.cache.values()].reduce((sum, item) => sum + item.width * item.height * 4, 0) <= 96 * 1024 * 1024,
    'high-quality PDF cache must respect its memory budget');
  cache.clear();
  let releasePage;
  const delayedPage = new Promise(resolve => { releasePage = resolve; });
  const pendingRender = cache.renderOffscreen({ getPage: () => delayedPage }, 1, 1);
  cache.clear();
  releasePage({});
  await assert.rejects(pendingRender, { name: 'RenderingCancelledException' },
    'clearing the cache while a page is loading must prevent stale background renders');

  const tasks = [];
  const pagesRequested = [];
  const documentOptions = [];
  let releaseSlow;
  const slow = new Promise((resolve) => { releaseSlow = resolve; });
  const pdfjs = {
    GlobalWorkerOptions: {},
    PDFDataRangeTransport: class {
      constructor(length, initialData) { this.length = length; this.initialData = initialData; }
      onDataRange(begin, chunk) { this.delivered = { begin, chunk }; }
    },
    getDocument(options) {
      documentOptions.push(options);
      const data = options.data ?? options.range.bytes;
      assert.match(options.cMapUrl, /\/pdfjs\/cmaps\/$/);
      assert.equal(options.cMapPacked, true);
      assert.match(options.standardFontDataUrl, /\/pdfjs\/standard_fonts\/$/);
      assert.match(options.wasmUrl, /\/pdfjs\/wasm\/$/);
      assert.match(options.iccUrl, /\/pdfjs\/iccs\/$/);
      const task = {
        destroyed: false,
        async destroy() { this.destroyed = true; },
        promise: data[0] === 5 ? Promise.reject(new Error('invalid document header')) : Promise.resolve({ numPages: 500, async getPage(pageNumber) {
          pagesRequested.push(pageNumber);
          if (data[0] === 0) throw new Error('invalid PDF');
          if (data[0] === 3) await slow;
          return { getViewport: () => ({ width: 800, height: 600 }) };
        } }),
      };
      tasks.push(task);
      return task;
    },
  };
  const { PdfLoader } = load('src/pdf/pdfLoader.ts', {
    'pdfjs-dist': pdfjs, 'pdfjs-dist/build/pdf.worker.min.mjs?url': { default: 'mock-worker' },
  });
  const loader = new PdfLoader();
  await loader.loadFromBuffer(new Uint8Array([1]), 'first.pdf');
  assert.deepEqual(pagesRequested, [1], 'opening a 500-page PDF must only inspect its first page');
  const first = loader.getPdfDocument();
  await assert.rejects(loader.loadFromBuffer(new Uint8Array([0]), 'broken.pdf'));
  assert.equal(loader.getPdfDocument(), first, 'failed replacement must preserve the open document');
  assert.equal(tasks[1].destroyed, true, 'failed task must release its worker');
  await loader.loadFromBuffer(new Uint8Array([2]), 'second.pdf');
  assert.equal(tasks[0].destroyed, true, 'successful replacement must release the previous worker');
  const pending = loader.loadFromBuffer(new Uint8Array([3]), 'slow.pdf');
  await loader.loadFromBuffer(new Uint8Array([4]), 'latest.pdf');
  releaseSlow();
  await assert.rejects(pending, /superseded/);
  assert.equal(loader.getDocumentInfo().name, 'latest.pdf');
  assert.equal(tasks[3].destroyed, true);
  await loader.destroy();
  assert.equal(loader.getPdfDocument(), null);
  assert.equal(tasks[4].destroyed, true);
  await assert.rejects(loader.loadFromBuffer(new Uint8Array([5]), 'invalid-header.pdf'));
  assert.equal(tasks[5].destroyed, true, 'failure before document parsing must release its worker');
  const largeBytes = new Uint8Array(768 * 1024).fill(6);
  const largeInfo = await loader.loadFromBuffer(largeBytes, 'large.pdf');
  const options = documentOptions.at(-1);
  assert.equal(options.data, undefined, 'large PDFs must not transfer the entire buffer to the worker');
  assert.equal(options.range.initialData.byteLength, 256 * 1024);
  assert.equal(options.disableAutoFetch, true);
  assert.equal(options.disableStream, true);
  options.range.requestDataRange(256 * 1024, 512 * 1024);
  await new Promise(resolve => queueMicrotask(resolve));
  assert.equal(options.range.delivered.begin, 256 * 1024);
  assert.equal(options.range.delivered.chunk.byteLength, 256 * 1024);
  const digest = await webcrypto.subtle.digest('SHA-256', largeBytes);
  const legacyId = `pdf_${Buffer.from(digest).subarray(0, 12).toString('hex')}`;
  assert.equal(largeInfo.id, legacyId, 'partial worker loading must preserve existing annotation IDs');
  assert.equal(largeBytes.byteLength, 768 * 1024, 'the original PDF bytes must remain available for export');
  await loader.destroy();
  const validation = load('src/utils/projectValidation.ts');
  const { AnnotationStore } = load('src/annotations/annotationStore.ts', {
    '../utils/projectValidation': validation,
  }, { localStorage: { getItem: () => null, setItem: () => {} } });
  const store = new AnnotationStore();
  const stroke = (id) => ({ id, tool: 'pen', color: '#ff0000', width: 4, opacity: 1,
    slideNumber: 1, points: [{ x: 0.2, y: 0.2 }], createdAt: 1 });
  const original = stroke('a');
  store.addStroke(original);
  const moved = { ...original, points: [{ x: 0.6, y: 0.7 }] };
  store.updateStroke(1, moved);
  store.undo();
  assert.equal(store.getStrokesForSlide(1)[0], original, 'undo must restore the object before editing');
  store.redo();
  assert.equal(store.getStrokesForSlide(1)[0], moved);
  const rollback = store.touchCheckpoint();
  store.removeStrokes(1,[moved]);rollback();
  assert.equal(store.getStrokesForSlide(1)[0].id,moved.id);
  store.undo();assert.equal(store.getStrokesForSlide(1)[0].points[0].x,original.points[0].x,
    'cancelled touch erasing must preserve earlier undo history');store.redo();
  store.setAllAnnotations({ 1: [original] });
  store.updateStroke(1, moved, false);
  store.updateStroke(1, { ...moved, rotation: 1 }, false);
  store.recordStrokeUpdate(1, original, store.getStrokesForSlide(1)[0]);
  assert.equal(store.undoStack.length, 1, 'one drag must produce one undo operation');
  store.undo();
  assert.equal(store.getStrokesForSlide(1)[0], original);
  store.setAllAnnotations({ 1: [stroke('a'), stroke('b'), stroke('c')] });
  store.removeStrokes(1, [store.getStrokesForSlide(1)[1]]);
  store.undo();
  assert.equal(store.getStrokesForSlide(1).map(s => s.id).join(','), 'a,b,c', 'erasing undo must preserve layering order');
  store.redo();
  assert.equal(store.getStrokesForSlide(1).map(s => s.id).join(','), 'a,c');
  assert.throws(() => store.setAllAnnotations({ 1: [{ points: null }] }), /Invalid stroke/);
  assert.equal(store.getStrokesForSlide(1).map(s => s.id).join(','), 'a,c', 'invalid import must not modify current annotations');
  const project = { totalSlides: 1, settings: { transitionType: 'none', transitionDuration: 0 }, annotations: {} };
  assert.equal(validation.parseProject(JSON.stringify(project), 1).settings.transitionDuration, 0);
  const styledText = { ...original, tool: 'text', text: '한글', fontSize: 32,
    fontFamily: 'serif', bold: true, italic: true, underline: true, outline: true, shadow: true };
  const styledProject = { ...project, annotations: { 1: [styledText] } };
  const restored = validation.parseProject(JSON.stringify(styledProject), 1).annotations[1][0];
  assert.equal(restored.text, '한글');
  for (const style of ['bold', 'italic', 'underline', 'outline', 'shadow']) {
    assert.equal(restored[style], true, 'text formatting must survive project serialization');
    assert.throws(() => validation.parseProject(JSON.stringify({ ...project,
      annotations: { 1: [{ ...styledText, [style]: 'yes' }] } }), 1));
  }
  for (const shapeType of ['pointing-finger', 'check-mark', 'crow']) {
    validation.parseProject(JSON.stringify({ ...project,
      annotations: { 1: [{ ...original, tool: 'shape', shapeType }] } }), 1);
  }
  assert.throws(() => validation.parseProject(JSON.stringify(project), 2));
  assert.throws(() => validation.parseProject(JSON.stringify({ ...project, speakerNotes: { 2: 'bad' } }), 1));
  assert.throws(() => validation.parseProject(JSON.stringify({ ...project, annotations: { 1: [
    { ...original, points: [{ x: 'invalid', y: 0.5 }] },
  ] } }), 1));
  const { EraserEngine } = load('src/annotations/eraserEngine.ts');
  assert.equal(EraserEngine.hitTestStroke({ x: 0.2, y: 0.215 }, original, 1000, 500, 14), true,
    'eraser radius must be circular on a landscape canvas');
  assert.equal(EraserEngine.hitTestStroke({ x: 0.2, y: 0.25 }, original, 500, 1000, 14), false);
  console.log('PASS: annotation edit undo/redo, grouped drag history, eraser layer order, atomic project validation.');
  console.log('PASS: document cache isolation, scale accuracy, LRU replacement, cache clear, failed PDF recovery, worker disposal, concurrent PDF loading.');
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
