/**
 * usePokerWorker - 封装 Web Worker 通信的 React Hook
 * 管理 Worker 生命周期、发送计算请求、接收结果和进度
 */

import { useState, useEffect, useRef, useCallback } from 'react';

export default function usePokerWorker() {
  const workerRef = useRef(null);
  const [results, setResults] = useState(null);
  const [outs, setOuts] = useState(null);
  const [progress, setProgress] = useState(0);
  const [isCalculating, setIsCalculating] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState(null);

  // 初始化 Worker
  useEffect(() => {
    workerRef.current = new Worker(
      new URL('../engine/poker.worker.js', import.meta.url),
      { type: 'module' }
    );

    workerRef.current.onmessage = (e) => {
      const { type, payload } = e.data;

      switch (type) {
        case 'result':
          setResults(payload.results);
          setOuts(payload.outs);
          setElapsed(payload.elapsed);
          setIsCalculating(false);
          setProgress(100);
          break;
        case 'progress':
          setProgress(Math.round(payload.completed / payload.total * 100));
          break;
        case 'error':
          setError(payload.message);
          setIsCalculating(false);
          break;
      }
    };

    workerRef.current.onerror = (err) => {
      setError(err.message);
      setIsCalculating(false);
    };

    return () => {
      workerRef.current?.terminate();
    };
  }, []);

  // 发送计算请求
  const calculate = useCallback((playerHands, communityCards, numPlayers, numSimulations = 10000) => {
    if (!workerRef.current || isCalculating) return;

    setIsCalculating(true);
    setProgress(0);
    setError(null);
    setResults(null);
    setOuts(null);

    workerRef.current.postMessage({
      type: 'calculate',
      payload: { playerHands, communityCards, numPlayers, numSimulations },
    });
  }, [isCalculating]);

  // 重置状态
  const reset = useCallback(() => {
    setResults(null);
    setOuts(null);
    setProgress(0);
    setElapsed(0);
    setError(null);
    setIsCalculating(false);
  }, []);

  return { results, outs, progress, isCalculating, elapsed, error, calculate, reset };
}
