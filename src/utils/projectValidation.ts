import type { CrowShowProjectData, SlideAnnotationMap } from '../types/annotation';

const transitions = new Set(['none', 'fade', 'slide-left', 'slide-right', 'slide-up', 'slide-down', 'zoom', 'dissolve', 'chalkboard']);
const tools = new Set(['pen', 'highlighter', 'shape', 'text']);
const shapes = new Set(['circle', 'rectangle', 'line', 'star', 'heart', 'speech-bubble', 'pointing-finger', 'check-mark', 'crow']);
const record = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);
const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);

export function validateAnnotations(value: unknown): asserts value is SlideAnnotationMap {
  if (!record(value)) throw new Error('Invalid annotations');
  const ids = new Set<string>();
  for (const [page, strokes] of Object.entries(value)) {
    if (!Number.isSafeInteger(Number(page)) || Number(page) < 1 || !Array.isArray(strokes)) throw new Error('Invalid page');
    for (const stroke of strokes) {
      if (!record(stroke) || typeof stroke.id !== 'string' || ids.has(stroke.id)
        || !tools.has(String(stroke.tool)) || stroke.slideNumber !== Number(page)
        || typeof stroke.color !== 'string' || !finite(stroke.width) || stroke.width <= 0
        || !finite(stroke.opacity) || stroke.opacity < 0 || stroke.opacity > 1
        || !Array.isArray(stroke.points) || stroke.points.length === 0
        || stroke.points.some((point) => !record(point) || !finite(point.x) || !finite(point.y)
          || (point.pressure !== undefined && !finite(point.pressure)))
        || (stroke.rotation !== undefined && !finite(stroke.rotation))
        || (stroke.fontSize !== undefined && (!finite(stroke.fontSize) || stroke.fontSize <= 0))
        || ['bold','italic','underline','outline','shadow'].some(key=>stroke[key]!==undefined&&typeof stroke[key]!=='boolean')
        || (stroke.fontFamily !== undefined && typeof stroke.fontFamily !== 'string')
        || (stroke.tool === 'text' && typeof stroke.text !== 'string')
        || (stroke.tool === 'shape' && !shapes.has(String(stroke.shapeType)))) throw new Error('Invalid stroke');
      ids.add(stroke.id);
    }
  }
}

/** Validate the whole file before changing the open document. */
export function parseProject(text: string, totalSlides: number): CrowShowProjectData {
  const project: unknown = JSON.parse(text);
  if (!record(project) || project.totalSlides !== totalSlides || !record(project.settings)
    || !transitions.has(String(project.settings.transitionType))
    || !finite(project.settings.transitionDuration) || project.settings.transitionDuration < 0
    || project.settings.transitionDuration > 10000) throw new Error('Invalid project settings or page count');
  validateAnnotations(project.annotations);
  if (Object.keys(project.annotations).some((page) => Number(page) > totalSlides)) throw new Error('Page out of range');
  for (const field of ['slideTransitions', 'speakerNotes']) {
    const entries = project[field];
    if (entries === undefined) continue;
    if (!record(entries) || Object.entries(entries).some(([page, value]) =>
      !Number.isSafeInteger(Number(page)) || Number(page) < 1 || Number(page) > totalSlides
      || (field === 'speakerNotes' ? typeof value !== 'string' : !transitions.has(String(value))))) throw new Error('Invalid page metadata');
  }
  return project as unknown as CrowShowProjectData;
}
