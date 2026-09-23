// Singleton do WASM Rust (rust_core).
// Em dev, o Metro do Expo serve 'web/' na raiz, então o .wasm
// fica acessível em /rust_core/rust_core_bg.wasm.

type WasmModule = {
  default: (opts?: any) => Promise<void>;
  FftHandle: any;
  EqHandle: any;
  log_info: (s: string) => void;
};

let initPromise: Promise<WasmModule> | null = null;
let moduleRef: WasmModule | null = null;

const WASM_URL = '/rust_core/rust_core_bg.wasm';
const JS_URL = '/rust_core/rust_core.js';

export async function initWasm(): Promise<WasmModule> {
  if (moduleRef) return moduleRef;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const mod = (await import(/* @vite-ignore */ JS_URL)) as unknown as WasmModule;
    await mod.default({ module_or_path: WASM_URL });
    moduleRef = mod;
    return mod;
  })();

  return initPromise;
}

export function getWasmSync(): WasmModule | null {
  return moduleRef;
}
