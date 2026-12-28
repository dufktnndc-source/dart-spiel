// Lädt das Modell und rechnet ein 800x800-Bild durch. Läuft im Worker oder, falls der nicht startet, auf der Seite.
(function (root) {
  const SIZE = 800, MODEL = 'n390'; // MODEL steht bei jedem gesammelten Bild dabei
  let session, input;

  async function bytes(url, onBytes) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(url + ': ' + res.status);
    if (!res.body) { const b = new Uint8Array(await res.arrayBuffer()); onBytes(b.length); return b; }
    const parts = [], rd = res.body.getReader();
    let n = 0;
    for (;;) {
      const { done, value } = await rd.read();
      if (done) break;
      parts.push(value); n += value.length; onBytes(value.length);
    }
    const all = new Uint8Array(n);
    let o = 0;
    for (const p of parts) { all.set(p, o); o += p.length; }
    return all;
  }

  async function load(base, onProgress) {
    let got = 0;
    const add = (n) => { got += n; onProgress(got); };
    const [wasm, model] = await Promise.all([
      bytes(base + 'lib/ort-wasm-simd-threaded.wasm', add),
      bytes(base + 'model/darts.onnx?m=' + MODEL, add),
    ]);
    const env = root.ort.env;
    env.logLevel = 'error';
    env.wasm.numThreads = 1;
    env.wasm.wasmBinary = wasm.buffer;
    env.wasm.wasmPaths = { mjs: base + 'lib/ort-wasm-simd-threaded.mjs' };
    session = await root.ort.InferenceSession.create(model, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
    input = new Float32Array(3 * SIZE * SIZE);
  }

  async function run(rgba) {
    const n = SIZE * SIZE;
    for (let i = 0, j = 0; i < n; i++, j += 4) {
      input[i] = rgba[j] / 255;
      input[n + i] = rgba[j + 1] / 255;
      input[2 * n + i] = rgba[j + 2] / 255;
    }
    const res = await session.run({ images: new root.ort.Tensor('float32', input, [1, 3, SIZE, SIZE]) });
    const out = res.output0;
    return root.Board.decode(out.data, out.dims[2], 0.1);
  }

  root.Engine = { SIZE, MODEL, load, run };
})(self);
