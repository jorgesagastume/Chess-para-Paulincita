import { useCallback, useEffect, useState } from 'react';
import { calculateEloDelta, DIFFICULTY_CONFIGS } from '../engine/coachEngine';
import type { DifficultyLevel, MatchRecord, PieceColor, ProgressState } from '../types/chess';

const STORAGE_KEY = 'paulina_chess_academy_progress_v1';

const INITIAL_PROGRESS: ProgressState = {
  playerName: 'Paulina María',
  playerElo: 120,
  xp: 0,
  completedLessons: [],
  completedSteps: {},
  solvedProblems: [],
  usedProblemHints: [],
  totalTutorialAttempts: 0,
  totalTutorialSuccesses: 0,
  statsByDifficulty: {
    easy: { games: 0, wins: 0, losses: 0, draws: 0 },
    medium: { games: 0, wins: 0, losses: 0, draws: 0 },
    hard: { games: 0, wins: 0, losses: 0, draws: 0 },
    grandmaster: { games: 0, wins: 0, losses: 0, draws: 0 },
  },
  totalMovesPlayed: 0,
  totalCaptures: 0,
  totalChecks: 0,
  totalCastles: 0,
  matchHistory: [],
  lastActiveAt: new Date().toISOString(),
};

function loadProgress(): ProgressState {
  if (typeof window === 'undefined') return INITIAL_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      ...INITIAL_PROGRESS,
      ...parsed,
      statsByDifficulty: {
        easy: { ...INITIAL_PROGRESS.statsByDifficulty.easy, ...parsed.statsByDifficulty?.easy },
        medium: { ...INITIAL_PROGRESS.statsByDifficulty.medium, ...parsed.statsByDifficulty?.medium },
        hard: { ...INITIAL_PROGRESS.statsByDifficulty.hard, ...parsed.statsByDifficulty?.hard },
        grandmaster: {
          ...INITIAL_PROGRESS.statsByDifficulty.grandmaster,
          ...parsed.statsByDifficulty?.grandmaster,
        },
      },
      completedSteps: parsed.completedSteps ?? {},
      completedLessons: parsed.completedLessons ?? [],
      solvedProblems: parsed.solvedProblems ?? [],
      usedProblemHints: parsed.usedProblemHints ?? [],
      matchHistory: parsed.matchHistory ?? [],
    };
  } catch {
    return INITIAL_PROGRESS;
  }
}

export function useProgressStore() {
  const [progress, setProgress] = useState<ProgressState>(loadProgress);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors safely
    }
  }, [progress]);

  const recordTutorialAttempt = useCallback((success: boolean) => {
    setProgress((prev) => ({
      ...prev,
      totalTutorialAttempts: prev.totalTutorialAttempts + 1,
      totalTutorialSuccesses: prev.totalTutorialSuccesses + (success ? 1 : 0),
      lastActiveAt: new Date().toISOString(),
    }));
  }, []);

  const completeTutorialStep = useCallback(
    (lessonId: string, stepId: string, totalStepsInLesson: number) => {
      setProgress((prev) => {
        const existingSteps = prev.completedSteps[lessonId] ?? [];
        const alreadyHadStep = existingSteps.includes(stepId);
        const updatedSteps = alreadyHadStep ? existingSteps : [...existingSteps, stepId];
        const lessonNowComplete = updatedSteps.length >= totalStepsInLesson;
        const alreadyCompletedLesson = prev.completedLessons.includes(lessonId);

        const xpGain = (alreadyHadStep ? 0 : 25) + (lessonNowComplete && !alreadyCompletedLesson ? 50 : 0);
        // Completing a new lesson gives Paulina a subtle foundational rating boost (+12 ELO up to 450 from lessons)
        const eloBoost = lessonNowComplete && !alreadyCompletedLesson && prev.playerElo < 450 ? 12 : 0;

        return {
          ...prev,
          xp: prev.xp + xpGain,
          playerElo: prev.playerElo + eloBoost,
          completedSteps: {
            ...prev.completedSteps,
            [lessonId]: updatedSteps,
          },
          completedLessons:
            lessonNowComplete && !alreadyCompletedLesson
              ? [...prev.completedLessons, lessonId]
              : prev.completedLessons,
          lastActiveAt: new Date().toISOString(),
        };
      });
    },
    []
  );

  const recordPlayerMoveStat = useCallback(
    (opts: { captured: boolean; isCheck: boolean; isCastle: boolean }) => {
      setProgress((prev) => ({
        ...prev,
        totalMovesPlayed: prev.totalMovesPlayed + 1,
        totalCaptures: prev.totalCaptures + (opts.captured ? 1 : 0),
        totalChecks: prev.totalChecks + (opts.isCheck ? 1 : 0),
        totalCastles: prev.totalCastles + (opts.isCastle ? 1 : 0),
        lastActiveAt: new Date().toISOString(),
      }));
    },
    []
  );

  const recordMatchResult = useCallback(
    (params: {
      difficulty: DifficultyLevel;
      playerColor: PieceColor;
      result: 'win' | 'loss' | 'draw';
      termination: string;
      movesCount: number;
      capturesByPlayer: number;
      castled: boolean;
    }) => {
      setProgress((prev) => {
        const coachElo = DIFFICULTY_CONFIGS[params.difficulty].elo;
        const delta = calculateEloDelta(prev.playerElo, coachElo, params.result);
        const nextElo = Math.max(80, prev.playerElo + delta);
        const xpGain = params.result === 'win' ? 120 : params.result === 'draw' ? 60 : 30;

        const diffStats = prev.statsByDifficulty[params.difficulty];
        const nextDiffStats = {
          games: diffStats.games + 1,
          wins: diffStats.wins + (params.result === 'win' ? 1 : 0),
          losses: diffStats.losses + (params.result === 'loss' ? 1 : 0),
          draws: diffStats.draws + (params.result === 'draw' ? 1 : 0),
        };

        const record: MatchRecord = {
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          dateIso: new Date().toISOString(),
          difficulty: params.difficulty,
          coachElo,
          playerColor: params.playerColor,
          result: params.result,
          termination: params.termination,
          movesCount: params.movesCount,
          playerEloBefore: prev.playerElo,
          playerEloAfter: nextElo,
          capturesByPlayer: params.capturesByPlayer,
          castled: params.castled,
        };

        return {
          ...prev,
          playerElo: nextElo,
          xp: prev.xp + xpGain,
          statsByDifficulty: {
            ...prev.statsByDifficulty,
            [params.difficulty]: nextDiffStats,
          },
          matchHistory: [record, ...prev.matchHistory].slice(0, 30),
          lastActiveAt: new Date().toISOString(),
        };
      });
    },
    []
  );

  const markProblemHintUsed = useCallback((problemId: string) => {
    setProgress((prev) => {
      if (prev.usedProblemHints.includes(problemId)) return prev;
      return {
        ...prev,
        usedProblemHints: [...prev.usedProblemHints, problemId],
        lastActiveAt: new Date().toISOString(),
      };
    });
  }, []);

  const completeProblem = useCallback((problemId: string) => {
    setProgress((prev) => {
      const alreadySolved = prev.solvedProblems.includes(problemId);
      const nextSolved = alreadySolved ? prev.solvedProblems : [...prev.solvedProblems, problemId];
      const xpGain = alreadySolved ? 0 : 30;
      const eloBoost =
        !alreadySolved && nextSolved.length % 5 === 0 && prev.playerElo < 900 ? 10 : 0;

      return {
        ...prev,
        xp: prev.xp + xpGain,
        playerElo: prev.playerElo + eloBoost,
        solvedProblems: nextSolved,
        lastActiveAt: new Date().toISOString(),
      };
    });
  }, []);

  const resetAllProgress = useCallback(() => {
    const fresh: ProgressState = {
      ...INITIAL_PROGRESS,
      lastActiveAt: new Date().toISOString(),
    };
    setProgress(fresh);
  }, []);

  return {
    progress,
    recordTutorialAttempt,
    completeTutorialStep,
    recordPlayerMoveStat,
    recordMatchResult,
    markProblemHintUsed,
    completeProblem,
    resetAllProgress,
  };
}
