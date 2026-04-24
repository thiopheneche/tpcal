/**
 * PlayerSlot - 单个玩家卡槽与结果展示
 */

import React from 'react';
import { RANK_NAMES, SUIT_SYMBOLS, getRank, getSuit, isRedSuit } from '../engine/constants';

function CardDisplay({ card, onClick, label }) {
  if (card === null) {
    return (
      <button onClick={onClick}
              className="card-slot text-gray-600 text-xs select-none"
              title={`选择${label}`}>
        <span className="text-lg">?</span>
      </button>
    );
  }

  const rank = getRank(card);
  const suit = getSuit(card);
  const red = isRedSuit(card);

  return (
    <button onClick={onClick}
            className="card-slot-filled select-none"
            title="点击更换">
      <span className={`text-base font-bold font-mono leading-none ${red ? 'text-red-600' : 'text-gray-800'}`}>
        {RANK_NAMES[rank]}
      </span>
      <span className={`text-sm leading-none ${red ? 'text-red-500' : 'text-gray-600'}`}>
        {SUIT_SYMBOLS[suit]}
      </span>
    </button>
  );
}

export default function PlayerSlot({ playerIdx, hand, result, onCardClick, isActive }) {
  return (
    <div className={`
      glass-panel p-3 animate-fade-in
      ${isActive ? 'ring-1 ring-poker-accent/50' : ''}
    `}>
      {/* 玩家标识 */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          Player {playerIdx + 1}
        </span>
        {result && (
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-poker-accent/10 text-poker-accent">
            EQ {result.equity}%
          </span>
        )}
      </div>

      {/* 底牌 */}
      <div className="flex gap-1.5 mb-2">
        <CardDisplay card={hand[0]} label="底牌1"
                     onClick={() => onCardClick(playerIdx, 0)} />
        <CardDisplay card={hand[1]} label="底牌2"
                     onClick={() => onCardClick(playerIdx, 1)} />
      </div>

      {/* 结果 */}
      {result && (
        <div className="space-y-1 animate-slide-up">
          {/* 胜率条 */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-500 w-6">胜</span>
            <div className="flex-1 h-2 bg-poker-bg rounded-full overflow-hidden">
              <div className="equity-bar h-full rounded-full bg-gradient-to-r from-emerald-500 to-poker-accent"
                   style={{ width: `${result.win}%` }} />
            </div>
            <span className="text-[11px] font-mono text-poker-accent w-12 text-right">{result.win}%</span>
          </div>
          {/* 平局条 */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-500 w-6">平</span>
            <div className="flex-1 h-2 bg-poker-bg rounded-full overflow-hidden">
              <div className="equity-bar h-full rounded-full bg-gradient-to-r from-yellow-600 to-poker-gold"
                   style={{ width: `${result.tie}%` }} />
            </div>
            <span className="text-[11px] font-mono text-yellow-400 w-12 text-right">{result.tie}%</span>
          </div>
        </div>
      )}
    </div>
  );
}
