importScripts('lib/ort.wasm.min.js', 'board.js', 'engine.js');
onmessage = async ({ data }) => {
  try {
    if (data.base) {
      await Engine.load(data.base, (n) => postMessage({ id: data.id, progress: n }));
      postMessage({ id: data.id, result: true });
    } else {
      postMessage({ id: data.id, result: await Engine.run(new Uint8ClampedArray(data.rgba)) });
    }
  } catch (e) {
    postMessage({ id: data.id, error: String((e && e.message) || e) });
  }
};
