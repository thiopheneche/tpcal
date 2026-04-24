/**
 * OutsDisplay - Outs 展示面板
 * 显示落后玩家的 outs 牌面和概率
 */

import React from 'react';
import { RANK_NAMES, SUIT_SYMBOLS, getRank, getSuit, isRedSuit } from '../engine/constants';

function MiniCard({ card }) {
  const rank = getRank(card);
  const suit = getSuit(card);
  const red = isRedSuit(card);

  return (
    <span className={`
      inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-xs font-bold font-mono
      border transition-transform hover:scale-110
      ${red
        ? 'bg-red-950/40 border-red-800/60 text-red-400'
        : 'bg-slate-800/60 border-slate-600/60 text-gray-200'}
    `}>
      {RANK_NAMES[rank]}
      <span className="text-[10px]">{SUIT_SYMBOLS[suit]}</span>
    </span>
  );
}

export default function OutsDisplay({ outs }) {
  if (!outs || outs.length === 0) return null;

  return (
    <div className="glass-panel p-4 animate-slide-up">
      <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
        Outs 分析
      </h2>

      <div className="space-y-3">
        {outs.map(({ playerIdx, cards, count, probability }) => (
          <div key={playerIdx} className="p-3 rounded-lg bg-poker-bg/50 border border-poker-border/30">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-yellow-400">
                Player {playerIdx + 1}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-gray-400">
                  {count} outs
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-yellow-900/30 text-yellow-400">
                  ≈ {probability}%
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-1">
              {cards.map(card => (
                <MiniCard key={card} card={card} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
