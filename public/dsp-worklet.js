// AudioWorkletProcessor que aplica EQ via rust_dsp.wasm.
// Dois estados independentes (L/R) para não misturar canais.

class DspProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    this.ready = false;
    this.maxBlock = options.processorOptions?.maxBlock || 128;
    this.wasmUrl = options.processorOptions?.wasmUrl || '/rust_dsp.wasm';
    this.port.onmessage = (e) => this._onMessage(e);
    this._init();
  }

  async _init() {
    try {
      const res = await fetch(this.wasmUrl);
      const bytes = await res.arrayBuffer();
      const { instance } = await WebAssembly.instantiate(bytes, {});
      this.wasm = instance.exports;
      this.memory = this.wasm.memory;

      // Dois estados: esquerdo (0) e direito (1)
      this.channels = [0, 1].map(() => {
        const state = this.wasm.dsp_create(sampleRate, this.maxBlock);
        return {
          state,
          bufferPtr: this.wasm.dsp_buffer_ptr(state),
          gainsPtr: this.wasm.dsp_gains_ptr(state),
        };
      });
      this.gainsLen = this.wasm.dsp_gains_len();
      this.ready = true;
      this.port.postMessage({ type: 'ready', gainsLen: this.gainsLen });
    } catch (err) {
      this.port.postMessage({ type: 'error', error: String(err) });
    }
  }

  _onMessage(e) {
    if (!this.ready) return;
    const { type } = e.data;

    if (type === 'gains') {
      const gains = e.data.gains;
      for (const ch of this.channels) {
        const view = new Float32Array(this.memory.buffer, ch.gainsPtr, this.gainsLen);
        view.set(gains.subarray(0, this.gainsLen));
        this.wasm.dsp_apply_gains(ch.state);
      }
    } else if (type === 'reset') {
      for (const ch of this.channels) this.wasm.dsp_reset(ch.state);
    }
  }

  process(inputs, outputs) {
    const input = inputs[0];
    const output = outputs[0];
    if (!input || !input.length || !output || !output.length) return true;

    // Enquanto carrega, passthrough
    if (!this.ready) {
      for (let c = 0; c < output.length; c++) {
        if (input[c]) output[c].set(input[c]);
        else if (input[0]) output[c].set(input[0]);
      }
      return true;
    }

    const numOut = output.length;
    for (let c = 0; c < numOut; c++) {
      const inCh = input[c] || input[0];
      if (!inCh) continue;
      const ch = this.channels[c] || this.channels[0];
      const len = Math.min(inCh.length, this.maxBlock);

      // Cria view fresca (memory pode ter crescido)
      const view = new Float32Array(this.memory.buffer, ch.bufferPtr, len);
      view.set(inCh.subarray(0, len));
      this.wasm.dsp_process(ch.state, len);
      output[c].set(view);
    }
    return true;
  }
}

registerProcessor('dsp-processor', DspProcessor);
