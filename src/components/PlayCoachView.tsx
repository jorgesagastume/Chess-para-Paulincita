import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import {
  ArrowLeft,
  ArrowLeftRight,
  Flag,
  Heart,
  Lightbulb,
  Play,
  RotateCcw,
  Swords,
  Undo2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  calculateEloDelta,
  DIFFICULTY_CONFIGS,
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
  mover: 'paulina' | 'coach';
  san: string;
  text: string;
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

  const triggerFloatingBubble = useCallback(
    (mover: 'paulina' | 'coach', san: string, text: string) => {
      if (bubbleTimerRef.current) {
        window.clearTimeout(bubbleTimerRef.current);
      }
      setFloatingBubble({
        id: Date.now() + Math.random(),
        mover,
        san,
        text,
      });
      bubbleTimerRef.current = window.setTimeout(() => {
        setFloatingBubble(null);
      }, 3600);
    },
    []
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
    const delayMs = difficulty === 'grandmaster' || difficulty === 'hard' ? 320 : 520;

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

    return (
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Back bar */}
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToTutorials}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#4A2535] bg-white border border-rose-200/80 rounded-lg hover:bg-[#FFF5F7] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver a lecciones
          </button>
        </div>

        {/* Hero Setup Header */}
        <section className="bg-white border border-rose-200/70 rounded-xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-medium text-[#BE185D]">
              Partida Individual · Calibrada para mi princhecha hermosa
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#261820] tracking-tight">
              Juega contra Coach Jorgito
            </h1>
            <p className="text-sm text-[#5C4451] leading-relaxed">
              Elige tu color y selecciona cualquiera de los 4 niveles — desde principiante hasta{' '}
              <strong>Gran Maestro (ELO 2000)</strong> — para comenzar tu partida al instante.
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0 bg-[#FFF5F7] border border-rose-200/70 rounded-xl px-5 py-4">
            <PaulinaAvatar size={56} mood="happy" />
            <div className="text-xs font-mono text-[#BE185D] font-semibold">VS</div>
            <CoachJorgitoAvatar size={56} mood="happy" />
          </div>
        </section>

        {/* Color Selector directly above Level Cards */}
        <section className="bg-white border border-rose-200/70 rounded-xl px-5 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-semibold text-[#261820]">Color de tus piezas:</span>
            <div className="flex items-center gap-1 p-1 bg-[#FAF1F4] rounded-lg">
              <button
                type="button"
                onClick={() => setPlayerColor('w')}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  playerColor === 'w'
                    ? 'bg-white text-[#261820] shadow-sm'
                    : 'text-[#785E6B] hover:text-[#261820]'
                }`}
              >
                Blancas (Inicias tú)
              </button>
              <button
                type="button"
                onClick={() => setPlayerColor('b')}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  playerColor === 'b'
                    ? 'bg-white text-[#261820] shadow-sm'
                    : 'text-[#785E6B] hover:text-[#261820]'
                }`}
              >
                Negras (Inicia Coach)
              </button>
            </div>
          </div>

          <span className="text-xs text-[#785E6B]">
            Elige uno de los 4 niveles abajo para comenzar
          </span>
        </section>

        {/* 4 Difficulty Cards including Gran Maestro ELO 2000 */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {levelsList.map((level) => {
            const cfg = DIFFICULTY_CONFIGS[level];
            const stats = progress.statsByDifficulty[level];
            const isGM = level === 'grandmaster';

            return (
              <div
                key={level}
                className={`p-5 rounded-xl border transition-all flex flex-col justify-between ${
                  isGM
                    ? 'bg-[#FFF7FA] border-[#BE185D]/50 shadow-sm'
                    : 'bg-white border-rose-200/70 hover:border-rose-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#785E6B] mb-1.5">
                    <span>{cfg.subtitle}</span>
                    <span className="font-mono font-semibold text-[#BE185D] tabular-nums">
                      ELO {cfg.elo}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-[#261820]">{cfg.label}</h2>
                  <p className="text-xs text-[#5C4451] mt-2 leading-relaxed">{cfg.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-rose-100 space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#785E6B] tabular-nums">
                    <span>Partidas: {stats.games}</span>
                    <span>
                      {stats.wins}G · {stats.draws}E · {stats.losses}P
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => startNewGame(level, playerColor)}
                    className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg text-white transition-colors whitespace-nowrap shrink-0 ${
                      isGM
                        ? 'bg-[#831843] hover:bg-[#6B1236]'
                        : 'bg-[#BE185D] hover:bg-[#9D174D]'
                    }`}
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
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#4A2535] bg-white border border-rose-200/80 rounded-lg hover:bg-[#FFF5F7] transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Volver a niveles
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[#785E6B] font-mono tabular-nums">
            {difficultyConfig.label} · ELO ~{difficultyConfig.elo}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Center: Player Bars & Board */}
        <div className="lg:col-span-7 space-y-3">
          {/* Top Strip: Coach Jorgito */}
          <div className="bg-white border border-rose-200/70 rounded-xl px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <CoachJorgitoAvatar size={44} mood={coachMood} />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-[#261820] truncate">Coach Jorgito</p>
                  <span className="text-xs font-mono text-[#785E6B] tabular-nums">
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
                    <span className="text-[11px] font-mono font-semibold text-[#785E6B] ml-1 tabular-nums">
                      +{coachAdvantage}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="text-xs font-medium shrink-0">
              {coachThinking ? (
                <span className="text-amber-700">Pensando jugada...</span>
              ) : currentTurn === coachColor && phase === 'PLAYING' ? (
                <span className="text-[#BE185D]">Su turno</span>
              ) : (
                <span className="text-[#9E8591]">En espera</span>
              )}
            </div>
          </div>

          {/* Chessboard */}
          <div className="bg-white border border-rose-200/70 rounded-xl p-3 sm:p-4">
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

            {/* Victory / End State Modal Overlay */}
            {phase === 'GAME_OVER' && gameOverInfo && (
              <div className="mt-4 p-4 rounded-xl bg-[#FFF5F7] border border-rose-300 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#785E6B]">
                    {gameOverInfo.termination} · {difficultyConfig.label}
                  </p>
                  <h3 className="text-lg font-bold text-[#261820] mt-0.5">
                    {gameOverInfo.result === 'win'
                      ? '¡Victoria de Paulina María!'
                      : gameOverInfo.result === 'draw'
                      ? 'Tablas (Empate)'
                      : 'Victoria de Coach Jorgito'}
                  </h3>
                  <p className="text-xs text-[#5C4451] mt-1 font-mono tabular-nums">
                    Tu ELO: {gameOverInfo.eloBefore} → {gameOverInfo.eloAfter} (
                    {gameOverInfo.eloAfter >= gameOverInfo.eloBefore ? '+' : ''}
                    {gameOverInfo.eloAfter - gameOverInfo.eloBefore})
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleBackToLevels}
                    className="px-3.5 py-2 text-xs font-medium rounded-lg border border-rose-200 text-[#4A2535] hover:bg-white transition-colors whitespace-nowrap shrink-0"
                  >
                    Cambiar nivel
                  </button>
                  <button
                    type="button"
                    onClick={() => startNewGame(difficulty, playerColor)}
                    className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#BE185D] text-white hover:bg-[#9D174D] transition-colors whitespace-nowrap shrink-0"
                  >
                    Jugar de nuevo
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Strip: Paulina María */}
          <div className="bg-white border border-rose-200/70 rounded-xl px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <PaulinaAvatar size={44} mood={paulinaMood} />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-[#261820] truncate">
                    {progress.playerName}
                  </p>
                  <span className="text-xs font-mono text-[#BE185D] font-semibold tabular-nums">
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
                    <span className="text-[11px] font-mono font-semibold text-[#BE185D] ml-1 tabular-nums">
                      +{playerAdvantage}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="text-xs font-medium shrink-0">
              {isPlayerTurn ? (
                <span className="text-[#BE185D] font-semibold">
                  Tu turno ({playerColor === 'w' ? 'Blancas' : 'Negras'})
                </span>
              ) : phase === 'GAME_OVER' ? (
                <span className="text-[#785E6B]">Partida finalizada</span>
              ) : (
                <span className="text-[#9E8591]">Esperando al Coach</span>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Coach Commentary, Move List & Controls */}
        <aside className="lg:col-span-5 space-y-4">
          {/* Coach Live Feedback */}
          <div className="bg-white border border-rose-200/70 rounded-xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Swords className="w-4 h-4 text-[#BE185D]" />
                <h2 className="text-sm font-semibold text-[#261820]">
                  {difficultyConfig.label} · ELO ~{difficultyConfig.elo}
                </h2>
              </div>
              <BoardThemeSelector value={boardTheme} onChange={onSelectBoardTheme} />
            </div>

            <div className="p-3.5 rounded-lg bg-[#FFF5F7] border border-rose-200/70 text-sm text-[#261820] leading-relaxed">
              {coachMessage}
            </div>

            {/* Action Controls */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2 mt-4">
              <button
                type="button"
                onClick={handleAskHint}
                disabled={!isPlayerTurn}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-rose-200 text-[#4A2535] hover:bg-[#FFF5F7] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                Pedir consejo
              </button>

              <button
                type="button"
                onClick={handleUndoMove}
                disabled={!canUndoMove}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-rose-200 text-[#4A2535] hover:bg-[#FFF5F7] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
              >
                <Undo2 className="w-3.5 h-3.5" />
                Volver jugada
              </button>

              <button
                type="button"
                onClick={() => setBoardOrientation((o) => (o === 'w' ? 'b' : 'w'))}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-rose-200 text-[#4A2535] hover:bg-[#FFF5F7] transition-colors whitespace-nowrap shrink-0"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                Girar tablero
              </button>

              {phase === 'PLAYING' ? (
                <button
                  type="button"
                  onClick={handleResign}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-red-200 text-red-700 hover:bg-red-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <Flag className="w-3.5 h-3.5" />
                  Rendirse
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => startNewGame(difficulty, playerColor)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-[#BE185D] text-white hover:bg-[#9D174D] transition-colors whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Nueva partida
                </button>
              )}
            </div>
          </div>

          {/* Algebraic Move History */}
          <div className="bg-white border border-rose-200/70 rounded-xl p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-semibold text-[#261820]">Registro de Jugadas</h3>
              <button
                type="button"
                onClick={handleBackToLevels}
                className="text-xs font-medium text-[#BE185D] hover:underline whitespace-nowrap shrink-0"
              >
                Cambiar nivel
              </button>
            </div>

            {movePairs.length === 0 ? (
              <p className="text-xs text-[#785E6B] py-6 text-center">
                Aún no hay jugadas, mi bebé. Mueve una pieza blanca para empezar.
              </p>
            ) : (
              <div className="max-h-[260px] overflow-y-auto border border-rose-100 rounded-lg divide-y divide-rose-100">
                {movePairs.map((pair) => (
                  <div
                    key={pair.num}
                    className="grid grid-cols-12 px-3 py-1.5 text-xs font-mono tabular-nums"
                  >
                    <span className="col-span-2 text-[#9E8591]">{pair.num}.</span>
                    <span className="col-span-5 text-[#261820] font-medium">{pair.white}</span>
                    <span className="col-span-5 text-[#5C4451]">{pair.black || ''}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Non-blocking Floating Move & Piropo Pop-up (outside chessboard) */}
      <AnimatePresence mode="wait">
        {floatingBubble && (
          <motion.div
            key={floatingBubble.id}
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none fixed bottom-4 right-4 z-50 w-[calc(100%-2rem)] max-w-[380px]"
          >
            <div className="bg-white/95 backdrop-blur-md border border-[#BE185D]/40 shadow-xl rounded-2xl px-4 py-3 flex items-center gap-3">
              <CoachJorgitoAvatar size={36} mood="celebrating" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-[11px] text-[#9D174D] font-semibold">
                  <Heart className="w-3 h-3 fill-[#BE185D] text-[#BE185D] shrink-0" />
                  <span className="font-mono tabular-nums">
                    {floatingBubble.mover === 'paulina'
                      ? `Tu jugada: ${floatingBubble.san}`
                      : `Coach jugó: ${floatingBubble.san}`}
                  </span>
                </div>
                <p className="text-xs text-[#261820] leading-snug mt-0.5">
                  {floatingBubble.text}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
