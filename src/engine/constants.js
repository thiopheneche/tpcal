/**
 * 扑克牌常量定义
 * 卡牌编码：card = rank * 4 + suit (0-51)
 * rank: 0=2, 1=3, ..., 8=T, 9=J, 10=Q, 11=K, 12=A
 * suit: 0=♠, 1=♥, 2=♦, 3=♣
 */

// 点数名称（显示用）
export const RANK_NAMES = ['2', '3', '4', '5', '6', '7', '8', '9', 'T', 'J', 'Q', 'K', 'A'];

// 花色符号
export const SUIT_SYMBOLS = ['♠', '♥', '♦', '♣'];

// 花色名称
export const SUIT_NAMES = ['spade', 'heart', 'diamond', 'club'];

// 花色颜色类别：0,3 = 黑色  1,2 = 红色
export const SUIT_COLORS = ['black', 'red', 'red', 'black'];

// 牌型名称（中文）
export const HAND_TYPE_NAMES = [
  '高牌', '一对', '两对', '三条',
  '顺子', '同花', '葫芦', '四条', '同花顺',
];

// 牌型常量
export const HAND_HIGH_CARD     = 0;
export const HAND_ONE_PAIR      = 1;
export const HAND_TWO_PAIR      = 2;
export const HAND_THREE_KIND    = 3;
export const HAND_STRAIGHT      = 4;
export const HAND_FLUSH         = 5;
export const HAND_FULL_HOUSE    = 6;
export const HAND_FOUR_KIND     = 7;
export const HAND_STRAIGHT_FLUSH = 8;

// 评分基数（每个牌型之间的间距，> 13^5 = 371293）
export const SCORE_BASE = 400000;

// 总牌数
export const DECK_SIZE = 52;

/**
 * 从卡牌编号获取点数 (0-12)
 */
export function getRank(card) {
  return (card >> 2);
}

/**
 * 从卡牌编号获取花色 (0-3)
 */
export function getSuit(card) {
  return (card & 3);
}

/**
 * 从点数和花色生成卡牌编号
 */
export function makeCard(rank, suit) {
  return (rank << 2) | suit;
}

/**
 * 获取卡牌的显示文本，如 "A♠"
 */
export function cardToString(card) {
  return RANK_NAMES[getRank(card)] + SUIT_SYMBOLS[getSuit(card)];
}

/**
 * 获取卡牌花色是否为红色
 */
export function isRedSuit(card) {
  const s = getSuit(card);
  return s === 1 || s === 2;
}

/**
 * 生成一副完整的 52 张牌
 */
export function createDeck() {
  const deck = new Array(52);
  for (let i = 0; i < 52; i++) deck[i] = i;
  return deck;
}
