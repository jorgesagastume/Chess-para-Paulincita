import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import {
  ArrowLeft,
  ArrowLeftRight,
  Flag,
  Handshake,
  Heart,
  Lightbulb,
  Play,
  RotateCcw,
  Swords,
  Undo2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  calculateEloDelta,
  DIFFICULTY_CONFIGS,
  evaluatePosition,
  getCoachGreeting,
  getCoachHint,
  getCoachHintGreeting,
  getCoachMatchEndMessage,
  getCoachPiropoForOwnMove,
  getCoachReactionToPlayerMove,
  getCoachUndoMessage,
  selectCoachMove,
  type CoachHint,
} from '../engine/coachEngine';
import type {
  DifficultyLevel,
  PieceColor,
  PieceType,
  ProgressState,
} from '../types/chess';
import {
  playCaptureSound,
  playCastleSound,
  playCheckSound,
  playMoveSound,
  playVictorySound,
} from '../utils/sound';
import { CoachJorgitoAvatar, PaulinaAvatar, type AvatarMood } from './Avatars';
import { BoardThemeSelector, ChessBoard, type BoardTheme } from './ChessBoard';
import { ChessPieceSvg } from './ChessPieces';

interface PlayCoachViewProps {
  progress: ProgressState;
  boardTheme: BoardTheme;
  onSelectBoardTheme: (theme: BoardTheme) => void;
  onRecordPlayerMove: (opts: { captured: boolean; isCheck: boolean; isCastle: boolean }) => void;
  onRecordMatchResult: (params: {
    difficulty: DifficultyLevel;
    playerColor: PieceColor;
    result: 'win' | 'loss' | 'draw';
    termination: string;
    movesCount: number;
    capturesByPlayer: number;
    castled: boolean;
  }) => void;
  onBackToTutorials: () => void;
}

type MatchPhase = 'SETUP' | 'PLAYING' | 'GAME_OVER';

interface FloatingBubbleData {
  id: number;
  playerNote?: { san: string; text: string };
  coachNote?: { san: string; text: string };
}

const PIECE_SCORE: Record<PieceType, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

const START_COUNTS: Record<PieceType, number> = {
  p: 8,
  n: 2,
  b: 2,
  r: 2,
  q: 1,
  k: 1,
};

function computeCapturedAndAdvantage(fen: string) {
  const chess = new Chess(fen);
  const board = chess.board();
  const currentWhite: Record<PieceType, number> = { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 };
  const currentBlack: Record<PieceType, number> = { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 };

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = board[r][c];
      if (!sq) continue;
      if (sq.color === 'w') currentWhite[sq.type]++;
      else currentBlack[sq.type]++;
    }
  }

  const capturedByWhite: PieceType[] = [];
  const capturedByBlack: PieceType[] = [];
  let whiteMat = 0;
  let blackMat = 0;

  (['q', 'r', 'b', 'n', 'p'] as PieceType[]).forEach((t) => {
    whiteMat += currentWhite[t] * PIECE_SCORE[t];
    blackMat += currentBlack[t] * PIECE_SCORE[t];
    const lostBlack = Math.max(0, START_COUNTS[t] - currentBlack[t]);
    const lostWhite = Math.max(0, START_COUNTS[t] - currentWhite[t]);
    for (let i = 0; i < lostBlack; i++) capturedByWhite.push(t);
    for (let i = 0; i < lostWhite; i++) capturedByBlack.push(t);
  });

  return {
    capturedByWhite,
    capturedByBlack,
    whiteAdvantage: whiteMat - blackMat,
  };
}

export const PlayCoachView: React.FC<PlayCoachViewProps> = ({
  progress,
  boardTheme,
  onSelectBoardTheme,
  onRecordPlayerMove,
  onRecordMatchResult,
  onBackToTutorials,
}) => {
  const [phase, setPhase] = useState<MatchPhase>('SETUP');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('easy');
  const [playerColor, setPlayerColor] = useState<PieceColor>('w');
  const [boardOrientation, setBoardOrientation] = useState<PieceColor>('w');

  const [fen, setFen] = useState<string>(() => new Chess().fen());
  const [fenHistory, setFenHistory] = useState<string[]>(() => [new Chess().fen()]);
  const [sanHistory, setSanHistory] = useState<string[]>([]);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [lastCoachMove, setLastCoachMove] = useState<
    { from: string; to: string; piece: PieceType } | undefined
  >(undefined);
  const [coachThinking, setCoachThinking] = useState<boolean>(false);
  const [coachMessage, setCoachMessage] = useState<string>(() =>
    getCoachGreeting('easy')
  );
  const [playerReactionNote, setPlayerReactionNote] = useState<string | null>(null);
  const [floatingBubble, setFloatingBubble] = useState<FloatingBubbleData | null>(null);
  const [activeHint, setActiveHint] = useState<CoachHint | null>(null);

  const [capturesByPlayer, setCapturesByPlayer] = useState<number>(0);
  const [playerCastled, setPlayerCastled] = useState<boolean>(false);

  const [gameOverInfo, setGameOverInfo] = useState<{
    result: 'win' | 'loss' | 'draw';
    termination: string;
    eloBefore: number;
    eloAfter: number;
  } | null>(null);

  const matchRecordedRef = useRef<boolean>(false);
  const bubbleTimerRef = useRef<number | null>(null);

  const scheduleBubbleAutoHide = useCallback((delayMs: number = 10000) => {
    if (bubbleTimerRef.current) {
      window.clearTimeout(bubbleTimerRef.current);
    }
    bubbleTimerRef.current = window.setTimeout(() => {
      setFloatingBubble(null);
    }, delayMs);
  }, []);

  const pauseBubbleAutoHide = useCallback(() => {
    if (bubbleTimerRef.current) {
      window.clearTimeout(bubbleTimerRef.current);
      bubbleTimerRef.current = null;
    }
  }, []);

  const triggerFloatingBubble = useCallback(
    (mover: 'paulina' | 'coach', san: string, text: string) => {
      setFloatingBubble((prev) => {
        if (mover === 'paulina') {
          return {
            id: Date.now() + Math.random(),
            playerNote: { san, text },
          };
        }
        return {
          id: prev?.playerNote ? prev.id : Date.now() + Math.random(),
          playerNote: prev?.playerNote,
          coachNote: { san, text },
        };
      });
      scheduleBubbleAutoHide(10000);
    },
    [scheduleBubbleAutoHide]
  );

  useEffect(() => {
    return () => {
      if (bubbleTimerRef.current) {
        window.clearTimeout(bubbleTimerRef.current);
      }
    };
  }, []);

  const latestStateRef = useRef({
    fenHistory,
    sanHistory,
    lastCoachMove,
    capturesByPlayer,
    playerCastled,
    playerElo: progress.playerElo,
  });
  latestStateRef.current = {
    fenHistory,
    sanHistory,
    lastCoachMove,
    capturesByPlayer,
    playerCastled,
    playerElo: progress.playerElo,
  };

  const coachColor: PieceColor = playerColor === 'w' ? 'b' : 'w';
  const difficultyConfig = DIFFICULTY_CONFIGS[difficulty];

  const startNewGame = useCallback(
    (selectedDiff: DifficultyLevel = difficulty, selectedColor: PieceColor = playerColor) => {
      const initialFen = new Chess().fen();
      setDifficulty(selectedDiff);
      setPlayerColor(selectedColor);
      setBoardOrientation(selectedColor);
      setFen(initialFen);
      setFenHistory([initialFen]);
      setSanHistory([]);
      setLastMove(null);
      setLastCoachMove(undefined);
      setCoachThinking(false);
      setActiveHint(null);
      setPlayerReactionNote(null);
      setFloatingBubble(null);
      setCapturesByPlayer(0);
      setPlayerCastled(false);
      setGameOverInfo(null);
      matchRecordedRef.current = false;
      setCoachMessage(getCoachGreeting(selectedDiff));
      setPhase('PLAYING');
    },
    [difficulty, playerColor]
  );

  const handleBackToLevels = useCallback(() => {
    setCoachThinking(false);
    setActiveHint(null);
    setFloatingBubble(null);
    setPhase('SETUP');
  }, []);

  const finalizeMatch = useCallback(
    (
      result: 'win' | 'loss' | 'draw',
      termination: string,
      totalHalfMoves: number,
      playerCaps: number,
      didCastle: boolean
    ) => {
      if (matchRecordedRef.current) return;
      matchRecordedRef.current = true;

      const eloBefore = latestStateRef.current.playerElo;
      const delta = calculateEloDelta(eloBefore, DIFFICULTY_CONFIGS[difficulty].elo, result);
      const eloAfter = Math.max(80, eloBefore + delta);

      onRecordMatchResult({
        difficulty,
        playerColor,
        result,
        termination,
        movesCount: Math.ceil(totalHalfMoves / 2),
        capturesByPlayer: playerCaps,
        castled: didCastle,
      });

      if (result === 'win') {
        playVictorySound();
      }
      setCoachMessage(getCoachMatchEndMessage(result, termination));

      setGameOverInfo({
        result,
        termination,
        eloBefore,
        eloAfter,
      });
      setPhase('GAME_OVER');
    },
    [difficulty, onRecordMatchResult, playerColor]
  );

  const checkEndConditions = useCallback(
    (chess: Chess, halfMoves: number, playerCaps: number, didCastle: boolean): boolean => {
      if (chess.isCheckmate()) {
        const loser = chess.turn();
        const result = loser === playerColor ? 'loss' : 'win';
        finalizeMatch(result, 'Jaque Mate', halfMoves, playerCaps, didCastle);
        return true;
      }
      if (chess.isStalemate()) {
        finalizeMatch('draw', 'Ahogado', halfMoves, playerCaps, didCastle);
        return true;
      }
      if (chess.isThreefoldRepetition()) {
        finalizeMatch('draw', 'Triple repetición', halfMoves, playerCaps, didCastle);
        return true;
      }
      if (chess.isInsufficientMaterial()) {
        finalizeMatch('draw', 'Material insuficiente', halfMoves, playerCaps, didCastle);
        return true;
      }
      if (chess.isDraw()) {
        finalizeMatch('draw', 'Tablas', halfMoves, playerCaps, didCastle);
        return true;
      }
      return false;
    },
    [finalizeMatch, playerColor]
  );

  // Coach Jorgito automatic turn execution
  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const chess = new Chess(fen);
    if (chess.turn() !== coachColor || chess.isGameOver()) return;

    setCoachThinking(true);
    const delayMs = difficulty === 'grandmaster' || difficulty === 'hard' ? 850 : 950;

    const timer = window.setTimeout(() => {
      try {
        const {
          fenHistory: curFenHist,
          sanHistory: curSanHist,
          lastCoachMove: curLastCoach,
          capturesByPlayer: curCaps,
          playerCastled: curCastled,
        } = latestStateRef.current;

        const move = selectCoachMove(fen, difficulty, curFenHist.slice(-10), curLastCoach);
        if (!move) {
          setCoachThinking(false);
          return;
        }

        const nextChess = new Chess(fen);
        const executed = nextChess.move({
          from: move.from,
          to: move.to,
          promotion: move.promotion,
        });
        const nextFen = nextChess.fen();
        const nextSanHistory = [...curSanHist, executed.san];

        setFen(nextFen);
        setFenHistory((prev) => [...prev, nextFen]);
        setSanHistory(nextSanHistory);
        setLastMove({ from: executed.from, to: executed.to });
        setLastCoachMove({ from: executed.from, to: executed.to, piece: executed.piece });
        setCoachThinking(false);

        const isCheck = nextChess.inCheck();
        if (isCheck) {
          playCheckSound();
        } else if (executed.san === 'O-O' || executed.san === 'O-O-O') {
          playCastleSound();
        } else if (executed.captured) {
          playCaptureSound();
        } else {
          playMoveSound();
        }

        const ended = checkEndConditions(nextChess, nextSanHistory.length, curCaps, curCastled);
        const coachPiropo = getCoachPiropoForOwnMove(executed, isCheck);
        setCoachMessage(coachPiropo);

        if (!ended) {
          triggerFloatingBubble('coach', executed.san, coachPiropo);
        }
      } catch {
        setCoachThinking(false);
      }
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [phase, fen, coachColor, difficulty, checkEndConditions, triggerFloatingBubble]);

  const handlePlayerMove = (from: string, to: string, promotion?: PieceType): boolean => {
    if (phase !== 'PLAYING' || coachThinking) return false;
    const chess = new Chess(fen);
    if (chess.turn() !== playerColor) return false;

    let moveResult;
    try {
      moveResult = chess.move({
        from: from as Square,
        to: to as Square,
        promotion: promotion || 'q',
      });
    } catch {
      return false;
    }
    if (!moveResult) return false;

    const nextFen = chess.fen();
    const nextSanHistory = [...sanHistory, moveResult.san];
    const isCastle = moveResult.san === 'O-O' || moveResult.san === 'O-O-O';
    const isCapture = Boolean(moveResult.captured);
    const isCheck = chess.inCheck();

    const nextCaptures = capturesByPlayer + (isCapture ? 1 : 0);
    const nextCastled = playerCastled || isCastle;

    setFen(nextFen);
    setFenHistory((prev) => [...prev, nextFen]);
    setSanHistory(nextSanHistory);
    setLastMove({ from, to });
    setActiveHint(null);
    setCapturesByPlayer(nextCaptures);
    setPlayerCastled(nextCastled);

    onRecordPlayerMove({
      captured: isCapture,
      isCheck,
      isCastle,
    });

    if (isCheck) {
      playCheckSound();
    } else if (isCastle) {
      playCastleSound();
    } else if (isCapture) {
      playCaptureSound();
    } else {
      playMoveSound();
    }

    const ended = checkEndConditions(
      new Chess(nextFen),
      nextSanHistory.length,
      nextCaptures,
      nextCastled
    );
    const reaction = getCoachReactionToPlayerMove(moveResult, chess.isCheckmate(), isCheck);
    setPlayerReactionNote(reaction);
    if (!ended) {
      setCoachMessage(reaction);
    }
    triggerFloatingBubble('paulina', moveResult.san, reaction);

    return true;
  };

  const canUndoMove = useMemo(() => {
    if (phase !== 'PLAYING' || coachThinking) return false;
    const turn = new Chess(fen).turn();
    const stepsBack = turn === playerColor ? 2 : 1;
    return fenHistory.length - stepsBack >= 1;
  }, [phase, coachThinking, fen, playerColor, fenHistory.length]);

  const handleUndoMove = () => {
    if (!canUndoMove) return;
    const stepsBack = new Chess(fen).turn() === playerColor ? 2 : 1;
    if (fenHistory.length - stepsBack < 1) return;

    const nextFenHistory = fenHistory.slice(0, fenHistory.length - stepsBack);
    const nextSanHistory = sanHistory.slice(0, sanHistory.length - stepsBack);
    setFenHistory(nextFenHistory);
    setSanHistory(nextSanHistory);
    setFen(nextFenHistory[nextFenHistory.length - 1]);
    setLastMove(null);
    setActiveHint(null);
    setFloatingBubble(null);
    setCoachMessage(getCoachUndoMessage());
  };

  const handleAskHint = () => {
    if (phase !== 'PLAYING' || coachThinking) return;
    const chess = new Chess(fen);
    if (chess.turn() !== playerColor) return;
    const hint = getCoachHint(fen);
    if (hint) {
      setActiveHint(hint);
      setCoachMessage(getCoachHintGreeting(hint.explanation));
    }
  };

  const handleResign = () => {
    if (phase !== 'PLAYING') return;
    finalizeMatch('loss', 'Abandono', sanHistory.length, capturesByPlayer, playerCastled);
  };

  const handleOfferDraw = () => {
    if (phase !== 'PLAYING' || coachThinking) return;
    if (sanHistory.length < 2) {
      const msg = 'Hagamos al menos una jugada cada quien antes de pedir tablas, mi princesa hermosa.';
      setCoachMessage(msg);
      triggerFloatingBubble('coach', 'Tablas', msg);
      return;
    }

    const chess = new Chess(fen);
    const whiteEval = evaluatePosition(chess, true, false);
    const coachEvalCp = coachColor === 'w' ? whiteEval : -whiteEval;
    const maxAcceptableAdv =
      difficulty === 'easy' ? 400 : difficulty === 'medium' ? 280 : sanHistory.length >= 60 ? 200 : 120;

    if (coachEvalCp <= maxAcceptableAdv) {
      finalizeMatch('draw', 'Acuerdo mutuo', sanHistory.length, capturesByPlayer, playerCastled);
    } else {
      const declineMsg =
        'Aquí tengo ventaja suficiente para seguir jugando, mi cachetoncita hermosa. ¡Sigue luchando, tú puedes!';
      setCoachMessage(declineMsg);
      triggerFloatingBubble('coach', 'Tablas', declineMsg);
    }
  };

  const materialInfo = useMemo(() => computeCapturedAndAdvantage(fen), [fen]);
  const playerAdvantage =
    playerColor === 'w' ? materialInfo.whiteAdvantage : -materialInfo.whiteAdvantage;
  const coachAdvantage = -playerAdvantage;

  const movePairs = useMemo(() => {
    const pairs: Array<{ num: number; white: string; black?: string }> = [];
    for (let i = 0; i < sanHistory.length; i += 2) {
      pairs.push({
        num: Math.floor(i / 2) + 1,
        white: sanHistory[i],
        black: sanHistory[i + 1],
      });
    }
    return pairs;
  }, [sanHistory]);

  const currentTurn = useMemo(() => new Chess(fen).turn(), [fen]);
  const isPlayerTurn = phase === 'PLAYING' && currentTurn === playerColor && !coachThinking;

  const coachMood: AvatarMood =
    phase === 'GAME_OVER'
      ? gameOverInfo?.result === 'loss'
        ? 'celebrating'
        : 'happy'
      : coachThinking
      ? 'thinking'
      : 'happy';

  const paulinaMood: AvatarMood =
    phase === 'GAME_OVER' && gameOverInfo?.result === 'win'
      ? 'celebrating'
      : isPlayerTurn
      ? 'thinking'
      : 'happy';

  if (phase === 'SETUP') {
    const levelsList: DifficultyLevel[] = ['easy', 'medium', 'hard', 'grandmaster'];
    const levelStyles: Record<
      DifficultyLevel,
      {
        cardClass: string;
        eloTextClass: string;
        btnClass: string;
      }
    > = {
      easy: {
        cardClass: 'bg-gradient-to-b from-[#FFF7FA] to-white border-[#F3C6D9] hover:border-[#E59CB9]',
        eloTextClass: 'text-[#C2185B]',
        btnClass: 'bg-[#C2185B] hover:bg-[#9D174D]',
      },
      medium: {
        cardClass: 'bg-gradient-to-b from-[#F4F7FF] to-white border-[#C5D5FF] hover:border-[#9DB8FF]',
        eloTextClass: 'text-[#3B5BDB]',
        btnClass: 'bg-[#3B5BDB] hover:bg-[#2B48B8]',
      },
      hard: {
        cardClass: 'bg-gradient-to-b from-[#EFFCF9] to-white border-[#B2E8DF] hover:border-[#7FD5C7]',
        eloTextClass: 'text-[#0D9488]',
        btnClass: 'bg-[#0D9488] hover:bg-[#0B776D]',
      },
      grandmaster: {
        cardClass: 'bg-gradient-to-b from-[#FFF9EE] via-[#FFF6FA] to-white border-[#E9BD74] hover:border-[#D99B38]',
        eloTextClass: 'text-[#B45309]',
        btnClass: 'bg-gradient-to-r from-[#831843] to-[#9D174D] hover:from-[#6B1236] hover:to-[#831843]',
      },
    };

    return (
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Back bar */}
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToTutorials}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#4A2535] bg-white/95 border border-[#EDD6E0] rounded-xl hover:bg-[#FDF2F7] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver al recorrido
          </button>
        </div>

        {/* Hero Setup Header */}
        <section className="bg-gradient-to-r from-white via-[#FFF9FB] to-[#FDF2F7] border border-[#EDD6E0] shadow-[0_4px_20px_-8px_rgba(88,28,60,0.1)] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-semibold text-[#C2185B]">
              Partida Individual · Calibrada para mi princhecha hermosa
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#261820] tracking-tight">
              Juega contra Coach Jorgito
            </h1>
            <p className="text-sm text-[#59414E] leading-relaxed">
              Elige tu color y selecciona cualquiera de los 4 niveles — desde principiante hasta{' '}
              <strong>Gran Maestro (ELO 2000)</strong> — para comenzar tu partida al instante.
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0 bg-white/90 border border-[#F3C6D9] shadow-sm rounded-2xl px-6 py-4">
            <PaulinaAvatar size={58} mood="happy" />
            <div className="text-xs font-mono text-[#C2185B] font-bold">VS</div>
            <CoachJorgitoAvatar size={58} mood="happy" />
          </div>
        </section>

        {/* Color Selector directly above Level Cards */}
        <section className="bg-white/95 border border-[#EDD6E0] shadow-[0_4px_20px_-8px_rgba(88,28,60,0.08)] rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-semibold text-[#261820]">Color de tus piezas:</span>
            <div className="flex items-center gap-1 p-1 bg-[#FAF0F4] rounded-xl border border-[#EDD6E0]">
              <button
                type="button"
                onClick={() => setPlayerColor('w')}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  playerColor === 'w'
                    ? 'bg-white text-[#261820] shadow-sm font-semibold'
                    : 'text-[#705563] hover:text-[#261820]'
                }`}
              >
                Blancas (Inicias tú)
              </button>
              <button
                type="button"
                onClick={() => setPlayerColor('b')}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  playerColor === 'b'
                    ? 'bg-white text-[#261820] shadow-sm font-semibold'
                    : 'text-[#705563] hover:text-[#261820]'
                }`}
              >
                Negras (Inicia Coach)
              </button>
            </div>
          </div>

          <span className="text-xs text-[#705563]">
            Elige uno de los 4 niveles abajo para comenzar
          </span>
        </section>

        {/* 4 Difficulty Cards including Gran Maestro ELO 2000 */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {levelsList.map((level) => {
            const cfg = DIFFICULTY_CONFIGS[level];
            const stats = progress.statsByDifficulty[level];
            const st = levelStyles[level];

            return (
              <div
                key={level}
                className={`p-5 rounded-2xl border shadow-[0_4px_18px_-8px_rgba(88,28,60,0.08)] transition-all flex flex-col justify-between ${st.cardClass}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#705563] mb-1.5">
                    <span>{cfg.subtitle}</span>
                    <span className={`font-mono font-bold tabular-nums ${st.eloTextClass}`}>
                      ELO {cfg.elo}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-[#261820]">{cfg.label}</h2>
                  <p className="text-xs text-[#59414E] mt-2 leading-relaxed">{cfg.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-black/5 space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#705563] tabular-nums">
                    <span>Partidas: {stats.games}</span>
                    <span>
                      {stats.wins}G · {stats.draws}E · {stats.losses}P
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => startNewGame(level, playerColor)}
                    className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-xl text-white shadow-sm transition-all whitespace-nowrap shrink-0 ${st.btnClass}`}
                  >
                    <Play className="w-3.5 h-3.5" />
                    Jugar {cfg.label}
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      </div>
    );
  }

  const coachCapturedList =
    coachColor === 'w' ? materialInfo.capturedByWhite : materialInfo.capturedByBlack;
  const playerCapturedList =
    playerColor === 'w' ? materialInfo.capturedByWhite : materialInfo.capturedByBlack;

  return (
    <div className="space-y-4">
      {/* Top Match Navigation Bar with clear Back button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleBackToLevels}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#4A2535] bg-white/95 border border-[#EDD6E0] rounded-xl hover:bg-[#FDF2F7] transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Volver a niveles
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[#705563] font-mono tabular-nums">
            {difficultyConfig.label} · ELO ~{difficultyConfig.elo}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Center: Player Bars & Board */}
        <div className="lg:col-span-7 space-y-3">
          {/* Top Strip: Coach Jorgito */}
          <div
            className={`border rounded-2xl px-4 py-3 flex items-center justify-between gap-3 transition-colors ${
              currentTurn === coachColor && phase === 'PLAYING'
                ? 'bg-[#EEF3FF] border-[#B6CAFF]'
                : 'bg-white/95 border-[#EDD6E0]'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <CoachJorgitoAvatar size={44} mood={coachMood} />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-[#261820] truncate">Coach Jorgito</p>
                  <span className="text-xs font-mono text-[#705563] tabular-nums">
                    ELO {difficultyConfig.elo}
                  </span>
                </div>
                <div className="flex items-center gap-1 mt-0.5 min-h-[18px]">
                  {coachCapturedList.map((t, i) => (
                    <div key={i} className="w-4 h-4">
                      <ChessPieceSvg type={t} color={playerColor} />
                    </div>
                  ))}
                  {coachAdvantage > 0 && (
                    <span className="text-[11px] font-mono font-semibold text-[#705563] ml-1 tabular-nums">
                      +{coachAdvantage}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="text-xs font-medium shrink-0">
              {coachThinking ? (
                <span className="text-amber-700 font-semibold">Pensando jugada...</span>
              ) : currentTurn === coachColor && phase === 'PLAYING' ? (
                <span className="text-[#3B5BDB] font-semibold">Su turno</span>
              ) : (
                <span className="text-[#9E8591]">En espera</span>
              )}
            </div>
          </div>

          {/* Chessboard + Accessible In-Board Controls */}
          <div className="bg-white/95 border border-[#EDD6E0] shadow-[0_4px_20px_-8px_rgba(88,28,60,0.1)] rounded-2xl p-3 sm:p-4">
            {/* Top Quick Bar: Cambiar Tablero & Girar */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2.5 border-b border-[#F3E2EA]">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-semibold text-[#705563]">Tablero:</span>
                <BoardThemeSelector value={boardTheme} onChange={onSelectBoardTheme} />
              </div>

              <button
                type="button"
                onClick={() => setBoardOrientation((o) => (o === 'w' ? 'b' : 'w'))}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[#E7CBD7] bg-[#FCF7F9] text-[#4A2535] hover:bg-[#FDF2F7] transition-colors whitespace-nowrap shrink-0"
              >
                <ArrowLeftRight className="w-3.5 h-3.5 text-[#0D9488]" />
                Girar tablero
              </button>
            </div>

            <ChessBoard
              fen={fen}
              orientation={boardOrientation}
              interactive={isPlayerTurn}
              allowedColor={playerColor}
              onMove={handlePlayerMove}
              lastMove={lastMove}
              hintMove={activeHint ? { from: activeHint.from, to: activeHint.to } : null}
              boardTheme={boardTheme}
            />

            {/* Accessible Bottom Action Bar directly beneath the board */}
            {phase === 'PLAYING' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3.5 pt-3 border-t border-[#F3E2EA]">
                <button
                  type="button"
                  onClick={handleAskHint}
                  disabled={!isPlayerTurn}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-[#F7DBA4] bg-[#FFF8EB] text-[#9A4717] hover:bg-[#FEF0D1] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-[#D97706]" />
                  Pista
                </button>

                <button
                  type="button"
                  onClick={handleUndoMove}
                  disabled={!canUndoMove}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-[#C5D5FF] bg-[#EEF3FF] text-[#2B48B8] hover:bg-[#E0E9FF] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
                >
                  <Undo2 className="w-3.5 h-3.5 text-[#3B5BDB]" />
                  Volver atrás
                </button>

                <button
                  type="button"
                  onClick={handleOfferDraw}
                  disabled={coachThinking}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-[#B2E8DF] bg-[#ECFAF7] text-[#0B776D] hover:bg-[#D9F4EE] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
                >
                  <Handshake className="w-3.5 h-3.5 text-[#0D9488]" />
                  Tablas
                </button>

                <button
                  type="button"
                  onClick={handleResign}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-red-200 bg-red-50/70 text-red-700 hover:bg-red-100/80 transition-colors whitespace-nowrap shrink-0"
                >
                  <Flag className="w-3.5 h-3.5" />
                  Rendirse
                </button>
              </div>
            )}

            {/* Victory / End State Modal Overlay */}
            {phase === 'GAME_OVER' && gameOverInfo && (
              <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-[#FDF2F7] to-[#FFF8EB] border border-[#E9A9C5] flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#705563]">
                    {gameOverInfo.termination} · {difficultyConfig.label}
                  </p>
                  <h3 className="text-lg font-bold text-[#261820] mt-0.5">
                    {gameOverInfo.result === 'win'
                      ? '¡Victoria de Paulina María!'
                      : gameOverInfo.result === 'draw'
                      ? 'Tablas (Empate)'
                      : 'Victoria de Coach Jorgito'}
                  </h3>
                  <p className="text-xs text-[#59414E] mt-1 font-mono tabular-nums">
                    Tu ELO: {gameOverInfo.eloBefore} → {gameOverInfo.eloAfter} (
                    {gameOverInfo.eloAfter >= gameOverInfo.eloBefore ? '+' : ''}
                    {gameOverInfo.eloAfter - gameOverInfo.eloBefore})
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleBackToLevels}
                    className="px-3.5 py-2 text-xs font-medium rounded-lg border border-[#E7CBD7] text-[#4A2535] bg-white hover:bg-[#FDF2F7] transition-colors whitespace-nowrap shrink-0"
                  >
                    Cambiar nivel
                  </button>
                  <button
                    type="button"
                    onClick={() => startNewGame(difficulty, playerColor)}
                    className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#C2185B] text-white hover:bg-[#9D174D] transition-colors whitespace-nowrap shrink-0"
                  >
                    Jugar de nuevo
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Strip: Paulina María */}
          <div
            className={`border rounded-2xl px-4 py-3 flex items-center justify-between gap-3 transition-colors ${
              isPlayerTurn
                ? 'bg-[#FDF2F7] border-[#F3C6D9]'
                : 'bg-white/95 border-[#EDD6E0]'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <PaulinaAvatar size={44} mood={paulinaMood} />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-[#261820] truncate">
                    {progress.playerName}
                  </p>
                  <span className="text-xs font-mono text-[#C2185B] font-semibold tabular-nums">
                    ELO {progress.playerElo}
                  </span>
                </div>
                <div className="flex items-center gap-1 mt-0.5 min-h-[18px]">
                  {playerCapturedList.map((t, i) => (
                    <div key={i} className="w-4 h-4">
                      <ChessPieceSvg type={t} color={coachColor} />
                    </div>
                  ))}
                  {playerAdvantage > 0 && (
                    <span className="text-[11px] font-mono font-semibold text-[#C2185B] ml-1 tabular-nums">
                      +{playerAdvantage}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="text-xs font-medium shrink-0">
              {isPlayerTurn ? (
                <span className="text-[#C2185B] font-semibold">
                  Tu turno ({playerColor === 'w' ? 'Blancas' : 'Negras'})
                </span>
              ) : phase === 'GAME_OVER' ? (
                <span className="text-[#705563]">Partida finalizada</span>
              ) : (
                <span className="text-[#9E8591]">Esperando al Coach</span>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Coach Commentary & Move List */}
        <aside className="lg:col-span-5 space-y-4">
          {/* Coach Live Feedback */}
          <div className="bg-white/95 border border-[#EDD6E0] shadow-[0_4px_20px_-8px_rgba(88,28,60,0.1)] rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Swords className="w-4 h-4 text-[#C2185B]" />
                <h2 className="text-sm font-bold text-[#261820]">
                  {difficultyConfig.label} · ELO ~{difficultyConfig.elo}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => startNewGame(difficulty, playerColor)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#E7CBD7] text-[#4A2535] hover:bg-[#FDF2F7] transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#C2185B]" />
                Reiniciar partida
              </button>
            </div>

            <div className="space-y-2">
              {playerReactionNote && playerReactionNote !== coachMessage && (
                <div className="px-3.5 py-2.5 rounded-xl bg-[#FDF2F7] border border-[#F3C6D9] text-xs text-[#6E123B] leading-relaxed">
                  <span className="font-semibold text-[#C2185B] block mb-0.5">
                    Sobre tu jugada:
                  </span>
                  {playerReactionNote}
                </div>
              )}
              <div className="p-3.5 rounded-xl bg-[#FCF8FA] border border-[#EDD6E0] text-sm text-[#261820] leading-relaxed">
                {coachMessage}
              </div>
            </div>
          </div>

          {/* Algebraic Move History */}
          <div className="bg-white/95 border border-[#EDD6E0] shadow-[0_4px_20px_-8px_rgba(88,28,60,0.1)] rounded-2xl p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-bold text-[#261820]">Registro de Jugadas</h3>
              <button
                type="button"
                onClick={handleBackToLevels}
                className="text-xs font-semibold text-[#C2185B] hover:underline whitespace-nowrap shrink-0"
              >
                Cambiar nivel
              </button>
            </div>

            {movePairs.length === 0 ? (
              <p className="text-xs text-[#705563] py-6 text-center">
                Aún no hay jugadas, mi bebé. Mueve una pieza blanca para empezar.
              </p>
            ) : (
              <div className="academy-scroll max-h-[260px] overflow-y-auto border border-[#F1E1E8] rounded-xl divide-y divide-[#F6EAF0]">
                {movePairs.map((pair) => (
                  <div
                    key={pair.num}
                    className="grid grid-cols-12 px-3 py-1.5 text-xs font-mono tabular-nums"
                  >
                    <span className="col-span-2 text-[#9E8591]">{pair.num}.</span>
                    <span className="col-span-5 text-[#261820] font-medium">{pair.white}</span>
                    <span className="col-span-5 text-[#59414E]">{pair.black || ''}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Non-blocking Floating Move & Piropo Pop-up */}
      <AnimatePresence mode="wait">
        {floatingBubble && (
          <motion.div
            key={floatingBubble.id}
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onMouseEnter={pauseBubbleAutoHide}
            onMouseLeave={() => scheduleBubbleAutoHide(5000)}
            className="pointer-events-auto fixed bottom-20 right-4 z-50 w-[calc(100%-2rem)] max-w-[400px]"
          >
            <div className="bg-white/95 backdrop-blur-md border border-[#C2185B]/40 shadow-xl rounded-2xl px-4 py-3 flex items-start gap-3">
              <CoachJorgitoAvatar size={36} mood="celebrating" />
              <div className="min-w-0 flex-1 space-y-2">
                {floatingBubble.playerNote && (
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] text-[#9D174D] font-semibold">
                      <Heart className="w-3 h-3 fill-[#C2185B] text-[#C2185B] shrink-0" />
                      <span className="font-mono tabular-nums">
                        Tu jugada: {floatingBubble.playerNote.san}
                      </span>
                    </div>
                    <p className="text-xs text-[#261820] leading-snug mt-0.5">
                      {floatingBubble.playerNote.text}
                    </p>
                  </div>
                )}
                {floatingBubble.coachNote && (
                  <div
                    className={
                      floatingBubble.playerNote ? 'pt-1.5 border-t border-[#F3E2EA]' : ''
                    }
                  >
                    <div className="flex items-center gap-1.5 text-[11px] text-[#3B5BDB] font-semibold">
                      <span className="font-mono tabular-nums">
                        Coach jugó: {floatingBubble.coachNote.san}
                      </span>
                    </div>
                    <p className="text-xs text-[#261820] leading-snug mt-0.5">
                      {floatingBubble.coachNote.text}
                    </p>
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  pauseBubbleAutoHide();
                  setFloatingBubble(null);
                }}
                aria-label="Cerrar mensaje"
                className="p-1 rounded-md text-[#9E8591] hover:text-[#261820] hover:bg-[#FAF0F4] transition-colors shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
