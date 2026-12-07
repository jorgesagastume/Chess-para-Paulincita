import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import { ArrowRight, CheckCircle2, Heart, Lightbulb, Play, RotateCcw, SkipForward, Swords } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { LESSONS } from '../data/lessons';
import { getRandomPiropo, getTutorialEncouragement } from '../engine/coachEngine';
import type { LessonCategory, PieceType, ProgressState, TutorialStep } from '../types/chess';
import { playCaptureSound, playCheckSound, playErrorSound, playMoveSound, playSuccessSound } from '../utils/sound';
import { CoachJorgitoAvatar, PaulinaAvatar, type AvatarMood } from './Avatars';
import { BoardThemeSelector, ChessBoard, type BoardDemoOverlay, type BoardTheme } from './ChessBoard';
import { ChessPieceSvg } from './ChessPieces';

interface TutorialViewProps {
  progress: ProgressState;
  boardTheme: BoardTheme;
  onSelectBoardTheme: (theme: BoardTheme) => void;
  onRecordAttempt: (success: boolean) => void;
  onCompleteStep: (lessonId: string, stepId: string, totalSteps: number) => void;
  onStartProblemsJourney: () => void;
  onStartPlayMode: () => void;
}

const CATEGORY_TABS: Array<{ id: LessonCategory | 'all'; label: string }> = [
  { id: 'all', label: 'Todas' },
  { id: 'pieces', label: '1. Piezas' },
  { id: 'rules', label: '2. Reglas' },
  { id: 'openings', label: '3. Apertura' },
  { id: 'middlegame', label: '4. Medio Juego' },
];

export const TutorialView: React.FC<TutorialViewProps> = ({
  progress,
  boardTheme,
  onSelectBoardTheme,
  onRecordAttempt,
  onCompleteStep,
  onStartProblemsJourney,
  onStartPlayMode,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<LessonCategory | 'all'>('all');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(() => {
    const firstIncomplete = LESSONS.find((l) => !progress.completedLessons.includes(l.id));
    return firstIncomplete ? firstIncomplete.id : LESSONS[0].id;
  });
  const [stepIndex, setStepIndex] = useState<number>(0);

  const currentLesson = useMemo(
    () => LESSONS.find((l) => l.id === selectedLessonId) || LESSONS[0],
    [selectedLessonId]
  );

  const currentStep = currentLesson.steps[stepIndex] || currentLesson.steps[0];

  const [boardFen, setBoardFen] = useState<string>(currentStep.fen);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [plyIndex, setPlyIndex] = useState<number>(0);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [stepStatus, setStepStatus] = useState<'active' | 'waiting_reply' | 'error' | 'success'>('active');
  const [coachFeedback, setCoachFeedback] = useState<string>(currentStep.instruction);
  const [floatingBubble, setFloatingBubble] = useState<{
    id: number;
    san: string;
    text: string;
  } | null>(null);
  const [demoPlaying, setDemoPlaying] = useState<boolean>(false);
  const [demoCaption, setDemoCaption] = useState<string | null>(null);
  const [demoOverlay, setDemoOverlay] = useState<BoardDemoOverlay | null>(null);

  const bubbleTimerRef = useRef<number | null>(null);
  const replyTimerRef = useRef<number | null>(null);
  const demoTimersRef = useRef<number[]>([]);

  const clearDemoTimers = () => {
    for (const id of demoTimersRef.current) {
      window.clearTimeout(id);
    }
    demoTimersRef.current = [];
  };

  const clearTimers = () => {
    if (bubbleTimerRef.current) {
      window.clearTimeout(bubbleTimerRef.current);
      bubbleTimerRef.current = null;
    }
    if (replyTimerRef.current) {
      window.clearTimeout(replyTimerRef.current);
      replyTimerRef.current = null;
    }
    clearDemoTimers();
  };

  const stopDemoAndStartTurn = (step: TutorialStep) => {
    clearDemoTimers();
    setDemoPlaying(false);
    setDemoOverlay(null);
    setDemoCaption(null);
    setBoardFen(step.fen);
    setLastMove(null);
    setPlyIndex(0);
    setStepStatus('active');
    setCoachFeedback(
      step.demoMoves && step.demoMoves.length > 0
        ? `¡Ahora es tu turno en un nuevo tablero! ${step.instruction}`
        : step.instruction
    );
  };

  const runDemoAnimation = (step: TutorialStep) => {
    clearTimers();
    setFloatingBubble(null);
    setShowHint(false);
    setPlyIndex(0);
    setStepStatus('active');

    if (!step.demoMoves || step.demoMoves.length === 0) {
      setDemoPlaying(false);
      setDemoOverlay(null);
      setDemoCaption(null);
      setBoardFen(step.fen);
      setLastMove(null);
      setCoachFeedback(step.instruction);
      return;
    }

    const startFen = step.demoFen || step.fen;
    let simFen = startFen;
    setBoardFen(startFen);
    setLastMove(null);
    setDemoPlaying(true);
    setDemoOverlay(null);
    setDemoCaption('Ejemplo ilustrativo · Observa cómo funciona...');
    setCoachFeedback('Mira primero este ejemplo animado en otro tablero...');

    let cursorMs = 600;
    const timers: number[] = [];

    step.demoMoves.forEach((dm, idx) => {
      const beatStartFen = dm.fen || simFen;
      let pieceType: PieceType = 'p';
      let pieceColor: 'w' | 'b' = 'w';
      let postMoveFen = beatStartFen;

      try {
        const simChess = new Chess(beatStartFen);
        const sqPiece = simChess.get(dm.from as Square);
        if (sqPiece) {
          pieceType = sqPiece.type;
          pieceColor = sqPiece.color;
        }
        const mv = simChess.move({
          from: dm.from as Square,
          to: dm.to as Square,
          promotion: dm.promotion || 'q',
        });
        if (mv) {
          postMoveFen = simChess.fen();
        }
      } catch {
        // fallback cleanly
      }

      const startTimer = window.setTimeout(() => {
        setBoardFen(beatStartFen);
        setLastMove(null);
        setDemoCaption(dm.caption);
        setCoachFeedback(`Demostración: ${dm.caption}`);
        setDemoOverlay({
          id: Date.now() + idx,
          from: dm.from,
          to: dm.to,
          pieceType,
          pieceColor,
          trailSquares: dm.trailSquares,
        });
      }, cursorMs);

      const landTimer = window.setTimeout(() => {
        setDemoOverlay(null);
        setBoardFen(postMoveFen);
        setLastMove({ from: dm.from, to: dm.to });
      }, cursorMs + 1700);

      timers.push(startTimer, landTimer);
      simFen = postMoveFen;
      cursorMs += 3500;
    });

    const endTimer = window.setTimeout(() => {
      stopDemoAndStartTurn(step);
    }, cursorMs + 800);
    timers.push(endTimer);

    demoTimersRef.current = timers;
  };

  useEffect(() => {
    runDemoAnimation(currentStep);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep]);

  useEffect(() => {
    return () => clearTimers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredLessons = useMemo(() => {
    if (categoryFilter === 'all') return LESSONS;
    return LESSONS.filter((l) => l.category === categoryFilter);
  }, [categoryFilter]);

  const handleSelectLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setStepIndex(0);
  };

  const handleResetStep = () => {
    stopDemoAndStartTurn(currentStep);
    setCoachFeedback(currentStep.instruction);
  };

  const completeStepSuccess = (chess: Chess, san: string, captured: boolean) => {
    setStepStatus('success');
    const piropo = getRandomPiropo();
    setCoachFeedback(currentStep.successMessage);
    onCompleteStep(currentLesson.id, currentStep.id, currentLesson.steps.length);

    if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
    setFloatingBubble({ id: Date.now(), san, text: piropo });
    bubbleTimerRef.current = window.setTimeout(() => setFloatingBubble(null), 3500);

    if (chess.inCheck()) {
      playCheckSound();
    } else if (captured) {
      playCaptureSound();
    } else {
      playMoveSound();
    }
    setTimeout(() => playSuccessSound(), 140);
  };

  const handleMove = (from: string, to: string, promotion?: PieceType) => {
    if (demoPlaying || stepStatus === 'success' || stepStatus === 'waiting_reply') return false;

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

    if (currentStep.sequence && currentStep.sequence.length > 0) {
      const expectedUci = currentStep.sequence[plyIndex];
      const matches =
        expectedUci.length === 5
          ? uciWithPromo === expectedUci
          : uciNoPromo === expectedUci || uciWithPromo === expectedUci;

      if (!matches) {
        onRecordAttempt(false);
        playErrorSound();
        setStepStatus('error');
        setCoachFeedback(
          `${currentStep.wrongMoveFeedback || 'Esa jugada es legal, pero hay una mejor opción.'} ${getTutorialEncouragement()}`
        );
        return false;
      }

      setBoardFen(chess.fen());
      setLastMove({ from, to });

      const nextPly = plyIndex + 1;
      if (nextPly >= currentStep.sequence.length) {
        onRecordAttempt(true);
        completeStepSuccess(chess, moveResult.san, Boolean(moveResult.captured));
        return true;
      }

      if (chess.inCheck()) {
        playCheckSound();
      } else if (moveResult.captured) {
        playCaptureSound();
      } else {
        playMoveSound();
      }

      const replyUci = currentStep.sequence[nextPly];
      setStepStatus('waiting_reply');
      setCoachFeedback(
        '¡Excelente preparación, mi princesa! Observa mi respuesta y completa tu captura eventual.'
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
            if (replyChess.inCheck()) playCheckSound();
            else if (replyMove.captured) playCaptureSound();
            else playMoveSound();
          }
        } catch {
          // Safe guard
        }
        setPlyIndex(nextPly + 1);
        setStepStatus('active');
        setCoachFeedback(
          currentStep.midSequencePrompt ||
            '¡Ahora sí, mi cachetoncita hermosa! Ejecuta la captura eventual.'
        );
      }, 540);

      return true;
    }

    const isAccepted =
      currentStep.acceptedMoves.length === 0 ||
      currentStep.acceptedMoves.includes(uciWithPromo) ||
      currentStep.acceptedMoves.includes(uciNoPromo) ||
      currentStep.acceptedMoves.includes(moveResult.san);

    onRecordAttempt(isAccepted);

    if (isAccepted) {
      setBoardFen(chess.fen());
      setLastMove({ from, to });
      completeStepSuccess(chess, moveResult.san, Boolean(moveResult.captured));
      return true;
    } else {
      playErrorSound();
      setStepStatus('error');
      setCoachFeedback(
        `${currentStep.wrongMoveFeedback || 'Esa jugada es legal, pero hay una mejor opción.'} ${getTutorialEncouragement()}`
      );
      return false;
    }
  };

  const hasNextStep = stepIndex < currentLesson.steps.length - 1;
  const currentLessonIndex = LESSONS.findIndex((l) => l.id === currentLesson.id);
  const nextLesson = currentLessonIndex < LESSONS.length - 1 ? LESSONS[currentLessonIndex + 1] : null;

  const handleContinue = () => {
    if (hasNextStep) {
      setStepIndex((idx) => idx + 1);
    } else if (nextLesson) {
      setSelectedLessonId(nextLesson.id);
      setStepIndex(0);
    } else {
      onStartProblemsJourney();
    }
  };

  const coachMood: AvatarMood =
    stepStatus === 'success'
      ? 'celebrating'
      : stepStatus === 'error' || stepStatus === 'waiting_reply'
      ? 'thinking'
      : 'happy';

  const completedInLesson = (progress.completedSteps[currentLesson.id] || []).length;
  const lessonDone = progress.completedLessons.includes(currentLesson.id);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Lesson Curriculum Index */}
      <aside className="lg:col-span-4 bg-white border border-rose-200/70 rounded-xl p-5 order-2 lg:order-1">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-lg font-semibold text-[#261820]">Plan de Estudios</h2>
            <p className="text-xs text-[#785E6B] mt-0.5 tabular-nums">
              {progress.completedLessons.length} de {LESSONS.length} lecciones completadas
            </p>
          </div>
          <span className="text-xs font-mono font-semibold text-[#BE185D] tabular-nums">
            {Math.round((progress.completedLessons.length / LESSONS.length) * 100)}%
          </span>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-1 p-1 bg-[#FAF1F4] rounded-lg mb-4">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategoryFilter(tab.id)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 flex-1 text-center ${
                categoryFilter === tab.id
                  ? 'bg-white text-[#261820] shadow-sm'
                  : 'text-[#785E6B] hover:text-[#261820]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Lesson List */}
        <div className="space-y-1.5 max-h-[540px] overflow-y-auto pr-1">
          {filteredLessons.map((lesson) => {
            const isSelected = lesson.id === currentLesson.id;
            const isDone = progress.completedLessons.includes(lesson.id);
            const stepsDone = (progress.completedSteps[lesson.id] || []).length;

            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => handleSelectLesson(lesson.id)}
                className={`w-full text-left p-3 rounded-lg border transition-colors flex items-center gap-3 ${
                  isSelected
                    ? 'bg-[#BE185D]/8 border-[#BE185D]/40'
                    : 'bg-white border-rose-100 hover:border-rose-200 hover:bg-[#FFF9FA]'
                }`}
              >
                <div className="w-9 h-9 rounded-lg bg-[#FCE7F3]/70 flex items-center justify-center shrink-0">
                  {lesson.pieceIcon ? (
                    <div className="w-7 h-7">
                      <ChessPieceSvg type={lesson.pieceIcon} color="w" />
                    </div>
                  ) : (
                    <span className="text-xs font-mono font-semibold text-[#6E344D]">
                      {lesson.order}
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#261820] truncate">
                      {lesson.order}. {lesson.title}
                    </span>
                    {isDone ? (
                      <CheckCircle2 className="w-4 h-4 text-[#BE185D] shrink-0" />
                    ) : (
                      <span className="text-[11px] font-mono text-[#785E6B] tabular-nums shrink-0">
                        {stepsDone}/{lesson.steps.length}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#785E6B] truncate mt-0.5">
                    {lesson.difficultyTag} · {lesson.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Center + Right: Active Lesson Board & Coach Jorgito Guide */}
      <div className="lg:col-span-8 space-y-5 order-1 lg:order-2">
        {/* Lesson Header & Concept Summary */}
        <section className="bg-white border border-rose-200/70 rounded-xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
            <p className="text-xs font-medium text-[#BE185D]">
              {currentLesson.categoryLabel} · Lección {currentLesson.order} de {LESSONS.length}
            </p>
            <div className="flex items-center gap-3 text-xs text-[#785E6B] tabular-nums">
              <span>
                Ejercicios: {completedInLesson}/{currentLesson.steps.length}
              </span>
              <span aria-hidden="true">·</span>
              <span>{lessonDone ? 'Completada' : 'En progreso'}</span>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-[#261820] tracking-tight">
            {currentLesson.title}
          </h1>
          <p className="text-sm text-[#5C4451] mt-1.5 leading-relaxed max-w-2xl">
            {currentLesson.conceptSummary}
          </p>
        </section>

        {/* Interactive Stage + Coaching Card */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Interactive Board */}
          <div className="xl:col-span-7 bg-white border border-rose-200/70 rounded-xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3">
              <div className="flex items-center gap-2.5 shrink-0">
                <PaulinaAvatar
                  size={38}
                  mood={stepStatus === 'success' ? 'celebrating' : 'happy'}
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#261820] whitespace-nowrap">
                    {progress.playerName}
                  </p>
                  <p className="text-xs text-[#785E6B] whitespace-nowrap">
                    Turno: {currentStep.playerColor === 'b' ? 'Piezas Negras' : 'Piezas Blancas'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap justify-end">
                <BoardThemeSelector value={boardTheme} onChange={onSelectBoardTheme} />
                {currentStep.demoMoves && currentStep.demoMoves.length > 0 && !demoPlaying && (
                  <button
                    type="button"
                    onClick={() => runDemoAnimation(currentStep)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 transition-colors whitespace-nowrap shrink-0"
                    title="Ver demostración animada"
                  >
                    <Play className="w-3 h-3 fill-amber-700 text-amber-700" />
                    Demostración
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleResetStep}
                  className="p-2 text-[#785E6B] hover:text-[#261820] hover:bg-[#FAF1F4] rounded-lg transition-colors"
                  title="Reiniciar ejercicio"
                  aria-label="Reiniciar ejercicio"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <ChessBoard
              fen={boardFen}
              orientation={currentStep.playerColor || 'w'}
              interactive={!demoPlaying && stepStatus !== 'success' && stepStatus !== 'waiting_reply'}
              allowedColor={currentStep.playerColor || 'w'}
              onMove={handleMove}
              lastMove={lastMove}
              highlightSquares={
                demoPlaying || stepStatus === 'success' || plyIndex > 0
                  ? []
                  : currentStep.highlightSquares
              }
              arrows={
                !demoPlaying && showHint && stepStatus !== 'success' && plyIndex === 0
                  ? currentStep.arrows
                  : []
              }
              boardTheme={boardTheme}
              demoOverlay={demoOverlay}
            />

            {demoPlaying && (
              <div className="mt-3 px-3.5 py-2.5 rounded-lg bg-amber-50 border border-amber-300/80 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-800">
                    Ejemplo ilustrativo · Observa cómo funciona (luego cambia a tu tablero)
                  </p>
                  <p className="text-xs text-amber-950 leading-snug mt-0.5">{demoCaption}</p>
                </div>
                <button
                  type="button"
                  onClick={() => stopDemoAndStartTurn(currentStep)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-md bg-amber-600 text-white hover:bg-amber-700 transition-colors whitespace-nowrap shrink-0"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  Es mi turno
                </button>
              </div>
            )}

            {/* Step Selector Dots / Tabs + Back Button */}
            <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t border-rose-100">
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    if (stepIndex > 0) {
                      setStepIndex((idx) => idx - 1);
                    } else if (currentLessonIndex > 0) {
                      const prevLesson = LESSONS[currentLessonIndex - 1];
                      setSelectedLessonId(prevLesson.id);
                      setStepIndex(prevLesson.steps.length - 1);
                    }
                  }}
                  disabled={stepIndex === 0 && currentLessonIndex === 0}
                  className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-rose-200 text-[#4A2535] hover:bg-[#FFF5F7] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
                >
                  ← Anterior
                </button>
                {currentLesson.steps.map((st, idx) => {
                  const isStepCompleted = (progress.completedSteps[currentLesson.id] || []).includes(
                    st.id
                  );
                  const isActive = idx === stepIndex;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setStepIndex(idx)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-[#4A2535] text-white'
                          : isStepCompleted
                          ? 'bg-[#BE185D]/12 text-[#9D174D] hover:bg-[#BE185D]/20'
                          : 'bg-[#FAF1F4] text-[#785E6B] hover:text-[#261820]'
                      }`}
                    >
                      Reto {idx + 1}
                      {isStepCompleted ? ' ✓' : ''}
                    </button>
                  );
                })}
              </div>

              <span className="text-xs text-[#785E6B] font-mono tabular-nums">
                {stepIndex + 1}/{currentLesson.steps.length}
              </span>
            </div>
          </div>

          {/* Right Panel: Coach Jorgito Dialogue & Key Takeaways */}
          <div className="xl:col-span-5 space-y-4">
            <div className="bg-white border border-rose-200/70 rounded-xl p-5">
              <div className="flex items-center gap-3 mb-3">
                <CoachJorgitoAvatar size={52} mood={coachMood} />
                <div>
                  <p className="text-sm font-semibold text-[#261820]">Coach Jorgito</p>
                  <p className="text-xs text-[#785E6B]">
                    {currentStep.title} · Lección guiada
                  </p>
                </div>
              </div>

              <div
                className={`p-3.5 rounded-lg border text-sm leading-relaxed ${
                  stepStatus === 'success'
                    ? 'bg-[#FDF2F8] border-[#BE185D]/35 text-[#831843]'
                    : stepStatus === 'error'
                    ? 'bg-amber-50 border-amber-300/80 text-amber-950'
                    : 'bg-[#FFF9FA] border-rose-200/70 text-[#261820]'
                }`}
              >
                {coachFeedback}
              </div>

              {showHint && stepStatus !== 'success' && (
                <div className="mt-3 p-3 rounded-lg bg-sky-50 border border-sky-200 text-xs text-sky-900 leading-relaxed">
                  <span className="font-semibold">Pista del Coach: </span>
                  {currentStep.hint}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 mt-4">
                {stepStatus !== 'success' ? (
                  <button
                    type="button"
                    onClick={() => setShowHint((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-rose-200 text-[#4A2535] hover:bg-[#FFF5F7] transition-colors whitespace-nowrap shrink-0"
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    {showHint ? 'Ocultar pista' : 'Pedir pista'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleContinue}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#BE185D] text-white hover:bg-[#9D174D] transition-colors whitespace-nowrap shrink-0"
                  >
                    {hasNextStep
                      ? 'Siguiente reto'
                      : nextLesson
                      ? `Siguiente: ${nextLesson.title}`
                      : 'Ir a 100 Problemas'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                {stepStatus === 'error' && (
                  <button
                    type="button"
                    onClick={handleResetStep}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-[#FAF1F4] text-[#4A2535] hover:bg-[#F4E1E8] transition-colors whitespace-nowrap shrink-0"
                  >
                    Reintentar
                  </button>
                )}
              </div>
            </div>

            {/* Key Takeaways Card */}
            <div className="bg-white border border-rose-200/70 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-[#261820] mb-2.5">
                Puntos clave de esta lección
              </h3>
              <ul className="space-y-2 text-xs text-[#5C4451] leading-relaxed">
                {currentLesson.keyTakeaways.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-mono font-semibold text-[#BE185D] mt-0.5">
                      0{idx + 1}.
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 pt-3.5 border-t border-rose-100 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={onStartProblemsJourney}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A2535] hover:text-[#BE185D] transition-colors whitespace-nowrap shrink-0"
                >
                  <ArrowRight className="w-3.5 h-3.5 text-[#BE185D]" />
                  Recorrido: 100 Problemas
                </button>
                <button
                  type="button"
                  onClick={onStartPlayMode}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#BE185D] hover:underline whitespace-nowrap shrink-0"
                >
                  <Swords className="w-3.5 h-3.5" />
                  Jugar vs Coach Jorgito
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
                  <span className="font-mono">Jugada: {floatingBubble.san}</span>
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
