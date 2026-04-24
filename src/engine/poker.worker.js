/**
 * 德州扑克计算 Web Worker
 * 所有蒙特卡罗模拟和 Outs 计算均在此后台线程执行
 * 通过 postMessage 与主线程通信，绝不阻塞 UI
 */

import { evaluate7, evaluateHand, getHandTypeName } from './evaluator.js';
import { DECK_SIZE, getRank, getSuit, SCORE_BASE } from './constants.js';

// ── Fisher-Yates 部分洗牌（仅洗前 n 张，性能优化）──
function partialShuffle(arr, n) {
  const len = arr.length;
  for (let i = 0; i < n && i < len; i++) {
    const j = i + Math.floor(Math.random() * (len - i));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
}

// ── 构建剩余牌堆 ──
function buildRemainingDeck(usedCards) {
  const deck = [];
  for (let i = 0; i < DECK_SIZE; i++) {
    if (!usedCards.has(i)) deck.push(i);
  }
  return deck;
}

/**
 * 蒙特卡罗模拟计算各玩家胜率
 */
function monteCarloSimulation(playerHands, communityCards, numPlayers, numSimulations) {
  // 收集已知牌
  const usedCards = new Set();
  const activeHands = playerHands.slice(0, numPlayers);

  for (let p = 0; p < numPlayers; p++) {
    if (activeHands[p][0] !== null) usedCards.add(activeHands[p][0]);
    if (activeHands[p][1] !== null) usedCards.add(activeHands[p][1]);
  }
  communityCards.forEach(c => { if (c !== null) usedCards.add(c); });

  const deck = buildRemainingDeck(usedCards);

  // 计算每次模拟需要抽取的牌数
  let cardsNeeded = 0;
  // 未知的底牌
  const unknownHoles = [];
  for (let p = 0; p < numPlayers; p++) {
    if (activeHands[p][0] === null) { unknownHoles.push({ p, idx: 0 }); cardsNeeded++; }
    if (activeHands[p][1] === null) { unknownHoles.push({ p, idx: 1 }); cardsNeeded++; }
  }
  // 未知的公共牌
  const knownCommunity = communityCards.filter(c => c !== null);
  const communityNeeded = 5 - knownCommunity.length;
  cardsNeeded += communityNeeded;

  // 统计
  const wins = new Float64Array(numPlayers);
  const ties = new Float64Array(numPlayers);

  // 进度上报间隔
  const progressInterval = Math.max(1, Math.floor(numSimulations / 20));

  for (let sim = 0; sim < numSimulations; sim++) {
    // 部分洗牌，只需要抽 cardsNeeded 张
    partialShuffle(deck, cardsNeeded);

    let deckIdx = 0;

    // 填充未知底牌
    const simHands = activeHands.map(h => [h[0], h[1]]);
    for (const { p, idx } of unknownHoles) {
      simHands[p][idx] = deck[deckIdx++];
    }

    // 填充公共牌
    const simCommunity = [...knownCommunity];
    for (let i = 0; i < communityNeeded; i++) {
      simCommunity.push(deck[deckIdx++]);
    }

    // 评估各家牌力
    let maxScore = -1;
    const scores = new Array(numPlayers);
    for (let p = 0; p < numPlayers; p++) {
      const allCards = [...simHands[p], ...simCommunity];
      scores[p] = evaluate7(allCards);
      if (scores[p] > maxScore) maxScore = scores[p];
    }

    // 统计胜负
    let winnerCount = 0;
    for (let p = 0; p < numPlayers; p++) {
      if (scores[p] === maxScore) winnerCount++;
    }

    if (winnerCount === 1) {
      for (let p = 0; p < numPlayers; p++) {
        if (scores[p] === maxScore) { wins[p]++; break; }
      }
    } else {
      for (let p = 0; p < numPlayers; p++) {
        if (scores[p] === maxScore) ties[p]++;
      }
    }

    // 上报进度
    if ((sim + 1) % progressInterval === 0) {
      self.postMessage({
        type: 'progress',
        payload: { completed: sim + 1, total: numSimulations },
      });
    }
  }

  // 计算结果
  const results = [];
  for (let p = 0; p < numPlayers; p++) {
    results.push({
      win: +(wins[p] / numSimulations * 100).toFixed(2),
      tie: +(ties[p] / numSimulations * 100).toFixed(2),
      equity: +((wins[p] + ties[p] / 2) / numSimulations * 100).toFixed(2),
    });
  }

  return results;
}

/**
 * Outs 计算：在 Flop/Turn 阶段，寻找能让落后玩家反超的牌
 */
function calculateOuts(playerHands, communityCards, numPlayers) {
  const knownCommunity = communityCards.filter(c => c !== null);
  const communityLen = knownCommunity.length;

  // 仅在 Flop(3) 或 Turn(4) 阶段计算
  if (communityLen < 3 || communityLen > 4) return null;

  // 确保所有活跃玩家底牌已知
  const activeHands = playerHands.slice(0, numPlayers);
  for (let p = 0; p < numPlayers; p++) {
    if (activeHands[p][0] === null || activeHands[p][1] === null) return null;
  }

  // 当前牌力评估（用已有公共牌 + 底牌）
  const currentScores = new Array(numPlayers);
  for (let p = 0; p < numPlayers; p++) {
    const allCards = [...activeHands[p], ...knownCommunity];
    currentScores[p] = evaluateHand(allCards);
  }

  // 找当前领先者
  let maxScore = -1;
  for (let p = 0; p < numPlayers; p++) {
    if (currentScores[p] > maxScore) maxScore = currentScores[p];
  }

  const leaders = new Set();
  for (let p = 0; p < numPlayers; p++) {
    if (currentScores[p] === maxScore) leaders.add(p);
  }

  // 构建剩余牌堆
  const usedCards = new Set();
  for (let p = 0; p < numPlayers; p++) {
    usedCards.add(activeHands[p][0]);
    usedCards.add(activeHands[p][1]);
  }
  knownCommunity.forEach(c => usedCards.add(c));

  const remainingDeck = buildRemainingDeck(usedCards);

  // 对每个落后玩家，遍历剩余牌找 outs
  const outsResults = [];

  for (let p = 0; p < numPlayers; p++) {
    if (leaders.has(p)) continue; // 跳过领先者

    const outs = [];
    for (const card of remainingDeck) {
      // 模拟加入下一张公共牌
      const newCommunity = [...knownCommunity, card];
      const newAllCards = [...activeHands[p], ...newCommunity];
      const newScore = evaluateHand(newAllCards);

      // 检查是否反超所有其他玩家
      let beats = true;
      for (let q = 0; q < numPlayers; q++) {
        if (q === p) continue;
        const qCards = [...activeHands[q], ...newCommunity];
        const qScore = evaluateHand(qCards);
        if (qScore >= newScore) { beats = false; break; }
      }

      if (beats) {
        outs.push(card);
      }
    }

    if (outs.length > 0) {
      outsResults.push({
        playerIdx: p,
        cards: outs,
        count: outs.length,
        // 近似赢率（按 outs/remaining 计算）
        probability: +(outs.length / remainingDeck.length * 100).toFixed(1),
      });
    }
  }

  return outsResults;
}

// ── Worker 消息处理 ──
self.onmessage = function (e) {
  const { type, payload } = e.data;

  try {
    switch (type) {
      case 'calculate': {
        const { playerHands, communityCards, numPlayers, numSimulations } = payload;
        const startTime = performance.now();
        const results = monteCarloSimulation(playerHands, communityCards, numPlayers, numSimulations);
        const elapsed = Math.round(performance.now() - startTime);

        // 同时计算 outs
        const outs = calculateOuts(playerHands, communityCards, numPlayers);

        self.postMessage({
          type: 'result',
          payload: { results, outs, elapsed },
        });
        break;
      }

      default:
        self.postMessage({ type: 'error', payload: { message: `未知消息类型: ${type}` } });
    }
  } catch (err) {
    self.postMessage({ type: 'error', payload: { message: err.message } });
  }
};
