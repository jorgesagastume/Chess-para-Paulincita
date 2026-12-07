import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Compass,
  Flag,
  Heart,
  Lightbulb,
  Lock,
  RotateCcw,
  Swords,
  Target,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { LESSONS } from '../data/lessons';
import { CHESS_PROBLEMS } from '../data/problems';
import { getRandomPiropo, getTutorialEncouragement } from '../engine/coachEngine';
import type { PieceType, ProblemCategory, ProgressState } from '../types/chess';
import {
  playCaptureSound,
  playCheckSound,
  playErrorSound,
  playMoveSound,
  playSuccessSound,
} from '../utils/sound';
import { CoachJorgitoAvatar, PaulinaAvatar, type AvatarMood } from './Avatars';
import { BoardThemeSelector, ChessBoard, type BoardTheme } from './ChessBoard';

interface ProblemsJourneyViewProps {
  progress: ProgressState;
  boardTheme: BoardTheme;
  onSelectBoardTheme: (theme: BoardTheme) => void;
  onCompleteProblem: (problemId: string) => void;
  onMarkHintUsed: (problemId: string) => void;
  onBackToTutorials: () => void;
  onGoToPieces: () => void;
  onGoToTraining: () => void;
  onStartPlayMode: () => void;
}

interface BlockThemeMeta {
  id: ProblemCategory;
  label: string;
  shortLabel: string;
  textClass: string;
  softBgClass: string;
  borderClass: string;
  barClass: string;
}

const BLOCK_THEMES: Record<ProblemCategory, BlockThemeMeta> = {
  hanging: {
    id: 'hanging',
    label: '1. Caza en Equipo',
    shortLabel: 'Caza en Equipo',
    textClass: 'text-[#A21652]',
    softBgClass: 'bg-[#FDF2F7]',
    borderClass: 'border-[#F3C6D9]',
    barClass: 'bg-[#C2185B]',
  },
  defense: {
    id: 'defense',
    label: '2. Proteger al Rey',
    shortLabel: 'Proteger al Rey',
    textClass: 'text-[#2B48B8]',
    softBgClass: 'bg-[#EEF3FF]',
    borderClass: 'border-[#C5D5FF]',
    barClass: 'bg-[#3B5BDB]',
  },
  setup: {
    id: 'setup',
    label: '3. Crear Jugadas',
    shortLabel: 'Crear Jugadas',
    textClass: 'text-[#0B776D]',
    softBgClass: 'bg-[#ECFAF7]',
    borderClass: 'border-[#B2E8DF]',
    barClass: 'bg-[#0D9488]',
  },
  mate1: {
    id: 'mate1',
    label: '4. Redes de Mate',
    shortLabel: 'Redes de Mate',
    textClass: 'text-[#B45309]',
    softBgClass: 'bg-[#FFF8EB]',
    borderClass: 'border-[#F7DBA4]',
    barClass: 'bg-[#D97706]',
  },
  combo2: {
    id: 'combo2',
    label: '5. Combos en 2',
    shortLabel: 'Combos en 2',
    textClass: 'text-[#7E22CE]',
    softBgClass: 'bg-[#F8F2FF]',
    borderClass: 'border-[#DEC5FB]',
    barClass: 'bg-[#9333EA]',
  },
  endgame: {
    id: 'endgame',
    label: '6. Finales',
    shortLabel: 'Finales',
    textClass: 'text-[#15803D]',
    softBgClass: 'bg-[#EFFDF3]',
    borderClass: 'border-[#B6EBC5]',
    barClass: 'bg-[#16A34A]',
  },
  tactics: {
    id: 'tactics',
    label: 'Táctica',
    shortLabel: 'Táctica',
    textClass: 'text-[#C2185B]',
    softBgClass: 'bg-[#FDF2F7]',
    borderClass: 'border-[#F3C6D9]',
    barClass: 'bg-[#C2185B]',
  },
};

const BLOCK_ORDER: ProblemCategory[] = [
  'hanging',
  'defense',
  'setup',
  'mate1',
  'combo2',
  'endgame',
];

export const ProblemsJourneyView: React.FC<ProblemsJourneyViewProps> = ({
  progress,
  boardTheme,
  onSelectBoardTheme,
  onCompleteProblem,
  onMarkHintUsed,
  onBackToTutorials,
  onGoToPieces,
  onGoToTraining,
  onStartPlayMode,
}) => {
  const [blockFilter, setBlockFilter] = useState<ProblemCategory | 'all'>('all');
  const [selectedProblemId, setSelectedProblemId] = useState<string>(() => {
    const firstUnsolved = CHESS_PROBLEMS.find((p) => !progress.solvedProblems.includes(p.id));
    return firstUnsolved ? firstUnsolved.id : CHESS_PROBLEMS[0].id;
  });

  const currentProblem = useMemo(
    () => CHESS_PROBLEMS.find((p) => p.id === selectedProblemId) || CHESS_PROBLEMS[0],
    [selectedProblemId]
  );

  const activeBlockTheme = BLOCK_THEMES[currentProblem.category];

  const [boardFen, setBoardFen] = useState<string>(currentProblem.fen);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [plyIndex, setPlyIndex] = useState<number>(0);
  const [status, setStatus] = useState<'active' | 'waiting_reply' | 'error' | 'success'>('active');
  const [coachFeedback, setCoachFeedback] = useState<string>(currentProblem.instruction);

  const [visibleHintProblemId, setVisibleHintProblemId] = useState<string | null>(null);

  const [floatingBubble, setFloatingBubble] = useState<{
    id: number;
    san: string;
    text: string;
  } | null>(null);

  const bubbleTimerRef = useRef<number | null>(null);
  const replyTimerRef = useRef<number | null>(null);

  const scheduleBubbleAutoHide = (delayMs: number = 10000) => {
    if (bubbleTimerRef.current) {
      window.clearTimeout(bubbleTimerRef.current);
    }
    bubbleTimerRef.current = window.setTimeout(() => setFloatingBubble(null), delayMs);
  };

  const pauseBubbleAutoHide = () => {
    if (bubbleTimerRef.current) {
      window.clearTimeout(bubbleTimerRef.current);
      bubbleTimerRef.current = null;
    }
  };

  const clearTimers = () => {
    pauseBubbleAutoHide();
    if (replyTimerRef.current) {
      window.clearTimeout(replyTimerRef.current);
      replyTimerRef.current = null;
    }
  };

  useEffect(() => {
    clearTimers();
    setBoardFen(currentProblem.fen);
    setLastMove(null);
    setPlyIndex(0);
    setStatus('active');
    setCoachFeedback(currentProblem.instruction);
    setVisibleHintProblemId(null);
    setFloatingBubble(null);
  }, [currentProblem]);

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const filteredProblems = useMemo(() => {
    if (blockFilter === 'all') return CHESS_PROBLEMS;
    return CHESS_PROBLEMS.filter((p) => p.category === blockFilter);
  }, [blockFilter]);

  const hintAlreadyUsed = progress.usedProblemHints.includes(currentProblem.id);
  const isHintCurrentlyVisible = visibleHintProblemId === currentProblem.id;
  const isSolvedBefore = progress.solvedProblems.includes(currentProblem.id);

  const handleSelectProblem = (problemId: string) => {
    setSelectedProblemId(problemId);
  };

  const handleSelectBlock = (cat: ProblemCategory) => {
    if (blockFilter === cat) {
      setBlockFilter('all');
      return;
    }
    setBlockFilter(cat);
    const items = CHESS_PROBLEMS.filter((p) => p.category === cat);
    const nextUnsolved = items.find((p) => !progress.solvedProblems.includes(p.id));
    if (nextUnsolved || items[0]) {
      setSelectedProblemId((nextUnsolved || items[0]).id);
    }
  };

  const handleResetProblem = () => {
    clearTimers();
    setBoardFen(currentProblem.fen);
    setLastMove(null);
    setPlyIndex(0);
    setStatus('active');
    setCoachFeedback(currentProblem.instruction);
    setVisibleHintProblemId(null);
    setFloatingBubble(null);
  };

  const handleShowSingleHint = () => {
    if (hintAlreadyUsed || status === 'success') return;
    onMarkHintUsed(currentProblem.id);
    setVisibleHintProblemId(currentProblem.id);
  };

  const triggerSuccess = (san: string) => {
    setStatus('success');
    const piropo = getRandomPiropo();
    setCoachFeedback(currentProblem.successExplanation);
    onCompleteProblem(currentProblem.id);

    setFloatingBubble({ id: Date.now(), san, text: piropo });
    scheduleBubbleAutoHide(10000);
    window.setTimeout(() => playSuccessSound(), 140);
  };

  const handleMove = (from: string, to: string, promotion?: PieceType) => {
    if (status === 'success' || status === 'waiting_reply') return false;

    const chess = new Chess(boardFen);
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

    const uciNoPromo = `${from}${to}`;
    const uciWithPromo = promotion ? `${from}${to}${promotion}` : uciNoPromo;
    const expectedUci = currentProblem.solutionLine[plyIndex];

    const matchesExpected =
      expectedUci.length === 5
        ? uciWithPromo === expectedUci
        : uciNoPromo === expectedUci || uciWithPromo === expectedUci;

    const matchesExtraFirst =
      plyIndex === 0 &&
      (currentProblem.extraAcceptedFirstMoves?.includes(uciWithPromo) ||
        currentProblem.extraAcceptedFirstMoves?.includes(uciNoPromo));

    if (!matchesExpected && !matchesExtraFirst) {
      playErrorSound();
      setStatus('error');
      setCoachFeedback(
        `Esa jugada no cumple el objetivo concreto (${currentProblem.goalLabel}). ${getTutorialEncouragement()}`
      );
      return false;
    }

    setBoardFen(chess.fen());
    setLastMove({ from, to });

    if (chess.inCheck()) {
      playCheckSound();
    } else if (moveResult.captured) {
      playCaptureSound();
    } else {
      playMoveSound();
    }

    const isLastPly = plyIndex >= currentProblem.solutionLine.length - 1;
    if (isLastPly || (matchesExtraFirst && currentProblem.solutionLine.length === 1)) {
      triggerSuccess(moveResult.san);
      return true;
    }

    const replyUci = currentProblem.solutionLine[plyIndex + 1];
    setStatus('waiting_reply');
    setCoachFeedback(
      '¡Bien! Primer paso listo, mi princesa. Observa la respuesta y mueve tu segunda pieza...'
    );

    replyTimerRef.current = window.setTimeout(() => {
      const replyChess = new Chess(chess.fen());
      try {
        const replyMove = replyChess.move({
          from: replyUci.slice(0, 2) as Square,
          to: replyUci.slice(2, 4) as Square,
          promotion: (replyUci[4] as PieceType) || 'q',
        });
        if (replyMove) {
          setBoardFen(replyChess.fen());
          setLastMove({ from: replyMove.from, to: replyMove.to });
          setPlyIndex(plyIndex + 2);
          setStatus('active');
          setCoachFeedback('¡Tu turno! Mueve tu segunda pieza para completar el objetivo.');
          if (replyChess.inCheck()) {
            playCheckSound();
          } else if (replyMove.captured) {
            playCaptureSound();
          } else {
            playMoveSound();
          }
        }
      } catch {
        setStatus('active');
      }
    }, 2000);

    return true;
  };

  const currentIdx = CHESS_PROBLEMS.findIndex((p) => p.id === currentProblem.id);
  const prevProblem = currentIdx > 0 ? CHESS_PROBLEMS[currentIdx - 1] : null;
  const nextProblem =
    currentIdx < CHESS_PROBLEMS.length - 1 ? CHESS_PROBLEMS[currentIdx + 1] : null;

  const coachMood: AvatarMood =
    status === 'success' ? 'celebrating' : status === 'error' ? 'thinking' : 'happy';

  const solvedCount = progress.solvedProblems.length;
  const totalCount = CHESS_PROBLEMS.length;
  const solvedPct = Math.round((solvedCount / totalCount) * 100);

  const pieceLessons = LESSONS.filter((l) => l.category === 'pieces');
  const trainingLessons = LESSONS.filter((l) => l.category !== 'pieces');
  const piecesDone = pieceLessons.filter((l) => progress.completedLessons.includes(l.id)).length;
  const trainingDone = trainingLessons.filter((l) => progress.completedLessons.includes(l.id)).length;

  return (
    <div className="space-y-5">
      {/* Top 3-Phase Journey Header + 6 Tactical Challenge Blocks */}
      <section className="bg-white/95 border border-[#EDD6E0] shadow-[0_4px_20px_-8px_rgba(88,28,60,0.1)] rounded-2xl p-4 sm:p-5 space-y-4">
        {/* 3-Step Route Strip */}
        <div className="flex flex-col md:flex-row items-stretch gap-2.5 pb-4 border-b border-[#F3E2EA]">
          <button
            type="button"
            onClick={onGoToPieces}
            className="flex-1 text-left px-3.5 py-2.5 rounded-xl border border-[#EFE1E8] bg-[#FCF9FB] hover:bg-[#FDF2F7] hover:border-[#F3C6D9] transition-all flex items-center justify-between gap-2"
          >
            <div>
              <span className="text-[11px] font-bold text-[#A21652] block">Paso 1</span>
              <span className="text-xs sm:text-sm font-bold text-[#261820]">Las Piezas</span>
            </div>
            <span className="text-[11px] font-mono text-[#705563] tabular-nums">
              {piecesDone}/{pieceLessons.length}
            </span>
          </button>

          <div className="hidden md:flex items-center justify-center text-[#C9A6B6] shrink-0">
            <ChevronRight className="w-4 h-4" />
          </div>

          <button
            type="button"
            onClick={onGoToTraining}
            className="flex-1 text-left px-3.5 py-2.5 rounded-xl border border-[#EFE1E8] bg-[#FCF9FB] hover:bg-[#EEF3FF] hover:border-[#C5D5FF] transition-all flex items-center justify-between gap-2"
          >
            <div>
              <span className="text-[11px] font-bold text-[#2B48B8] block">Paso 2</span>
              <span className="text-xs sm:text-sm font-bold text-[#261820]">Entrenamiento</span>
            </div>
            <span className="text-[11px] font-mono text-[#705563] tabular-nums">
              {trainingDone}/{trainingLessons.length}
            </span>
          </button>

          <div className="hidden md:flex items-center justify-center text-[#C9A6B6] shrink-0">
            <ChevronRight className="w-4 h-4" />
          </div>

          <div className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#DEC5FB] bg-gradient-to-br from-[#FBF6FF] to-[#FDF2F8] shadow-sm flex items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold text-[#7E22CE] flex items-center gap-1">
                <Flag className="w-3 h-3" />
                Paso 3 · Estás aquí
              </span>
              <span className="text-xs sm:text-sm font-bold text-[#261820]">Los 100 Desafíos</span>
            </div>
            <span className="text-[11px] font-mono font-semibold text-[#7E22CE] tabular-nums">
              {solvedCount}/{totalCount}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#F8F2FF] border border-[#DEC5FB] flex items-center justify-center text-[#7E22CE]">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#261820]">
                Paso 3 · Los 100 Desafíos
              </h2>
              <p className="text-xs text-[#705563] tabular-nums">
                {solvedCount} de {totalCount} desafíos resueltos ({solvedPct}%)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {blockFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setBlockFilter('all')}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E7CBD7] text-[#59414E] hover:bg-[#FDF8FA] transition-colors whitespace-nowrap shrink-0"
              >
                Ver los 100 desafíos
              </button>
            )}
            <button
              type="button"
              onClick={onBackToTutorials}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E7CBD7] text-[#4A2535] hover:bg-[#FDF2F7] transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Volver a Entrenamiento
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {BLOCK_ORDER.map((cat, idx) => {
            const meta = BLOCK_THEMES[cat];
            const items = CHESS_PROBLEMS.filter((p) => p.category === cat);
            const solvedInBlock = items.filter((p) =>
              progress.solvedProblems.includes(p.id)
            ).length;
            const pct = Math.round((solvedInBlock / items.length) * 100);
            const isActive =
              blockFilter === cat ||
              (blockFilter === 'all' && currentProblem.category === cat);

            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleSelectBlock(cat)}
                className={`text-left p-2.5 rounded-xl border transition-all ${
                  isActive
                    ? `${meta.softBgClass} ${meta.borderClass} shadow-sm`
                    : 'bg-[#FCF9FB] border-[#EFE1E8] hover:border-[#DFC2D0] hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className={`text-[11px] font-semibold ${meta.textClass}`}>
                    Bloque {idx + 1}
                  </span>
                  <span className="text-[11px] font-mono text-[#705563] tabular-nums">
                    {solvedInBlock}/{items.length}
                  </span>
                </div>
                <p className="text-xs font-bold text-[#261820] truncate">{meta.shortLabel}</p>
                <div className="w-full h-1.5 bg-white border border-black/5 rounded-full overflow-hidden mt-2">
                  <div
                    className={`h-full transition-all duration-300 ${meta.barClass}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar: 100 Problems Navigator */}
        <aside className="lg:col-span-4 bg-white/95 border border-[#EDD6E0] shadow-[0_4px_20px_-8px_rgba(88,28,60,0.1)] rounded-2xl p-5 order-2 lg:order-1">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="text-base font-bold text-[#261820]">
                {blockFilter === 'all' ? 'Mapa de los 100 Desafíos' : BLOCK_THEMES[blockFilter].label}
              </h3>
              <p className="text-xs text-[#705563] mt-0.5 tabular-nums">
                Toca un número para ir directo a ese desafío
              </p>
            </div>
            <span className="text-xs font-mono font-semibold text-[#C2185B] tabular-nums">
              {solvedPct}%
            </span>
          </div>

          <div className="w-full h-2 bg-[#F5E6ED] rounded-full overflow-hidden mb-4">
            <div
              className="h-full bg-gradient-to-r from-[#C2185B] to-[#3B5BDB] transition-all duration-300"
              style={{ width: `${solvedPct}%` }}
            />
          </div>

          {/* Problem Grid (1 - 100) */}
          <div className="academy-scroll grid grid-cols-5 gap-1.5 max-h-[420px] overflow-y-auto pr-1">
            {filteredProblems.map((prob) => {
              const isSelected = prob.id === currentProblem.id;
              const isSolved = progress.solvedProblems.includes(prob.id);
              const probTheme = BLOCK_THEMES[prob.category];

              return (
                <button
                  key={prob.id}
                  type="button"
                  onClick={() => handleSelectProblem(prob.id)}
                  title={`#${prob.number} · ${prob.title}`}
                  className={`relative h-9 rounded-lg text-xs font-mono font-semibold transition-all flex items-center justify-center border ${
                    isSelected
                      ? `${probTheme.barClass} text-white border-transparent shadow-sm`
                      : isSolved
                      ? `${probTheme.softBgClass} ${probTheme.textClass} ${probTheme.borderClass}`
                      : 'bg-[#FCF8FA] text-[#4A2535] border-[#EAD5DF] hover:bg-white'
                  }`}
                >
                  {prob.number}
                  {isSolved && !isSelected && (
                    <span className="sr-only">Resuelto</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-4 pt-3.5 border-t border-[#F3E2EA] flex items-center justify-between gap-2 text-xs">
            <span className="text-[#705563]">
              Color por etapa · 1 pista única por reto
            </span>
          </div>
        </aside>

        {/* Center + Right: Active Problem Stage */}
        <div className="lg:col-span-8 space-y-5 order-1 lg:order-2">
          {/* Problem Header Card */}
          <section className="bg-white/95 border border-[#EDD6E0] shadow-[0_4px_20px_-8px_rgba(88,28,60,0.1)] rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
              <p className={`text-xs font-semibold ${activeBlockTheme.textClass}`}>
                {currentProblem.categoryLabel} · Problema #{currentProblem.number} de {totalCount}
              </p>
              <div className="flex items-center gap-2 text-xs font-mono tabular-nums">
                {isSolvedBefore ? (
                  <span className="inline-flex items-center gap-1 text-[#0B776D] font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Resuelto
                  </span>
                ) : (
                  <span className="text-[#705563]">Pendiente</span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h1 className="text-xl sm:text-2xl font-bold text-[#261820] tracking-tight">
                {currentProblem.number}. {currentProblem.title}
              </h1>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${activeBlockTheme.textClass} ${activeBlockTheme.softBgClass} border ${activeBlockTheme.borderClass} px-3 py-1 rounded-lg`}
              >
                <Target className="w-3.5 h-3.5" />
                {currentProblem.goalLabel}
              </span>
            </div>
          </section>

          {/* Interactive Board + Coach Sidebar */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Board Column */}
            <div className="xl:col-span-7 bg-white/95 border border-[#EDD6E0] shadow-[0_4px_20px_-8px_rgba(88,28,60,0.1)] rounded-2xl p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3">
                <div className="flex items-center gap-2.5 shrink-0">
                  <PaulinaAvatar
                    size={38}
                    mood={status === 'success' ? 'celebrating' : 'happy'}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#261820] whitespace-nowrap">
                      {progress.playerName}
                    </p>
                    <p className="text-xs text-[#705563] whitespace-nowrap">
                      Juegas con: {currentProblem.playerColor === 'b' ? 'Piezas Negras' : 'Piezas Blancas'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap justify-end">
                  <BoardThemeSelector value={boardTheme} onChange={onSelectBoardTheme} />
                  <button
                    type="button"
                    onClick={handleResetProblem}
                    className="p-2 text-[#705563] hover:text-[#261820] hover:bg-[#FAF0F4] rounded-lg transition-colors"
                    title="Reiniciar problema"
                    aria-label="Reiniciar problema"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <ChessBoard
                fen={boardFen}
                orientation={currentProblem.playerColor}
                interactive={status !== 'success' && status !== 'waiting_reply'}
                allowedColor={currentProblem.playerColor}
                onMove={handleMove}
                lastMove={lastMove}
                arrows={
                  isHintCurrentlyVisible && status !== 'success' && currentProblem.hintArrow
                    ? [currentProblem.hintArrow]
                    : []
                }
                boardTheme={boardTheme}
              />

              {/* Bottom Prev / Next Bar */}
              <div className="flex items-center justify-between gap-3 mt-4 pt-3 border-t border-[#F3E2EA]">
                <button
                  type="button"
                  onClick={() => prevProblem && handleSelectProblem(prevProblem.id)}
                  disabled={!prevProblem}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E7CBD7] text-[#4A2535] hover:bg-[#FDF2F7] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
                >
                  ← Anterior
                </button>
                <span className="text-xs font-mono text-[#705563] tabular-nums">
                  Reto #{currentProblem.number} / {totalCount}
                </span>
                <button
                  type="button"
                  onClick={() => nextProblem && handleSelectProblem(nextProblem.id)}
                  disabled={!nextProblem}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E7CBD7] text-[#4A2535] hover:bg-[#FDF2F7] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
                >
                  Siguiente →
                </button>
              </div>
            </div>

            {/* Right Coach & Single-Hint Panel */}
            <div className="xl:col-span-5 space-y-4">
              <div className="bg-white/95 border border-[#EDD6E0] shadow-[0_4px_20px_-8px_rgba(88,28,60,0.1)] rounded-2xl p-5">
                <div className="flex items-center gap-3 mb-3">
                  <CoachJorgitoAvatar size={52} mood={coachMood} />
                  <div>
                    <p className="text-sm font-bold text-[#261820]">Coach Jorgito</p>
                    <p className="text-xs text-[#705563]">
                      Reto táctico #{currentProblem.number} · Paso {Math.floor(plyIndex / 2) + 1} de{' '}
                      {Math.ceil(currentProblem.solutionLine.length / 2)}
                    </p>
                  </div>
                </div>

                <div
                  className={`p-3.5 rounded-xl border text-sm leading-relaxed ${
                    status === 'success'
                      ? 'bg-[#FDF2F8] border-[#C2185B]/35 text-[#831843]'
                      : status === 'error'
                      ? 'bg-amber-50 border-amber-300/80 text-amber-950'
                      : 'bg-[#FCF9FB] border-[#EDD6E0] text-[#261820]'
                  }`}
                >
                  {coachFeedback}
                </div>

                {isHintCurrentlyVisible && status !== 'success' && (
                  <div className="mt-3 p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900 leading-relaxed">
                    <span className="font-semibold">Pista única del Coach: </span>
                    {currentProblem.hint}
                    <span className="block text-[11px] text-sky-700 mt-1">
                      Esta pista ya fue utilizada y no volverá a mostrarse en este problema.
                    </span>
                  </div>
                )}

                {hintAlreadyUsed && !isHintCurrentlyVisible && status !== 'success' && (
                  <div className="mt-3 p-2.5 rounded-xl bg-stone-50 border border-stone-200 text-[11px] text-stone-600 flex items-center gap-2">
                    <Lock className="w-3.5 h-3.5 shrink-0 text-stone-500" />
                    <span>Ya utilizaste tu única pista disponible en este problema.</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 mt-4">
                  {status !== 'success' ? (
                    <button
                      type="button"
                      onClick={handleShowSingleHint}
                      disabled={hintAlreadyUsed || status === 'waiting_reply'}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                        hintAlreadyUsed
                          ? 'border-stone-200 bg-stone-100 text-stone-400 cursor-not-allowed'
                          : 'border-[#E7CBD7] text-[#4A2535] hover:bg-[#FDF2F7]'
                      }`}
                    >
                      <Lightbulb className="w-3.5 h-3.5 text-[#D97706]" />
                      {hintAlreadyUsed ? 'Pista usada (0/1)' : 'Ver pista única (1/1)'}
                    </button>
                  ) : nextProblem ? (
                    <button
                      type="button"
                      onClick={() => handleSelectProblem(nextProblem.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg bg-gradient-to-r from-[#C2185B] to-[#9D174D] text-white shadow-sm hover:from-[#AD1457] hover:to-[#831843] transition-all whitespace-nowrap shrink-0"
                    >
                      Siguiente problema (#{nextProblem.number})
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onStartPlayMode}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg bg-gradient-to-r from-[#C2185B] to-[#9D174D] text-white shadow-sm hover:from-[#AD1457] hover:to-[#831843] transition-all whitespace-nowrap shrink-0"
                    >
                      <Swords className="w-3.5 h-3.5" />
                      Retar a Coach Jorgito
                    </button>
                  )}

                  {status === 'error' && (
                    <button
                      type="button"
                      onClick={handleResetProblem}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-[#FAF0F4] text-[#4A2535] hover:bg-[#F3DFE8] transition-colors whitespace-nowrap shrink-0"
                    >
                      Reintentar
                    </button>
                  )}
                </div>
              </div>

              {/* Journey Rule & Progress Summary Card */}
              <div className="bg-white/95 border border-[#EDD6E0] shadow-[0_4px_20px_-8px_rgba(88,28,60,0.1)] rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-bold text-[#261820]">
                  Reglas del Recorrido de 100 Desafíos
                </h3>
                <ul className="space-y-2 text-xs text-[#59414E] leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span className="font-mono font-bold text-[#C2185B]">01.</span>
                    <span>
                      Cada reto requiere coordinar tus piezas (2 jugadas en equipo) para cazar piezas, proteger al Rey, crear amenazas o dar mate.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-mono font-bold text-[#3B5BDB]">02.</span>
                    <span>
                      Solo podrás ver una pista una única vez por cada problema. Si la usas, quedará bloqueada para ese reto.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-mono font-bold text-[#0D9488]">03.</span>
                    <span>
                      Cada reto completado suma +30 XP y sube tu ELO estimado en tiempo real.
                    </span>
                  </li>
                </ul>

                <div className="pt-3 border-t border-[#F3E2EA] flex items-center justify-between gap-2">
                  <span className="text-xs text-[#705563]">¿Lista para una partida?</span>
                  <button
                    type="button"
                    onClick={onStartPlayMode}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C2185B] hover:underline whitespace-nowrap shrink-0"
                  >
                    <Swords className="w-3.5 h-3.5" />
                    Jugar vs Coach
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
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
              <CoachJorgitoAvatar size={34} mood="celebrating" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[11px] text-[#9D174D] font-semibold">
                  <Heart className="w-3 h-3 fill-[#C2185B] text-[#C2185B] shrink-0" />
                  <span className="font-mono">Jugada exacta: {floatingBubble.san}</span>
                </div>
                <p className="text-xs text-[#261820] leading-snug mt-0.5">
                  {floatingBubble.text}
                </p>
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
