/**
 * CommunityCards - 公共牌区域（Flop / Turn / River）
 */

import React from 'react';
import { RANK_NAMES, SUIT_SYMBOLS, getRank, getSuit, isRedSuit } from '../engine/constants';

const LABELS = ['Flop', '', '', 'Turn', 'River'];

function CommunitySlot({ card, onClick, label, index }) {
  if (card === null) {
    return (
      <button onClick={onClick}
              className="card-slot w-16 h-[88px] text-gray-600 group relative"
              title={`选择${label || '公共牌'}`}>
        <span className="text-2xl">?</span>
        {label && (
          <span className="absolute -bottom-5 text-[9px] text-gray-600 font-medium uppercase tracking-widest">
            {label}
          </span>
        )}
      </button>
    );
  }

  const rank = getRank(card);
  const suit = getSuit(card);
  const red = isRedSuit(card);

  return (
    <button onClick={onClick}
            className="card-slot-filled w-16 h-[88px] relative group"
            title="点击更换">
      <span className={`text-xl font-extrabold font-mono ${red ? 'text-red-600' : 'text-gray-800'}`}>
        {RANK_NAMES[rank]}
      </span>
      <span className={`text-base ${red ? 'text-red-500' : 'text-gray-500'}`}>
        {SUIT_SYMBOLS[suit]}
      </span>
      {label && (
        <span className="absolute -bottom-5 text-[9px] text-gray-600 font-medium uppercase tracking-widest">
          {label}
        </span>
      )}
    </button>
  );
}

export default function CommunityCards({ cards, onCardClick }) {
  return (
    <div className="glass-panel p-5 pb-8">
      <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">
        公共牌 Community Cards
      </h2>

      <div className="flex items-center justify-center gap-2">
        {/* Flop: 3张 */}
        {[0, 1, 2].map(i => (
          <CommunitySlot
            key={i}
            card={cards[i]}
            index={i}
            label={i === 0 ? 'Flop' : ''}
            onClick={() => onCardClick(i)}
          />
        ))}

        {/* 分隔线 */}
        <div className="w-px h-16 bg-poker-border mx-1" />

        {/* Turn */}
        <CommunitySlot
          card={cards[3]}
          index={3}
          label="Turn"
          onClick={() => onCardClick(3)}
        />

        <div className="w-px h-16 bg-poker-border mx-1" />

        {/* River */}
        <CommunitySlot
          card={cards[4]}
          index={4}
          label="River"
          onClick={() => onCardClick(4)}
        />
      </div>
    </div>
  );
}
