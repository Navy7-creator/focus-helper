/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { NoiseEngine } from "../audio/noiseEngine";

const STORAGE_KEY = "focuskeeper_audio_settings";
const DEFAULT_VOLUME = 0.2;

export const SOUND_PRESETS = {
  brown: { label: "Brown Noise", type: "brown", lowpassHz: 1400 },
  pink: { label: "Pink Noise", type: "pink", lowpassHz: 6500 },
  white: { label: "White Noise", type: "white", lowpassHz: 18000 },
  grey: { label: "Grey Noise", type: "grey", lowpassHz: 9000 },
  blue: { label: "Blue Noise", type: "blue", lowpassHz: 18000 },
  violet: { label: "Violet Noise", type: "violet", lowpassHz: 18000 },
  rain: { label: "Rain", url: "/audio/rain.mp3" },
  cafe: { label: "Cafe", url: "/audio/cafe.mp3" },
  lofi: { label: "Lo-fi", url: "/audio/lofi.mp3" },
};

const AudioStateContext = createContext(null);

function readSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    const activePreset = saved && Object.hasOwn(SOUND_PRESETS, saved.activePreset)
      ? saved.activePreset
      : null;
    const volume = Number(saved?.volume);
    const lowpassHz = Number(saved?.lowpassHz);
    return {
      activePreset,
      volume: Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : DEFAULT_VOLUME,
      lowpassHz: Number.isFinite(lowpassHz) && lowpassHz >= 20
        ? Math.min(20000, lowpassHz)
        : SOUND_PRESETS[activePreset]?.lowpassHz || 18000,
    };
  } catch {
    return { activePreset: null, volume: DEFAULT_VOLUME, lowpassHz: 18000 };
  }
}

export function AudioProvider({ children }) {
  const [engine] = useState(() => new NoiseEngine());
  const [settings, setSettings] = useState(readSettings);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => () => engine.destroy(), [engine]);

  const selectPreset = useCallback(async (id) => {
    const preset = SOUND_PRESETS[id];
    if (!preset) {
      setAudioError(`Unknown sound preset: ${id}`);
      return;
    }

    setAudioError("");
    try {
      if (preset.url) {
        await engine.playTrack(preset.url, { volume: settings.volume });
      } else {
        const lowpassHz = preset.lowpassHz || settings.lowpassHz;
        await engine.playColor(preset.type, { volume: settings.volume, lowpassHz });
        setSettings((current) => ({ ...current, lowpassHz }));
      }
      setSettings((current) => ({ ...current, activePreset: id }));
      setIsPlaying(engine.isPlaying);
    } catch (error) {
      setIsPlaying(engine.isPlaying);
      setAudioError(error.message || "Unable to start background audio.");
    }
  }, [engine, settings.lowpassHz, settings.volume]);

  const setVolume = useCallback((value) => {
    const nextVolume = Number(value);
    if (!Number.isFinite(nextVolume)) return;
    const volume = Math.min(1, Math.max(0, nextVolume));
    engine.setVolume(volume);
    setSettings((current) => ({ ...current, volume }));
  }, [engine]);

  const setLowpassHz = useCallback((value) => {
    const nextFrequency = Number(value);
    if (!Number.isFinite(nextFrequency)) return;
    const lowpassHz = Math.min(20000, Math.max(20, nextFrequency));
    engine.setLowpassHz(lowpassHz);
    setSettings((current) => ({ ...current, lowpassHz }));
  }, [engine]);

  const resumeAudio = useCallback(async () => {
    setAudioError("");
    try {
      await engine.resume();
    } catch (error) {
      setAudioError(error.message || "Unable to resume background audio.");
    }
  }, [engine]);

  const stop = useCallback(() => {
    engine.stopAll();
    setIsPlaying(false);
  }, [engine]);

  const value = useMemo(() => ({
    activePreset: settings.activePreset,
    volume: settings.volume,
    lowpassHz: settings.lowpassHz,
    isPlaying,
    audioError,
    selectPreset,
    setVolume,
    setLowpassHz,
    resumeAudio,
    stop,
  }), [audioError, isPlaying, resumeAudio, selectPreset, setLowpassHz, setVolume, settings, stop]);

  return <AudioStateContext.Provider value={value}>{children}</AudioStateContext.Provider>;
}

export function useAudioContext() {
  const context = useContext(AudioStateContext);
  if (!context) throw new Error("useAudioContext must be used inside an AudioProvider.");
  return context;
}
