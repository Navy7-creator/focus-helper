const NOISE_TYPES = new Set(["white", "pink", "brown", "grey", "blue", "violet"]);
const DEFAULT_VOLUME = 0.2;
const NOISE_BUFFER_SECONDS = 4;

function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

function normalize(samples, peak = 0.85) {
  let maximum = 0;
  for (const sample of samples) maximum = Math.max(maximum, Math.abs(sample));
  if (maximum === 0) return samples;
  const scale = peak / maximum;
  for (let index = 0; index < samples.length; index += 1) samples[index] *= scale;
  return samples;
}

export function createNoiseBuffer(type, seconds = NOISE_BUFFER_SECONDS, sampleRate = 44100) {
  if (!NOISE_TYPES.has(type)) throw new TypeError(`Unsupported noise type: ${type}`);
  if (!Number.isFinite(seconds) || seconds <= 0) throw new RangeError("Noise buffer duration must be positive.");
  if (!Number.isFinite(sampleRate) || sampleRate <= 0) throw new RangeError("Sample rate must be positive.");

  const samples = new Float32Array(Math.max(1, Math.floor(sampleRate * seconds)));
  let lastWhite = 0;
  let lastOut = 0;
  let lastBlue = 0;
  let low = 0;
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;

  for (let index = 0; index < samples.length; index += 1) {
    const white = Math.random() * 2 - 1;
    if (type === "white") {
      samples[index] = white;
    } else if (type === "pink") {
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      b6 = white * 0.115926;
      samples[index] = pink;
    } else if (type === "brown") {
      lastOut = (lastOut + 0.02 * white) / 1.02;
      samples[index] = lastOut;
    } else if (type === "grey") {
      low = low * 0.94 + white * 0.06;
      samples[index] = white * 0.75 + low * 0.25;
    } else if (type === "blue") {
      samples[index] = (white - lastWhite) / 2;
      lastWhite = white;
    } else {
      const blue = (white - lastWhite) / 2;
      samples[index] = (blue - lastBlue) / 2;
      lastWhite = white;
      lastBlue = blue;
    }
  }

  if (type !== "white") normalize(samples);
  return samples;
}

function audioContextClass() {
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) throw new Error("Web Audio is not supported by this browser.");
  return AudioContextConstructor;
}

export class NoiseEngine {
  constructor() {
    this.context = null;
    this.filter = null;
    this.gain = null;
    this.noiseSource = null;
    this.trackAudio = null;
    this.trackSource = null;
    this.volume = DEFAULT_VOLUME;
    this.lowpassHz = 18000;
    this.stopVersion = 0;
    this.colorRequest = 0;
    this.trackRequest = 0;
  }

  get isPlaying() {
    return Boolean(this.noiseSource || (this.trackAudio && !this.trackAudio.paused));
  }

  get audioContext() {
    return this.context;
  }

  _ensureGraph() {
    if (this.context && this.context.state !== "closed") return this.context;

    const AudioContextConstructor = audioContextClass();
    this.context = new AudioContextConstructor();
    this.filter = this.context.createBiquadFilter();
    this.filter.type = "lowpass";
    this.filter.frequency.value = this.lowpassHz;
    this.filter.Q.value = 0.0001;
    this.gain = this.context.createGain();
    this.gain.gain.value = 0;
    this.filter.connect(this.gain);
    this.gain.connect(this.context.destination);

    return this.context;
  }

  _resumeContext(context) {
    return context.state === "running" ? Promise.resolve() : context.resume();
  }

  setLowpassHz(lowpassHz) {
    if (lowpassHz !== null && (!Number.isFinite(lowpassHz) || lowpassHz <= 0)) {
      throw new RangeError("Low-pass frequency must be positive.");
    }
    this.lowpassHz = lowpassHz === null ? 20000 : clamp(lowpassHz, 20, 20000);
    if (this.filter && this.context) {
      this.filter.frequency.setTargetAtTime(this.lowpassHz, this.context.currentTime, 0.04);
    }
  }

  setVolume(volume) {
    if (!Number.isFinite(volume)) throw new TypeError("Volume must be a finite number.");
    this.volume = clamp(volume, 0, 1);
    if (this.gain && this.context) {
      this.gain.gain.setTargetAtTime(this.volume, this.context.currentTime, 0.04);
    }
  }

  async playColor(type, { volume = this.volume, lowpassHz = this.lowpassHz } = {}) {
    if (!NOISE_TYPES.has(type)) throw new TypeError(`Unsupported noise type: ${type}`);
    const context = this._ensureGraph();
    this.setVolume(volume);
    this.setLowpassHz(lowpassHz);
    const stopVersion = this.stopVersion;
    const colorRequest = ++this.colorRequest;
    await this._resumeContext(context);
    if (stopVersion !== this.stopVersion || colorRequest !== this.colorRequest) return;

    const buffer = context.createBuffer(
      1,
      Math.floor(context.sampleRate * NOISE_BUFFER_SECONDS),
      context.sampleRate,
    );
    buffer.getChannelData(0).set(createNoiseBuffer(type, NOISE_BUFFER_SECONDS, context.sampleRate));
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(this.filter);
    source.onended = () => {
      source.disconnect();
      if (this.noiseSource === source) this.noiseSource = null;
    };
    source.start();

    const previousSource = this.noiseSource;
    this.noiseSource = source;
    if (previousSource) this._stopNoiseSource(previousSource);
  }

  async playTrack(url, { volume = this.volume } = {}) {
    if (typeof url !== "string" || !url.trim()) throw new TypeError("A track URL is required.");
    const context = this._ensureGraph();
    this.setVolume(volume);
    const stopVersion = this.stopVersion;
    const trackRequest = ++this.trackRequest;
    if (!this.trackAudio) {
      this.trackAudio = new Audio(url);
      this.trackAudio.loop = true;
      this.trackAudio.preload = "none";
      this.trackAudio.volume = 0.25;
      this.trackSource = context.createMediaElementSource(this.trackAudio);
      this.trackSource.connect(this.gain);
    } else if (this.trackAudio.src !== new URL(url, window.location.href).href) {
      this.trackAudio.pause();
      this.trackAudio.src = url;
      this.trackAudio.load();
    }

    const resumePromise = this._resumeContext(context);
    const playPromise = this.trackAudio.play();
    try {
      await Promise.all([resumePromise, playPromise]);
    } catch (error) {
      if (stopVersion !== this.stopVersion || trackRequest !== this.trackRequest) return;
      this.trackAudio.pause();
      throw error;
    }
    if (stopVersion !== this.stopVersion || trackRequest !== this.trackRequest) {
      this.trackAudio.pause();
    }
  }

  async resume() {
    if (!this.context || this.context.state === "closed") return;
    await this._resumeContext(this.context);
  }

  _stopNoiseSource(source) {
    try {
      source.stop();
    } catch (error) {
      if (error.name !== "InvalidStateError") throw error;
    }
    source.disconnect();
  }

  stopAll() {
    this.stopVersion += 1;
    this.colorRequest += 1;
    this.trackRequest += 1;
    if (this.gain && this.context) {
      this.gain.gain.cancelScheduledValues(this.context.currentTime);
      this.gain.gain.setTargetAtTime(0, this.context.currentTime, 0.01);
    }
    if (this.noiseSource) {
      const source = this.noiseSource;
      this.noiseSource = null;
      this._stopNoiseSource(source);
    }
    if (this.trackAudio) this.trackAudio.pause();
  }

  destroy() {
    this.stopAll();
    if (this.trackSource) this.trackSource.disconnect();

    const context = this.context;
    this.context = null;
    this.filter = null;
    this.gain = null;
    this.noiseSource = null;
    this.trackAudio = null;
    this.trackSource = null;

    if (context && context.state !== "closed") {
      void context.close().catch((error) => {
        console.warn("Audio context could not be closed cleanly.", error);
      });
    }
  }
}
