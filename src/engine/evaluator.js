/**
 * 高效 7 张牌牌型评估器
 * 采用位运算 + 频次统计，直接分析 7 张牌，无需枚举 C(7,5)=21 种组合
 * 返回单一数值 score，值越大牌力越强，全序可比
 */

import {
  HAND_HIGH_CARD, HAND_ONE_PAIR, HAND_TWO_PAIR, HAND_THREE_KIND,
  HAND_STRAIGHT, HAND_FLUSH, HAND_FULL_HOUSE, HAND_FOUR_KIND,
  HAND_STRAIGHT_FLUSH, SCORE_BASE, HAND_TYPE_NAMES,
} from './constants.js';

/**
 * 在 13-bit 位掩码中查找最高顺子的顶牌
 * @param {number} bits - 13 位位掩码，bit i 表示 rank i 存在
 * @returns {number} 顺子顶牌 rank，无顺子返回 -1
 */
function findStraightHigh(bits) {
  // 从高到低滑动窗口检测 5 个连续 bit
  for (let high = 12; high >= 4; high--) {
    const mask = 0x1F << (high - 4);
    if ((bits & mask) === mask) return high;
  }
  // 特殊情况：A-2-3-4-5（轮子），A=bit12, 2=bit0, 3=bit1, 4=bit2, 5=bit3
  if ((bits & 0x100F) === 0x100F) return 3; // 5-high
  return -1;
}

/**
 * 评估 7 张牌的最优 5 张牌型
 * @param {number[]} cards - 7 张牌的编号数组 (0-51)
 * @returns {number} 牌力评分（越大越强）
 */
export function evaluate7(cards) {
  // ── 构建频次统计 ──
  const rankCount = new Int8Array(13);
  const suitCount = new Int8Array(4);
  const suitRankBits = new Int32Array(4); // 每种花色的 rank 位掩码
  let rankBits = 0;

  for (let i = 0; i < 7; i++) {
    const rank = cards[i] >> 2;
    const suit = cards[i] & 3;
    rankCount[rank]++;
    suitCount[suit]++;
    suitRankBits[suit] |= (1 << rank);
    rankBits |= (1 << rank);
  }

  // ── 1. 检测同花顺 ──
  let flushSuit = -1;
  for (let s = 0; s < 4; s++) {
    if (suitCount[s] >= 5) { flushSuit = s; break; }
  }

  if (flushSuit >= 0) {
    const sfHigh = findStraightHigh(suitRankBits[flushSuit]);
    if (sfHigh >= 0) {
      return HAND_STRAIGHT_FLUSH * SCORE_BASE + sfHigh;
    }
  }

  // ── 收集四条、三条、对子 ──
  let quadsRank = -1;
  const tripsRanks = [];  // 可能有多个三条（7张牌中最多2组）
  const pairRanks = [];

  for (let r = 12; r >= 0; r--) {
    const c = rankCount[r];
    if (c === 4) quadsRank = r;
    else if (c === 3) tripsRanks.push(r);
    else if (c === 2) pairRanks.push(r);
  }

  // ── 2. 四条 ──
  if (quadsRank >= 0) {
    let kicker = -1;
    for (let r = 12; r >= 0; r--) {
      if (r !== quadsRank && rankCount[r] > 0) { kicker = r; break; }
    }
    return HAND_FOUR_KIND * SCORE_BASE + quadsRank * 13 + kicker;
  }

  // ── 3. 葫芦（满堂红）──
  // 两组三条：高的作三条，低的取两张作对子
  if (tripsRanks.length >= 2) {
    return HAND_FULL_HOUSE * SCORE_BASE + tripsRanks[0] * 13 + tripsRanks[1];
  }
  if (tripsRanks.length === 1 && pairRanks.length >= 1) {
    return HAND_FULL_HOUSE * SCORE_BASE + tripsRanks[0] * 13 + pairRanks[0];
  }

  // ── 4. 同花 ──
  if (flushSuit >= 0) {
    const flushRanks = [];
    for (let r = 12; r >= 0 && flushRanks.length < 5; r--) {
      if (suitRankBits[flushSuit] & (1 << r)) flushRanks.push(r);
    }
    let score = 0;
    for (let i = 0; i < 5; i++) score = score * 13 + flushRanks[i];
    return HAND_FLUSH * SCORE_BASE + score;
  }

  // ── 5. 顺子 ──
  const straightHigh = findStraightHigh(rankBits);
  if (straightHigh >= 0) {
    return HAND_STRAIGHT * SCORE_BASE + straightHigh;
  }

  // ── 6. 三条 ──
  if (tripsRanks.length === 1) {
    const kickers = [];
    for (let r = 12; r >= 0 && kickers.length < 2; r--) {
      if (rankCount[r] > 0 && r !== tripsRanks[0]) kickers.push(r);
    }
    return HAND_THREE_KIND * SCORE_BASE + tripsRanks[0] * 169 + kickers[0] * 13 + kickers[1];
  }

  // ── 7. 两对 ──
  if (pairRanks.length >= 2) {
    let kicker = -1;
    for (let r = 12; r >= 0; r--) {
      if (r !== pairRanks[0] && r !== pairRanks[1] && rankCount[r] > 0) {
        kicker = r; break;
      }
    }
    return HAND_TWO_PAIR * SCORE_BASE + pairRanks[0] * 169 + pairRanks[1] * 13 + kicker;
  }

  // ── 8. 一对 ──
  if (pairRanks.length === 1) {
    const kickers = [];
    for (let r = 12; r >= 0 && kickers.length < 3; r--) {
      if (r !== pairRanks[0] && rankCount[r] > 0) kickers.push(r);
    }
    return HAND_ONE_PAIR * SCORE_BASE + pairRanks[0] * 2197 + kickers[0] * 169 + kickers[1] * 13 + kickers[2];
  }

  // ── 9. 高牌 ──
  const topRanks = [];
  for (let r = 12; r >= 0 && topRanks.length < 5; r--) {
    if (rankCount[r] > 0) topRanks.push(r);
  }
  let score = 0;
  for (let i = 0; i < 5; i++) score = score * 13 + topRanks[i];
  return HAND_HIGH_CARD * SCORE_BASE + score;
}

/**
 * 评估不定数量的牌（5-7 张）
 * @param {number[]} cards - 5~7 张牌
 * @returns {number} 牌力评分
 */
export function evaluateHand(cards) {
  if (cards.length === 7) return evaluate7(cards);
  if (cards.length === 6) {
    // 从 6 张中选最佳 5 张 = 6 种组合
    let best = 0;
    for (let skip = 0; skip < 6; skip++) {
      const hand = [];
      for (let i = 0; i < 6; i++) {
        if (i !== skip) hand.push(cards[i]);
      }
      // 用 evaluate5 逻辑（复用 evaluate7 的前 5 张填充）
      // 为简化，补一张不影响结果的方式：实际上把 5 张牌扩展到 7 张来评估
      // 更高效的做法：直接评估 5 张
      const s = evaluate5(hand);
      if (s > best) best = s;
    }
    return best;
  }
  if (cards.length === 5) return evaluate5(cards);
  return 0;
}

/**
 * 评估 5 张牌
 */
function evaluate5(cards) {
  const rankCount = new Int8Array(13);
  const suitCount = new Int8Array(4);
  let rankBits = 0;

  for (let i = 0; i < 5; i++) {
    const rank = cards[i] >> 2;
    const suit = cards[i] & 3;
    rankCount[rank]++;
    suitCount[suit]++;
    rankBits |= (1 << rank);
  }

  // 同花检测
  let isFlush = false;
  for (let s = 0; s < 4; s++) {
    if (suitCount[s] === 5) { isFlush = true; break; }
  }

  // 顺子检测
  const straightHigh = findStraightHigh(rankBits);
  const isStraight = straightHigh >= 0;

  // 同花顺
  if (isFlush && isStraight) {
    return HAND_STRAIGHT_FLUSH * SCORE_BASE + straightHigh;
  }

  // 频次分析
  let quads = -1;
  const trips = [];
  const pairs = [];

  for (let r = 12; r >= 0; r--) {
    if (rankCount[r] === 4) quads = r;
    else if (rankCount[r] === 3) trips.push(r);
    else if (rankCount[r] === 2) pairs.push(r);
  }

  if (quads >= 0) {
    let k = -1;
    for (let r = 12; r >= 0; r--) {
      if (r !== quads && rankCount[r] > 0) { k = r; break; }
    }
    return HAND_FOUR_KIND * SCORE_BASE + quads * 13 + k;
  }

  if (trips.length === 1 && pairs.length === 1) {
    return HAND_FULL_HOUSE * SCORE_BASE + trips[0] * 13 + pairs[0];
  }

  if (isFlush) {
    const ranks = [];
    for (let r = 12; r >= 0 && ranks.length < 5; r--) {
      if (rankCount[r] > 0) ranks.push(r);
    }
    let sc = 0;
    for (let i = 0; i < 5; i++) sc = sc * 13 + ranks[i];
    return HAND_FLUSH * SCORE_BASE + sc;
  }

  if (isStraight) {
    return HAND_STRAIGHT * SCORE_BASE + straightHigh;
  }

  if (trips.length === 1) {
    const kickers = [];
    for (let r = 12; r >= 0 && kickers.length < 2; r--) {
      if (r !== trips[0] && rankCount[r] > 0) kickers.push(r);
    }
    return HAND_THREE_KIND * SCORE_BASE + trips[0] * 169 + kickers[0] * 13 + kickers[1];
  }

  if (pairs.length >= 2) {
    let k = -1;
    for (let r = 12; r >= 0; r--) {
      if (r !== pairs[0] && r !== pairs[1] && rankCount[r] > 0) { k = r; break; }
    }
    return HAND_TWO_PAIR * SCORE_BASE + pairs[0] * 169 + pairs[1] * 13 + k;
  }

  if (pairs.length === 1) {
    const kickers = [];
    for (let r = 12; r >= 0 && kickers.length < 3; r--) {
      if (r !== pairs[0] && rankCount[r] > 0) kickers.push(r);
    }
    return HAND_ONE_PAIR * SCORE_BASE + pairs[0] * 2197 + kickers[0] * 169 + kickers[1] * 13 + kickers[2];
  }

  const topRanks = [];
  for (let r = 12; r >= 0 && topRanks.length < 5; r--) {
    if (rankCount[r] > 0) topRanks.push(r);
  }
  let sc = 0;
  for (let i = 0; i < 5; i++) sc = sc * 13 + topRanks[i];
  return HAND_HIGH_CARD * SCORE_BASE + sc;
}

/**
 * 获取牌型名称
 */
export function getHandTypeName(score) {
  const type = Math.floor(score / SCORE_BASE);
  return HAND_TYPE_NAMES[type] || '未知';
}
