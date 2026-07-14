type Listener = () => void;
const listeners = new Set<Listener>();
 
export function onQueueChange(fn: Listener) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
 
export function notifyQueueChange() {
  listeners.forEach((fn) => fn());
}