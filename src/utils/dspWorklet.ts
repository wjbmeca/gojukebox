// Gerencia o AudioContext + AudioWorkletNode (rust_dsp.wasm) e
// intercepta os elementos <audio> criados pelo expo-av.

type WorkletHandle = {
  ctx: AudioContext;
  node: AudioWorkletNode;
  ready: Promise<void>;
  setGains: (gains: Float32Array) => void;
  reset: () => void;
  attachAllAudios: () => void;
};

let handle: WorkletHandle | null = null;
let observer: MutationObserver | null = null;
const attached = new WeakSet<HTMLMediaElement>();
let latestGains: Float32Array | null = null;

const WORKLET_URL = '/dsp-worklet.js';
const DSP_WASM_URL = '/rust_dsp.wasm';

async function createWorklet(): Promise<WorkletHandle> {
  const AudioCtx: typeof AudioContext =
    (window as any).AudioContext || (window as any).webkitAudioContext;
  if (!AudioCtx) throw new Error('Web Audio API não suportada');

  const ctx = new AudioCtx();
  await ctx.audioWorklet.addModule(WORKLET_URL);

  const node = new AudioWorkletNode(ctx, 'dsp-processor', {
    numberOfInputs: 1,
    numberOfOutputs: 1,
    outputChannelCount: [2],
    processorOptions: { wasmUrl: DSP_WASM_URL, maxBlock: 128 },
  });
  node.connect(ctx.destination);

  const ready = new Promise<void>((resolve, reject) => {
    node.port.onmessage = (e) => {
      if (e.data.type === 'ready') resolve();
      else if (e.data.type === 'error') reject(new Error(e.data.error));
    };
  });

  await ready;

  const setGains = (gains: Float32Array) => {
    latestGains = gains.slice();
    // Garante que o AudioContext está rodando (precisa de gesto do usuário)
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    node.port.postMessage({ type: 'gains', gains });
  };

  const reset = () => node.port.postMessage({ type: 'reset' });

  // Intercepta os <audio> do DOM (expo-av cria eles na web)
  const attachEl = (el: HTMLMediaElement) => {
    if (attached.has(el)) return;
    try {
      const src = ctx.createMediaElementSource(el);
      src.connect(node);
      attached.add(el);
    } catch (err) {
      console.warn('[dspWorklet] attach falhou:', err);
    }
  };

  const attachAllAudios = () => {
    document.querySelectorAll('audio').forEach(attachEl);
  };

  // Observa novos <audio> que apareçam no DOM
  if (!observer) {
    observer = new MutationObserver(() => attachAllAudios());
    observer.observe(document.body, { childList: true, subtree: true });
  }
  attachAllAudios();

  if (latestGains) setGains(latestGains);

  return { ctx, node, ready, setGains, reset, attachAllAudios };
}

export async function ensureDsp(): Promise<WorkletHandle> {
  if (handle) return handle;
  handle = await createWorklet();
  return handle;
}

export function getDsp(): WorkletHandle | null {
  return handle;
}

export async function setEqGains(gains: number[] | Float32Array): Promise<void> {
  const h = await ensureDsp();
  h.setGains(gains instanceof Float32Array ? gains : new Float32Array(gains));
}

export async function resetEq(): Promise<void> {
  const h = await ensureDsp();
  h.reset();
}

/** Chama isso num handler de clique/play pra desbloquear o AudioContext. */
export async function resumeAudio(): Promise<void> {
  if (handle && handle.ctx.state === 'suspended') {
    await handle.ctx.resume();
  }
}
