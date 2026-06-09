import { useState, useEffect, useRef, useCallback } from 'react';

interface UseTimerOptions {
  initialTime?: number;
  autoStart?: boolean;
  onTick?: (timeLeft: number) => void;
  onComplete?: () => void;
}

interface UseTimerReturn {
  timeLeft: number;
  isRunning: boolean;
  isPaused: boolean;
  start: (time?: number) => void;
  pause: () => void;
  resume: () => void;
  reset: (time?: number) => void;
  stop: () => void;
}

export function useTimer(options: UseTimerOptions = {}): UseTimerReturn {
  const { initialTime = 0, autoStart = false, onTick, onComplete } = options;

  const [timeLeft, setTimeLeft] = useState(initialTime);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef<number | null>(null);
  const initialTimeRef = useRef(initialTime);

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const tick = useCallback(() => {
    setTimeLeft((prev) => {
      const newTime = prev - 1;
      onTick?.(newTime);

      if (newTime <= 0) {
        clearTimer();
        setIsRunning(false);
        setIsPaused(false);
        onComplete?.();
        return 0;
      }

      return newTime;
    });
  }, [onTick, onComplete, clearTimer]);

  const start = useCallback((time?: number) => {
    clearTimer();
    const startTime = time ?? initialTimeRef.current;
    setTimeLeft(startTime);
    setIsRunning(true);
    setIsPaused(false);
  }, [clearTimer]);

  const pause = useCallback(() => {
    if (isRunning && !isPaused) {
      clearTimer();
      setIsPaused(true);
    }
  }, [isRunning, isPaused, clearTimer]);

  const resume = useCallback(() => {
    if (isPaused && timeLeft > 0) {
      setIsPaused(false);
    }
  }, [isPaused, timeLeft]);

  const reset = useCallback((time?: number) => {
    clearTimer();
    const resetTime = time ?? initialTimeRef.current;
    initialTimeRef.current = resetTime;
    setTimeLeft(resetTime);
    setIsRunning(false);
    setIsPaused(false);
  }, [clearTimer]);

  const stop = useCallback(() => {
    clearTimer();
    setIsRunning(false);
    setIsPaused(false);
  }, [clearTimer]);

  useEffect(() => {
    if (isRunning && !isPaused && timeLeft > 0) {
      intervalRef.current = window.setInterval(tick, 1000);
    }
    return clearTimer;
  }, [isRunning, isPaused, timeLeft, tick, clearTimer]);

  useEffect(() => {
    if (autoStart && initialTime > 0) {
      start();
    }
  }, []);

  return {
    timeLeft,
    isRunning,
    isPaused,
    start,
    pause,
    resume,
    reset,
    stop,
  };
}
