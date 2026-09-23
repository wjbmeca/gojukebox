use std::f32::consts::TAU;
use wasm_bindgen::prelude::*;

pub struct Fft {
    n: usize,
    bit_reverse: Vec<u32>,
    tw_re: Vec<f32>,
    tw_im: Vec<f32>,
    real: Vec<f32>,
    imag: Vec<f32>,
}

impl Fft {
    pub fn new(n: usize) -> Self {
        assert!(n.is_power_of_two(), "FFT size must be power of two");
        let half = n / 2;
        let mut tw_re = Vec::with_capacity(half);
        let mut tw_im = Vec::with_capacity(half);
        for k in 0..half {
            let angle = -TAU * (k as f32) / (n as f32);
            tw_re.push(angle.cos());
            tw_im.push(angle.sin());
        }
        let log_n = n.trailing_zeros();
        let bit_reverse: Vec<u32> = (0..n as u32)
            .map(|i| i.reverse_bits() >> (32 - log_n))
            .collect();
        Self {
            n,
            bit_reverse,
            tw_re,
            tw_im,
            real: vec![0.0; n],
            imag: vec![0.0; n],
        }
    }

    #[inline]
    pub fn size(&self) -> usize {
        self.n
    }

    pub fn process(&mut self, input: &[f32]) {
        debug_assert_eq!(input.len(), self.n);
        let n = self.n;
        for i in 0..n {
            let j = self.bit_reverse[i] as usize;
            self.real[i] = input[j];
            self.imag[i] = 0.0;
        }
        let mut len = 2;
        while len <= n {
            let half_len = len / 2;
            let step = n / len;
            let mut i = 0;
            while i < n {
                let mut tw_idx = 0;
                for j in 0..half_len {
                    let w_r = self.tw_re[tw_idx];
                    let w_i = self.tw_im[tw_idx];
                    let ia = i + j;
                    let ib = ia + half_len;
                    let u_r = self.real[ia];
                    let u_i = self.imag[ia];
                    let t_r = self.real[ib] * w_r - self.imag[ib] * w_i;
                    let t_i = self.real[ib] * w_i + self.imag[ib] * w_r;
                    self.real[ia] = u_r + t_r;
                    self.imag[ia] = u_i + t_i;
                    self.real[ib] = u_r - t_r;
                    self.imag[ib] = u_i - t_i;
                    tw_idx += step;
                }
                i += len;
            }
            len <<= 1;
        }
    }

    #[inline]
    pub fn magnitudes_into(&self, out: &mut [f32]) {
        let half = self.n / 2;
        debug_assert!(out.len() >= half);
        for i in 0..half {
            let re = self.real[i];
            let im = self.imag[i];
            out[i] = (re * re + im * im).sqrt();
        }
    }
}

#[derive(Clone, Copy)]
pub struct BiquadCoeffs {
    pub b0: f32, pub b1: f32, pub b2: f32,
    pub a1: f32, pub a2: f32,
}

impl BiquadCoeffs {
    pub const BYPASS: Self = Self { b0: 1.0, b1: 0.0, b2: 0.0, a1: 0.0, a2: 0.0 };
}

#[derive(Clone, Copy, Default)]
pub struct BiquadState {
    x1: f32, x2: f32, y1: f32, y2: f32,
}

impl BiquadState {
    #[inline(always)]
    pub fn process(&mut self, c: &BiquadCoeffs, x0: f32) -> f32 {
        let y0 = c.b0 * x0 + c.b1 * self.x1 + c.b2 * self.x2
               - c.a1 * self.y1 - c.a2 * self.y2;
        self.x2 = self.x1;
        self.x1 = x0;
        self.y2 = self.y1;
        self.y1 = y0;
        y0
    }
}

pub const CENTER_FREQS: [f32; 30] = [
    20.0, 25.0, 31.5, 40.0, 50.0, 63.0, 80.0, 100.0, 125.0, 160.0,
    200.0, 250.0, 315.0, 400.0, 500.0, 630.0, 800.0, 1000.0, 1250.0, 1600.0,
    2000.0, 2500.0, 3150.0, 4000.0, 5000.0, 6300.0, 8000.0, 10000.0, 12500.0, 16000.0,
];

const BANDWIDTH_OCTAVES: f32 = 1.0 / 3.0;

pub fn peaking_coeffs(sample_rate: f32, freq: f32, gain_db: f32, bw_oct: f32) -> BiquadCoeffs {
    let a = 10f32.powf(gain_db / 40.0);
    let w0 = 2.0 * std::f32::consts::PI * (freq / sample_rate).min(0.499);
    let sin_w0 = w0.sin();
    let cos_w0 = w0.cos();
    let alpha = sin_w0 * ((std::f32::consts::LN_2 / 2.0 * bw_oct * w0 / sin_w0).sinh());
    let b0 = 1.0 + alpha * a;
    let b1 = -2.0 * cos_w0;
    let b2 = 1.0 - alpha * a;
    let a0 = 1.0 + alpha / a;
    let a1 = -2.0 * cos_w0;
    let a2 = 1.0 - alpha / a;
    BiquadCoeffs { b0: b0 / a0, b1: b1 / a0, b2: b2 / a0, a1: a1 / a0, a2: a2 / a0 }
}

pub struct Eq {
    coeffs: Vec<BiquadCoeffs>,
    states: Vec<BiquadState>,
    active: Vec<usize>,
}

impl Eq {
    pub fn new() -> Self {
        let n = CENTER_FREQS.len();
        Self {
            coeffs: vec![BiquadCoeffs::BYPASS; n],
            states: vec![BiquadState::default(); n],
            active: Vec::with_capacity(n),
        }
    }

    pub fn update(&mut self, sample_rate: f32, gains: &[f32]) {
        self.active.clear();
        let num = gains.len().min(CENTER_FREQS.len());
        for i in 0..num {
            let g = gains[i];
            if g.abs() < 1e-4 || CENTER_FREQS[i] >= sample_rate * 0.5 {
                continue;
            }
            self.coeffs[i] = peaking_coeffs(sample_rate, CENTER_FREQS[i], g, BANDWIDTH_OCTAVES);
            self.active.push(i);
        }
    }

    pub fn reset(&mut self) {
        for s in self.states.iter_mut() {
            *s = BiquadState::default();
        }
    }

    #[inline]
    pub fn process_inplace(&mut self, samples: &mut [f32]) {
        for sample in samples.iter_mut() {
            let mut s = *sample;
            for &i in self.active.iter() {
                s = self.states[i].process(&self.coeffs[i], s);
            }
            *sample = s;
        }
    }
}

impl Default for Eq {
    fn default() -> Self {
        Self::new()
    }
}

#[wasm_bindgen]
extern "C" {
    #[wasm_bindgen(js_namespace = console)]
    fn log(s: &str);
}

#[wasm_bindgen]
pub struct FftHandle {
    fft: Fft,
    mags: Vec<f32>,
}

#[wasm_bindgen]
impl FftHandle {
    #[wasm_bindgen(constructor)]
    pub fn new(n: usize) -> FftHandle {
        let fft = Fft::new(n);
        let mags = vec![0.0f32; n / 2];
        FftHandle { fft, mags }
    }

    #[wasm_bindgen(getter)]
    pub fn size(&self) -> usize {
        self.fft.size()
    }

    pub fn compute_magnitudes(&mut self, samples: &[f32], height: f32) -> Vec<f32> {
        let n = self.fft.size();
        let mut input = vec![0.0f32; n];
        let take = samples.len().min(n);
        input[..take].copy_from_slice(&samples[..take]);
        self.fft.process(&input);
        self.fft.magnitudes_into(&mut self.mags);
        let max = self.mags.iter().cloned().fold(0.0f32, f32::max).max(1e-6);
        let scale = height / max;
        self.mags.iter().map(|m| m * scale).collect()
    }
}

#[wasm_bindgen]
pub struct EqHandle {
    eq: Eq,
    sample_rate: f32,
}

#[wasm_bindgen]
impl EqHandle {
    #[wasm_bindgen(constructor)]
    pub fn new(sample_rate: f32) -> EqHandle {
        EqHandle { eq: Eq::new(), sample_rate }
    }

    pub fn update_gains(&mut self, gains: &[f32]) {
        self.eq.update(self.sample_rate, gains);
    }

    pub fn reset(&mut self) {
        self.eq.reset();
    }

    pub fn process(&mut self, mut samples: Vec<f32>) -> Vec<f32> {
        self.eq.process_inplace(&mut samples);
        samples
    }
}

#[wasm_bindgen]
pub fn log_info(s: &str) {
    log(s);
}
