use std::f32::consts::PI;

#[derive(Clone, Copy)]
struct BiquadCoeffs {
    b0: f32, b1: f32, b2: f32, a1: f32, a2: f32,
}

impl BiquadCoeffs {
    const BYPASS: Self = Self { b0: 1.0, b1: 0.0, b2: 0.0, a1: 0.0, a2: 0.0 };
}

#[derive(Clone, Copy, Default)]
struct BiquadState {
    x1: f32, x2: f32, y1: f32, y2: f32,
}

impl BiquadState {
    #[inline(always)]
    fn process(&mut self, c: &BiquadCoeffs, x0: f32) -> f32 {
        let y0 = c.b0 * x0 + c.b1 * self.x1 + c.b2 * self.x2
               - c.a1 * self.y1 - c.a2 * self.y2;
        self.x2 = self.x1;
        self.x1 = x0;
        self.y2 = self.y1;
        self.y1 = y0;
        y0
    }
}

const CENTER_FREQS: [f32; 30] = [
    20.0, 25.0, 31.5, 40.0, 50.0, 63.0, 80.0, 100.0, 125.0, 160.0,
    200.0, 250.0, 315.0, 400.0, 500.0, 630.0, 800.0, 1000.0, 1250.0, 1600.0,
    2000.0, 2500.0, 3150.0, 4000.0, 5000.0, 6300.0, 8000.0, 10000.0, 12500.0, 16000.0,
];

const BANDWIDTH_OCTAVES: f32 = 1.0 / 3.0;
const NUM_BANDS: usize = CENTER_FREQS.len();

fn peaking_coeffs(sample_rate: f32, freq: f32, gain_db: f32, bw_oct: f32) -> BiquadCoeffs {
    let a = 10f32.powf(gain_db / 40.0);
    let w0 = 2.0 * PI * (freq / sample_rate).min(0.499);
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

pub struct DspState {
    sample_rate: f32,
    coeffs: [BiquadCoeffs; NUM_BANDS],
    states: [BiquadState; NUM_BANDS],
    active: [usize; NUM_BANDS],
    active_len: usize,
    buffer: Vec<f32>,
    gains_scratch: [f32; NUM_BANDS],
}

impl DspState {
    fn new(sample_rate: f32, max_block: usize) -> Self {
        Self {
            sample_rate,
            coeffs: [BiquadCoeffs::BYPASS; NUM_BANDS],
            states: [BiquadState::default(); NUM_BANDS],
            active: [0; NUM_BANDS],
            active_len: 0,
            buffer: vec![0.0; max_block],
            gains_scratch: [0.0; NUM_BANDS],
        }
    }

    fn apply_gains(&mut self) {
        self.active_len = 0;
        for i in 0..NUM_BANDS {
            let g = self.gains_scratch[i];
            if g.abs() < 1e-4 || CENTER_FREQS[i] >= self.sample_rate * 0.5 {
                continue;
            }
            self.coeffs[i] = peaking_coeffs(self.sample_rate, CENTER_FREQS[i], g, BANDWIDTH_OCTAVES);
            self.active[self.active_len] = i;
            self.active_len += 1;
        }
    }

    #[inline]
    fn process_inplace(&mut self, len: usize) {
        let len = len.min(self.buffer.len());
        let buf = &mut self.buffer[..len];
        for sample in buf.iter_mut() {
            let mut s = *sample;
            for k in 0..self.active_len {
                let i = self.active[k];
                s = self.states[i].process(&self.coeffs[i], s);
            }
            *sample = s;
        }
    }
}

#[no_mangle]
pub extern "C" fn dsp_create(sample_rate: f32, max_block: usize) -> *mut DspState {
    Box::into_raw(Box::new(DspState::new(sample_rate, max_block)))
}

#[no_mangle]
pub extern "C" fn dsp_destroy(state: *mut DspState) {
    if !state.is_null() {
        unsafe { drop(Box::from_raw(state)); }
    }
}

#[no_mangle]
pub extern "C" fn dsp_buffer_ptr(state: *mut DspState) -> *mut f32 {
    unsafe { (*state).buffer.as_mut_ptr() }
}

#[no_mangle]
pub extern "C" fn dsp_buffer_capacity(state: *mut DspState) -> usize {
    unsafe { (*state).buffer.len() }
}

#[no_mangle]
pub extern "C" fn dsp_gains_ptr(state: *mut DspState) -> *mut f32 {
    unsafe { (*state).gains_scratch.as_mut_ptr() }
}

#[no_mangle]
pub extern "C" fn dsp_gains_len() -> usize {
    NUM_BANDS
}

#[no_mangle]
pub extern "C" fn dsp_apply_gains(state: *mut DspState) {
    unsafe { (*state).apply_gains(); }
}

#[no_mangle]
pub extern "C" fn dsp_reset(state: *mut DspState) {
    let s = unsafe { &mut *state };
    s.active_len = 0;
    for st in s.states.iter_mut() { *st = BiquadState::default(); }
    for b in s.buffer.iter_mut() { *b = 0.0; }
    s.apply_gains();
}

#[no_mangle]
pub extern "C" fn dsp_process(state: *mut DspState, len: usize) {
    unsafe { (*state).process_inplace(len); }
}
