import { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { CoachJorgitoAvatar, PaulinaAvatar } from './components/Avatars';
import type { BoardTheme } from './components/ChessBoard';
import { PlayCoachView } from './components/PlayCoachView';
import { ProblemsJourneyView } from './components/ProblemsJourneyView';
import { ProgressView } from './components/ProgressView';
import { TutorialView } from './components/TutorialView';
import { LESSONS } from './data/lessons';
import { CHESS_PROBLEMS } from './data/problems';
import { useProgressStore } from './hooks/useProgressStore';
import { setSoundMuted } from './utils/sound';

type AppTab = 'learn' | 'challenges' | 'play' | 'progress';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('learn');
  const [tutorialPhaseRequest, setTutorialPhaseRequest] = useState<{
    phase: 'pieces' | 'training';
    nonce: number;
  } | null>(null);
  const [boardTheme, setBoardTheme] = useState<BoardTheme>('wood');
  const [muted, setMuted] = useState<boolean>(false);

  const openTutorialPhase = (phase: 'pieces' | 'training') => {
    setTutorialPhaseRequest({ phase, nonce: Date.now() });
    setActiveTab('learn');
  };

  const {
    progress,
    recordTutorialAttempt,
    completeTutorialStep,
    recordPlayerMoveStat,
    recordMatchResult,
    markProblemHintUsed,
    completeProblem,
    resetAllProgress,
  } = useProgressStore();

  const toggleSound = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
  };

  return (
    <div className="min-h-screen flex flex-col text-[#261820]">
      {/* Strict 3-Zone Top Bar */}
      <header className="bg-white/90 backdrop-blur-md border-b border-[#EDD6E0] sticky top-0 z-30">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('learn')}
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#261820] whitespace-nowrap shrink-0 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C2185B] rounded"
          >
            Academia de Ajedrez
          </button>

          {/* Zone 2: Clean Text Nav Links */}
          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#705563]"
            aria-label="Navegación principal"
          >
            <button
              type="button"
              onClick={() => setActiveTab('learn')}
              className={`py-1.5 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === 'learn'
                  ? 'text-[#261820] border-[#C2185B] font-semibold'
                  : 'border-transparent hover:text-[#261820]'
              }`}
            >
              Recorrido
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('challenges')}
              className={`py-1.5 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === 'challenges'
                  ? 'text-[#261820] border-[#C2185B] font-semibold'
                  : 'border-transparent hover:text-[#261820]'
              }`}
            >
              100 Desafíos
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('play')}
              className={`py-1.5 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === 'play'
                  ? 'text-[#261820] border-[#C2185B] font-semibold'
                  : 'border-transparent hover:text-[#261820]'
              }`}
            >
              Jugar vs Coach
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('progress')}
              className={`py-1.5 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === 'progress'
                  ? 'text-[#261820] border-[#C2185B] font-semibold'
                  : 'border-transparent hover:text-[#261820]'
              }`}
            >
              Progreso y Logros
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab(activeTab === 'play' ? 'learn' : 'play')}
              className="px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-[#C2185B] to-[#A21652] rounded-lg shadow-sm hover:from-[#AD1457] hover:to-[#880E4F] transition-all whitespace-nowrap shrink-0"
            >
              {activeTab === 'play' ? 'Ir al Recorrido' : 'Jugar Partida'}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Bar (below header on small screens) */}
      <div className="md:hidden bg-white/95 border-b border-[#EDD6E0] px-3 py-2 flex items-center justify-around gap-1.5 overflow-x-auto">
        {(
          [
            { id: 'learn', label: 'Recorrido' },
            { id: 'challenges', label: '100 Desafíos' },
            { id: 'play', label: 'Jugar vs Coach' },
            { id: 'progress', label: 'Logros' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveTab(item.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
              activeTab === item.id
                ? 'bg-[#C2185B]/12 text-[#9D174D] font-semibold'
                : 'text-[#705563]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Live Student & Coach Context Toolbar */}
      <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 pt-5">
        <div className="bg-white/95 border border-[#EDD6E0] shadow-[0_4px_18px_-8px_rgba(88,28,60,0.12)] rounded-2xl px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 sm:gap-5 flex-wrap">
            <div className="flex items-center gap-2.5">
              <PaulinaAvatar size={40} mood="happy" />
              <div className="text-xs">
                <span className="font-semibold text-[#261820] block">
                  {progress.playerName}
                </span>
                <span className="text-[#705563] font-mono tabular-nums">
                  ELO {progress.playerElo} · {progress.xp} XP
                </span>
              </div>
            </div>

            <span className="text-[#D884A4] hidden sm:inline text-sm" aria-hidden="true">
              ♥
            </span>

            <div className="flex items-center gap-2.5">
              <CoachJorgitoAvatar size={40} mood="happy" />
              <div className="text-xs">
                <span className="font-semibold text-[#261820] block">Coach Jorgito</span>
                <span className="text-[#705563] font-mono tabular-nums">
                  Niveles 100 · 300 · 1000 · 2000 ELO
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-[#59414E] flex-wrap">
            <span className="font-mono tabular-nums">
              Lecciones: <strong className="text-[#C2185B]">{progress.completedLessons.length}</strong>/{LESSONS.length}
            </span>
            <span className="text-[#DFC5D0]" aria-hidden="true">|</span>
            <span className="font-mono tabular-nums">
              Desafíos: <strong className="text-[#7E22CE]">{progress.solvedProblems.length}</strong>/{CHESS_PROBLEMS.length}
            </span>
            <button
              type="button"
              onClick={toggleSound}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E7CBD7] bg-[#FDF8FA] text-[#59414E] hover:text-[#261820] hover:bg-[#FAF0F4] transition-colors whitespace-nowrap shrink-0"
              aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
            >
              {muted ? <VolumeX className="w-3.5 h-3.5 text-[#C2185B]" /> : <Volume2 className="w-3.5 h-3.5 text-[#C2185B]" />}
              <span>{muted ? 'Sin sonido' : 'Sonido'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'learn' && (
          <TutorialView
            progress={progress}
            boardTheme={boardTheme}
            onSelectBoardTheme={setBoardTheme}
            onRecordAttempt={recordTutorialAttempt}
            onCompleteStep={completeTutorialStep}
            onStartProblemsJourney={() => setActiveTab('challenges')}
            onStartPlayMode={() => setActiveTab('play')}
            phaseRequest={tutorialPhaseRequest}
          />
        )}

        {activeTab === 'challenges' && (
          <ProblemsJourneyView
            progress={progress}
            boardTheme={boardTheme}
            onSelectBoardTheme={setBoardTheme}
            onCompleteProblem={completeProblem}
            onMarkHintUsed={markProblemHintUsed}
            onBackToTutorials={() => openTutorialPhase('training')}
            onGoToPieces={() => openTutorialPhase('pieces')}
            onGoToTraining={() => openTutorialPhase('training')}
            onStartPlayMode={() => setActiveTab('play')}
          />
        )}

        {activeTab === 'play' && (
          <PlayCoachView
            progress={progress}
            boardTheme={boardTheme}
            onSelectBoardTheme={setBoardTheme}
            onRecordPlayerMove={recordPlayerMoveStat}
            onRecordMatchResult={recordMatchResult}
            onBackToTutorials={() => setActiveTab('learn')}
          />
        )}

        {activeTab === 'progress' && (
          <ProgressView
            progress={progress}
            onResetProgress={resetAllProgress}
            onJumpToTutorials={() => setActiveTab('learn')}
            onJumpToProblems={() => setActiveTab('challenges')}
            onJumpToPlay={() => setActiveTab('play')}
          />
        )}
      </main>
    </div>
  );
}
