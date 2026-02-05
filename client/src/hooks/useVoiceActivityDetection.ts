import { useState, useEffect, useRef, useCallback } from 'react';

export interface UseVoiceActivityDetectionOptions {
  onSpeechStart?: () => void;
  onSpeechEnd?: (audioBlob: Blob) => void;
  silenceThreshold?: number; // Tempo de silêncio em ms antes de parar
  volumeThreshold?: number; // Threshold de volume (0-255)
}

export interface UseVoiceActivityDetectionReturn {
  isListening: boolean;
  isSpeaking: boolean;
  volume: number;
  startListening: () => Promise<void>;
  stopListening: () => void;
  error: string | null;
}

export function useVoiceActivityDetection(
  options: UseVoiceActivityDetectionOptions = {}
): UseVoiceActivityDetectionReturn {
  const {
    onSpeechStart,
    onSpeechEnd,
    silenceThreshold = 1500, // 1.5 segundos de silêncio
    volumeThreshold = 30, // Threshold de volume
  } = options;

  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [volume, setVolume] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const startListening = useCallback(async () => {
    try {
      setError(null);
      console.log('[VAD] Iniciando escuta contínua...');

      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 16000,
        },
      });
      streamRef.current = stream;

      // Setup audio context for volume analysis
      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;

      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.8;
      analyserRef.current = analyser;

      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);

      // Setup MediaRecorder
      const mimeType = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : 'audio/mp4';
      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        if (chunksRef.current.length > 0) {
          const blob = new Blob(chunksRef.current, { type: mimeType });
          console.log('[VAD] Áudio capturado:', blob.size, 'bytes');
          onSpeechEnd?.(blob);
          chunksRef.current = [];
        }
      };

      setIsListening(true);
      console.log('[VAD] Escuta ativa - aguardando fala...');

      // Start volume monitoring
      monitorVolume();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to start listening';
      setError(errorMessage);
      console.error('[VAD] Erro:', err);
    }
  }, [onSpeechEnd, silenceThreshold, volumeThreshold]);

  const stopListening = useCallback(() => {
    console.log('[VAD] Parando escuta...');

    // Stop recording if active
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }

    // Stop audio context
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    // Stop stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    // Clear timers
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }

    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    setIsListening(false);
    setIsSpeaking(false);
    setVolume(0);
  }, []);

  const monitorVolume = useCallback(() => {
    if (!analyserRef.current || !isListening) return;

    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(dataArray);

    // Calculate average volume
    const average = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length;
    setVolume(Math.round(average));

    // Detect speech
    const isSpeakingNow = average > volumeThreshold;

    if (isSpeakingNow && !isSpeaking) {
      // Speech started
      console.log('[VAD] Fala detectada! Iniciando gravação...');
      setIsSpeaking(true);
      onSpeechStart?.();

      // Start recording
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'inactive') {
        chunksRef.current = [];
        mediaRecorderRef.current.start();
      }

      // Clear silence timer
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = null;
      }
    } else if (!isSpeakingNow && isSpeaking) {
      // Silence detected - start timer
      if (!silenceTimerRef.current) {
        console.log('[VAD] Silêncio detectado, aguardando...');
        silenceTimerRef.current = setTimeout(() => {
          // Speech ended
          console.log('[VAD] Fim da fala detectado! Parando gravação...');
          setIsSpeaking(false);

          if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop();
          }

          silenceTimerRef.current = null;
        }, silenceThreshold);
      }
    } else if (isSpeakingNow && isSpeaking) {
      // Still speaking - reset silence timer
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = null;
      }
    }

    // Continue monitoring
    animationFrameRef.current = requestAnimationFrame(monitorVolume);
  }, [isListening, isSpeaking, volumeThreshold, silenceThreshold, onSpeechStart]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [stopListening]);

  return {
    isListening,
    isSpeaking,
    volume,
    startListening,
    stopListening,
    error,
  };
}
