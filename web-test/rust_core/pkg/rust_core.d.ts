/* tslint:disable */
/* eslint-disable */

export class EqHandle {
    free(): void;
    [Symbol.dispose](): void;
    constructor(sample_rate: number);
    process(samples: Float32Array): Float32Array;
    reset(): void;
    update_gains(gains: Float32Array): void;
}

export class FftHandle {
    free(): void;
    [Symbol.dispose](): void;
    compute_magnitudes(samples: Float32Array, height: number): Float32Array;
    constructor(n: number);
    readonly size: number;
}

export function log_info(s: string): void;

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_eqhandle_free: (a: number, b: number) => void;
    readonly __wbg_ffthandle_free: (a: number, b: number) => void;
    readonly eqhandle_new: (a: number) => number;
    readonly eqhandle_process: (a: number, b: number, c: number, d: number) => void;
    readonly eqhandle_reset: (a: number) => void;
    readonly eqhandle_update_gains: (a: number, b: number, c: number) => void;
    readonly ffthandle_compute_magnitudes: (a: number, b: number, c: number, d: number, e: number) => void;
    readonly ffthandle_new: (a: number) => number;
    readonly ffthandle_size: (a: number) => number;
    readonly log_info: (a: number, b: number) => void;
    readonly __wbindgen_add_to_stack_pointer: (a: number) => number;
    readonly __wbindgen_export: (a: number, b: number) => number;
    readonly __wbindgen_export2: (a: number, b: number, c: number) => void;
    readonly __wbindgen_export3: (a: number, b: number, c: number, d: number) => number;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
