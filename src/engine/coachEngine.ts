import { Chess, type Move } from 'chess.js';
import type { DifficultyConfig, DifficultyLevel, PieceColor, PieceType } from '../types/chess';

export const DIFFICULTY_CONFIGS: Record<DifficultyLevel, DifficultyConfig> = {
  easy: {
    id: 'easy',
    label: 'Modo Fácil',
    subtitle: 'Principiante Curioso',
    elo: 100,
    description:
      'Coach Jorgito juega tranquilo, desarrolla sus piezas con lógica pero pasa por alto algunas tácticas para que practiques capturas y jaques.',
    coachGreeting:
      '¡Hola, mi princesa hermosa! Hoy jugaré tranquilo (~100 ELO) para que practiques con calma.',
  },
  medium: {
    id: 'medium',
    label: 'Modo Intermedio',
    subtitle: 'Club Escolar',
    elo: 300,
    description:
      'Coach Jorgito defiende sus piezas, captura material sin protección y busca el enroque. Ideal cuando ya dominas los movimientos básicos.',
    coachGreeting:
      '¡Vamos con todo, mi cachetoncita hermosa! En ~300 ELO cuidaré mejor mis piezas.',
  },
  hard: {
    id: 'hard',
    label: 'Modo Difícil',
    subtitle: 'Maestro Juvenil',
    elo: 1000,
    description:
      'Coach Jorgito calcula varias jugadas adelante, controla el centro, evita errores tácticos y castiga descuidos.',
    coachGreeting:
      '¡Modo Maestro (~1000 ELO) activado, mi princesa hermosa! Demos una gran partida.',
  },
  grandmaster: {
    id: 'grandmaster',
    label: 'Gran Maestro',
    subtitle: 'Élite Romántica',
    elo: 2000,
    description:
      'Nivel Gran Maestro con repertorio de aperturas, cálculo profundo con tabla de transposiciones, pareja de alfiles y precisión táctica total.',
    coachGreeting:
      '¡Gran Maestro (~2000 ELO) listo, mi novia hermosa! Aunque juegue al máximo, tú mandas en mi corazón.',
  },
};

const PIECE_VALUES: Record<PieceType, number> = {
  p: 100,
  n: 320,
  b: 335,
  r: 500,
  q: 900,
  k: 20000,
};

const PAWN_PST = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [50, 50, 50, 50, 50, 50, 50, 50],
  [10, 10, 20, 30, 30, 20, 10, 10],
  [5, 5, 14, 28, 28, 14, 5, 5],
  [0, 0, 6, 25, 25, 6, 0, 0],
  [5, -5, -8, 0, 0, -8, -5, 5],
  [5, 10, 10, -20, -20, 10, 10, 5],
  [0, 0, 0, 0, 0, 0, 0, 0],
];

const KNIGHT_PST = [
  [-50, -40, -30, -30, -30, -30, -40, -50],
  [-40, -20, 0, 0, 0, 0, -20, -40],
  [-30, 0, 12, 16, 16, 12, 0, -30],
  [-30, 5, 16, 22, 22, 16, 5, -30],
  [-30, 0, 16, 22, 22, 16, 0, -30],
  [-30, 6, 12, 16, 16, 12, 6, -30],
  [-40, -20, 0, 5, 5, 0, -20, -40],
  [-50, -35, -30, -30, -30, -30, -35, -50],
];

const BISHOP_PST = [
  [-20, -10, -10, -10, -10, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 0, 8, 12, 12, 8, 0, -10],
  [-10, 6, 6, 12, 12, 6, 6, -10],
  [-10, 0, 12, 12, 12, 12, 0, -10],
  [-10, 10, 10, 10, 10, 10, 10, -10],
  [-10, 6, 0, 0, 0, 0, 6, -10],
  [-20, -10, -10, -10, -10, -10, -10, -20],
];

const ROOK_PST = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [8, 14, 14, 14, 14, 14, 14, 8],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [-5, 0, 0, 0, 0, 0, 0, -5],
  [0, 0, 4, 10, 10, 4, 0, 0],
];

const QUEEN_PST = [
  [-20, -10, -10, -5, -5, -10, -10, -20],
  [-10, 0, 0, 0, 0, 0, 0, -10],
  [-10, 0, 5, 5, 5, 5, 0, -10],
  [-5, 0, 5, 5, 5, 5, 0, -5],
  [0, 0, 5, 5, 5, 5, 0, -5],
  [-10, 5, 5, 5, 5, 5, 0, -10],
  [-10, 0, 5, 0, 0, 0, 0, -10],
  [-20, -10, -10, -5, -5, -10, -10, -20],
];

const KING_MID_PST = [
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-30, -40, -40, -50, -50, -40, -40, -30],
  [-20, -30, -30, -40, -40, -30, -30, -20],
  [-10, -20, -20, -20, -20, -20, -20, -10],
  [20, 20, 0, 0, 0, 0, 20, 20],
  [20, 30, 12, 0, 0, 12, 30, 20],
];

const KING_END_PST = [
  [-50, -40, -30, -20, -20, -30, -40, -50],
  [-30, -20, -10, 0, 0, -10, -20, -30],
  [-30, -10, 20, 30, 30, 20, -10, -30],
  [-30, -10, 30, 40, 40, 30, -10, -30],
  [-30, -10, 30, 40, 40, 30, -10, -30],
  [-30, -10, 20, 30, 30, 20, -10, -30],
  [-30, -30, 0, 0, 0, 0, -30, -30],
  [-50, -30, -30, -30, -30, -30, -30, -50],
];

function getPstBonus(type: PieceType, color: PieceColor, row: number, col: number, isEndgame: boolean): number {
  const r = color === 'w' ? row : 7 - row;
  switch (type) {
    case 'p':
      return PAWN_PST[r][col];
    case 'n':
      return KNIGHT_PST[r][col];
    case 'b':
      return BISHOP_PST[r][col];
    case 'r':
      return ROOK_PST[r][col];
    case 'q':
      return QUEEN_PST[r][col];
    case 'k':
      return isEndgame ? KING_END_PST[r][col] : KING_MID_PST[r][col];
  }
}

const SEE_ORDER_VALUE: Record<PieceType, number> = {
  p: 100,
  n: 320,
  b: 335,
  r: 500,
  q: 900,
  k: 20000,
};

function getSquareAttackers(
  board: ReturnType<Chess['board']>,
  tr: number,
  tc: number,
  byColor: PieceColor
): PieceType[] {
  const attackers: PieceType[] = [];

  // 1. Pawns (row 0 = rank 8, row 7 = rank 1; white pawns attack upward to r-1, so sit at tr+1)
  const pawnRow = byColor === 'w' ? tr + 1 : tr - 1;
  if (pawnRow >= 0 && pawnRow < 8) {
    if (tc - 1 >= 0) {
      const p = board[pawnRow][tc - 1];
      if (p && p.color === byColor && p.type === 'p') attackers.push('p');
    }
    if (tc + 1 < 8) {
      const p = board[pawnRow][tc + 1];
      if (p && p.color === byColor && p.type === 'p') attackers.push('p');
    }
  }

  // 2. Knights
  const knightOffsets = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1],
  ];
  for (const [dr, dc] of knightOffsets) {
    const r = tr + dr;
    const c = tc + dc;
    if (r >= 0 && r < 8 && c >= 0 && c < 8) {
      const p = board[r][c];
      if (p && p.color === byColor && p.type === 'n') attackers.push('n');
    }
  }

  // 3. Diagonal sliders (Bishop / Queen)
  const diagDirs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  for (const [dr, dc] of diagDirs) {
    let r = tr + dr;
    let c = tc + dc;
    while (r >= 0 && r < 8 && c >= 0 && c < 8) {
      const p = board[r][c];
      if (p) {
        if (p.color === byColor && (p.type === 'b' || p.type === 'q')) {
          attackers.push(p.type);
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // 4. Orthogonal sliders (Rook / Queen)
  const orthoDirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of orthoDirs) {
    let r = tr + dr;
    let c = tc + dc;
    while (r >= 0 && r < 8 && c >= 0 && c < 8) {
      const p = board[r][c];
      if (p) {
        if (p.color === byColor && (p.type === 'r' || p.type === 'q')) {
          attackers.push(p.type);
        }
        break;
      }
      r += dr;
      c += dc;
    }
  }

  // 5. King
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const r = tr + dr;
      const c = tc + dc;
      if (r >= 0 && r < 8 && c >= 0 && c < 8) {
        const p = board[r][c];
        if (p && p.color === byColor && p.type === 'k') attackers.push('k');
      }
    }
  }

  attackers.sort((a, b) => SEE_ORDER_VALUE[a] - SEE_ORDER_VALUE[b]);
  return attackers;
}

function computeStaticExchangeGain(
  board: ReturnType<Chess['board']>,
  tr: number,
  tc: number,
  targetType: PieceType,
  attackerColor: PieceColor
): number {
  const defenderColor: PieceColor = attackerColor === 'w' ? 'b' : 'w';
  const attackers = getSquareAttackers(board, tr, tc, attackerColor);
  if (attackers.length === 0) return 0;

  const defenders = getSquareAttackers(board, tr, tc, defenderColor);
  if (attackers[0] === 'k' && defenders.length > 0) return 0;

  const gains: number[] = [SEE_ORDER_VALUE[targetType]];
  let onSquare: PieceType = attackers[0];
  let aIdx = 1;
  let dIdx = 0;
  let side: 'def' | 'att' = 'def';

  while (true) {
    if (side === 'def') {
      if (dIdx >= defenders.length) break;
      const defPiece = defenders[dIdx++];
      if (defPiece === 'k' && aIdx < attackers.length) break;
      gains.push(SEE_ORDER_VALUE[onSquare] - gains[gains.length - 1]);
      onSquare = defPiece;
      side = 'att';
    } else {
      if (aIdx >= attackers.length) break;
      const attPiece = attackers[aIdx++];
      if (attPiece === 'k' && dIdx < defenders.length) break;
      gains.push(SEE_ORDER_VALUE[onSquare] - gains[gains.length - 1]);
      onSquare = attPiece;
      side = 'def';
    }
  }

  for (let i = gains.length - 1; i > 0; i--) {
    gains[i - 1] = -Math.max(-gains[i - 1], gains[i]);
  }
  return Math.max(0, gains[0]);
}

function getBestLeafCaptureGain(
  board: ReturnType<Chess['board']>,
  sideToMove: PieceColor,
  inCheck: boolean
): number {
  const oppColor: PieceColor = sideToMove === 'w' ? 'b' : 'w';
  let bestGain = 0;
  let kingR = -1;
  let kingC = -1;

  if (inCheck) {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.type === 'k' && p.color === sideToMove) {
          kingR = r;
          kingC = c;
          break;
        }
      }
      if (kingR !== -1) break;
    }
  }

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = board[r][c];
      if (!sq || sq.color !== oppColor || sq.type === 'k') continue;
      // When in check, only a capture of the checking piece resolves check directly
      if (inCheck && kingR !== -1) {
        const dr = Math.abs(r - kingR);
        const dc = Math.abs(c - kingC);
        const couldGiveCheck =
          (sq.type === 'n' && ((dr === 2 && dc === 1) || (dr === 1 && dc === 2))) ||
          ((sq.type === 'b' || sq.type === 'q') && dr === dc) ||
          ((sq.type === 'r' || sq.type === 'q') && (dr === 0 || dc === 0)) ||
          (sq.type === 'p' && dc === 1 && (sideToMove === 'w' ? r === kingR - 1 : r === kingR + 1));
        if (!couldGiveCheck) continue;
      }
      const see = computeStaticExchangeGain(board, r, c, sq.type, sideToMove);
      if (see > bestGain) {
        bestGain = see;
      }
    }
  }

  return bestGain;
}

export function evaluatePosition(chess: Chess, enhanced = false, includeSee = false): number {
  if (chess.isCheckmate()) {
    return chess.turn() === 'w' ? -99999 : 99999;
  }
  if (
    chess.isDraw() ||
    chess.isStalemate() ||
    chess.isThreefoldRepetition() ||
    chess.isInsufficientMaterial()
  ) {
    return 0;
  }

  const board = chess.board();
  let nonKingMaterial = 0;
  let whiteBishops = 0;
  let blackBishops = 0;
  let whiteHasQueen = false;
  let blackHasQueen = false;
  let whiteKingPos: { r: number; c: number } | null = null;
  let blackKingPos: { r: number; c: number } | null = null;
  const whitePawnsPerFile = [0, 0, 0, 0, 0, 0, 0, 0];
  const blackPawnsPerFile = [0, 0, 0, 0, 0, 0, 0, 0];

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = board[r][c];
      if (!sq) continue;
      if (sq.type !== 'k') {
        nonKingMaterial += PIECE_VALUES[sq.type];
      } else {
        if (sq.color === 'w') whiteKingPos = { r, c };
        else blackKingPos = { r, c };
      }
      if (sq.type === 'q') {
        if (sq.color === 'w') whiteHasQueen = true;
        else blackHasQueen = true;
      }
      if (sq.type === 'b') {
        if (sq.color === 'w') whiteBishops++;
        else blackBishops++;
      }
      if (sq.type === 'p') {
        if (sq.color === 'w') whitePawnsPerFile[c]++;
        else blackPawnsPerFile[c]++;
      }
    }
  }
  const isEndgame = nonKingMaterial <= 2600;

  let score = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = board[r][c];
      if (!sq) continue;
      const base = PIECE_VALUES[sq.type];
      const pst = getPstBonus(sq.type, sq.color, r, c, isEndgame);
      let extra = 0;

      if (enhanced) {
        // Rook on open/semi-open file & 7th rank
        if (sq.type === 'r') {
          const ownPawns = sq.color === 'w' ? whitePawnsPerFile[c] : blackPawnsPerFile[c];
          const oppPawns = sq.color === 'w' ? blackPawnsPerFile[c] : whitePawnsPerFile[c];
          if (ownPawns === 0 && oppPawns === 0) extra += 24;
          else if (ownPawns === 0) extra += 13;
          if ((sq.color === 'w' && r === 1) || (sq.color === 'b' && r === 6)) {
            extra += 22;
          }
        }
        // Passed pawn bonus
        if (sq.type === 'p') {
          const oppArr = sq.color === 'w' ? blackPawnsPerFile : whitePawnsPerFile;
          const adjOpp =
            (c > 0 ? oppArr[c - 1] : 0) + oppArr[c] + (c < 7 ? oppArr[c + 1] : 0);
          if (adjOpp === 0) {
            const rankProgress = sq.color === 'w' ? 7 - r : r;
            extra += rankProgress * 10;
          }
        }
      }

      const total = base + pst + extra;
      score += sq.color === 'w' ? total : -total;
    }
  }

  if (enhanced) {
    // Bishop pair bonus
    if (whiteBishops >= 2) score += 35;
    if (blackBishops >= 2) score -= 35;

    // Doubled pawn penalty
    for (let c = 0; c < 8; c++) {
      if (whitePawnsPerFile[c] > 1) score -= 14 * (whitePawnsPerFile[c] - 1);
      if (blackPawnsPerFile[c] > 1) score += 14 * (blackPawnsPerFile[c] - 1);
    }

    // King pawn-shield safety in middlegame when opponent has a Queen
    if (!isEndgame) {
      if (blackHasQueen && whiteKingPos && whiteKingPos.r >= 6) {
        const shieldRow = whiteKingPos.r - 1;
        for (let dc = -1; dc <= 1; dc++) {
          const fc = whiteKingPos.c + dc;
          if (fc >= 0 && fc < 8) {
            const p = board[shieldRow]?.[fc];
            if (p && p.type === 'p' && p.color === 'w') score += 12;
          }
        }
      }
      if (whiteHasQueen && blackKingPos && blackKingPos.r <= 1) {
        const shieldRow = blackKingPos.r + 1;
        for (let dc = -1; dc <= 1; dc++) {
          const fc = blackKingPos.c + dc;
          if (fc >= 0 && fc < 8) {
            const p = board[shieldRow]?.[fc];
            if (p && p.type === 'p' && p.color === 'b') score -= 12;
          }
        }
      }
    }
  }

  const inCheck = chess.inCheck();
  if (inCheck) {
    score += chess.turn() === 'w' ? -25 : 25;
  }

  if (includeSee) {
    const turn = chess.turn();
    const seeGain = getBestLeafCaptureGain(board, turn, inCheck);
    if (seeGain > 0) {
      // Slightly discount (~94%) so deeper actual captures remain preferred over leaving pieces hanging
      const adj = Math.round(seeGain * 0.94);
      score += turn === 'w' ? adj : -adj;
    }
  }

  return score;
}

function getMoveUci(move: Move): string {
  return `${move.from}${move.to}${move.promotion || ''}`;
}

function scoreMoveOrdering(move: Move, ttBestUci?: string): number {
  if (ttBestUci && getMoveUci(move) === ttBestUci) {
    return 100000;
  }
  let score = 0;
  if (move.captured) {
    score += 10 * PIECE_VALUES[move.captured] - PIECE_VALUES[move.piece];
  }
  if (move.promotion) {
    score += PIECE_VALUES[move.promotion];
  }
  if (move.san.includes('+')) {
    score += 45;
  }
  if (move.san === 'O-O' || move.san === 'O-O-O') {
    score += 65;
  }
  const toFile = move.to[0];
  const toRank = move.to[1];
  if ((toFile === 'd' || toFile === 'e') && (toRank === '4' || toRank === '5')) {
    score += 20;
  }
  return score;
}

function orderMoves(moves: Move[], ttBestUci?: string): Move[] {
  return [...moves].sort((a, b) => scoreMoveOrdering(b, ttBestUci) - scoreMoveOrdering(a, ttBestUci));
}

interface SearchContext {
  nodes: number;
  deadline: number;
  aborted: boolean;
  enhanced: boolean;
  useSeeLeaf: boolean;
  tt: Map<
    string,
    { depth: number; score: number; flag: 'exact' | 'lower' | 'upper'; bestUci?: string }
  >;
}

function normalizeFenPosition(fen: string): string {
  return fen.split(' ').slice(0, 4).join(' ');
}

function alphabeta(
  chess: Chess,
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean,
  ctx: SearchContext
): number {
  ctx.nodes++;
  if ((ctx.nodes & 31) === 0 && Date.now() > ctx.deadline) {
    ctx.aborted = true;
    return evaluatePosition(chess, ctx.enhanced, ctx.useSeeLeaf);
  }

  if (chess.isGameOver()) {
    const evalScore = evaluatePosition(chess, ctx.enhanced, false);
    if (chess.isCheckmate()) {
      return evalScore > 0 ? evalScore + depth * 100 : evalScore - depth * 100;
    }
    return evalScore;
  }

  if (depth <= 0) {
    return evaluatePosition(chess, ctx.enhanced, ctx.useSeeLeaf);
  }

  const ttKey = `${normalizeFenPosition(chess.fen())}_${maximizing ? 'w' : 'b'}`;
  const cached = ctx.tt.get(ttKey);
  if (cached && cached.depth >= depth) {
    if (cached.flag === 'exact') return cached.score;
    if (cached.flag === 'lower' && cached.score > alpha) alpha = cached.score;
    else if (cached.flag === 'upper' && cached.score < beta) beta = cached.score;
    if (alpha >= beta) return cached.score;
  }

  const origAlpha = alpha;
  const origBeta = beta;
  const moves = orderMoves(chess.moves({ verbose: true }), cached?.bestUci);
  let bestVal: number;
  let bestUci: string | undefined;

  if (maximizing) {
    bestVal = -Infinity;
    for (const move of moves) {
      chess.move(move);
      const ev = alphabeta(chess, depth - 1, alpha, beta, false, ctx);
      chess.undo();
      if (ctx.aborted) {
        return bestVal === -Infinity ? evaluatePosition(chess, ctx.enhanced, ctx.useSeeLeaf) : bestVal;
      }
      if (ev > bestVal) {
        bestVal = ev;
        bestUci = getMoveUci(move);
      }
      if (ev > alpha) alpha = ev;
      if (beta <= alpha) break;
    }
  } else {
    bestVal = Infinity;
    for (const move of moves) {
      chess.move(move);
      const ev = alphabeta(chess, depth - 1, alpha, beta, true, ctx);
      chess.undo();
      if (ctx.aborted) {
        return bestVal === Infinity ? evaluatePosition(chess, ctx.enhanced, ctx.useSeeLeaf) : bestVal;
      }
      if (ev < bestVal) {
        bestVal = ev;
        bestUci = getMoveUci(move);
      }
      if (ev < beta) beta = ev;
      if (beta <= alpha) break;
    }
  }

  if (!ctx.aborted && ctx.tt.size < 16000) {
    let flag: 'exact' | 'lower' | 'upper' = 'exact';
    if (bestVal <= origAlpha) flag = 'upper';
    else if (bestVal >= origBeta) flag = 'lower';
    ctx.tt.set(ttKey, { depth, score: bestVal, flag, bestUci });
  }

  return bestVal;
}

function getAntiSenselessPenalty(
  chess: Chess,
  move: Move,
  coachColor: PieceColor,
  recentPositions: string[],
  lastCoachMove?: { from: string; to: string; piece: PieceType }
): number {
  let penalty = 0;

  const resultFen = normalizeFenPosition(chess.fen());
  const occurrences = recentPositions.filter((p) => p === resultFen).length;
  if (occurrences > 0 && !move.captured) {
    penalty += 480 * occurrences;
  }

  if (
    lastCoachMove &&
    lastCoachMove.piece === move.piece &&
    lastCoachMove.to === move.from &&
    lastCoachMove.from === move.to &&
    !move.captured &&
    !move.san.includes('+')
  ) {
    penalty += 260;
  }

  const moveNumber = chess.moveNumber();
  const backRank = coachColor === 'w' ? '1' : '8';
  if (
    move.piece === 'r' &&
    moveNumber <= 12 &&
    !move.captured &&
    move.from[1] === backRank &&
    move.to[1] === backRank &&
    move.san !== 'O-O' &&
    move.san !== 'O-O-O'
  ) {
    penalty += 110;
  }

  if (move.piece === 'q' && moveNumber <= 5 && !move.captured && !move.san.includes('+')) {
    penalty += 45;
  }

  return penalty;
}

// Grandmaster classical opening book (by position FEN without halfmove/fullmove clocks)
const GM_OPENING_BOOK: Record<string, string[]> = {
  'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -': ['e4', 'd4', 'c4'],
  'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3': ['e5', 'c5', 'e6'],
  'rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq d3': ['d5', 'Nf6'],
  'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6': ['Nf3'],
  'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq -': ['Nc6'],
  'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq -': ['Bb5', 'Bc4'],
  'r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq -': ['a6', 'Nf6'],
  'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq -': ['Bc5', 'Nf6'],
  'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq c6': ['Nf3'],
  'rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq d6': ['c4'],
  'rnbqkbnr/ppp1pppp/8/3p4/2PP4/8/PP2PPPP/RNBQKBNR b KQkq c3': ['e6', 'c6'],
};

function scoreMovesAtDepth(
  fen: string,
  depthAfterMove: number,
  useSeeLeaf: boolean,
  recentNormalized: string[],
  lastCoachMove: { from: string; to: string; piece: PieceType } | undefined,
  deadline: number,
  enhanced = false,
  preferredMoves?: Move[]
): { results: Array<{ move: Move; score: number; isMate: boolean }>; aborted: boolean } {
  const chess = new Chess(fen);
  const coachColor = chess.turn();
  const maximizing = coachColor === 'w';
  const legalMoves =
    preferredMoves && preferredMoves.length > 0
      ? preferredMoves
      : orderMoves(chess.moves({ verbose: true }));
  const ctx: SearchContext = {
    nodes: 0,
    deadline,
    aborted: false,
    enhanced,
    useSeeLeaf,
    tt: new Map(),
  };
  const results: Array<{ move: Move; score: number; isMate: boolean }> = [];

  for (const move of legalMoves) {
    chess.move(move);
    const isMate = chess.isCheckmate();

    let rawScore: number;
    if (isMate) {
      rawScore = maximizing ? 99999 : -99999;
    } else if (depthAfterMove <= 0) {
      rawScore = evaluatePosition(chess, enhanced, useSeeLeaf);
    } else {
      rawScore = alphabeta(chess, depthAfterMove, -Infinity, Infinity, !maximizing, ctx);
    }

    let coachScore = maximizing ? rawScore : -rawScore;
    coachScore -= getAntiSenselessPenalty(chess, move, coachColor, recentNormalized, lastCoachMove);

    // Gentle opening tie-breakers (kept well under pawn value so tactics are never overridden)
    if (chess.moveNumber() <= 8) {
      if ((move.piece === 'n' || move.piece === 'b') && (move.from[1] === '1' || move.from[1] === '8')) {
        coachScore += 18;
      }
      if (move.piece === 'p' && (move.to === 'e4' || move.to === 'd4' || move.to === 'e5' || move.to === 'd5')) {
        coachScore += 20;
      }
      if (move.san === 'O-O' || move.san === 'O-O-O') {
        coachScore += 28;
      }
    }

    chess.undo();
    results.push({ move, score: coachScore, isMate });

    if (ctx.aborted) {
      return { results, aborted: true };
    }
  }

  results.sort((a, b) => b.score - a.score);
  return { results, aborted: false };
}

/**
 * Selects a calibrated move for Coach Jorgito (~100, ~300, ~1000, or ~2000 ELO)
 * without horizon-effect blunders or unsound sacrifices in Hard / Grandmaster.
 */
export function selectCoachMove(
  fen: string,
  difficulty: DifficultyLevel,
  recentFens: string[] = [],
  lastCoachMove?: { from: string; to: string; piece: PieceType }
): Move | null {
  const chess = new Chess(fen);
  const legalMoves = chess.moves({ verbose: true });
  if (legalMoves.length === 0) return null;
  if (legalMoves.length === 1) return legalMoves[0];

  // Grandmaster Opening Book lookup
  if (difficulty === 'grandmaster') {
    const key = normalizeFenPosition(fen);
    const bookSans = GM_OPENING_BOOK[key];
    if (bookSans && bookSans.length > 0) {
      const pickSan = bookSans[Math.floor(Math.random() * bookSans.length)];
      const bookMove = legalMoves.find((m) => m.san === pickSan);
      if (bookMove) return bookMove;
    }
  }

  const recentNormalized = recentFens.map(normalizeFenPosition);
  const now = Date.now();
  const isStrong = difficulty === 'hard' || difficulty === 'grandmaster';

  // Fast, COMPLETE 1-ply + SEE baseline (~10ms, never aborts so ALL legalMoves are ranked!)
  const baseSearch = scoreMovesAtDepth(
    fen,
    0,
    difficulty !== 'easy',
    recentNormalized,
    lastCoachMove,
    now + 2000,
    isStrong
  );
  let bestList = baseSearch.results;

  if (difficulty === 'medium') {
    const medSearch = scoreMovesAtDepth(
      fen,
      1,
      true,
      recentNormalized,
      lastCoachMove,
      Date.now() + 120,
      false,
      bestList.map((r) => r.move)
    );
    if (!medSearch.aborted && medSearch.results.length > 0) {
      bestList = medSearch.results;
    }

    if (bestList[0].isMate) return bestList[0].move;
    const roll = Math.random();
    if (roll < 0.72 || bestList.length === 1) {
      return bestList[0].move;
    }
    const pool = bestList
      .slice(0, Math.min(3, bestList.length))
      .filter((m) => m.score > bestList[0].score - 160);
    return (pool[Math.floor(Math.random() * pool.length)] || bestList[0]).move;
  }

  if (difficulty === 'hard') {
    const d2Search = scoreMovesAtDepth(
      fen,
      1,
      true,
      recentNormalized,
      lastCoachMove,
      Date.now() + 180,
      true,
      bestList.map((r) => r.move)
    );
    if (!d2Search.aborted && d2Search.results.length > 0) {
      bestList = d2Search.results;
    }

    if (!bestList[0].isMate) {
      const d3Search = scoreMovesAtDepth(
        fen,
        2,
        true,
        recentNormalized,
        lastCoachMove,
        Date.now() + 240,
        true,
        bestList.map((r) => r.move)
      );
      if (!d3Search.aborted && d3Search.results.length > 0) {
        bestList = d3Search.results;
      }
    }

    const topScore = bestList[0].score;
    const nearBest = bestList.filter((item) => item.score >= topScore - 5);
    return nearBest[Math.floor(Math.random() * nearBest.length)].move;
  }

  if (difficulty === 'grandmaster') {
    // ~2000 ELO: enhanced eval + SEE leaves + TT + iterative deepening up to 4 plies
    const d2Search = scoreMovesAtDepth(
      fen,
      1,
      true,
      recentNormalized,
      lastCoachMove,
      Date.now() + 190,
      true,
      bestList.map((r) => r.move)
    );
    if (!d2Search.aborted && d2Search.results.length > 0) {
      bestList = d2Search.results;
    }

    if (!bestList[0].isMate) {
      const d3Search = scoreMovesAtDepth(
        fen,
        2,
        true,
        recentNormalized,
        lastCoachMove,
        Date.now() + 280,
        true,
        bestList.map((r) => r.move)
      );
      if (!d3Search.aborted && d3Search.results.length > 0) {
        bestList = d3Search.results;
      }
    }

    if (!bestList[0].isMate && bestList.length <= 24) {
      const d4Search = scoreMovesAtDepth(
        fen,
        3,
        true,
        recentNormalized,
        lastCoachMove,
        Date.now() + 240,
        true,
        bestList.map((r) => r.move)
      );
      if (!d4Search.aborted && d4Search.results.length > 0) {
        bestList = d4Search.results;
      }
    }

    return bestList[0].move;
  }

  // ~100 ELO ('easy'):
  if (bestList[0].isMate && Math.random() < 0.65) {
    return bestList[0].move;
  }

  const nonLooping = bestList.filter((item) => item.score > -250);
  const candidates = nonLooping.length > 0 ? nonLooping : bestList;

  if (Math.random() < 0.45) {
    return candidates[0].move;
  }
  const poolSize = Math.min(5, candidates.length);
  const weightedPool = candidates.slice(0, poolSize);
  return weightedPool[Math.floor(Math.random() * weightedPool.length)].move;
}

export interface CoachHint {
  from: string;
  to: string;
  san: string;
  explanation: string;
}

const PIECE_ES_LOWER: Record<PieceType, string> = {
  p: 'peón',
  n: 'caballo',
  b: 'alfil',
  r: 'torre',
  q: 'dama',
  k: 'rey',
};

export function getCoachHint(fen: string): CoachHint | null {
  const chess = new Chess(fen);
  const legalMoves = chess.moves({ verbose: true });
  if (legalMoves.length === 0) return null;

  const base = scoreMovesAtDepth(fen, 0, true, [], undefined, Date.now() + 500, true);
  const search = scoreMovesAtDepth(
    fen,
    1,
    true,
    [],
    undefined,
    Date.now() + 180,
    true,
    base.results.map((r) => r.move)
  );
  const bestMove =
    (!search.aborted && search.results[0]?.move) || base.results[0]?.move || legalMoves[0];
  const pieceName = PIECE_ES_LOWER[bestMove.piece];

  let explanation: string;
  if (bestMove.san.includes('#')) {
    explanation = pickFreshMessage([
      `¡Tienes jaque mate en una jugada! Mueve tu ${pieceName} a ${bestMove.to} (${bestMove.san}).`,
      `¡Remate perfecto! Juega ${bestMove.san} con tu ${pieceName} en ${bestMove.to} y es mate.`,
    ]);
  } else if (bestMove.san === 'O-O' || bestMove.san === 'O-O-O') {
    explanation = pickFreshMessage([
      `¡Es un gran momento para enrocar (${bestMove.san})! Pondrás tu Rey a salvo y activarás la Torre.`,
      `Protege a tu Rey con el enroque (${bestMove.san}) y conecta tus piezas.`,
    ]);
  } else if (bestMove.captured && bestMove.san.includes('+')) {
    explanation = pickFreshMessage([
      `¡Jaque con captura! Toma su ${PIECE_ES_LOWER[bestMove.captured]} en ${bestMove.to} mientras das jaque.`,
      `Atrapa ese ${PIECE_ES_LOWER[bestMove.captured]} en ${bestMove.to} dando jaque (${bestMove.san}).`,
    ]);
  } else if (bestMove.captured) {
    explanation = pickFreshMessage([
      `Puedes capturar su ${PIECE_ES_LOWER[bestMove.captured]} en ${bestMove.to} con tu ${pieceName} (${bestMove.san}).`,
      `Hay una captura muy limpia en ${bestMove.to}: toma su ${PIECE_ES_LOWER[bestMove.captured]} con ${bestMove.san}.`,
    ]);
  } else if (bestMove.san.includes('+')) {
    explanation = pickFreshMessage([
      `Dar jaque con tu ${pieceName} en ${bestMove.to} (${bestMove.san}) presionará al Rey rival.`,
      `Pon en aprietos a mi Rey jugando ${bestMove.san} con tu ${pieceName} a ${bestMove.to}.`,
    ]);
  } else if ((bestMove.piece === 'n' || bestMove.piece === 'b') && (bestMove.from[1] === '1' || bestMove.from[1] === '8')) {
    explanation = pickFreshMessage([
      `Desarrolla tu ${pieceName} hacia ${bestMove.to} para que participe en el control del centro.`,
      `Activa tu ${pieceName} llevándolo a ${bestMove.to} (${bestMove.san}) para dominar más casillas.`,
    ]);
  } else if (bestMove.piece === 'p' && (bestMove.to === 'e4' || bestMove.to === 'd4' || bestMove.to === 'e5' || bestMove.to === 'd5')) {
    explanation = pickFreshMessage([
      `Lleva tu peón al centro en ${bestMove.to} para ganar espacio y abrir líneas para tus piezas.`,
      `Conquista el centro avanzando tu peón a ${bestMove.to} (${bestMove.san}).`,
    ]);
  } else {
    explanation = pickFreshMessage([
      `Te recomiendo mover tu ${pieceName} de ${bestMove.from} a ${bestMove.to} (${bestMove.san}) para mejorar tu posición.`,
      `Una gran opción ahora es ${bestMove.san}, llevando tu ${pieceName} hacia ${bestMove.to}.`,
      `Mira qué bonita queda tu posición si juegas ${bestMove.san} con el ${pieceName} a ${bestMove.to}.`,
    ]);
  }

  return {
    from: bestMove.from,
    to: bestMove.to,
    san: bestMove.san,
    explanation,
  };
}

const RECENT_MESSAGES_LIMIT = 14;
const recentCoachMessages: string[] = [];

function pickFreshMessage(candidates: string[]): string {
  if (candidates.length === 0) return '';
  if (candidates.length === 1) return candidates[0];

  const lastMessage = recentCoachMessages[recentCoachMessages.length - 1];
  const freshPool = candidates.filter((msg) => !recentCoachMessages.includes(msg));
  const nonImmediatePool = candidates.filter((msg) => msg !== lastMessage);
  const pool =
    freshPool.length > 0 ? freshPool : nonImmediatePool.length > 0 ? nonImmediatePool : candidates;

  const chosen = pool[Math.floor(Math.random() * pool.length)];
  recentCoachMessages.push(chosen);
  if (recentCoachMessages.length > RECENT_MESSAGES_LIMIT) {
    recentCoachMessages.shift();
  }
  return chosen;
}

export const COACH_PIROPOS: string[] = [
  'Te amo, mi princesa hermosa.',
  'Eres la mejor novia del mundo.',
  '¡Qué jugada tan linda, mi cachetoncita hermosa!',
  'Eres mi reina hermosa.',
  '¡Así se juega, mi bomboncito!',
  'Me encantas muchísimo, mi princesa.',
  'Eres la dueña de mi corazón.',
  'Qué lista y preciosa eres, mi bebé.',
];

export function getRandomPiropo(): string {
  return pickFreshMessage(COACH_PIROPOS);
}

export function getTutorialEncouragement(): string {
  return pickFreshMessage([
    '¡Ánimo, mi princesa hermosa, inténtalo otra vez!',
    'Casi lo tienes, mi cachetoncita hermosa. Prueba otra casilla.',
    'Tranquila, mi bomboncito, cada intento te hace más fuerte.',
    'No pasa nada, mi reina hermosa. Vamos con otro intento.',
    'Despacito y con calma, mi vida. Tú puedes encontrar la jugada exacta.',
  ]);
}

export function getCoachGreeting(difficulty: DifficultyLevel): string {
  const greetings: Record<DifficultyLevel, string[]> = {
    easy: [
      '¡Hola, mi princesa hermosa! Hoy jugaré tranquilo (~100 ELO) para que practiques con calma.',
      '¡Qué alegría jugar contigo, mi cachetoncita hermosa! En ~100 ELO vamos sin prisas.',
      '¡Empezamos, mi bomboncito! Disfruta cada jugada en este nivel tranquilo.',
    ],
    medium: [
      '¡Vamos con todo, mi cachetoncita hermosa! En ~300 ELO cuidaré mejor mis piezas.',
      '¡Nuevo duelo en Club Escolar (~300 ELO), mi princesa hermosa! A divertirnos.',
      '¡Qué emoción jugar en ~300 ELO contigo, mi reina hermosa! Protege tus piezas y busca el enroque.',
    ],
    hard: [
      '¡Modo Maestro (~1000 ELO) activado, mi princesa hermosa! Demos una gran partida.',
      '¡Subimos el reto a ~1000 ELO, mi cachetoncita hermosa! Será una batalla muy linda.',
      '¡Preparada para el desafío ~1000 ELO, mi novia hermosa! Demuestra todo lo que sabes.',
    ],
    grandmaster: [
      '¡Gran Maestro (~2000 ELO) listo, mi princesa hermosa! Jugaré con mi máximo nivel.',
      '¡Desafío Élite (~2000 ELO) con la mejor novia del mundo! Sacaré mi mejor repertorio.',
      '¡A tablero completo en ~2000 ELO, mi cachetoncita hermosa! A darlo todo.',
    ],
  };

  return pickFreshMessage(greetings[difficulty]);
}

export function getCoachHintGreeting(explanation: string): string {
  const prefixes = [
    'Para mi princesa hermosa:',
    'Un consejo con cariño, mi cachetoncita hermosa:',
    'Mira esta idea, mi bomboncito:',
    'Para la mejor novia del mundo:',
  ];
  return `${pickFreshMessage(prefixes)} ${explanation}`;
}

export function getCoachUndoMessage(): string {
  return pickFreshMessage([
    'Volvimos a tu jugada anterior, mi princesa hermosa. ¡Tómate tu tiempo!',
    'Listo, mi cachetoncita hermosa, retrocedimos la jugada.',
    'Sin problema, mi bomboncito. Pensémoslo de nuevo con calma.',
    'Tablero atrás para la mejor novia del mundo. ¡Elige la jugada que más te guste!',
  ]);
}

export function getCoachMatchEndMessage(
  result: 'win' | 'loss' | 'draw',
  termination: string
): string {
  const term = termination.toLowerCase();
  if (result === 'win') {
    return pickFreshMessage([
      `¡Ganaste por ${term}, mi princesa hermosa! Eres la mejor novia del mundo.`,
      `¡Victoria espectacular por ${term}, mi cachetoncita hermosa! Qué orgullo siento por ti.`,
      `¡Me venciste por ${term}, mi reina hermosa! Cada partida juegas mejor.`,
    ]);
  }
  if (result === 'draw') {
    return pickFreshMessage([
      `¡Tablas por ${term}, mi cachetoncita hermosa! Jugaste precioso.`,
      `¡Empate muy luchado por ${term}, mi princesa hermosa! Qué gran partida.`,
      `¡Tablas por ${term}! Me encanta jugar contigo, la mejor novia del mundo.`,
    ]);
  }
  return pickFreshMessage([
    `Esta vez gané por ${term}, mi princesa hermosa. ¡Vamos por la revancha!`,
    `Me llevé esta partida por ${term}, mi cachetoncita hermosa, pero aprendiste muchísimo hoy.`,
    `Esta ronda fue mía por ${term}, mi bomboncito. ¡En la siguiente te veo brillar aún más!`,
  ]);
}

export function getCoachReactionToPlayerMove(move: Move, isCheckmate: boolean, isCheck: boolean): string {
  if (isCheckmate) {
    return pickFreshMessage([
      '¡Jaque Mate! ¡Te amo, mi princesa hermosa!',
      '¡Jaque Mate de la mejor novia del mundo! Eres increíble.',
      '¡Qué remate tan brillante, mi cachetoncita hermosa! ¡Jaque Mate!',
    ]);
  }
  if (move.san === 'O-O' || move.san === 'O-O-O') {
    return pickFreshMessage([
      '¡Excelente enroque, mi princesa hermosa! Tu Rey está muy bien protegido.',
      '¡Qué buen enroque, mi cachetoncita hermosa! Seguridad primero.',
      '¡Enroque impecable, mi bomboncito! Ahora tus torres quedan listas.',
    ]);
  }
  if (move.promotion) {
    return pickFreshMessage([
      `¡Coronaste en ${move.to}, mi princesa hermosa!`,
      `¡Coronación preciosa en ${move.to}, mi cachetoncita hermosa!`,
      `¡Nueva pieza en ${move.to}! Qué orgullo ver cómo juegas, mi reina hermosa.`,
    ]);
  }
  if (isCheck && move.captured) {
    return pickFreshMessage([
      `¡Jaque y captura en ${move.to}! Qué brillante eres, mi princesa hermosa.`,
      `¡Doble golpe con ${move.san} en ${move.to}! Así juega la mejor novia del mundo.`,
    ]);
  }
  if (isCheck) {
    return pickFreshMessage([
      `¡Ese jaque con ${move.san} sí que me puso a pensar, mi princesa hermosa!`,
      `¡Buen jaque con ${move.san}, mi cachetoncita hermosa! Déjame salvar al Rey.`,
    ]);
  }
  if (move.captured) {
    const val = PIECE_VALUES[move.captured];
    if (val >= 500) {
      return pickFreshMessage([
        `¡Gran captura de ${PIECE_ES_LOWER[move.captured]} en ${move.to}, mi princesa hermosa!`,
        `¡Tremenda ganancia en ${move.to}, mi cachetoncita hermosa! No perdonas una.`,
      ]);
    }
    return pickFreshMessage([
      `¡Linda captura en ${move.to}, mi cachetoncita hermosa!`,
      `¡Buen intercambio en ${move.to} con ${move.san}, mi princesa hermosa!`,
      `¡Captura limpia en ${move.to}! Qué bien juegas, mi bomboncito.`,
    ]);
  }
  if ((move.piece === 'n' || move.piece === 'b') && (move.from[1] === '1' || move.from[1] === '8')) {
    return pickFreshMessage([
      `Me encanta ese desarrollo de ${PIECE_ES_LOWER[move.piece]} a ${move.to}, mi princesa hermosa.`,
      `¡Qué buen desarrollo hacia ${move.to} (${move.san}), mi cachetoncita hermosa!`,
    ]);
  }
  if (move.piece === 'p' && (move.to === 'e4' || move.to === 'd4' || move.to === 'e5' || move.to === 'd5')) {
    return pickFreshMessage([
      `¡Dominando el centro con ${move.san}, mi princesa hermosa!`,
      `¡Firme en ${move.to} con ${move.san}, mi cachetoncita hermosa!`,
    ]);
  }
  return pickFreshMessage([
    `¡Qué linda jugada (${move.san}), mi princesa hermosa! Déjame pensar cómo responderte.`,
    `Muy bien pensado ese ${move.san}, mi cachetoncita hermosa. Aquí va mi turno.`,
    `Me encanta tu calma para elegir ${move.san}, la mejor novia del mundo.`,
    `¡Qué elegante ese ${move.san}, mi bomboncito! Ya preparo mi respuesta.`,
    `Jugada con mucha intención (${move.san}), mi reina hermosa. ¡Ahí te voy!`,
  ]);
}

export function getCoachPiropoForOwnMove(move: Move, isCheck: boolean): string {
  const pieceName = PIECE_ES_LOWER[move.piece];
  if (isCheck) {
    return pickFreshMessage([
      `Jaque con ${move.san}, mi princesa hermosa.`,
      `¡Jaque con ${move.san}! A ver cómo escapas, mi cachetoncita hermosa.`,
      `Presiono con ${move.san} para la mejor novia del mundo.`,
    ]);
  }
  if (move.captured) {
    return pickFreshMessage([
      `Capturo en ${move.to} (${move.san}), mi princesa hermosa.`,
      `Tomo esa pieza en ${move.to} con ${move.san}, mi cachetoncita hermosa.`,
      `Me llevo material en ${move.to} (${move.san}). ¡Tu turno, mi bomboncito!`,
    ]);
  }
  if (move.san === 'O-O' || move.san === 'O-O-O') {
    return pickFreshMessage([
      `Me enroco (${move.san}) para cuidarme, mi princesa hermosa.`,
      `Enroque listo (${move.san}), mi cachetoncita hermosa. ¡Tu turno!`,
    ]);
  }
  return pickFreshMessage([
    `Juego ${move.san} · Te amo, mi princesa hermosa.`,
    `Respondo ${move.san} · Qué lindo jugar contigo, mi cachetoncita hermosa.`,
    `Muevo ${move.san} · Eres la mejor novia del mundo.`,
    `Llevo mi ${pieceName} a ${move.to} (${move.san}) · ¡Tu turno, mi bomboncito!`,
    `Elijo ${move.san} · Me encanta jugar contigo, mi reina hermosa.`,
  ]);
}

export function calculateEloDelta(
  playerElo: number,
  coachElo: number,
  result: 'win' | 'loss' | 'draw'
): number {
  const actual = result === 'win' ? 1 : result === 'draw' ? 0.5 : 0;
  const expected = 1 / (1 + Math.pow(10, (coachElo - playerElo) / 400));
  const kFactor = 36;
  const rawDelta = Math.round(kFactor * (actual - expected));
  if (result === 'win' && rawDelta < 4) return 4;
  return rawDelta;
}
