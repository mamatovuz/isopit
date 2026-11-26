/*
 * Progressive mounting: the first commit renders only the navbar + hero (fast
 * first paint / LCP). The remaining sections mount one per idle callback.
 * Anything that needs a section that isn't mounted yet (anchor links, #hash
 * deep links) asks for everything to be mounted right away.
 */

let fullyMounted = false;
let requestAll: (() => void) | null = null;
const waiting: Array<() => void> = [];

/** App registers how to mount every section immediately. */
export function onRequestFullMount(handler: () => void): () => void {
  requestAll = handler;
  return () => {
    if (requestAll === handler) requestAll = null;
  };
}

/** App calls this after the last section has been committed to the DOM. */
export function markFullyMounted() {
  fullyMounted = true;
  waiting.splice(0).forEach((cb) => cb());
}

/** Runs `cb` once every section is in the DOM (immediately if already). */
export function whenFullyMounted(cb: () => void) {
  if (fullyMounted) {
    cb();
    return;
  }
  waiting.push(cb);
  requestAll?.();
}
