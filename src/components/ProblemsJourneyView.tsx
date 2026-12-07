import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Heart,
  Lightbulb,
  Lock,
  RotateCcw,
  Swords,
  Target,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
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
  onStartPlayMode: () => void;
}

const BLOCK_FILTERS: Array<{ id: ProblemCategory | 'all'; label: string }> = [
  { id: 'all', label: 'Todos (100)' },
  { id: 'hanging', label: '1. Caza en Equipo' },
  { id: 'defense', label: '2. Proteger al Rey' },
  { id: 'setup', label: '3. Crear Jugadas' },
  { id: 'mate1', label: '4. Redes de Mate' },
  { id: 'combo2', label: '5. Combos en 2' },
  { id: 'endgame', label: '6. Finales' },
];

export const ProblemsJourneyView: React.FC<ProblemsJourneyViewProps> = ({
  progress,
  boardTheme,
  onSelectBoardTheme,
  onCompleteProblem,
  onMarkHintUsed,
  onBackToTutorials,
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

  const [boardFen, setBoardFen] = useState<string>(currentProblem.fen);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [plyIndex, setPlyIndex] = useState<number>(0);
  const [status, setStatus] = useState<'active' | 'waiting_reply' | 'error' | 'success'>('active');
  const [coachFeedback, setCoachFeedback] = useState<string>(currentProblem.instruction);

  // Strict 1-time hint visibility: only visible during the current active attempt right after clicking,
  // and only if it wasn't previously consumed in progress.usedProblemHints.
  const [visibleHintProblemId, setVisibleHintProblemId] = useState<string | null>(null);

  const [floatingBubble, setFloatingBubble] = useState<{
    id: number;
    san: string;
    text: string;
  } | null>(null);

  const bubbleTimerRef = useRef<number | null>(null);
  const replyTimerRef = useRef<number | null>(null);

  const clearTimers = () => {
    if (bubbleTimerRef.current) {
      window.clearTimeout(bubbleTimerRef.current);
      bubbleTimerRef.current = null;
    }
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

    if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
    setFloatingBubble({ id: Date.now(), san, text: piropo });
    bubbleTimerRef.current = window.setTimeout(() => setFloatingBubble(null), 3500);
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

    // Valid solution move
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

    // Play Coach auto-reply for 2-piece combinations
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
    }, 520);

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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Sidebar: 100 Problems Navigator */}
      <aside className="lg:col-span-4 bg-white border border-rose-200/70 rounded-xl p-5 order-2 lg:order-1">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-lg font-semibold text-[#261820]">Recorrido de 100 Problemas</h2>
            <p className="text-xs text-[#785E6B] mt-0.5 tabular-nums">
              {solvedCount} de {totalCount} retos resueltos
            </p>
          </div>
          <span className="text-xs font-mono font-semibold text-[#BE185D] tabular-nums">
            {solvedPct}%
          </span>
        </div>

        <div className="w-full h-2 bg-rose-100 rounded-full overflow-hidden mb-4">
          <div
            className="h-full bg-[#BE185D] transition-all duration-300"
            style={{ width: `${solvedPct}%` }}
          />
        </div>

        {/* Category Filter */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-[#FAF1F4] rounded-lg mb-4">
          {BLOCK_FILTERS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setBlockFilter(tab.id)}
              className={`px-2 py-1.5 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap truncate ${
                tab.id === 'all' ? 'col-span-2' : ''
              } ${
                blockFilter === tab.id
                  ? 'bg-white text-[#261820] shadow-sm font-semibold'
                  : 'text-[#785E6B] hover:text-[#261820]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Problem Grid (1 - 100) */}
        <div className="grid grid-cols-5 gap-1.5 max-h-[380px] overflow-y-auto pr-1">
          {filteredProblems.map((prob) => {
            const isSelected = prob.id === currentProblem.id;
            const isSolved = progress.solvedProblems.includes(prob.id);
            const hintUsed = progress.usedProblemHints.includes(prob.id);

            return (
              <button
                key={prob.id}
                type="button"
                onClick={() => handleSelectProblem(prob.id)}
                title={`#${prob.number} · ${prob.title}`}
                className={`relative h-9 rounded-lg text-xs font-mono font-semibold transition-colors flex items-center justify-center border ${
                  isSelected
                    ? 'bg-[#4A2535] text-white border-[#4A2535]'
                    : isSolved
                    ? 'bg-[#BE185D]/12 text-[#9D174D] border-[#BE185D]/30 hover:bg-[#BE185D]/20'
                    : 'bg-[#FFF9FA] text-[#4A2535] border-rose-200/70 hover:bg-[#FAF1F4]'
                }`}
              >
                {prob.number}
                {isSolved && !isSelected && (
                  <span
                    className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-[#BE185D]"
                    aria-hidden="true"
                  />
                )}
                {hintUsed && !isSolved && !isSelected && (
                  <span
                    className="absolute bottom-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-amber-400"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-4 pt-3.5 border-t border-rose-100 flex items-center justify-between gap-2 text-xs">
          <button
            type="button"
            onClick={onBackToTutorials}
            className="inline-flex items-center gap-1.5 text-[#785E6B] hover:text-[#261820] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver a Lecciones
          </button>
          <span className="text-[11px] text-[#9E8591]">1 pista única por reto</span>
        </div>
      </aside>

      {/* Center + Right: Active Problem Stage */}
      <div className="lg:col-span-8 space-y-5 order-1 lg:order-2">
        {/* Problem Header Card */}
        <section className="bg-white border border-rose-200/70 rounded-xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
            <p className="text-xs font-medium text-[#BE185D]">
              {currentProblem.categoryLabel} · Problema #{currentProblem.number} de {totalCount}
            </p>
            <div className="flex items-center gap-2 text-xs font-mono tabular-nums">
              {isSolvedBefore ? (
                <span className="inline-flex items-center gap-1 text-[#BE185D] font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Resuelto
                </span>
              ) : (
                <span className="text-[#785E6B]">Pendiente</span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h1 className="text-2xl font-bold text-[#261820] tracking-tight">
              {currentProblem.number}. {currentProblem.title}
            </h1>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#831843] bg-[#FDF2F8] border border-[#BE185D]/25 px-3 py-1 rounded-lg">
              <Target className="w-3.5 h-3.5 text-[#BE185D]" />
              {currentProblem.goalLabel}
            </span>
          </div>
        </section>

        {/* Interactive Board + Coach Sidebar */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Board Column */}
          <div className="xl:col-span-7 bg-white border border-rose-200/70 rounded-xl p-4 sm:p-5">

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
                  <p className="text-xs text-[#785E6B] whitespace-nowrap">
                    Juegas con: {currentProblem.playerColor === 'b' ? 'Piezas Negras' : 'Piezas Blancas'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap justify-end">
                <BoardThemeSelector value={boardTheme} onChange={onSelectBoardTheme} />
                <button
                  type="button"
                  onClick={handleResetProblem}
                  className="p-2 text-[#785E6B] hover:text-[#261820] hover:bg-[#FAF1F4] rounded-lg transition-colors"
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
            <div className="flex items-center justify-between gap-3 mt-4 pt-3 border-t border-rose-100">
              <button
                type="button"
                onClick={() => prevProblem && handleSelectProblem(prevProblem.id)}
                disabled={!prevProblem}
                className="px-3 py-1.5 text-xs font-medium rounded-md border border-rose-200 text-[#4A2535] hover:bg-[#FFF5F7] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
              >
                ← Problema anterior
              </button>
              <span className="text-xs font-mono text-[#785E6B] tabular-nums">
                #{currentProblem.number} / {totalCount}
              </span>
              <button
                type="button"
                onClick={() => nextProblem && handleSelectProblem(nextProblem.id)}
                disabled={!nextProblem}
                className="px-3 py-1.5 text-xs font-medium rounded-md border border-rose-200 text-[#4A2535] hover:bg-[#FFF5F7] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
              >
                Siguiente →
              </button>
            </div>
          </div>

          {/* Right Coach & Single-Hint Panel */}
          <div className="xl:col-span-5 space-y-4">
            <div className="bg-white border border-rose-200/70 rounded-xl p-5">
              <div className="flex items-center gap-3 mb-3">
                <CoachJorgitoAvatar size={52} mood={coachMood} />
                <div>
                  <p className="text-sm font-semibold text-[#261820]">Coach Jorgito</p>
                  <p className="text-xs text-[#785E6B]">
                    Reto táctico #{currentProblem.number} · Paso {Math.floor(plyIndex / 2) + 1} de{' '}
                    {Math.ceil(currentProblem.solutionLine.length / 2)}
                  </p>
                </div>
              </div>

              <div
                className={`p-3.5 rounded-lg border text-sm leading-relaxed ${
                  status === 'success'
                    ? 'bg-[#FDF2F8] border-[#BE185D]/35 text-[#831843]'
                    : status === 'error'
                    ? 'bg-amber-50 border-amber-300/80 text-amber-950'
                    : 'bg-[#FFF9FA] border-rose-200/70 text-[#261820]'
                }`}
              >
                {coachFeedback}
              </div>

              {/* Single-use Hint Display: ONLY shown during the active attempt right after clicking */}
              {isHintCurrentlyVisible && status !== 'success' && (
                <div className="mt-3 p-3 rounded-lg bg-sky-50 border border-sky-200 text-xs text-sky-900 leading-relaxed">
                  <span className="font-semibold">Pista única del Coach: </span>
                  {currentProblem.hint}
                  <span className="block text-[11px] text-sky-700 mt-1">
                    Esta pista ya fue utilizada y no volverá a mostrarse en este problema.
                  </span>
                </div>
              )}

              {hintAlreadyUsed && !isHintCurrentlyVisible && status !== 'success' && (
                <div className="mt-3 p-2.5 rounded-lg bg-stone-50 border border-stone-200 text-[11px] text-stone-600 flex items-center gap-2">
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
                        : 'border-rose-200 text-[#4A2535] hover:bg-[#FFF5F7]'
                    }`}
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    {hintAlreadyUsed ? 'Pista usada (0/1)' : 'Ver pista única (1/1)'}
                  </button>
                ) : nextProblem ? (
                  <button
                    type="button"
                    onClick={() => handleSelectProblem(nextProblem.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#BE185D] text-white hover:bg-[#9D174D] transition-colors whitespace-nowrap shrink-0"
                  >
                    Siguiente problema (#{nextProblem.number})
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onStartPlayMode}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#BE185D] text-white hover:bg-[#9D174D] transition-colors whitespace-nowrap shrink-0"
                  >
                    <Swords className="w-3.5 h-3.5" />
                    Retar a Coach Jorgito
                  </button>
                )}

                {status === 'error' && (
                  <button
                    type="button"
                    onClick={handleResetProblem}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-[#FAF1F4] text-[#4A2535] hover:bg-[#F4E1E8] transition-colors whitespace-nowrap shrink-0"
                  >
                    Reintentar
                  </button>
                )}
              </div>
            </div>

            {/* Journey Rule & Progress Summary Card */}
            <div className="bg-white border border-rose-200/70 rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-semibold text-[#261820]">
                Reglas del Recorrido de 100 Retos
              </h3>
              <ul className="space-y-2 text-xs text-[#5C4451] leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="font-mono font-semibold text-[#BE185D]">01.</span>
                  <span>
                    Cada reto requiere mover más de una pieza (2 jugadas en equipo) para lograr un objetivo concreto: cazar piezas, proteger al Rey, crear amenazas o dar mate.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-mono font-semibold text-[#BE185D]">02.</span>
                  <span>
                    Solo podrás ver una pista una única vez por cada problema. Si la usas, quedará bloqueada para ese reto.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-mono font-semibold text-[#BE185D]">03.</span>
                  <span>
                    Cada reto completado suma +30 XP y sube tu ELO estimado en tiempo real.
                  </span>
                </li>
              </ul>

              <div className="pt-3 border-t border-rose-100 flex items-center justify-between gap-2">
                <span className="text-xs text-[#785E6B]">¿Quieres ponerte a prueba en partida?</span>
                <button
                  type="button"
                  onClick={onStartPlayMode}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#BE185D] hover:underline whitespace-nowrap shrink-0"
                >
                  <Swords className="w-3.5 h-3.5" />
                  Jugar vs Coach
                </button>
              </div>
            </div>
          </div>
        </div>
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
              <CoachJorgitoAvatar size={34} mood="celebrating" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[11px] text-[#9D174D] font-semibold">
                  <Heart className="w-3 h-3 fill-[#BE185D] text-[#BE185D] shrink-0" />
                  <span className="font-mono">Jugada exacta: {floatingBubble.san}</span>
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
