/**
 * App.jsx - 德州扑克胜率计算器主组件
 * 管理全局状态：玩家数、底牌、公共牌、选牌面板、计算结果
 */

import React, { useState, useCallback, useMemo } from 'react';
import CommunityCards from './components/CommunityCards';
import PlayerSlot from './components/PlayerSlot';
import CardPicker from './components/CardPicker';
import ResultsPanel from './components/ResultsPanel';
import OutsDisplay from './components/OutsDisplay';
import usePokerWorker from './hooks/usePokerWorker';

const MAX_PLAYERS = 9;
const DEFAULT_PLAYERS = 2;
const DEFAULT_SIMULATIONS = 10000;

export default function App() {
  // ── 核心状态 ──
  const [numPlayers, setNumPlayers] = useState(DEFAULT_PLAYERS);
  const [playerHands, setPlayerHands] = useState(
    () => Array.from({ length: MAX_PLAYERS }, () => [null, null])
  );
  const [communityCards, setCommunityCards] = useState([null, null, null, null, null]);
  const [numSimulations, setNumSimulations] = useState(DEFAULT_SIMULATIONS);

  // 选牌面板状态：{ type: 'player'|'community', playerIdx?, cardIdx }
  const [pickerTarget, setPickerTarget] = useState(null);

  // Web Worker 计算
  const { results, outs, progress, isCalculating, elapsed, error, calculate, reset } = usePokerWorker();

  // ── 已使用的牌集合 ──
  const usedCards = useMemo(() => {
    const used = [];
    for (let p = 0; p < MAX_PLAYERS; p++) {
      if (playerHands[p][0] !== null) used.push(playerHands[p][0]);
      if (playerHands[p][1] !== null) used.push(playerHands[p][1]);
    }
    communityCards.forEach(c => { if (c !== null) used.push(c); });
    return used;
  }, [playerHands, communityCards]);

  // ── 选牌面板标签 ──
  const pickerLabel = useMemo(() => {
    if (!pickerTarget) return '';
    if (pickerTarget.type === 'community') {
      const labels = ['Flop-1', 'Flop-2', 'Flop-3', 'Turn', 'River'];
      return labels[pickerTarget.cardIdx] || '公共牌';
    }
    return `P${pickerTarget.playerIdx + 1} 底牌${pickerTarget.cardIdx + 1}`;
  }, [pickerTarget]);

  // ── 打开选牌面板 ──
  const openPicker = useCallback((type, playerIdx, cardIdx) => {
    setPickerTarget({ type, playerIdx, cardIdx });
  }, []);

  // ── 选中牌 ──
  const handleCardSelect = useCallback((card) => {
    if (!pickerTarget) return;

    if (pickerTarget.type === 'player') {
      setPlayerHands(prev => {
        const next = prev.map(h => [...h]);
        next[pickerTarget.playerIdx][pickerTarget.cardIdx] = card;
        return next;
      });
    } else {
      setCommunityCards(prev => {
        const next = [...prev];
        next[pickerTarget.cardIdx] = card;
        return next;
      });
    }
    setPickerTarget(null);
  }, [pickerTarget]);

  // ── 移除已选牌 ──
  const handleRemoveCard = useCallback(() => {
    if (!pickerTarget) return;

    if (pickerTarget.type === 'player') {
      setPlayerHands(prev => {
        const next = prev.map(h => [...h]);
        next[pickerTarget.playerIdx][pickerTarget.cardIdx] = null;
        return next;
      });
    } else {
      setCommunityCards(prev => {
        const next = [...prev];
        next[pickerTarget.cardIdx] = null;
        return next;
      });
    }
    setPickerTarget(null);
  }, [pickerTarget]);

  // 判断当前选牌位是否已有牌
  const currentSlotHasCard = useMemo(() => {
    if (!pickerTarget) return false;
    if (pickerTarget.type === 'player') {
      return playerHands[pickerTarget.playerIdx][pickerTarget.cardIdx] !== null;
    }
    return communityCards[pickerTarget.cardIdx] !== null;
  }, [pickerTarget, playerHands, communityCards]);

  // ── 计算按钮 ──
  const handleCalculate = useCallback(() => {
    // 至少需要一个玩家有完整底牌
    let hasHand = false;
    for (let p = 0; p < numPlayers; p++) {
      if (playerHands[p][0] !== null && playerHands[p][1] !== null) {
        hasHand = true;
        break;
      }
    }
    if (!hasHand) return;

    calculate(playerHands, communityCards, numPlayers, numSimulations);
  }, [playerHands, communityCards, numPlayers, numSimulations, calculate]);

  // ── 重置 ──
  const handleReset = useCallback(() => {
    setPlayerHands(Array.from({ length: MAX_PLAYERS }, () => [null, null]));
    setCommunityCards([null, null, null, null, null]);
    reset();
  }, [reset]);

  // ── 改变玩家数 ──
  const handlePlayerCountChange = useCallback((n) => {
    setNumPlayers(n);
    reset();
  }, [reset]);

  // 判断计算按钮是否可用
  const canCalculate = useMemo(() => {
    if (isCalculating) return false;
    for (let p = 0; p < numPlayers; p++) {
      if (playerHands[p][0] !== null && playerHands[p][1] !== null) return true;
    }
    return false;
  }, [playerHands, numPlayers, isCalculating]);

  return (
    <div className="min-h-screen p-4 md:p-6 max-w-5xl mx-auto">
      {/* ── 头部 ── */}
      <header className="mb-6">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-poker-accent to-emerald-600 flex items-center justify-center text-poker-bg font-bold text-sm">
            ♠
          </div>
          <h1 className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-poker-accent to-emerald-400 bg-clip-text text-transparent">
            Texas Hold'em Calculator
          </h1>
        </div>
        <p className="text-xs text-gray-500 ml-11">蒙特卡罗模拟胜率 & Outs 计算器</p>
      </header>

      {/* ── 玩家数选择 ── */}
      <div className="glass-panel p-3 mb-4 flex items-center gap-3">
        <span className="text-xs text-gray-400 font-medium shrink-0">在场人数</span>
        <div className="flex gap-1">
          {[2, 3, 4, 5, 6, 7, 8, 9].map(n => (
            <button key={n}
                    onClick={() => handlePlayerCountChange(n)}
                    className={`
                      w-8 h-8 rounded-lg text-xs font-bold transition-all duration-150
                      ${n === numPlayers
                        ? 'bg-poker-accent text-poker-bg scale-110 shadow-lg shadow-poker-accent/30'
                        : 'bg-poker-card text-gray-400 border border-poker-border hover:border-poker-accent/50 hover:text-gray-200'}
                    `}>
              {n}
            </button>
          ))}
        </div>
      </div>

      {/* ── 公共牌 ── */}
      <div className="mb-4">
        <CommunityCards
          cards={communityCards}
          onCardClick={(idx) => openPicker('community', null, idx)}
        />
      </div>

      {/* ── 玩家区域 ── */}
      <div className={`grid gap-3 mb-4 ${
        numPlayers <= 4 ? 'grid-cols-2 md:grid-cols-4' :
        numPlayers <= 6 ? 'grid-cols-2 md:grid-cols-3' :
        'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
      }`}>
        {Array.from({ length: numPlayers }, (_, i) => (
          <PlayerSlot
            key={i}
            playerIdx={i}
            hand={playerHands[i]}
            result={results?.[i]}
            isActive={pickerTarget?.type === 'player' && pickerTarget.playerIdx === i}
            onCardClick={(pIdx, cIdx) => openPicker('player', pIdx, cIdx)}
          />
        ))}
      </div>

      {/* ── 控制栏 ── */}
      <div className="glass-panel p-3 mb-4 flex flex-wrap items-center gap-3">
        <button onClick={handleCalculate}
                disabled={!canCalculate}
                className="btn-primary">
          {isCalculating ? '计算中...' : '⚡ 计算胜率'}
        </button>
        <button onClick={handleReset}
                className="btn-secondary">
          ↺ 重置
        </button>

        <div className="flex items-center gap-2 ml-auto">
          <label className="text-[10px] text-gray-500 font-medium">模拟次数</label>
          <select
            value={numSimulations}
            onChange={e => setNumSimulations(Number(e.target.value))}
            className="bg-poker-card border border-poker-border rounded-lg text-xs text-gray-300 px-2 py-1.5 font-mono focus:outline-none focus:border-poker-accent"
          >
            <option value={5000}>5,000</option>
            <option value={10000}>10,000</option>
            <option value={20000}>20,000</option>
            <option value={50000}>50,000</option>
            <option value={100000}>100,000</option>
          </select>
        </div>
      </div>

      {/* ── 错误提示 ── */}
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-950/30 border border-red-800 text-red-400 text-xs">
          ⚠ {error}
        </div>
      )}

      {/* ── 结果面板 ── */}
      <div className="mb-4">
        <ResultsPanel
          results={results}
          elapsed={elapsed}
          progress={progress}
          isCalculating={isCalculating}
        />
      </div>

      {/* ── Outs 面板 ── */}
      <OutsDisplay outs={outs} />

      {/* ── 选牌面板 ── */}
      {pickerTarget && (
        <CardPicker
          usedCards={usedCards}
          targetLabel={pickerLabel}
          onSelect={handleCardSelect}
          onClose={() => setPickerTarget(null)}
          onRemove={currentSlotHasCard ? handleRemoveCard : null}
        />
      )}
    </div>
  );
}
