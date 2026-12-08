const LIBRARY = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2";
const models = new Map();
let runtime;

async function getRuntime() {
  runtime ??= import(/* @vite-ignore */ LIBRARY)
    .then((library) => {
      library.env.allowLocalModels = false;
      library.env.backends.onnx.wasm.numThreads = 1;
      return library;
    })
    .catch((error) => {
      runtime = undefined;
      throw error;
    });
  return runtime;
}

function getModel(task, name, dtype) {
  if (!models.has(name)) {
    const pending = getRuntime()
      .then(({ pipeline }) => pipeline(task, name, { device: "wasm", dtype }))
      .catch((error) => {
        models.delete(name);
        throw error;
      });
    models.set(name, pending);
  }
  return models.get(name);
}

const imageLabels = new Map([
  ["a handmade drawing of a space rocket or spacecraft", "reusable"],
  ["a drawing of Mars and other planets in outer space", "mars"],
  ["a drawing or a photograph of an electric car", "ev"],
  ["solar panels collecting sunlight", "energy"],
  ["a satellite dish or a spacecraft satellite used for communication", "satellite"],
  ["a drawing of a robot", "robots"],
  ["an unrelated image, a person, or a school classroom", ""],
]);

self.onmessage = async ({ data }) => {
  try {
    if (data.kind === "speech") {
      const recognizer = await getModel(
        "automatic-speech-recognition",
        "onnx-community/whisper-tiny-ONNX",
        "q4",
      );
      const result = await recognizer(data.input, { language: "zh", task: "transcribe" });
      self.postMessage({ id: data.id, result: result.text.trim() });
      return;
    }

    const classifier = await getModel(
      "zero-shot-image-classification",
      "onnx-community/TinyCLIP-ViT-40M-32-Text-19M-LAION400M-ONNX",
      "q8",
    );
    const { RawImage } = await getRuntime();
    const image = new RawImage(new Uint8ClampedArray(data.input), data.width, data.height, 4);
    const [first, second] = await classifier(image, [...imageLabels.keys()]);
    const topic = first.score >= 0.34 && first.score - second.score >= 0.1
      ? imageLabels.get(first.label)
      : "";
    self.postMessage({ id: data.id, result: topic || "" });
  } catch {
    self.postMessage({ id: data.id, error: true });
  }
};
