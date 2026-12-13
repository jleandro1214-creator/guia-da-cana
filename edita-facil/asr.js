// Transcrição no próprio celular (Whisper via transformers.js). Roda separado para a tela não travar.
import { pipeline, env } from "./lib/transformers.min.js";

env.allowLocalModels = false;
env.useBrowserCache = true;
env.backends.onnx.wasm.wasmPaths = new URL("./lib/", self.location.href).href;

const MODELOS = {
  preciso: ["onnx-community/whisper-base_timestamped", "Xenova/whisper-base"],
  rapido: ["onnx-community/whisper-tiny_timestamped", "Xenova/whisper-tiny"],
};
let asr = null, atual = "";

async function carrega(qual) {
  if (asr && atual === qual) return;
  let erro;
  for (const nome of MODELOS[qual] || MODELOS.preciso) {
    try {
      asr = await pipeline("automatic-speech-recognition", nome, {
        progress_callback: p => { if (p.status === "progress") postMessage({ tipo: "baixando", arquivo: p.file, pct: p.progress || 0 }); },
      });
      atual = qual;
      return;
    } catch (e) { erro = e; }
  }
  throw erro || new Error("não consegui baixar o modelo");
}

self.onmessage = async e => {
  const { audio, modelo } = e.data;
  try {
    postMessage({ tipo: "fase", texto: "Preparando o reconhecimento de fala…" });
    await carrega(modelo);
    postMessage({ tipo: "fase", texto: "Ouvindo o vídeo e escrevendo o que você falou…" });
    const base = { language: "portuguese", task: "transcribe", chunk_length_s: 30, stride_length_s: 5 };
    let out, porPalavra = true;
    try {
      out = await asr(audio, { ...base, return_timestamps: "word" });
    } catch (x) {
      porPalavra = false;
      out = await asr(audio, { ...base, return_timestamps: true });
    }
    postMessage({ tipo: "pronto", porPalavra, chunks: (out.chunks || []).map(c => ({ texto: c.text, a: c.timestamp?.[0], b: c.timestamp?.[1] })), texto: out.text || "" });
  } catch (x) {
    postMessage({ tipo: "erro", msg: String(x && x.message || x) });
  }
};
