import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Heart, Lock, RotateCcw } from 'lucide-react';
import { LESSONS } from '../data/lessons';
import { CHESS_PROBLEMS } from '../data/problems';
import { DIFFICULTY_CONFIGS } from '../engine/coachEngine';
import type { DifficultyLevel, ProgressState } from '../types/chess';
import { CoachJorgitoAvatar, PaulinaAvatar } from './Avatars';

interface ProgressViewProps {
  progress: ProgressState;
  onResetProgress: () => void;
  onJumpToTutorials: () => void;
  onJumpToProblems: () => void;
  onJumpToPlay: () => void;
}

interface RomanticAchievement {
  id: string;
  title: string;
  subtitle: string;
  unlocked: boolean;
  requirementText: string;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  progress,
  onResetProgress,
  onJumpToTutorials,
  onJumpToProblems,
  onJumpToPlay,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const totalGames =
    progress.statsByDifficulty.easy.games +
    progress.statsByDifficulty.medium.games +
    progress.statsByDifficulty.hard.games +
    progress.statsByDifficulty.grandmaster.games;

  const totalWins =
    progress.statsByDifficulty.easy.wins +
    progress.statsByDifficulty.medium.wins +
    progress.statsByDifficulty.hard.wins +
    progress.statsByDifficulty.grandmaster.wins;

  const totalDraws =
    progress.statsByDifficulty.easy.draws +
    progress.statsByDifficulty.medium.draws +
    progress.statsByDifficulty.hard.draws +
    progress.statsByDifficulty.grandmaster.draws;

  const totalLosses =
    progress.statsByDifficulty.easy.losses +
    progress.statsByDifficulty.medium.losses +
    progress.statsByDifficulty.hard.losses +
    progress.statsByDifficulty.grandmaster.losses;

  const tutorialAccuracy =
    progress.totalTutorialAttempts > 0
      ? Math.round((progress.totalTutorialSuccesses / progress.totalTutorialAttempts) * 100)
      : 100;

  const lessonsPercent = Math.round((progress.completedLessons.length / LESSONS.length) * 100);

  const [achievementFilter, setAchievementFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  const pieceLessons = LESSONS.filter((l) => l.category === 'pieces');
  const rulesLessons = LESSONS.filter((l) => l.category === 'rules');
  const openingLessons = LESSONS.filter((l) => l.category === 'openings');
  const midLessons = LESSONS.filter((l) => l.category === 'middlegame');

  const countDone = (list: typeof LESSONS) =>
    list.filter((l) => progress.completedLessons.includes(l.id)).length;

  const achievements: RomanticAchievement[] = useMemo(() => {
    const piecesDone = countDone(pieceLessons);
    const rulesDone = countDone(rulesLessons);
    const openingsDone = countDone(openingLessons);
    const midDone = countDone(midLessons);

    const solvedCount = progress.solvedProblems.length;
    const solvedWithoutHints = progress.solvedProblems.filter(
      (id) => !progress.usedProblemHints.includes(id)
    ).length;

    const defenseProblems = CHESS_PROBLEMS.filter((p) => p.category === 'defense');
    const defenseSolved = defenseProblems.filter((p) =>
      progress.solvedProblems.includes(p.id)
    ).length;

    const setupProblems = CHESS_PROBLEMS.filter((p) => p.category === 'setup');
    const setupSolved = setupProblems.filter((p) =>
      progress.solvedProblems.includes(p.id)
    ).length;

    return [
      {
        id: 'duena-corazon',
        title: 'La dueña de mi corazón',
        subtitle: 'Te amo, mi princhecha hermosa, desde tu primera entrada ya ganaste el premio mayor.',
        unlocked: true,
        requirementText: 'Desbloqueado para Paulina María',
      },
      {
        id: 'mejor-novia',
        title: 'La mejor novia del mundo',
        subtitle: 'Por empezar a entrenar en nuestra academia con tanta dulzura y dedicación.',
        unlocked: progress.completedLessons.length >= 1 || totalGames >= 1,
        requirementText: 'Completa 1 lección o juega 1 partida',
      },
      {
        id: 'primer-peon',
        title: 'Primer pasito de mi princesa',
        subtitle: 'Dominaste el movimiento, la captura diagonal y la coronación del peón.',
        unlocked: progress.completedLessons.includes('piece-pawn'),
        requirementText: 'Completa la lección "El Peón"',
      },
      {
        id: 'reina-tablero',
        title: 'Mi Reina de mi tablero',
        subtitle: 'Dominas el movimiento de la pieza más poderosa, igual que dominas mi corazón.',
        unlocked: progress.completedLessons.includes('piece-queen') || totalWins >= 1,
        requirementText: 'Completa "La Dama" o gana 1 partida',
      },
      {
        id: 'bebe-estratega',
        title: 'Mi bebé estratega',
        subtitle: 'Ya conoces cómo mover todas las piezas del tablero como una experta.',
        unlocked: piecesDone === pieceLessons.length,
        requirementText: `Etapa 1 (Piezas): ${piecesDone}/${pieceLessons.length}`,
      },
      {
        id: 'maestra-reglas',
        title: 'Sabia de las 64 casillas',
        subtitle: 'Jaque, jaque mate, tablas, en passant y enroque: ¡te sabes todas las reglas!',
        unlocked: rulesDone === rulesLessons.length,
        requirementText: `Etapa 2 (Reglas): ${rulesDone}/${rulesLessons.length}`,
      },
      {
        id: 'duena-apertura',
        title: 'Dueña de la apertura',
        subtitle: 'Controlas el centro, desarrollas tus piezas y proteges al Rey desde la jugada 1.',
        unlocked: openingsDone === openingLessons.length,
        requirementText: `Etapa 3 (Apertura): ${openingsDone}/${openingLessons.length}`,
      },
      {
        id: 'bomboncito-tactico',
        title: 'Mi bomboncito táctico',
        subtitle: 'Capturas piezas rivales y proteges tu territorio con gran visión.',
        unlocked: progress.totalCaptures >= 5 || midDone >= 2,
        requirementText: `Capturas: ${Math.min(progress.totalCaptures, 5)}/5 o 2 lecciones de Medio Juego`,
      },
      {
        id: 'jaque-mate-corazon',
        title: 'Jaque Mate al corazón',
        subtitle: 'Sabes cerrar una partida con elegancia y calcular remates decisivos.',
        unlocked:
          midDone === midLessons.length ||
          progress.completedLessons.includes('mid-checkmate'),
        requirementText: 'Completa "Jaque Mate Básico" o la Etapa 4',
      },
      {
        id: 'alumna-perfecta',
        title: 'Graduada con honores',
        subtitle: 'Completaste absolutamente todas las lecciones de nuestra academia, mi princesa hermosa.',
        unlocked: progress.completedLessons.length === LESSONS.length,
        requirementText: `Lecciones: ${progress.completedLessons.length}/${LESSONS.length}`,
      },
      {
        id: 'primer-reto',
        title: 'Primer trabajo en equipo',
        subtitle: 'Resolviste tu primer problema coordinando dos piezas juntas.',
        unlocked: solvedCount >= 1,
        requirementText: `Problemas: ${Math.min(solvedCount, 1)}/1`,
      },
      {
        id: 'reina-retos',
        title: 'Mi Reina de los Retos',
        subtitle: 'Superaste 10 problemas concretos del recorrido con ojo de maestra, mi princesa.',
        unlocked: solvedCount >= 10,
        requirementText: `Problemas: ${Math.min(solvedCount, 10)}/10`,
      },
      {
        id: 'estratega-25',
        title: 'Mente brillante de mi vida',
        subtitle: 'Un cuarto del camino completado resolviendo combinaciones de dos piezas.',
        unlocked: solvedCount >= 25,
        requirementText: `Problemas: ${Math.min(solvedCount, 25)}/25`,
      },
      {
        id: 'mitad-camino-50',
        title: 'A mitad de la cima',
        subtitle: '¡Ya llevas 50 retos resueltos! Tu cálculo mejora en cada jugada, mi cachetoncita.',
        unlocked: solvedCount >= 50,
        requirementText: `Problemas: ${Math.min(solvedCount, 50)}/50`,
      },
      {
        id: 'leyenda-75',
        title: 'Imparable en equipo',
        subtitle: '75 problemas superados con brillantez. Ya casi conquistas todo el recorrido.',
        unlocked: solvedCount >= 75,
        requirementText: `Problemas: ${Math.min(solvedCount, 75)}/75`,
      },
      {
        id: 'maestra-100-retos',
        title: 'Conquistadora de los 100 Retos',
        subtitle: '¡Resolviste los 100 problemas coordinando tus piezas! Orgullo total, mi reina.',
        unlocked: solvedCount === CHESS_PROBLEMS.length,
        requirementText: `Problemas: ${solvedCount}/${CHESS_PROBLEMS.length}`,
      },
      {
        id: 'mente-independiente',
        title: 'Sin pista y con pura magia',
        subtitle: 'Resolviste al menos 15 problemas sin pedir ni una sola pista al Coach.',
        unlocked: solvedWithoutHints >= 15,
        requirementText: `Sin pista: ${Math.min(solvedWithoutHints, 15)}/15`,
      },
      {
        id: 'defensora-rey',
        title: 'Guardiana de mi Rey',
        subtitle: 'Completaste todos los problemas de defensa y protección del Rey.',
        unlocked: defenseSolved === defenseProblems.length,
        requirementText: `Bloque Defensa: ${defenseSolved}/${defenseProblems.length}`,
      },
      {
        id: 'creadora-jugadas',
        title: 'Creadora de victorias',
        subtitle: 'Completaste los 20 retos de crear amenazas, clavadas y trampas antes de capturar.',
        unlocked: setupSolved === setupProblems.length,
        requirementText: `Bloque Crear Jugadas: ${setupSolved}/${setupProblems.length}`,
      },
      {
        id: 'cachetoncita-invencible',
        title: 'Mi cachetoncita invencible',
        subtitle: '¡Le ganaste una partida completa a Coach Jorgito!',
        unlocked: totalWins >= 1,
        requirementText: `Victorias: ${Math.min(totalWins, 1)}/1`,
      },
      {
        id: 'victoria-medio',
        title: 'Superando al Coach Medio',
        subtitle: 'Venciste a Coach Jorgito en dificultad Intermedia (ELO 300).',
        unlocked: progress.statsByDifficulty.medium.wins >= 1,
        requirementText: `Victorias Nivel Medio: ${Math.min(progress.statsByDifficulty.medium.wins, 1)}/1`,
      },
      {
        id: 'victoria-dificil',
        title: 'Duelo contra la Élite',
        subtitle: '¡Derrotaste al Coach en modo Difícil (ELO 1000)! Nivel de campeona.',
        unlocked: progress.statsByDifficulty.hard.wins >= 1,
        requirementText: `Victorias Difícil: ${Math.min(progress.statsByDifficulty.hard.wins, 1)}/1`,
      },
      {
        id: 'valiente-gran-maestro',
        title: 'Sin miedo al Gran Maestro',
        subtitle: 'Te atreviste a jugar contra el máximo nivel (ELO 2000) con valentía total.',
        unlocked: progress.statsByDifficulty.grandmaster.games >= 1,
        requirementText: `Partidas ELO 2000: ${Math.min(progress.statsByDifficulty.grandmaster.games, 1)}/1`,
      },
      {
        id: 'enroque-seguro',
        title: 'Castillo de nuestro amor',
        subtitle: 'Resguardaste a tu Rey realizando al menos 3 enroques en partida.',
        unlocked: progress.totalCastles >= 3,
        requirementText: `Enroques: ${Math.min(progress.totalCastles, 3)}/3`,
      },
      {
        id: 'lluvia-jaques',
        title: '¡Jaque por todas partes!',
        subtitle: 'Presionaste al Rey rival con 10 jaques certeros en tus jugadas.',
        unlocked: progress.totalChecks >= 10,
        requirementText: `Jaques: ${Math.min(progress.totalChecks, 10)}/10`,
      },
      {
        id: 'cazadora-experta',
        title: 'Ojo de halcón',
        subtitle: 'Acumulaste 30 capturas limpias limpiando el tablero rival.',
        unlocked: progress.totalCaptures >= 30,
        requirementText: `Capturas: ${Math.min(progress.totalCaptures, 30)}/30`,
      },
      {
        id: 'ascenso-elo',
        title: 'Rumbo a los 500 de ELO',
        subtitle: 'Tu nivel sigue subiendo sin parar hasta superar los 500 puntos de ELO.',
        unlocked: progress.playerElo >= 500,
        requirementText: `ELO actual: ${progress.playerElo}/500`,
      },
      {
        id: 'amor-eterno-64',
        title: 'Amor eterno en 64 casillas',
        subtitle: 'Maestra absoluta de la academia: eres mi reina de mi corazón para siempre.',
        unlocked:
          (progress.completedLessons.length === LESSONS.length &&
            solvedCount === CHESS_PROBLEMS.length) ||
          progress.xp >= 2000 ||
          progress.statsByDifficulty.grandmaster.wins >= 1,
        requirementText: `2000 XP (${Math.min(progress.xp, 2000)}/2000) o completa todo`,
      },
    ];
  }, [
    midLessons,
    openingLessons,
    pieceLessons,
    rulesLessons,
    progress.completedLessons,
    progress.playerElo,
    progress.solvedProblems,
    progress.statsByDifficulty.grandmaster.games,
    progress.statsByDifficulty.grandmaster.wins,
    progress.statsByDifficulty.hard.wins,
    progress.statsByDifficulty.medium.wins,
    progress.totalCaptures,
    progress.totalCastles,
    progress.totalChecks,
    progress.usedProblemHints,
    progress.xp,
    totalGames,
    totalWins,
  ]);

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const filteredAchievements = useMemo(() => {
    if (achievementFilter === 'unlocked') return achievements.filter((a) => a.unlocked);
    if (achievementFilter === 'locked') return achievements.filter((a) => !a.unlocked);
    return achievements;
  }, [achievementFilter, achievements]);

  return (
    <div className="space-y-6">
      {/* Real-Time Dual Profile Comparison: Paulina María & Coach Jorgito */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
        {/* Paulina María Profile Card */}
        <div className="bg-gradient-to-br from-white via-[#FFF9FB] to-[#FDF2F7] border border-[#EDD6E0] shadow-[0_4px_20px_-8px_rgba(88,28,60,0.1)] rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-4">
              <PaulinaAvatar size={72} mood="happy" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#C2185B]">
                  Mi Princesa de la Academia · Progreso en tiempo real
                </p>
                <h1 className="text-2xl font-bold text-[#261820] truncate">
                  {progress.playerName}
                </h1>
                <p className="text-xs text-[#705563] mt-0.5 font-mono tabular-nums">
                  ELO Estimado: {progress.playerElo} · {progress.xp} XP acumulados
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-5 border-t border-[#F3E2EA]">
              <div>
                <p className="text-xs text-[#705563]">Lecciones</p>
                <p className="text-xl font-bold font-mono text-[#261820] tabular-nums mt-0.5">
                  {progress.completedLessons.length}/{LESSONS.length}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#705563]">Desafíos</p>
                <p className="text-xl font-bold font-mono text-[#3B5BDB] tabular-nums mt-0.5">
                  {progress.solvedProblems.length}/{CHESS_PROBLEMS.length}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#705563]">Precisión táctica</p>
                <p className="text-xl font-bold font-mono text-[#0D9488] tabular-nums mt-0.5">
                  {tutorialAccuracy}%
                </p>
              </div>
              <div>
                <p className="text-xs text-[#705563]">Récord global</p>
                <p className="text-xl font-bold font-mono text-[#C2185B] tabular-nums mt-0.5">
                  {totalWins}G·{totalDraws}E·{totalLosses}P
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 mt-5 pt-4 border-t border-[#F3E2EA] text-xs">
            <div>
              <span className="text-[#705563] block">Jugadas</span>
              <span className="font-mono font-semibold text-[#261820] tabular-nums">
                {progress.totalMovesPlayed}
              </span>
            </div>
            <div>
              <span className="text-[#705563] block">Capturas</span>
              <span className="font-mono font-semibold text-[#261820] tabular-nums">
                {progress.totalCaptures}
              </span>
            </div>
            <div>
              <span className="text-[#705563] block">Jaques</span>
              <span className="font-mono font-semibold text-[#261820] tabular-nums">
                {progress.totalChecks}
              </span>
            </div>
            <div>
              <span className="text-[#705563] block">Enroques</span>
              <span className="font-mono font-semibold text-[#261820] tabular-nums">
                {progress.totalCastles}
              </span>
            </div>
          </div>
        </div>

        {/* Coach Jorgito Profile Card */}
        <div className="bg-gradient-to-br from-white via-[#F9FAFF] to-[#EEF3FF] border border-[#DCE4F8] shadow-[0_4px_20px_-8px_rgba(38,56,120,0.08)] rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-4">
              <CoachJorgitoAvatar size={72} mood="happy" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#3B5BDB]">
                  Entrenador y Admirador #1
                </p>
                <h2 className="text-2xl font-bold text-[#261820] truncate">Coach Jorgito</h2>
                <p className="text-xs text-[#705563] mt-0.5 font-mono tabular-nums">
                  4 niveles activos · ELO 100 / 300 / 1000 / 2000
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-2.5 pt-4 border-t border-[#E4EAF8]">
              {(['easy', 'medium', 'hard', 'grandmaster'] as DifficultyLevel[]).map((level) => {
                const cfg = DIFFICULTY_CONFIGS[level];
                const st = progress.statsByDifficulty[level];
                const paulinaRate =
                  st.games > 0 ? Math.round((st.wins / st.games) * 100) : 0;

                return (
                  <div
                    key={level}
                    className="flex items-center justify-between gap-3 text-xs py-1.5"
                  >
                    <div>
                      <span className="font-semibold text-[#261820]">{cfg.label}</span>
                      <span className="text-[#705563] font-mono ml-2 tabular-nums">
                        ELO {cfg.elo}
                      </span>
                    </div>
                    <div className="font-mono text-[#59414E] tabular-nums">
                      {st.games} partidas · Paulina {st.wins}G / Coach {st.losses}G ({paulinaRate}%)
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#E4EAF8] flex items-center justify-between">
            <span className="text-xs text-[#705563] tabular-nums">
              Total de duelos registrados: {totalGames}
            </span>
            <button
              type="button"
              onClick={onJumpToPlay}
              className="text-xs font-semibold text-[#C2185B] hover:underline whitespace-nowrap shrink-0"
            >
              Jugar nueva partida
            </button>
          </div>
        </div>
      </section>

      {/* Romantic Achievements Section */}
      <section className="bg-white/95 border border-[#EDD6E0] shadow-[0_4px_20px_-8px_rgba(88,28,60,0.1)] rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <Award className="w-5 h-5 text-[#D97706]" />
            <div>
              <h3 className="text-lg font-bold text-[#261820]">
                Logros Especiales de Paulina María
              </h3>
              <p className="text-xs text-[#705563] mt-0.5 tabular-nums">
                {unlockedCount} de {achievements.length} logros desbloqueados por la mejor novia del mundo
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex p-1 bg-[#FAF0F4] rounded-xl border border-[#EDD6E0]">
              {(
                [
                  { id: 'all', label: `Todos (${achievements.length})` },
                  { id: 'unlocked', label: `Logrados (${unlockedCount})` },
                  { id: 'locked', label: `Por lograr (${achievements.length - unlockedCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAchievementFilter(tab.id)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-lg transition-colors whitespace-nowrap ${
                    achievementFilter === tab.id
                      ? 'bg-white text-[#261820] shadow-sm font-semibold'
                      : 'text-[#705563] hover:text-[#261820]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <span className="text-xs font-mono font-semibold text-[#C2185B] tabular-nums ml-1">
              {Math.round((unlockedCount / achievements.length) * 100)}%
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredAchievements.map((item) => (
            <div
              key={item.id}
              className={`p-4 rounded-2xl border flex flex-col justify-between transition-colors ${
                item.unlocked
                  ? 'bg-gradient-to-br from-[#FFF4F8] to-[#FFFBF0] border-[#EAB6CB]'
                  : 'bg-[#FAF8F9] border-[#EBE3E7] opacity-80'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  {item.unlocked ? (
                    <Heart className="w-4 h-4 text-[#C2185B] fill-[#C2185B]" />
                  ) : (
                    <Lock className="w-4 h-4 text-stone-400" />
                  )}
                  <span
                    className={`text-[11px] font-semibold ${
                      item.unlocked ? 'text-[#A21652]' : 'text-stone-500'
                    }`}
                  >
                    {item.unlocked ? 'Desbloqueado' : 'Por lograr'}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-[#261820]">{item.title}</h4>
                <p className="text-xs text-[#59414E] mt-1 leading-relaxed">{item.subtitle}</p>
              </div>

              <p className="text-[11px] font-mono text-[#705563] mt-3 pt-2.5 border-t border-black/5 tabular-nums">
                {item.requirementText}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Curriculum Stage Mastery */}
      <section className="bg-white/95 border border-[#EDD6E0] shadow-[0_4px_20px_-8px_rgba(88,28,60,0.1)] rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="text-lg font-bold text-[#261820]">Avance por Etapas del Recorrido</h3>
            <p className="text-xs text-[#705563] mt-0.5 tabular-nums">
              Paso 1: Las Piezas · Paso 2: Entrenamiento ({lessonsPercent}% completado) · Paso 3: 100 Desafíos
            </p>
          </div>
          <button
            type="button"
            onClick={onJumpToTutorials}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#C2185B] text-white hover:bg-[#9D174D] transition-colors whitespace-nowrap shrink-0"
          >
            Ir al recorrido
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {[
            {
              title: 'Paso 1 · Las Piezas',
              items: pieceLessons,
              bg: 'bg-[#FDF2F7]',
              border: 'border-[#F3C6D9]',
              bar: 'bg-[#C2185B]',
              iconColor: 'text-[#C2185B]',
            },
            {
              title: 'Paso 2 · Entrenamiento: Reglas',
              items: rulesLessons,
              bg: 'bg-[#EEF3FF]',
              border: 'border-[#C5D5FF]',
              bar: 'bg-[#3B5BDB]',
              iconColor: 'text-[#3B5BDB]',
            },
            {
              title: 'Paso 2 · Entrenamiento: Apertura',
              items: openingLessons,
              bg: 'bg-[#ECFAF7]',
              border: 'border-[#B2E8DF]',
              bar: 'bg-[#0D9488]',
              iconColor: 'text-[#0D9488]',
            },
            {
              title: 'Paso 2 · Entrenamiento: Táctica',
              items: midLessons,
              bg: 'bg-[#FFF8EB]',
              border: 'border-[#F7DBA4]',
              bar: 'bg-[#D97706]',
              iconColor: 'text-[#D97706]',
            },
          ].map((stage) => {
            const done = countDone(stage.items);
            const pct = Math.round((done / stage.items.length) * 100);
            return (
              <div
                key={stage.title}
                className={`p-4 rounded-2xl ${stage.bg} border ${stage.border}`}
              >
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-bold text-[#261820]">{stage.title}</span>
                  <span className="font-mono text-[#59414E] tabular-nums">
                    {done}/{stage.items.length} ({pct}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-white/80 rounded-full overflow-hidden mb-3">
                  <div
                    className={`h-full transition-all duration-300 ${stage.bar}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <ul className="space-y-1.5">
                  {stage.items.map((l) => {
                    const isDone = progress.completedLessons.includes(l.id);
                    return (
                      <li
                        key={l.id}
                        className="flex items-center justify-between gap-2 text-xs text-[#4A2535]"
                      >
                        <span className="truncate">
                          {l.order}. {l.title}
                        </span>
                        {isDone ? (
                          <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${stage.iconColor}`} />
                        ) : (
                          <span className="text-[11px] font-mono text-[#8E7382] tabular-nums shrink-0">
                            {(progress.completedSteps[l.id] || []).length}/{l.steps.length}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>

        {/* 100-Problem Post-Lessons Journey Progress */}
        <div className="mt-6 pt-5 border-t border-[#F3E2EA]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div>
              <h4 className="text-sm font-bold text-[#261820]">
                Paso 3 · Los 100 Desafíos
              </h4>
              <p className="text-xs text-[#705563] tabular-nums">
                {progress.solvedProblems.length} de {CHESS_PROBLEMS.length} resueltos · Pistas usadas:{' '}
                {progress.usedProblemHints.length}/{CHESS_PROBLEMS.length}
              </p>
            </div>
            <button
              type="button"
              onClick={onJumpToProblems}
              className="text-xs font-semibold text-[#7E22CE] hover:underline whitespace-nowrap shrink-0"
            >
              Ir a 100 Desafíos
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {(
              [
                { id: 'hanging', label: 'Caza en Equipo', bg: 'bg-[#FDF2F7]', border: 'border-[#F3C6D9]', bar: 'bg-[#C2185B]' },
                { id: 'defense', label: 'Proteger al Rey', bg: 'bg-[#EEF3FF]', border: 'border-[#C5D5FF]', bar: 'bg-[#3B5BDB]' },
                { id: 'setup', label: 'Crear Jugadas', bg: 'bg-[#ECFAF7]', border: 'border-[#B2E8DF]', bar: 'bg-[#0D9488]' },
                { id: 'mate1', label: 'Redes de Mate', bg: 'bg-[#FFF8EB]', border: 'border-[#F7DBA4]', bar: 'bg-[#D97706]' },
                { id: 'combo2', label: 'Combos en 2', bg: 'bg-[#F8F2FF]', border: 'border-[#DEC5FB]', bar: 'bg-[#9333EA]' },
                { id: 'endgame', label: 'Finales', bg: 'bg-[#EFFDF3]', border: 'border-[#B6EBC5]', bar: 'bg-[#16A34A]' },
              ] as const
            ).map((block) => {
              const blockItems = CHESS_PROBLEMS.filter((p) => p.category === block.id);
              const solved = blockItems.filter((p) =>
                progress.solvedProblems.includes(p.id)
              ).length;
              const pct = Math.round((solved / blockItems.length) * 100);
              return (
                <div
                  key={block.id}
                  className={`p-3 rounded-xl ${block.bg} border ${block.border}`}
                >
                  <div className="flex items-center justify-between text-[11px] mb-1.5">
                    <span className="font-semibold text-[#261820]">{block.label}</span>
                    <span className="font-mono text-[#59414E] tabular-nums">
                      {solved}/{blockItems.length}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-white/85 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${block.bar}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Match History Table */}
      <section className="bg-white/95 border border-[#EDD6E0] shadow-[0_4px_20px_-8px_rgba(88,28,60,0.1)] rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-lg font-bold text-[#261820]">Historial de Partidas</h3>
            <p className="text-xs text-[#705563] mt-0.5">
              Registro automático de resultados y variación de ELO entre Paulina María y Coach Jorgito
            </p>
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#705563] hover:text-red-700 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar estadísticas
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-red-700 font-medium">¿Borrar historial y progreso?</span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="px-3 py-1.5 text-xs font-semibold rounded-md bg-red-600 text-white hover:bg-red-700 whitespace-nowrap shrink-0"
              >
                Confirmar
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 text-xs font-medium rounded-md bg-rose-50 text-[#4A2535] hover:bg-rose-100 whitespace-nowrap shrink-0"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>

        {progress.matchHistory.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-[#E7CBD7] rounded-xl">
            <p className="text-sm text-[#59414E]">
              Todavía no se han jugado partidas completas contra Coach Jorgito.
            </p>
            <button
              type="button"
              onClick={onJumpToPlay}
              className="mt-3 px-4 py-2 text-xs font-semibold rounded-lg bg-[#C2185B] text-white hover:bg-[#9D174D] transition-colors"
            >
              Jugar primera partida
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#EDD6E0] text-[#705563]">
                  <th className="py-2.5 pr-4 font-medium">Nivel del Coach</th>
                  <th className="py-2.5 pr-4 font-medium">Color de Paulina</th>
                  <th className="py-2.5 pr-4 font-medium">Resultado</th>
                  <th className="py-2.5 pr-4 font-medium">Motivo</th>
                  <th className="py-2.5 pr-4 font-medium">Jugadas</th>
                  <th className="py-2.5 font-medium text-right">Cambio ELO</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F6EAF0]">
                {progress.matchHistory.map((m) => {
                  const delta = m.playerEloAfter - m.playerEloBefore;
                  return (
                    <tr key={m.id} className="text-[#261820]">
                      <td className="py-2.5 pr-4 font-medium">
                        {DIFFICULTY_CONFIGS[m.difficulty].label}{' '}
                        <span className="text-[#9E8591] font-mono tabular-nums">
                          ({m.coachElo})
                        </span>
                      </td>
                      <td className="py-2.5 pr-4">
                        {m.playerColor === 'w' ? 'Blancas' : 'Negras'}
                      </td>
                      <td className="py-2.5 pr-4 font-semibold">
                        {m.result === 'win' ? (
                          <span className="text-[#C2185B]">Victoria</span>
                        ) : m.result === 'draw' ? (
                          <span className="text-amber-700">Tablas</span>
                        ) : (
                          <span className="text-[#705563]">Derrota</span>
                        )}
                      </td>
                      <td className="py-2.5 pr-4 text-[#59414E]">{m.termination}</td>
                      <td className="py-2.5 pr-4 font-mono tabular-nums">{m.movesCount}</td>
                      <td
                        className={`py-2.5 font-mono font-semibold text-right tabular-nums ${
                          delta >= 0 ? 'text-[#C2185B]' : 'text-red-700'
                        }`}
                      >
                        {m.playerEloAfter} ({delta >= 0 ? `+${delta}` : delta})
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
