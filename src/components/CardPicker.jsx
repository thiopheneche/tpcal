/**
 * CardPicker - 4×13 网格选牌面板
 * 按花色分行（♠♥♦♣），按点数分列（A-2），已选牌灰色禁用
 */

import React from 'react';
import { RANK_NAMES, SUIT_SYMBOLS, SUIT_COLORS, getRank, getSuit, makeCard } from '../engine/constants';

const RANKS_DISPLAY = [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0]; // A, K, Q, ..., 2
const SUITS_DISPLAY = [0, 1, 2, 3]; // ♠, ♥, ♦, ♣

export default function CardPicker({ usedCards, onSelect, onClose, onRemove, targetLabel }) {
  const usedSet = new Set(usedCards);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in"
         onClick={onClose}>
      <div className="glass-panel p-5 w-[520px] max-w-[95vw] animate-slide-up"
           onClick={e => e.stopPropagation()}>
        {/* 标题栏 */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-300">
            选择卡牌
            {targetLabel && (
              <span className="ml-2 text-poker-accent font-mono text-xs">
                → {targetLabel}
              </span>
            )}
          </h3>
          <div className="flex gap-2">
            {onRemove && (
              <button onClick={onRemove}
                      className="text-xs px-3 py-1 rounded bg-red-900/40 text-red-400 border border-red-800 hover:bg-red-800/60 transition-colors">
                移除
              </button>
            )}
            <button onClick={onClose}
                    className="text-gray-500 hover:text-white transition-colors text-lg leading-none">
              ✕
            </button>
          </div>
        </div>

        {/* 牌面网格 */}
        <div className="space-y-1.5">
          {SUITS_DISPLAY.map(suit => {
            const isRed = SUIT_COLORS[suit] === 'red';
            return (
              <div key={suit} className="flex gap-1 items-center">
                {/* 花色标识 */}
                <span className={`w-5 text-center text-lg ${isRed ? 'text-red-500' : 'text-gray-300'}`}>
                  {SUIT_SYMBOLS[suit]}
                </span>
                {/* 每个点数 */}
                <div className="flex gap-1 flex-1">
                  {RANKS_DISPLAY.map(rank => {
                    const card = makeCard(rank, suit);
                    const isUsed = usedSet.has(card);
                    return (
                      <button
                        key={card}
                        disabled={isUsed}
                        onClick={() => onSelect(card)}
                        className={`
                          flex-1 h-10 rounded text-xs font-bold font-mono
                          transition-all duration-150
                          ${isUsed
                            ? 'bg-gray-800/50 text-gray-600 cursor-not-allowed line-through'
                            : isRed
                              ? 'bg-poker-card hover:bg-red-900/40 text-red-400 hover:text-red-300 border border-poker-border hover:border-red-500/50 hover:scale-110'
                              : 'bg-poker-card hover:bg-slate-700/40 text-gray-200 border border-poker-border hover:border-gray-400/50 hover:scale-110'
                          }
                        `}
                      >
                        {RANK_NAMES[rank]}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
