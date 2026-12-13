// Fixed at build time. A preview must never fall back to the live namespace.
const version = import.meta.env.VITE_DRAG_VERSION;
if(version && !/^drag-[0-9]{3}[a-z]$/.test(version)) throw Error('Invalid release namespace');
export const prefix = version ? 'preview:'+version+':' : '';
