export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export type PieceColor = 'w' | 'b';

export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'grandmaster';

export interface DifficultyConfig {
  id: DifficultyLevel;
  label: string;
  subtitle: string;
  elo: number;
  description: string;
  coachGreeting: string;
}

export type LessonCategory = 'pieces' | 'rules' | 'openings' | 'middlegame';

export interface TutorialArrow {
  from: string;
  to: string;
  color?: string;
}

export interface DemoMove {
  /** Optional FEN to load right before animating this move (great for showing multiple examples) */
  fen?: string;
  from: string;
  to: string;
  promotion?: PieceType;
  /** Optional intermediate squares to highlight (e.g. L-path for Knight or castling rook) */
  trailSquares?: string[];
  caption: string;
}

export interface TutorialStep {
  id: string;
  title: string;
  instruction: string;
  hint: string;
  fen: string;
  /** Expected move(s) in UCI or SAN format (e.g., 'e2e4' or 'Nf3' or 'e4'). If empty array, any legal move to targetSquares counts. */
  acceptedMoves: string[];
  /** Optional squares highlighted softly as targets */
  highlightSquares?: string[];
  /** Optional visual arrows showing movement pattern */
  arrows?: TutorialArrow[];
  /** Optional automatic Coach reply after Paulina plays the right move */
  autoReplyMove?: string;
  /** Optional multi-move sequence in UCI format (e.g. ['f1b5', 'd7b5', 'a4b5']) to train eventual captures */
  sequence?: string[];
  /** Prompt shown after opponent replies in a multi-move sequence */
  midSequencePrompt?: string;
  /** Feedback when Paulina plays a wrong legal move */
  wrongMoveFeedback?: string;
  /** Success message from Coach Jorgito */
  successMessage: string;
  /** Player color for this step (defaults to 'w') */
  playerColor?: PieceColor;
  /** Optional starting FEN for the animated demonstration */
  demoFen?: string;
  /** Optional animated demonstration sequence played before Paulina's turn */
  demoMoves?: DemoMove[];
}

export interface Lesson {
  id: string;
  order: number;
  category: LessonCategory;
  categoryLabel: string;
  title: string;
  subtitle: string;
  pieceIcon?: PieceType;
  difficultyTag: string;
  conceptSummary: string;
  keyTakeaways: string[];
  steps: TutorialStep[];
}

export interface MatchRecord {
  id: string;
  dateIso: string;
  difficulty: DifficultyLevel;
  coachElo: number;
  playerColor: PieceColor;
  result: 'win' | 'loss' | 'draw';
  termination: string;
  movesCount: number;
  playerEloBefore: number;
  playerEloAfter: number;
  capturesByPlayer: number;
  castled: boolean;
}

export interface DifficultyStats {
  games: number;
  wins: number;
  losses: number;
  draws: number;
}

export type ProblemCategory =
  | 'hanging'
  | 'defense'
  | 'setup'
  | 'mate1'
  | 'tactics'
  | 'combo2'
  | 'endgame';

export interface ChessProblem {
  id: string;
  number: number;
  category: ProblemCategory;
  categoryLabel: string;
  title: string;
  goalLabel: string;
  instruction: string;
  /** Single hint allowed once per problem */
  hint: string;
  fen: string;
  playerColor: PieceColor;
  /**
   * Concrete solution line in UCI format (e.g. ['d1d8'] for 1-move problems,
   * or ['d1d8', 'e8d8', 'e1e8'] for 2-move forcing sequences where opponent replies automatically).
   * Alternative winning first moves (if any) can be listed in extraAcceptedFirstMoves.
   */
  solutionLine: string[];
  extraAcceptedFirstMoves?: string[];
  /** Visual arrow shown ONLY when the user triggers their single allowed hint */
  hintArrow?: TutorialArrow;
  successExplanation: string;
}

export interface ProgressState {
  playerName: string;
  playerElo: number;
  xp: number;
  completedLessons: string[];
  completedSteps: Record<string, string[]>;
  solvedProblems: string[];
  usedProblemHints: string[];
  totalTutorialAttempts: number;
  totalTutorialSuccesses: number;
  statsByDifficulty: Record<DifficultyLevel, DifficultyStats>;
  totalMovesPlayed: number;
  totalCaptures: number;
  totalChecks: number;
  totalCastles: number;
  matchHistory: MatchRecord[];
  lastActiveAt: string;
}
