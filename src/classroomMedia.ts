type Input =
  | { kind: "speech"; input: Float32Array }
  | { kind: "image"; input: Uint8ClampedArray; width: number; height: number };

let worker: Worker | undefined;
let requestId = 0;
const pending = new Map<number, { resolve: (result: string) => void; reject: () => void }>();

function runOnDevice(input: Input): Promise<string> {
  if (!worker) {
    worker = new Worker(new URL("./classroomMedia.worker.js", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }) => {
      const request = pending.get(data.id);
      if (data.error) request?.reject();
      else request?.resolve(data.result);
    };
    worker.onerror = () => {
      for (const request of pending.values()) request.reject();
      worker?.terminate();
      worker = undefined;
    };
  }
  const modelWorker = worker;
  return new Promise((resolve, reject) => {
    const id = ++requestId;
    const fail = () => {
      clearTimeout(timeout);
      pending.delete(id);
      reject(new Error("裝置端的辨識暫時無法完成。"));
    };
    const timeout = window.setTimeout(fail, input.kind === "speech" ? 120000 : 45000);
    pending.set(id, {
      reject: fail,
      resolve: (result) => {
        clearTimeout(timeout);
        pending.delete(id);
        resolve(result);
      },
    });
    try {
      modelWorker.postMessage({ ...input, id }, [input.input.buffer]);
    } catch {
      fail();
    }
  });
}

export async function transcribeOnDevice(recording: Blob): Promise<string> {
  const context = new AudioContext();
  try {
    const decoded = await context.decodeAudioData(await recording.arrayBuffer());
    const sampleRate = 16000;
    const resampler = new OfflineAudioContext(1, Math.ceil(decoded.duration * sampleRate), sampleRate);
    const source = resampler.createBufferSource();
    source.buffer = decoded;
    source.connect(resampler.destination);
    source.start();
    const audio = (await resampler.startRendering()).getChannelData(0);
    const transcript = await runOnDevice({ kind: "speech", input: audio });
    if (!transcript) throw new Error("沒有聽清楚，請靠近麥克風再說一次。");
    return transcript;
  } finally {
    await context.close().catch(() => {});
  }
}

export async function classifyImageOnDevice(dataUrl: string): Promise<string> {
  try {
    const image = new Image();
    image.src = dataUrl;
    await image.decode();
    const scale = Math.min(1, 384 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) return "";
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const { data, width, height } = context.getImageData(0, 0, canvas.width, canvas.height);
    return await runOnDevice({ kind: "image", input: data, width, height });
  } catch {
    return "";
  }
}
