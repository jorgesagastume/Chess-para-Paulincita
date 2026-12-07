import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import {
  ArrowRight,
  Check,
  ChevronRight,
  Compass,
  Eye,
  Flag,
  Heart,
  Lightbulb,
  Play,
  RotateCcw,
  SkipForward,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { LESSONS } from '../data/lessons';
import { CHESS_PROBLEMS } from '../data/problems';
import { getRandomPiropo, getTutorialEncouragement } from '../engine/coachEngine';
import type { LessonCategory, PieceType, ProgressState, TutorialStep } from '../types/chess';
import {
  playCaptureSound,
  playCheckSound,
  playErrorSound,
  playMoveSound,
  playSuccessSound,
} from '../utils/sound';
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
  phaseRequest?: { phase: 'pieces' | 'training'; nonce: number } | null;
}

interface StageThemeMeta {
  id: LessonCategory;
  orderLabel: string;
  shortTitle: string;
  title: string;
  accentHex: string;
  softBgClass: string;
  borderClass: string;
  textClass: string;
  nodeBgClass: string;
  barBgClass: string;
}

const STAGE_THEMES: Record<LessonCategory, StageThemeMeta> = {
  pieces: {
    id: 'pieces',
    orderLabel: 'Etapa 1',
    shortTitle: 'Las Piezas',
    title: '1. Conoce las Piezas',
    accentHex: '#C2185B',
    softBgClass: 'bg-[#FDF2F7]',
    borderClass: 'border-[#F3C6D9]',
    textClass: 'text-[#A21652]',
    nodeBgClass: 'bg-[#C2185B]',
    barBgClass: 'bg-[#C2185B]',
  },
  rules: {
    id: 'rules',
    orderLabel: 'Etapa 2',
    shortTitle: 'Reglas del Juego',
    title: '2. Reglas Esenciales',
    accentHex: '#3B5BDB',
    softBgClass: 'bg-[#EEF3FF]',
    borderClass: 'border-[#C5D5FF]',
    textClass: 'text-[#2B48B8]',
    nodeBgClass: 'bg-[#3B5BDB]',
    barBgClass: 'bg-[#3B5BDB]',
  },
  openings: {
    id: 'openings',
    orderLabel: 'Etapa 3',
    shortTitle: 'La Apertura',
    title: '3. Apertura Segura',
    accentHex: '#0D9488',
    softBgClass: 'bg-[#ECFAF7]',
    borderClass: 'border-[#B2E8DF]',
    textClass: 'text-[#0B776D]',
    nodeBgClass: 'bg-[#0D9488]',
    barBgClass: 'bg-[#0D9488]',
  },
  middlegame: {
    id: 'middlegame',
    orderLabel: 'Etapa 4',
    shortTitle: 'Medio Juego',
    title: '4. Táctica y Planes',
    accentHex: '#D97706',
    softBgClass: 'bg-[#FFF8EB]',
    borderClass: 'border-[#F7DBA4]',
    textClass: 'text-[#B45309]',
    nodeBgClass: 'bg-[#D97706]',
    barBgClass: 'bg-[#D97706]',
  },
};

const STAGE_ORDER: LessonCategory[] = ['pieces', 'rules', 'openings', 'middlegame'];

export const TutorialView: React.FC<TutorialViewProps> = ({
  progress,
  boardTheme,
  onSelectBoardTheme,
  onRecordAttempt,
  onCompleteStep,
  onStartProblemsJourney,
  onStartPlayMode,
  phaseRequest = null,
}) => {
  const [journeyPhase, setJourneyPhase] = useState<'all' | 'pieces' | 'training'>('all');
  const [trainingSubFilter, setTrainingSubFilter] = useState<'all' | 'rules' | 'openings' | 'middlegame'>('all');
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
  const activeStageTheme = STAGE_THEMES[currentLesson.category];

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
  const [demoBeat, setDemoBeat] = useState<{ current: number; total: number } | null>(null);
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
    clearDemoTimers();
  };

  const stopDemoAndStartTurn = (step: TutorialStep) => {
    clearDemoTimers();
    setDemoPlaying(false);
    setDemoOverlay(null);
    setDemoCaption(null);
    setDemoBeat(null);
    setBoardFen(step.fen);
    setLastMove(null);
    setPlyIndex(0);
    setStepStatus('active');
    setCoachFeedback(
      step.demoMoves && step.demoMoves.length > 0
        ? `¡Ahora es tu turno! ${step.instruction}`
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
      setDemoBeat(null);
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
    setDemoCaption('Ejemplo visual · Observa cómo se mueve la pieza...');
    setDemoBeat({ current: 1, total: step.demoMoves.length });
    setCoachFeedback('Mira primero este ejemplo animado paso a paso...');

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
        setDemoBeat({ current: idx + 1, total: step.demoMoves!.length });
        setCoachFeedback(`Demostración (${idx + 1}/${step.demoMoves!.length}): ${dm.caption}`);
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
      cursorMs += 4800;
    });

    const endTimer = window.setTimeout(() => {
      stopDemoAndStartTurn(step);
    }, cursorMs + 1800);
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

  useEffect(() => {
    if (!phaseRequest) return;
    if (phaseRequest.phase === 'pieces') {
      setJourneyPhase('pieces');
      setTrainingSubFilter('all');
      const pieceLessons = LESSONS.filter((l) => l.category === 'pieces');
      const firstIncomplete = pieceLessons.find((l) => !progress.completedLessons.includes(l.id));
      const target = firstIncomplete || pieceLessons[0];
      if (target) {
        setSelectedLessonId(target.id);
        setStepIndex(0);
      }
    } else {
      setJourneyPhase('training');
      setTrainingSubFilter('all');
      const trainingLessons = LESSONS.filter((l) => l.category !== 'pieces');
      const firstIncomplete = trainingLessons.find((l) => !progress.completedLessons.includes(l.id));
      const target = firstIncomplete || trainingLessons[0];
      if (target) {
        setSelectedLessonId(target.id);
        setStepIndex(0);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phaseRequest?.nonce]);

  const filteredLessons = useMemo(() => {
    if (journeyPhase === 'pieces') {
      return LESSONS.filter((l) => l.category === 'pieces');
    }
    if (journeyPhase === 'training') {
      if (trainingSubFilter === 'all') {
        return LESSONS.filter((l) => l.category !== 'pieces');
      }
      return LESSONS.filter((l) => l.category === trainingSubFilter);
    }
    return LESSONS;
  }, [journeyPhase, trainingSubFilter]);

  const handleSelectLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setStepIndex(0);
  };

  const handleSelectJourneyPhase = (phase: 'pieces' | 'training') => {
    if (journeyPhase === phase) {
      setJourneyPhase('all');
      setTrainingSubFilter('all');
      return;
    }
    setJourneyPhase(phase);
    setTrainingSubFilter('all');
    const pool =
      phase === 'pieces'
        ? LESSONS.filter((l) => l.category === 'pieces')
        : LESSONS.filter((l) => l.category !== 'pieces');
    const nextIncomplete = pool.find((l) => !progress.completedLessons.includes(l.id));
    const target = nextIncomplete || pool[0];
    if (target) {
      setSelectedLessonId(target.id);
      setStepIndex(0);
    }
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

    setFloatingBubble({ id: Date.now(), san, text: piropo });
    scheduleBubbleAutoHide(10000);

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
      }, 2000);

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
  const recommendedLesson = useMemo(
    () => LESSONS.find((l) => !progress.completedLessons.includes(l.id)) || null,
    [progress.completedLessons]
  );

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
  const overallLessonsPct = Math.round((progress.completedLessons.length / LESSONS.length) * 100);
  const hasDemo = Boolean(currentStep.demoMoves && currentStep.demoMoves.length > 0);

  const pieceLessons = useMemo(() => LESSONS.filter((l) => l.category === 'pieces'), []);
  const trainingLessons = useMemo(() => LESSONS.filter((l) => l.category !== 'pieces'), []);
  const piecesDone = pieceLessons.filter((l) => progress.completedLessons.includes(l.id)).length;
  const trainingDone = trainingLessons.filter((l) => progress.completedLessons.includes(l.id)).length;
  const piecesPct = Math.round((piecesDone / pieceLessons.length) * 100);
  const trainingPct = Math.round((trainingDone / trainingLessons.length) * 100);
  const challengesPct = Math.round((progress.solvedProblems.length / CHESS_PROBLEMS.length) * 100);

  const isPhase1Active =
    journeyPhase === 'pieces' || (journeyPhase === 'all' && currentLesson.category === 'pieces');
  const isPhase2Active =
    journeyPhase === 'training' || (journeyPhase === 'all' && currentLesson.category !== 'pieces');

  return (
    <div className="space-y-5">
      {/* Top 3-Phase Journey Map: 1. Las Piezas -> 2. Entrenamiento -> 3. Los 100 Desafíos */}
      <section className="bg-white/95 border border-[#EDD6E0] shadow-[0_4px_20px_-8px_rgba(88,28,60,0.1)] rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#FDF2F7] border border-[#F3C6D9] flex items-center justify-center text-[#C2185B]">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#261820]">
                El Recorrido de Paulina María
              </h2>
              <p className="text-xs text-[#705563] tabular-nums">
                1. Las Piezas → 2. Entrenamiento → 3. Los 100 Desafíos
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {recommendedLesson && recommendedLesson.id !== currentLesson.id && (
              <button
                type="button"
                onClick={() => {
                  setJourneyPhase('all');
                  setTrainingSubFilter('all');
                  handleSelectLesson(recommendedLesson.id);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#FDF2F7] text-[#A21652] border border-[#F3C6D9] hover:bg-[#FCE7F3] transition-colors whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Continuar estación {recommendedLesson.order}
              </button>
            )}
            {journeyPhase !== 'all' && (
              <button
                type="button"
                onClick={() => {
                  setJourneyPhase('all');
                  setTrainingSubFilter('all');
                }}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E7CBD7] text-[#59414E] hover:bg-[#FDF8FA] transition-colors whitespace-nowrap shrink-0"
              >
                Ver todo el recorrido (21)
              </button>
            )}
          </div>
        </div>

        {/* 3 Connected Major Phases */}
        <div className="flex flex-col md:flex-row items-stretch gap-2.5">
          {/* Phase 1: Las Piezas */}
          <button
            type="button"
            onClick={() => handleSelectJourneyPhase('pieces')}
            className={`flex-1 text-left p-4 rounded-xl border transition-all flex flex-col justify-between ${
              isPhase1Active
                ? 'bg-[#FDF2F7] border-[#F3C6D9] shadow-sm'
                : 'bg-[#FCF9FB] border-[#EFE1E8] hover:border-[#DFC2D0] hover:bg-white'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[11px] font-bold text-[#A21652]">Paso 1</span>
                <span className="text-[11px] font-mono text-[#705563] tabular-nums">
                  {piecesDone}/{pieceLessons.length} lecciones
                </span>
              </div>
              <p className="text-sm sm:text-base font-bold text-[#261820]">Las Piezas</p>
              <p className="text-xs text-[#59414E] mt-0.5">
                Cómo se mueve cada pieza y el enroque
              </p>
            </div>

            <div className="mt-3">
              <div className="w-full h-1.5 bg-white/90 border border-black/5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#C2185B] transition-all duration-300"
                  style={{ width: `${piecesPct}%` }}
                />
              </div>
              <p className="text-[11px] text-[#705563] mt-1">
                {piecesDone === pieceLessons.length
                  ? 'Completado ✓'
                  : isPhase1Active
                  ? 'En curso ahora'
                  : 'Toca para ver las 6 piezas'}
              </p>
            </div>
          </button>

          <div className="hidden md:flex items-center justify-center text-[#C9A6B6] shrink-0">
            <ChevronRight className="w-5 h-5" />
          </div>

          {/* Phase 2: Entrenamiento */}
          <button
            type="button"
            onClick={() => handleSelectJourneyPhase('training')}
            className={`flex-1 text-left p-4 rounded-xl border transition-all flex flex-col justify-between ${
              isPhase2Active
                ? 'bg-[#EEF3FF] border-[#C5D5FF] shadow-sm'
                : 'bg-[#FCF9FB] border-[#EFE1E8] hover:border-[#DFC2D0] hover:bg-white'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[11px] font-bold text-[#2B48B8]">Paso 2</span>
                <span className="text-[11px] font-mono text-[#705563] tabular-nums">
                  {trainingDone}/{trainingLessons.length} lecciones
                </span>
              </div>
              <p className="text-sm sm:text-base font-bold text-[#261820]">Entrenamiento</p>
              <p className="text-xs text-[#59414E] mt-0.5">
                Reglas, apertura, táctica y defensa
              </p>
            </div>

            <div className="mt-3">
              <div className="w-full h-1.5 bg-white/90 border border-black/5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#3B5BDB] transition-all duration-300"
                  style={{ width: `${trainingPct}%` }}
                />
              </div>
              <p className="text-[11px] text-[#705563] mt-1">
                {trainingDone === trainingLessons.length
                  ? 'Completado ✓'
                  : isPhase2Active
                  ? 'En curso ahora'
                  : 'Toca para entrenar'}
              </p>
            </div>
          </button>

          <div className="hidden md:flex items-center justify-center text-[#C9A6B6] shrink-0">
            <ChevronRight className="w-5 h-5" />
          </div>

          {/* Phase 3: Los 100 Desafíos */}
          <button
            type="button"
            onClick={onStartProblemsJourney}
            className="flex-1 text-left p-4 rounded-xl border border-[#DEC5FB] bg-gradient-to-br from-[#FBF6FF] to-[#FDF2F8] hover:from-[#F5EBFF] hover:to-[#FCE7F3] transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[11px] font-bold text-[#7E22CE]">Paso 3 · Meta Final</span>
                <Flag className="w-3.5 h-3.5 text-[#7E22CE]" />
              </div>
              <p className="text-sm sm:text-base font-bold text-[#261820]">Los 100 Desafíos</p>
              <p className="text-xs text-[#59414E] mt-0.5">
                100 retos reales coordinando tus piezas
              </p>
            </div>

            <div className="mt-3">
              <div className="w-full h-1.5 bg-white/90 border border-black/5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#7E22CE] transition-all duration-300"
                  style={{ width: `${challengesPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#7E22CE] mt-1">
                <span className="tabular-nums">
                  {progress.solvedProblems.length}/{CHESS_PROBLEMS.length} resueltos
                </span>
                <span className="inline-flex items-center gap-0.5">
                  Ir al desafío <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Main Split: Connected Vertical Route Rail + Active Lesson Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Connected Vertical Journey Trail */}
        <aside className="lg:col-span-4 bg-white/95 border border-[#EDD6E0] shadow-[0_4px_20px_-8px_rgba(88,28,60,0.1)] rounded-2xl p-5 order-2 lg:order-1">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="text-base font-bold text-[#261820]">
                {journeyPhase === 'pieces'
                  ? 'Paso 1 · Las Piezas'
                  : journeyPhase === 'training'
                  ? 'Paso 2 · Entrenamiento'
                  : 'Ruta Completa'}
              </h3>
              <p className="text-xs text-[#705563]">
                {journeyPhase === 'pieces'
                  ? 'Aprende cada pieza en orden'
                  : journeyPhase === 'training'
                  ? 'Reglas, apertura y táctica paso a paso'
                  : 'Primero Piezas, luego Entrenamiento'}
              </p>
            </div>
            <span className="text-xs font-mono font-semibold text-[#C2185B] tabular-nums">
              {overallLessonsPct}%
            </span>
          </div>

          {journeyPhase === 'training' && (
            <div className="grid grid-cols-4 gap-1 p-1 bg-[#F4F7FF] border border-[#DCE5FF] rounded-xl mb-3">
              {(
                [
                  { id: 'all', label: 'Todo' },
                  { id: 'rules', label: 'Reglas' },
                  { id: 'openings', label: 'Apertura' },
                  { id: 'middlegame', label: 'Táctica' },
                ] as const
              ).map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setTrainingSubFilter(sub.id)}
                  className={`py-1.5 text-[11px] font-medium rounded-lg transition-colors whitespace-nowrap ${
                    trainingSubFilter === sub.id
                      ? 'bg-white text-[#261820] shadow-sm font-semibold'
                      : 'text-[#596895] hover:text-[#261820]'
                  }`}
                >
                  {sub.label}
                </button>
              ))}
            </div>
          )}

          <div className="academy-scroll max-h-[610px] overflow-y-auto pr-1.5 pt-1">
            {filteredLessons.map((lesson, idx) => {
              const stageMeta = STAGE_THEMES[lesson.category];
              const isSelected = lesson.id === currentLesson.id;
              const isDone = progress.completedLessons.includes(lesson.id);
              const stepsDone = (progress.completedSteps[lesson.id] || []).length;
              const prevLesson = idx > 0 ? filteredLessons[idx - 1] : null;
              const isNewPhaseHeader =
                journeyPhase === 'all' &&
                (!prevLesson ||
                  (prevLesson.category === 'pieces' && lesson.category !== 'pieces'));
              const isNewChapterHeader =
                !prevLesson || prevLesson.category !== lesson.category;
              const isLastInList = idx === filteredLessons.length - 1;

              return (
                <React.Fragment key={lesson.id}>
                  {isNewPhaseHeader && (
                    <div className={`${idx > 0 ? 'mt-4 pt-3 border-t border-[#E6D5DF]' : ''} mb-1`}>
                      <span className="text-[11px] font-bold uppercase tracking-wide text-[#3B5BDB]">
                        {lesson.category === 'pieces'
                          ? 'Paso 1 · Las Piezas'
                          : 'Paso 2 · Entrenamiento'}
                      </span>
                    </div>
                  )}

                  {isNewChapterHeader && lesson.category !== 'pieces' && (
                    <div className="mt-2 mb-2 flex items-center justify-between">
                      <span className={`text-xs font-bold ${stageMeta.textClass}`}>
                        {stageMeta.title}
                      </span>
                      <span className="text-[11px] text-[#8E7382]">{stageMeta.shortTitle}</span>
                    </div>
                  )}

                  {isNewChapterHeader && lesson.category === 'pieces' && journeyPhase === 'all' && (
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-bold text-[#A21652]">
                        Paso 1 · Las Piezas
                      </span>
                      <span className="text-[11px] text-[#8E7382]">6 piezas</span>
                    </div>
                  )}

                  <div className="relative flex items-stretch gap-3">
                    {/* Vertical Track Rail & Station Node */}
                    <div className="flex flex-col items-center w-8 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleSelectLesson(lesson.id)}
                        aria-label={`Ir a lección ${lesson.order}: ${lesson.title}`}
                        className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all shrink-0 ${
                          isDone
                            ? `${stageMeta.nodeBgClass} border-transparent text-white shadow-sm`
                            : isSelected
                            ? `bg-white ${stageMeta.borderClass} ring-4 ring-[#C2185B]/15`
                            : 'bg-[#FCF8FA] border-[#E7CFD9] text-[#6E5361] hover:border-[#C2185B]/50'
                        }`}
                      >
                        {isDone ? (
                          <Check className="w-4 h-4 stroke-[2.7]" />
                        ) : lesson.pieceIcon ? (
                          <div className="w-5 h-5">
                            <ChessPieceSvg type={lesson.pieceIcon} color="w" />
                          </div>
                        ) : (
                          <span className="text-[11px] font-mono font-bold">{lesson.order}</span>
                        )}
                      </button>

                      {!isLastInList && (
                        <div
                          className={`w-[2px] flex-1 my-1 rounded-full ${
                            isDone ? stageMeta.nodeBgClass : 'bg-[#EAD5DF]'
                          }`}
                          aria-hidden="true"
                        />
                      )}
                    </div>

                    {/* Station Card */}
                    <button
                      type="button"
                      onClick={() => handleSelectLesson(lesson.id)}
                      className={`flex-1 min-w-0 text-left px-3.5 py-2.5 mb-2.5 rounded-xl border transition-all ${
                        isSelected
                          ? `${stageMeta.softBgClass} ${stageMeta.borderClass} shadow-sm`
                          : isDone
                          ? 'bg-white border-[#EFE1E8] hover:border-[#DFC2D0]'
                          : 'bg-[#FCF9FB] border-[#F1E4EB] hover:bg-white hover:border-[#E2C7D5]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs sm:text-sm font-semibold text-[#261820] truncate">
                          {lesson.order}. {lesson.title}
                        </span>
                        <span className="text-[11px] font-mono text-[#705563] tabular-nums shrink-0">
                          {stepsDone}/{lesson.steps.length}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#705563] truncate mt-0.5">
                        {lesson.subtitle}
                      </p>

                      {/* Mini Step Dots */}
                      <div className="flex items-center gap-1 mt-1.5">
                        {lesson.steps.map((st) => {
                          const stDone = (progress.completedSteps[lesson.id] || []).includes(st.id);
                          return (
                            <span
                              key={st.id}
                              className={`h-1.5 flex-1 rounded-full transition-colors ${
                                stDone ? stageMeta.barBgClass : 'bg-[#E9D7DF]'
                              }`}
                            />
                          );
                        })}
                      </div>
                    </button>
                  </div>
                </React.Fragment>
              );
            })}

            {/* End of Route CTA Card */}
            <div className="mt-2 p-3.5 rounded-xl bg-gradient-to-r from-[#FDF2F7] to-[#EEF3FF] border border-[#E7CBD7] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#261820]">Paso 3 · Los 100 Desafíos</p>
                <p className="text-[11px] text-[#59414E] mt-0.5">
                  Pon en práctica todo en el recorrido final de 100 desafíos
                </p>
              </div>
              <button
                type="button"
                onClick={onStartProblemsJourney}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#C2185B] text-white hover:bg-[#9D174D] transition-colors whitespace-nowrap shrink-0"
              >
                Ir a 100 Desafíos
              </button>
            </div>
          </div>
        </aside>

        {/* Center + Right: Active Station Workbench */}
        <div className="lg:col-span-8 space-y-5 order-1 lg:order-2">
          {/* Station Header Card */}
          <section className="bg-white/95 border border-[#EDD6E0] shadow-[0_4px_20px_-8px_rgba(88,28,60,0.1)] rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
              <p className={`text-xs font-semibold ${activeStageTheme.textClass}`}>
                {activeStageTheme.title} · Estación {currentLesson.order} de {LESSONS.length}
              </p>
              <div className="flex items-center gap-3 text-xs text-[#705563] tabular-nums">
                <span>
                  Retos: {completedInLesson}/{currentLesson.steps.length}
                </span>
                <span aria-hidden="true">·</span>
                <span className={lessonDone ? `${activeStageTheme.textClass} font-semibold` : ''}>
                  {lessonDone ? 'Estación completada ✓' : 'En curso'}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              {currentLesson.pieceIcon && (
                <div
                  className={`w-12 h-12 rounded-xl ${activeStageTheme.softBgClass} border ${activeStageTheme.borderClass} flex items-center justify-center shrink-0`}
                >
                  <div className="w-8 h-8">
                    <ChessPieceSvg type={currentLesson.pieceIcon} color="w" />
                  </div>
                </div>
              )}
              <div className="min-w-0 flex-1">
                <h1 className="text-xl sm:text-2xl font-bold text-[#261820] tracking-tight">
                  {currentLesson.title}
                </h1>
                <p className="text-sm text-[#59414E] mt-1 leading-relaxed max-w-2xl">
                  {currentLesson.conceptSummary}
                </p>
              </div>
            </div>

            {/* 3-Step Intuitive Flow Strip: 1. Observa -> 2. Mueve -> 3. Avanza */}
            <div className="mt-4 pt-3.5 border-t border-[#F3E2EA] grid grid-cols-3 gap-2">
              {[
                {
                  num: '1',
                  label: hasDemo ? 'Observa el ejemplo' : 'Lee la meta',
                  active: demoPlaying,
                  done: !demoPlaying && (hasDemo || stepStatus === 'success'),
                },
                {
                  num: '2',
                  label: 'Mueve tu pieza',
                  active: !demoPlaying && stepStatus !== 'success',
                  done: stepStatus === 'success',
                },
                {
                  num: '3',
                  label: 'Avanza en la ruta',
                  active: stepStatus === 'success',
                  done: false,
                },
              ].map((phase) => (
                <div
                  key={phase.num}
                  className={`px-3 py-2 rounded-lg border text-xs flex items-center gap-2 transition-colors ${
                    phase.active
                      ? `${activeStageTheme.softBgClass} ${activeStageTheme.borderClass} text-[#261820] font-semibold`
                      : phase.done
                      ? 'bg-[#FBF8FA] border-[#E8D5DE] text-[#59414E]'
                      : 'bg-white border-[#F2E5EC] text-[#9A808D]'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full text-[11px] font-mono font-bold flex items-center justify-center shrink-0 ${
                      phase.active
                        ? `${activeStageTheme.nodeBgClass} text-white`
                        : phase.done
                        ? 'bg-[#E5F6EE] text-[#0B776D]'
                        : 'bg-[#F4EAEF] text-[#8E7382]'
                    }`}
                  >
                    {phase.done ? '✓' : phase.num}
                  </span>
                  <span className="truncate">{phase.label}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Interactive Stage + Coaching Panel */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Interactive Board Card */}
            <div className="xl:col-span-7 bg-white/95 border border-[#EDD6E0] shadow-[0_4px_20px_-8px_rgba(88,28,60,0.1)] rounded-2xl p-4 sm:p-5">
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
                    <p className="text-xs text-[#705563] whitespace-nowrap">
                      Turno: {currentStep.playerColor === 'b' ? 'Piezas Negras' : 'Piezas Blancas'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap justify-end">
                  <BoardThemeSelector value={boardTheme} onChange={onSelectBoardTheme} />
                  {hasDemo && !demoPlaying && (
                    <button
                      type="button"
                      onClick={() => runDemoAnimation(currentStep)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 transition-colors whitespace-nowrap shrink-0"
                      title="Ver demostración animada"
                    >
                      <Play className="w-3 h-3 fill-amber-700 text-amber-700" />
                      Ver ejemplo
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleResetStep}
                    className="p-2 text-[#705563] hover:text-[#261820] hover:bg-[#FAF0F4] rounded-lg transition-colors"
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
                showMoveArrowsOnSelect={true}
              />

              {/* Intuitive Arrow Visual Legend */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-[11px] text-[#705563] px-1">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3.5 h-0.5 rounded-full bg-[#C2185B] inline-block" />
                  Toca tu pieza para ver sus flechas
                </span>
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-0.5 rounded-full bg-[#B45309] inline-block" />
                    Captura
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-0.5 rounded-full bg-[#0284C7] inline-block" />
                    Pista / Enroque
                  </span>
                </div>
              </div>

              {demoPlaying && (
                <div className="mt-3 px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-300/80 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold text-amber-800 flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        Ejemplo animado {demoBeat ? `(${demoBeat.current}/${demoBeat.total})` : ''} · Luego cambia a tu tablero
                      </span>
                    </p>
                    <p className="text-xs text-amber-950 leading-snug mt-0.5">{demoCaption}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => stopDemoAndStartTurn(currentStep)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-600 text-white hover:bg-amber-700 transition-colors whitespace-nowrap shrink-0"
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                    Es mi turno
                  </button>
                </div>
              )}

              {/* Connected Mini-Journey Step Rail inside the Lesson */}
              <div className="mt-4 pt-3.5 border-t border-[#F3E2EA] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      if (stepIndex > 0) {
                        setStepIndex((idx) => idx - 1);
                      } else if (currentLessonIndex > 0) {
                        const prev = LESSONS[currentLessonIndex - 1];
                        setSelectedLessonId(prev.id);
                        setStepIndex(prev.steps.length - 1);
                      }
                    }}
                    disabled={stepIndex === 0 && currentLessonIndex === 0}
                    className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-[#E7CBD7] text-[#4A2535] hover:bg-[#FDF2F7] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
                  >
                    ← Anterior
                  </button>

                  <div className="flex items-center">
                    {currentLesson.steps.map((st, idx) => {
                      const isStepCompleted = (progress.completedSteps[currentLesson.id] || []).includes(
                        st.id
                      );
                      const isActive = idx === stepIndex;
                      return (
                        <React.Fragment key={st.id}>
                          {idx > 0 && (
                            <span
                              className={`w-3 h-0.5 ${
                                isStepCompleted ? activeStageTheme.nodeBgClass : 'bg-[#EAD5DF]'
                              }`}
                              aria-hidden="true"
                            />
                          )}
                          <button
                            type="button"
                            onClick={() => setStepIndex(idx)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                              isActive
                                ? `${activeStageTheme.nodeBgClass} border-transparent text-white shadow-sm`
                                : isStepCompleted
                                ? `${activeStageTheme.softBgClass} ${activeStageTheme.borderClass} ${activeStageTheme.textClass}`
                                : 'bg-[#FCF8FA] border-[#EAD5DF] text-[#705563] hover:text-[#261820]'
                            }`}
                          >
                            Reto {idx + 1}
                            {isStepCompleted ? ' ✓' : ''}
                          </button>
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>

                <span className="text-xs text-[#705563] font-mono tabular-nums">
                  Paso {stepIndex + 1}/{currentLesson.steps.length}
                </span>
              </div>
            </div>

            {/* Right Panel: Coach Jorgito Dialogue & Key Takeaways */}
            <div className="xl:col-span-5 space-y-4">
              <div className="bg-white/95 border border-[#EDD6E0] shadow-[0_4px_20px_-8px_rgba(88,28,60,0.1)] rounded-2xl p-5">
                <div className="flex items-center gap-3 mb-3">
                  <CoachJorgitoAvatar size={52} mood={coachMood} />
                  <div>
                    <p className="text-sm font-bold text-[#261820]">Coach Jorgito</p>
                    <p className="text-xs text-[#705563]">
                      {currentStep.title} · Estación {currentLesson.order}
                    </p>
                  </div>
                </div>

                <div
                  className={`p-3.5 rounded-xl border text-sm leading-relaxed ${
                    stepStatus === 'success'
                      ? 'bg-[#FDF2F8] border-[#C2185B]/35 text-[#831843]'
                      : stepStatus === 'error'
                      ? 'bg-amber-50 border-amber-300/80 text-amber-950'
                      : 'bg-[#FCF9FB] border-[#EDD6E0] text-[#261820]'
                  }`}
                >
                  {coachFeedback}
                </div>

                {showHint && stepStatus !== 'success' && (
                  <div className="mt-3 p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900 leading-relaxed">
                    <span className="font-semibold">Pista del Coach: </span>
                    {currentStep.hint}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 mt-4">
                  {stepStatus !== 'success' ? (
                    <button
                      type="button"
                      onClick={() => setShowHint((v) => !v)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-[#E7CBD7] text-[#4A2535] hover:bg-[#FDF2F7] transition-colors whitespace-nowrap shrink-0"
                    >
                      <Lightbulb className="w-3.5 h-3.5 text-[#D97706]" />
                      {showHint ? 'Ocultar pista' : 'Pedir pista visual'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleContinue}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg bg-gradient-to-r from-[#C2185B] to-[#9D174D] text-white shadow-sm hover:from-[#AD1457] hover:to-[#831843] transition-all whitespace-nowrap shrink-0"
                    >
                      {hasNextStep
                        ? `Avanzar al Reto ${stepIndex + 2}`
                        : nextLesson
                        ? `Siguiente estación: ${nextLesson.title}`
                        : 'Paso 3: Ir a los 100 Desafíos'}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {stepStatus === 'error' && (
                    <button
                      type="button"
                      onClick={handleResetStep}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-[#FAF0F4] text-[#4A2535] hover:bg-[#F3DFE8] transition-colors whitespace-nowrap shrink-0"
                    >
                      Reintentar
                    </button>
                  )}
                </div>
              </div>

              {/* Key Takeaways Card */}
              <div className="bg-white/95 border border-[#EDD6E0] shadow-[0_4px_20px_-8px_rgba(88,28,60,0.1)] rounded-2xl p-5">
                <h3 className="text-sm font-bold text-[#261820] mb-2.5">
                  Qué aprendes en esta estación
                </h3>
                <ul className="space-y-2 text-xs text-[#59414E] leading-relaxed">
                  {currentLesson.keyTakeaways.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className={`font-mono font-bold ${activeStageTheme.textClass} mt-0.5`}>
                        0{idx + 1}.
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 pt-3.5 border-t border-[#F3E2EA] flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={onStartProblemsJourney}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B5BDB] hover:underline whitespace-nowrap shrink-0"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                    Ir a 100 Desafíos
                  </button>
                  <button
                    type="button"
                    onClick={onStartPlayMode}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C2185B] hover:underline whitespace-nowrap shrink-0"
                  >
                    <Swords className="w-3.5 h-3.5" />
                    Jugar vs Coach Jorgito
                  </button>
                </div>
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
            onMouseEnter={pauseBubbleAutoHide}
            onMouseLeave={() => scheduleBubbleAutoHide(5000)}
            className="pointer-events-auto fixed bottom-20 right-4 z-50 w-[calc(100%-2rem)] max-w-[400px]"
          >
            <div className="bg-white/95 backdrop-blur-md border border-[#C2185B]/40 shadow-xl rounded-2xl px-4 py-3 flex items-start gap-3">
              <CoachJorgitoAvatar size={34} mood="celebrating" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[11px] text-[#9D174D] font-semibold">
                  <Heart className="w-3 h-3 fill-[#C2185B] text-[#C2185B] shrink-0" />
                  <span className="font-mono">Jugada: {floatingBubble.san}</span>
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
