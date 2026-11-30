// mousike_worker.js: renders one ancient piece off the main thread (mousike.js), hands back a WAV.
// message in: { id, url, arr }  ->  out: { id, wav (ArrayBuffer, transferred), dur, notes } or { id, error }
import { render, wav } from './mousike.js';
self.onmessage = async (e) => {
  const { id, url, arr } = e.data || {};
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const r = render(new Uint8Array(await res.arrayBuffer()), arr || {});
    const buf = wav(r.L, r.R);
    self.postMessage({ id, wav: buf, dur: r.dur, notes: r.notes }, [buf]);
  } catch (err) {
    self.postMessage({ id, error: String(err && err.message || err) });
  }
};
