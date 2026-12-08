import { useCallback, useEffect, useRef, useState } from 'react';

export interface AudioPlayerState {
  playing: boolean;
  currentTime: number;
  duration: number;
  error: string | null;
}

export function useAudioPlayer(initialVolume = 1, onEnded?: () => void) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const onEndedRef = useRef(onEnded);
  onEndedRef.current = onEnded;

  const [state, setState] = useState<AudioPlayerState>({
    playing: false,
    currentTime: 0,
    duration: 0,
    error: null,
  });

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.volume = initialVolume;
    audioRef.current = audio;

    const handleTimeUpdate = () => {
      setState((prev) => ({
        ...prev,
        currentTime: audio.currentTime || 0,
      }));
    };

    const handleLoadedMetadata = () => {
      setState((prev) => ({
        ...prev,
        duration: Number.isFinite(audio.duration) ? audio.duration : 0,
        error: null,
      }));
    };

    const handlePlay = () => setState((prev) => ({ ...prev, playing: true, error: null }));
    const handlePause = () => setState((prev) => ({ ...prev, playing: false }));
    const handleEnded = () => {
      setState((prev) => ({ ...prev, playing: false, currentTime: 0 }));
      onEndedRef.current?.();
    };
    const handleError = () => {
      setState((prev) => ({
        ...prev,
        playing: false,
        error: 'የድምጽ ፋይሉን መክፈት አልተቻለም።',
      }));
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('durationchange', handleLoadedMetadata);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.pause();
      audio.src = '';
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('durationchange', handleLoadedMetadata);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, []);

  const loadAndPlay = useCallback(async (src: string, volume: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.src = src;
    audio.volume = volume;
    audio.currentTime = 0;
    setState({ playing: false, currentTime: 0, duration: 0, error: null });
    try {
      await audio.play();
    } catch {
      setState((prev) => ({
        ...prev,
        playing: false,
        error: 'የድምጽ ፋይሉን መክፈት አልተቻለም።',
      }));
    }
  }, []);

  const togglePlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !audio.src) return;
    if (audio.paused) {
      try {
        await audio.play();
      } catch {
        setState((prev) => ({ ...prev, playing: false }));
      }
    } else {
      audio.pause();
    }
  }, []);

  const stop = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    setState((prev) => ({ ...prev, playing: false, currentTime: 0 }));
  }, []);

  const seekTo = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = seconds;
    setState((prev) => ({ ...prev, currentTime: seconds }));
  }, []);

  const setVolume = useCallback((v: number) => {
    const audio = audioRef.current;
    if (audio) {
      audio.volume = v;
    }
  }, []);

  return {
    status: state,
    loadAndPlay,
    togglePlay,
    stop,
    seekTo,
    setVolume,
  };
}
