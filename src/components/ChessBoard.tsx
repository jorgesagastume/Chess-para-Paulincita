import React, { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import { motion } from 'motion/react';
import type { PieceColor, PieceType, TutorialArrow } from '../types/chess';
import { ChessPieceSvg } from './ChessPieces';

export type BoardTheme = 'wood' | 'emerald' | 'black' | 'green' | 'orange';

export interface BoardThemeMeta {
  id: BoardTheme;
  label: string;
  lightBg: string;
  darkBg: string;
  lightLabelColor: string;
  darkLabelColor: string;
  borderColor: string;
}

export const BOARD_THEME_LIST: BoardThemeMeta[] = [
  {
    id: 'wood',
    label: 'Rosa',
    lightBg: '#FBF1EC',
    darkBg: '#B96E7E',
    lightLabelColor: '#8E495A',
    darkLabelColor: '#FFF6F4',
    borderColor: '#4A2535',
  },
  {
    id: 'emerald',
    label: 'Lavanda',
    lightBg: '#F3EAE2',
    darkBg: '#8D6E87',
    lightLabelColor: '#654961',
    darkLabelColor: '#FAF3FA',
    borderColor: '#4A2535',
  },
  {
    id: 'black',
    label: 'Negro',
    lightBg: '#D4D7DD',
    darkBg: '#2B2E36',
    lightLabelColor: '#2F333C',
    darkLabelColor: '#F3F4F6',
    borderColor: '#181A1F',
  },
  {
    id: 'green',
    label: 'Verde',
    lightBg: '#EEEED2',
    darkBg: '#5D8C4A',
    lightLabelColor: '#4A7039',
    darkLabelColor: '#F6FAEE',
    borderColor: '#2F4F24',
  },
  {
    id: 'orange',
    label: 'Naranja',
    lightBg: '#FDF0E2',
    darkBg: '#D97236',
    lightLabelColor: '#9A4717',
    darkLabelColor: '#FFF8F0',
    borderColor: '#7C340D',
  },
];

const BOARD_THEME_MAP: Record<BoardTheme, BoardThemeMeta> = Object.fromEntries(
  BOARD_THEME_LIST.map((t) => [t.id, t])
) as Record<BoardTheme, BoardThemeMeta>;

export const BoardThemeSelector: React.FC<{
  value: BoardTheme;
  onChange: (theme: BoardTheme) => void;
}> = ({ value, onChange }) => {
  const activeMeta = BOARD_THEME_MAP[value] || BOARD_THEME_LIST[0];
  return (
    <div className="inline-flex items-center gap-1.5 bg-[#FCF7F9] px-2.5 py-1 rounded-lg border border-[#EDD6E0]">
      <div className="flex items-center gap-1" role="group" aria-label="Color del tablero">
        {BOARD_THEME_LIST.map((theme) => {
          const isSelected = theme.id === value;
          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => onChange(theme.id)}
              title={`Tablero ${theme.label}`}
              aria-label={`Tablero ${theme.label}`}
              aria-pressed={isSelected}
              className={`w-5 h-5 rounded-md overflow-hidden border transition-transform shrink-0 ${
                isSelected
                  ? 'ring-2 ring-[#C2185B] ring-offset-1 border-[#261820] scale-105'
                  : 'border-[#DFC2D0] hover:scale-105'
              }`}
              style={{
                background: `linear-gradient(135deg, ${theme.lightBg} 50%, ${theme.darkBg} 50%)`,
              }}
            />
          );
        })}
      </div>
      <span className="text-[11px] font-medium text-[#4A2535] whitespace-nowrap pl-0.5">
        {activeMeta.label}
      </span>
    </div>
  );
};

export interface BoardDemoOverlay {
  id: number;
  from: string;
  to: string;
  pieceType: PieceType;
  pieceColor: PieceColor;
  trailSquares?: string[];
}

interface ChessBoardProps {
  fen: string;
  orientation?: PieceColor;
  interactive?: boolean;
  allowedColor?: PieceColor | 'both';
  onMove: (from: string, to: string, promotion?: PieceType) => boolean | void;
  lastMove?: { from: string; to: string } | null;
  highlightSquares?: string[];
  hintMove?: { from: string; to: string } | null;
  arrows?: TutorialArrow[];
  boardTheme?: BoardTheme;
  shakeTrigger?: number;
  demoOverlay?: BoardDemoOverlay | null;
  /** In lessons/training, show continuous intuitive movement arrows (e.g. Knight L-arrows) when selecting a piece instead of dots */
  showMoveArrowsOnSelect?: boolean;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

function squareToCoords(sq: string, orientation: PieceColor): { x: number; y: number } {
  const fileIdx = FILES.indexOf(sq[0]);
  const rankIdx = RANKS.indexOf(sq[1]);
  const col = orientation === 'w' ? fileIdx : 7 - fileIdx;
  const row = orientation === 'w' ? rankIdx : 7 - rankIdx;
  return { x: col * 100 + 50, y: row * 100 + 50 };
}

function squareToGridPercent(sq: string, orientation: PieceColor): { left: string; top: string } {
  const fileIdx = FILES.indexOf(sq[0]);
  const rankIdx = RANKS.indexOf(sq[1]);
  const col = orientation === 'w' ? fileIdx : 7 - fileIdx;
  const row = orientation === 'w' ? rankIdx : 7 - rankIdx;
  return { left: `${col * 12.5}%`, top: `${row * 12.5}%` };
}

function getKnightElbowSquare(from: string, to: string): string | null {
  const df = FILES.indexOf(to[0]) - FILES.indexOf(from[0]);
  const dr = RANKS.indexOf(to[1]) - RANKS.indexOf(from[1]);
  if (Math.abs(df) === 1 && Math.abs(dr) === 2) {
    return `${from[0]}${to[1]}`;
  }
  if (Math.abs(df) === 2 && Math.abs(dr) === 1) {
    return `${to[0]}${from[1]}`;
  }
  return null;
}

function normalizeVec(dx: number, dy: number): { ux: number; uy: number; len: number } {
  const len = Math.hypot(dx, dy) || 1;
  return { ux: dx / len, uy: dy / len, len };
}

function buildArrowSvgPath(
  from: string,
  to: string,
  orientation: PieceColor,
  isCastleRook = false
): string {
  const start = squareToCoords(from, orientation);
  const end = squareToCoords(to, orientation);

  if (isCastleRook) {
    const midX = (start.x + end.x) / 2;
    const controlY = start.y > 400 ? start.y - 84 : start.y + 84;
    const { ux, uy } = normalizeVec(end.x - midX, end.y - controlY);
    const ex = end.x - ux * 20;
    const ey = end.y - uy * 20;
    return `M ${start.x} ${start.y} Q ${midX} ${controlY} ${ex} ${ey}`;
  }

  const elbowSq = getKnightElbowSquare(from, to);
  if (elbowSq) {
    const elbow = squareToCoords(elbowSq, orientation);
    const v1 = normalizeVec(elbow.x - start.x, elbow.y - start.y);
    const v2 = normalizeVec(end.x - elbow.x, end.y - elbow.y);
    const r = 28;
    const sx = start.x + v1.ux * 16;
    const sy = start.y + v1.uy * 16;
    const bx = elbow.x - v1.ux * r;
    const by = elbow.y - v1.uy * r;
    const ax = elbow.x + v2.ux * r;
    const ay = elbow.y + v2.uy * r;
    const ex = end.x - v2.ux * 22;
    const ey = end.y - v2.uy * 22;
    return `M ${sx} ${sy} L ${bx} ${by} Q ${elbow.x} ${elbow.y} ${ax} ${ay} L ${ex} ${ey}`;
  }

  const v = normalizeVec(end.x - start.x, end.y - start.y);
  const sx = start.x + v.ux * 16;
  const sy = start.y + v.uy * 16;
  const ex = end.x - v.ux * 22;
  const ey = end.y - v.uy * 22;
  return `M ${sx} ${sy} L ${ex} ${ey}`;
}

interface MoveAnimState {
  id: number;
  from: string;
  to: string;
  pieceType: PieceType;
  pieceColor: PieceColor;
  rookFrom?: string;
  rookTo?: string;
  capturedSquare?: string;
  capturedPiece?: { type: PieceType; color: PieceColor };
}

export const ChessBoard: React.FC<ChessBoardProps> = ({
  fen,
  orientation = 'w',
  interactive = true,
  allowedColor = 'both',
  onMove,
  lastMove = null,
  highlightSquares = [],
  hintMove = null,
  arrows = [],
  boardTheme = 'wood',
  demoOverlay = null,
  showMoveArrowsOnSelect = false,
}) => {
  const boardUid = useId().replace(/:/g, '');
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [draggedSquare, setDraggedSquare] = useState<string | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: string;
    to: string;
    color: PieceColor;
  } | null>(null);
  const [moveAnim, setMoveAnim] = useState<MoveAnimState | null>(null);

  const prevBoardRef = useRef<{
    fen: string;
    lastMove: { from: string; to: string } | null;
    demoOverlay: BoardDemoOverlay | null;
  }>({ fen, lastMove, demoOverlay });
  const animTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (animTimerRef.current) {
        window.clearTimeout(animTimerRef.current);
      }
    };
  }, []);

  useLayoutEffect(() => {
    const prev = prevBoardRef.current;
    prevBoardRef.current = { fen, lastMove, demoOverlay };

    if (demoOverlay) {
      if (animTimerRef.current) {
        window.clearTimeout(animTimerRef.current);
        animTimerRef.current = null;
      }
      setMoveAnim(null);
      return;
    }

    // Do not re-animate a tutorial demonstration move right as its demoOverlay finishes
    if (
      prev.demoOverlay &&
      lastMove &&
      prev.demoOverlay.from === lastMove.from &&
      prev.demoOverlay.to === lastMove.to
    ) {
      return;
    }

    if (!lastMove || lastMove.from === lastMove.to) {
      if (animTimerRef.current) {
        window.clearTimeout(animTimerRef.current);
        animTimerRef.current = null;
      }
      setMoveAnim(null);
      return;
    }

    const sameState =
      prev.fen === fen &&
      prev.lastMove?.from === lastMove.from &&
      prev.lastMove?.to === lastMove.to;
    if (sameState) return;

    try {
      const nextChess = new Chess(fen);
      const movedPiece = nextChess.get(lastMove.to as Square);
      if (!movedPiece) {
        setMoveAnim(null);
        return;
      }

      let capturedSquare: string | undefined;
      let capturedPiece: { type: PieceType; color: PieceColor } | undefined;
      try {
        const prevChess = new Chess(prev.fen);
        const capAtTo = prevChess.get(lastMove.to as Square);
        if (capAtTo && capAtTo.color !== movedPiece.color) {
          capturedSquare = lastMove.to;
          capturedPiece = { type: capAtTo.type, color: capAtTo.color };
        } else if (
          movedPiece.type === 'p' &&
          lastMove.from[0] !== lastMove.to[0] &&
          !capAtTo
        ) {
          const epSq = `${lastMove.to[0]}${lastMove.from[1]}` as Square;
          const epCap = prevChess.get(epSq);
          if (epCap && epCap.color !== movedPiece.color) {
            capturedSquare = epSq;
            capturedPiece = { type: epCap.type, color: epCap.color };
          }
        }
      } catch {
        // ignore prev FEN parse errors
      }

      let rookFrom: string | undefined;
      let rookTo: string | undefined;
      if (movedPiece.type === 'k') {
        const fromFile = FILES.indexOf(lastMove.from[0]);
        const toFile = FILES.indexOf(lastMove.to[0]);
        const rank = lastMove.from[1];
        if (toFile - fromFile === 2) {
          rookFrom = `h${rank}`;
          rookTo = `f${rank}`;
        } else if (fromFile - toFile === 2) {
          rookFrom = `a${rank}`;
          rookTo = `d${rank}`;
        }
      }

      if (animTimerRef.current) {
        window.clearTimeout(animTimerRef.current);
      }

      setMoveAnim({
        id: Date.now() + Math.random(),
        from: lastMove.from,
        to: lastMove.to,
        pieceType: movedPiece.type,
        pieceColor: movedPiece.color,
        rookFrom,
        rookTo,
        capturedSquare,
        capturedPiece,
      });

      animTimerRef.current = window.setTimeout(() => {
        setMoveAnim(null);
        animTimerRef.current = null;
      }, 440);
    } catch {
      setMoveAnim(null);
    }
  }, [fen, lastMove, demoOverlay]);

  const chess = useMemo(() => {
    try {
      return new Chess(fen);
    } catch {
      return new Chess();
    }
  }, [fen]);

  const board = chess.board();
  const currentTurn = chess.turn();
  const inCheck = chess.inCheck();

  // Locate king in check
  const kingInCheckSquare = useMemo(() => {
    if (!inCheck) return null;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = board[r][c];
        if (piece && piece.type === 'k' && piece.color === currentTurn) {
          return `${FILES[c]}${RANKS[r]}`;
        }
      }
    }
    return null;
  }, [board, currentTurn, inCheck]);

  const legalMovesForSelected = useMemo(() => {
    if (!selectedSquare || !interactive) return [];
    if (allowedColor !== 'both' && currentTurn !== allowedColor) return [];
    return chess.moves({ square: selectedSquare as Square, verbose: true });
  }, [selectedSquare, interactive, allowedColor, currentTurn, chess]);

  const legalTargetMap = useMemo(() => {
    const map = new Map<string, { isCapture: boolean; isPromotion: boolean }>();
    for (const m of legalMovesForSelected) {
      map.set(m.to, {
        isCapture: Boolean(m.captured),
        isPromotion: Boolean(m.promotion),
      });
    }
    return map;
  }, [legalMovesForSelected]);

  const displayFiles = orientation === 'w' ? FILES : [...FILES].reverse();
  const displayRanks = orientation === 'w' ? RANKS : [...RANKS].reverse();

  const themeMeta = BOARD_THEME_MAP[boardTheme] || BOARD_THEME_LIST[0];
  const { lightBg, darkBg, lightLabelColor, darkLabelColor, borderColor } = themeMeta;

  const canInteractWithTurn =
    interactive && (allowedColor === 'both' || currentTurn === allowedColor);

  const tryExecuteMove = (from: string, to: string) => {
    const targetInfo = legalTargetMap.get(to);
    if (!targetInfo) {
      // Check directly via chess.js in case draggedSquare differed from selectedSquare
      const directMoves = chess.moves({ square: from as Square, verbose: true });
      const match = directMoves.find((m) => m.to === to);
      if (!match) return false;
      if (match.promotion) {
        setPendingPromotion({ from, to, color: currentTurn });
        setSelectedSquare(null);
        return true;
      }
      setSelectedSquare(null);
      onMove(from, to);
      return true;
    }

    if (targetInfo.isPromotion) {
      setPendingPromotion({ from, to, color: currentTurn });
      setSelectedSquare(null);
      return true;
    }

    setSelectedSquare(null);
    onMove(from, to);
    return true;
  };

  const handleSquareClick = (sq: string) => {
    if (!canInteractWithTurn || pendingPromotion) return;

    const fileIdx = FILES.indexOf(sq[0]);
    const rankIdx = RANKS.indexOf(sq[1]);
    const pieceAtSq = board[rankIdx]?.[fileIdx];

    if (selectedSquare === sq) {
      setSelectedSquare(null);
      return;
    }

    if (selectedSquare && legalTargetMap.has(sq)) {
      tryExecuteMove(selectedSquare, sq);
      return;
    }

    if (pieceAtSq && pieceAtSq.color === currentTurn) {
      setSelectedSquare(sq);
    } else {
      setSelectedSquare(null);
    }
  };

  const handleDragStart = (sq: string, pieceColor: PieceColor) => {
    if (!canInteractWithTurn || pieceColor !== currentTurn) return;
    setDraggedSquare(sq);
    setSelectedSquare(sq);
  };

  const handleDrop = (targetSq: string) => {
    if (!canInteractWithTurn || !draggedSquare) return;
    if (draggedSquare !== targetSq) {
      tryExecuteMove(draggedSquare, targetSq);
    }
    setDraggedSquare(null);
  };

  interface RichArrow extends TutorialArrow {
    opacity?: number;
    strokeWidth?: number;
    isCastleRook?: boolean;
    animatedDemo?: boolean;
  }

  const selectionArrows: RichArrow[] = useMemo(() => {
    if (!showMoveArrowsOnSelect || !selectedSquare || demoOverlay || legalMovesForSelected.length === 0) {
      return [];
    }
    const piece = chess.get(selectedSquare as Square);
    if (!piece) return [];

    if (piece.type === 'n') {
      return legalMovesForSelected.map((m) => ({
        from: selectedSquare,
        to: m.to,
        color: m.captured ? '#B45309' : '#BE185D',
        opacity: 0.62,
        strokeWidth: 11,
      }));
    }

    if (piece.type === 'p') {
      const forwardMoves = legalMovesForSelected.filter((m) => m.to[0] === selectedSquare[0]);
      const captureMoves = legalMovesForSelected.filter((m) => m.to[0] !== selectedSquare[0]);
      const result: RichArrow[] = [];
      if (forwardMoves.length > 0) {
        const furthest = forwardMoves.reduce((best, cur) => {
          const dBest = Math.abs(RANKS.indexOf(best.to[1]) - RANKS.indexOf(selectedSquare[1]));
          const dCur = Math.abs(RANKS.indexOf(cur.to[1]) - RANKS.indexOf(selectedSquare[1]));
          return dCur > dBest ? cur : best;
        });
        result.push({
          from: selectedSquare,
          to: furthest.to,
          color: '#BE185D',
          opacity: 0.65,
          strokeWidth: 11,
        });
      }
      for (const cm of captureMoves) {
        result.push({
          from: selectedSquare,
          to: cm.to,
          color: '#B45309',
          opacity: 0.72,
          strokeWidth: 11,
        });
      }
      return result;
    }

    if (piece.type === 'k') {
      const result: RichArrow[] = [];
      for (const m of legalMovesForSelected) {
        result.push({
          from: selectedSquare,
          to: m.to,
          color: m.captured ? '#B45309' : '#BE185D',
          opacity: 0.62,
          strokeWidth: 10,
        });
        if (m.san === 'O-O' || m.san === 'O-O-O') {
          const rank = selectedSquare[1];
          result.push({
            from: m.san === 'O-O' ? `h${rank}` : `a${rank}`,
            to: m.san === 'O-O' ? `f${rank}` : `d${rank}`,
            color: '#0284C7',
            opacity: 0.62,
            strokeWidth: 9,
            isCastleRook: true,
          });
        }
      }
      return result;
    }

    // Sliding pieces (Rook, Bishop, Queen): one continuous ray arrow per direction to furthest reachable square
    const rayMap = new Map<string, (typeof legalMovesForSelected)[number]>();
    const sf = FILES.indexOf(selectedSquare[0]);
    const sr = RANKS.indexOf(selectedSquare[1]);

    for (const m of legalMovesForSelected) {
      const tf = FILES.indexOf(m.to[0]);
      const tr = RANKS.indexOf(m.to[1]);
      const df = tf - sf;
      const dr = tr - sr;
      const key = `${Math.sign(df)},${Math.sign(dr)}`;
      const dist = Math.max(Math.abs(df), Math.abs(dr));
      const existing = rayMap.get(key);
      if (!existing) {
        rayMap.set(key, m);
      } else {
        const ef = FILES.indexOf(existing.to[0]) - sf;
        const er = RANKS.indexOf(existing.to[1]) - sr;
        const eDist = Math.max(Math.abs(ef), Math.abs(er));
        if (dist > eDist) {
          rayMap.set(key, m);
        }
      }
    }

    return Array.from(rayMap.values()).map((m) => ({
      from: selectedSquare,
      to: m.to,
      color: m.captured ? '#B45309' : '#BE185D',
      opacity: 0.58,
      strokeWidth: 11,
    }));
  }, [showMoveArrowsOnSelect, selectedSquare, demoOverlay, legalMovesForSelected, chess]);

  const combinedArrows: RichArrow[] = useMemo(() => {
    const list: RichArrow[] = [
      ...selectionArrows,
      ...arrows.map((a) => ({ ...a, opacity: 0.72, strokeWidth: 13 })),
    ];
    if (demoOverlay) {
      list.push({
        from: demoOverlay.from,
        to: demoOverlay.to,
        color: '#D97706',
        opacity: 0.85,
        strokeWidth: 14,
        animatedDemo: true,
      });
      // Add Rook jump arrow when demonstrating castling
      if (demoOverlay.pieceType === 'k') {
        const df = FILES.indexOf(demoOverlay.to[0]) - FILES.indexOf(demoOverlay.from[0]);
        const rank = demoOverlay.from[1];
        if (df === 2) {
          list.push({
            from: `h${rank}`,
            to: `f${rank}`,
            color: '#B45309',
            opacity: 0.75,
            strokeWidth: 11,
            isCastleRook: true,
            animatedDemo: true,
          });
        } else if (df === -2) {
          list.push({
            from: `a${rank}`,
            to: `d${rank}`,
            color: '#B45309',
            opacity: 0.75,
            strokeWidth: 11,
            isCastleRook: true,
            animatedDemo: true,
          });
        }
      }
    }
    if (hintMove) {
      list.push({ from: hintMove.from, to: hintMove.to, color: '#0284C7', opacity: 0.78, strokeWidth: 13 });
    }
    return list;
  }, [selectionArrows, arrows, demoOverlay, hintMove]);

  return (
    <div className="relative w-full max-w-[540px] mx-auto select-none">
      <div
        className="relative aspect-square w-full rounded-xl overflow-hidden border-[3px] shadow-[0_12px_28px_-10px_rgba(38,24,32,0.28)]"
        style={{ borderColor, backgroundColor: borderColor }}
        role="grid"
        aria-label="Tablero de ajedrez interactivo"
      >
        <div className="grid grid-cols-8 grid-rows-8 w-full h-full">
          {displayRanks.map((rank, rVisIdx) =>
            displayFiles.map((file, fVisIdx) => {
              const sq = `${file}${rank}`;
              const rIdx = RANKS.indexOf(rank);
              const fIdx = FILES.indexOf(file);
              const isLight = (rIdx + fIdx) % 2 === 0;
              const piece = board[rIdx]?.[fIdx];

              const isSelected = selectedSquare === sq;
              const isLastFrom = lastMove?.from === sq;
              const isLastTo = lastMove?.to === sq;
              const isHighlighted = highlightSquares.includes(sq);
              const isHintSq = hintMove?.from === sq || hintMove?.to === sq;
              const legalTarget = legalTargetMap.get(sq);
              const isKingInCheck = kingInCheckSquare === sq;

              let bg = isLight ? lightBg : darkBg;
              if (isSelected) {
                bg = isLight ? '#E7D174' : '#C7A94A';
              } else if (isLastFrom || isLastTo) {
                bg = isLight ? '#EBE196' : '#C5B558';
              }

              const showRankLabel = fVisIdx === 0;
              const showFileLabel = rVisIdx === 7;
              const labelColor = isLight ? lightLabelColor : darkLabelColor;

              return (
                <button
                  key={sq}
                  type="button"
                  onClick={() => handleSquareClick(sq)}
                  onDragOver={(e) => {
                    if (canInteractWithTurn) e.preventDefault();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleDrop(sq);
                  }}
                  style={{ backgroundColor: bg }}
                  className="relative flex items-center justify-center w-full h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#BE185D] transition-colors duration-100"
                  aria-label={`Casilla ${sq}${piece ? `, ${piece.color === 'w' ? 'pieza blanca' : 'pieza negra'}` : ''}`}
                >
                  {/* Check glow */}
                  {isKingInCheck && (
                    <span
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(220,38,38,0.75) 0%, rgba(220,38,38,0.22) 65%, transparent 100%)',
                      }}
                    />
                  )}

                  {/* Tutorial / Hint / Demo target ring */}
                  {(isHighlighted || isHintSq || demoOverlay?.to === sq) && (
                    <span
                      className={`absolute inset-1 rounded-lg pointer-events-none border-2 ${
                        demoOverlay?.to === sq
                          ? 'border-amber-500 bg-amber-400/25 animate-pulse'
                          : isHintSq
                          ? 'border-sky-600 bg-sky-500/15'
                          : 'border-[#BE185D]/70 bg-[#BE185D]/12'
                      }`}
                    />
                  )}

                  {/* Coordinates */}
                  {showRankLabel && (
                    <span
                      style={{ color: labelColor }}
                      className="absolute top-0.5 left-1 text-[10px] font-mono font-semibold leading-none pointer-events-none"
                    >
                      {rank}
                    </span>
                  )}
                  {showFileLabel && (
                    <span
                      style={{ color: labelColor }}
                      className="absolute bottom-0.5 right-1 text-[10px] font-mono font-semibold leading-none pointer-events-none"
                    >
                      {file}
                    </span>
                  )}

                  {/* Legal Move Marker: dots only in matches/problems; lessons use continuous arrows */}
                  {!showMoveArrowsOnSelect && legalTarget && !legalTarget.isCapture && (
                    <span className="w-[28%] h-[28%] rounded-full bg-[#1C1B18]/25 pointer-events-none z-10" />
                  )}

                  {/* Legal Capture Ring */}
                  {legalTarget && legalTarget.isCapture && (
                    <span className="absolute inset-1 rounded-full border-[4px] border-[#1C1B18]/30 pointer-events-none z-10" />
                  )}

                  {/* Captured piece lingering briefly under incoming moving piece */}
                  {moveAnim?.capturedSquare === sq && moveAnim.capturedPiece && (
                    <div
                      className={`w-[84%] h-[84%] z-15 pointer-events-none opacity-85 ${
                        boardTheme === 'black' && moveAnim.capturedPiece.color === 'b'
                          ? 'drop-shadow-[0_0_2px_rgba(255,255,255,0.45)]'
                          : ''
                      }`}
                    >
                      <ChessPieceSvg
                        type={moveAnim.capturedPiece.type}
                        color={moveAnim.capturedPiece.color}
                      />
                    </div>
                  )}

                  {/* Piece (hidden on source during demo flight or on target during live move slide) */}
                  {piece &&
                    !(demoOverlay && demoOverlay.from === sq) &&
                    !(moveAnim && (moveAnim.to === sq || moveAnim.rookTo === sq)) && (
                    <div
                      draggable={canInteractWithTurn && piece.color === currentTurn}
                      onDragStart={() => handleDragStart(sq, piece.color)}
                      onDragEnd={() => setDraggedSquare(null)}
                      className={`w-[84%] h-[84%] z-20 transition-transform duration-150 ${
                        boardTheme === 'black' && piece.color === 'b'
                          ? 'drop-shadow-[0_0_2px_rgba(255,255,255,0.45)]'
                          : ''
                      } ${
                        canInteractWithTurn && piece.color === currentTurn
                          ? 'cursor-grab active:cursor-grabbing hover:scale-105'
                          : 'cursor-default'
                      }`}
                    >
                      <ChessPieceSvg type={piece.type} color={piece.color} />
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Animated Live Move Flying Piece Layer */}
        {moveAnim && !demoOverlay && (() => {
          const startPos = squareToGridPercent(moveAnim.from, orientation);
          const endPos = squareToGridPercent(moveAnim.to, orientation);
          const isKnight = moveAnim.pieceType === 'n';
          const elbowSq = isKnight ? getKnightElbowSquare(moveAnim.from, moveAnim.to) : null;
          const elbowPos = elbowSq ? squareToGridPercent(elbowSq, orientation) : null;
          return (
            <>
              <motion.div
                key={`move-${moveAnim.id}`}
                initial={{
                  left: startPos.left,
                  top: startPos.top,
                  scale: 1,
                }}
                animate={
                  elbowPos
                    ? {
                        left: [startPos.left, elbowPos.left, endPos.left],
                        top: [startPos.top, elbowPos.top, endPos.top],
                        scale: [1, 1.22, 1.02],
                      }
                    : {
                        left: endPos.left,
                        top: endPos.top,
                        scale: [1, 1.08, 1],
                      }
                }
                transition={
                  elbowPos
                    ? { duration: 0.44, times: [0, 0.62, 1], ease: 'easeInOut' }
                    : { duration: 0.42, ease: [0.22, 1, 0.36, 1] }
                }
                className="absolute w-[12.5%] h-[12.5%] z-35 pointer-events-none flex items-center justify-center"
              >
                <div
                  className={`w-[86%] h-[86%] drop-shadow-[0_4px_10px_rgba(0,0,0,0.3)] ${
                    boardTheme === 'black' && moveAnim.pieceColor === 'b'
                      ? '[filter:drop-shadow(0_0_2px_rgba(255,255,255,0.45))_drop-shadow(0_4px_10px_rgba(0,0,0,0.3))]'
                      : ''
                  }`}
                >
                  <ChessPieceSvg type={moveAnim.pieceType} color={moveAnim.pieceColor} />
                </div>
              </motion.div>

              {moveAnim.rookFrom && moveAnim.rookTo && (() => {
                const rStart = squareToGridPercent(moveAnim.rookFrom, orientation);
                const rEnd = squareToGridPercent(moveAnim.rookTo, orientation);
                return (
                  <motion.div
                    key={`castle-rook-${moveAnim.id}`}
                    initial={{ left: rStart.left, top: rStart.top, scale: 1 }}
                    animate={{ left: rEnd.left, top: rEnd.top, scale: [1, 1.08, 1] }}
                    transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute w-[12.5%] h-[12.5%] z-35 pointer-events-none flex items-center justify-center"
                  >
                    <div
                      className={`w-[86%] h-[86%] drop-shadow-[0_4px_10px_rgba(0,0,0,0.3)] ${
                        boardTheme === 'black' && moveAnim.pieceColor === 'b'
                          ? '[filter:drop-shadow(0_0_2px_rgba(255,255,255,0.45))_drop-shadow(0_4px_10px_rgba(0,0,0,0.3))]'
                          : ''
                      }`}
                    >
                      <ChessPieceSvg type="r" color={moveAnim.pieceColor} />
                    </div>
                  </motion.div>
                );
              })()}
            </>
          );
        })()}

        {/* Animated Demo Flying Piece Layer */}
        {demoOverlay && (() => {
          const startPos = squareToGridPercent(demoOverlay.from, orientation);
          const endPos = squareToGridPercent(demoOverlay.to, orientation);
          const isKnight = demoOverlay.pieceType === 'n';
          const elbowSq = isKnight ? getKnightElbowSquare(demoOverlay.from, demoOverlay.to) : null;
          const elbowPos = elbowSq ? squareToGridPercent(elbowSq, orientation) : null;
          const isCastling =
            demoOverlay.pieceType === 'k' &&
            Math.abs(FILES.indexOf(demoOverlay.to[0]) - FILES.indexOf(demoOverlay.from[0])) === 2;
          const castleRank = demoOverlay.from[1];
          const castleRookFrom = isCastling
            ? FILES.indexOf(demoOverlay.to[0]) > FILES.indexOf(demoOverlay.from[0])
              ? `h${castleRank}`
              : `a${castleRank}`
            : null;
          const castleRookTo = isCastling
            ? FILES.indexOf(demoOverlay.to[0]) > FILES.indexOf(demoOverlay.from[0])
              ? `f${castleRank}`
              : `d${castleRank}`
            : null;

          return (
            <>
              <motion.div
                key={demoOverlay.id}
                initial={{
                  left: startPos.left,
                  top: startPos.top,
                  scale: 1,
                }}
                animate={
                  elbowPos
                    ? {
                        left: [startPos.left, elbowPos.left, endPos.left],
                        top: [startPos.top, elbowPos.top, endPos.top],
                        scale: [1, 1.26, 1.04],
                      }
                    : {
                        left: endPos.left,
                        top: endPos.top,
                        scale: [1, 1.12, 1],
                      }
                }
                transition={
                  elbowPos
                    ? { duration: 1.65, times: [0, 0.64, 1], ease: 'easeInOut' }
                    : { duration: 1.65, ease: [0.22, 1, 0.36, 1] }
                }
                className="absolute w-[12.5%] h-[12.5%] z-35 pointer-events-none flex items-center justify-center"
              >
                <div className="w-[88%] h-[88%] drop-shadow-[0_6px_12px_rgba(0,0,0,0.35)]">
                  <ChessPieceSvg type={demoOverlay.pieceType} color={demoOverlay.pieceColor} />
                </div>
              </motion.div>

              {castleRookFrom && castleRookTo && (() => {
                const rStart = squareToGridPercent(castleRookFrom, orientation);
                const rEnd = squareToGridPercent(castleRookTo, orientation);
                return (
                  <motion.div
                    key={`demo-rook-${demoOverlay.id}`}
                    initial={{ left: rStart.left, top: rStart.top, scale: 1 }}
                    animate={{ left: rEnd.left, top: rEnd.top, scale: [1, 1.15, 1] }}
                    transition={{ duration: 1.65, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute w-[12.5%] h-[12.5%] z-35 pointer-events-none flex items-center justify-center"
                  >
                    <div className="w-[88%] h-[88%] drop-shadow-[0_6px_12px_rgba(0,0,0,0.35)]">
                      <ChessPieceSvg type="r" color={demoOverlay.pieceColor} />
                    </div>
                  </motion.div>
                );
              })()}
            </>
          );
        })()}

        {/* SVG Continuous Teaching / Movement / Hint Arrows Overlay */}
        {combinedArrows.length > 0 && (
          <svg
            viewBox="0 0 800 800"
            className="absolute inset-0 w-full h-full pointer-events-none z-30"
            aria-hidden="true"
          >
            <defs>
              {combinedArrows.map((arrow, idx) => (
                <marker
                  key={`head-${idx}`}
                  id={`arrowhead-${boardUid}-${idx}`}
                  markerWidth="4.6"
                  markerHeight="4.6"
                  refX="2.7"
                  refY="2.3"
                  orient="auto"
                >
                  <polygon points="0 0, 4.6 2.3, 0 4.6" fill={arrow.color || '#1B5E3A'} />
                </marker>
              ))}
            </defs>
            {combinedArrows.map((arrow, idx) => {
              const pathD = buildArrowSvgPath(
                arrow.from,
                arrow.to,
                orientation,
                Boolean(arrow.isCastleRook)
              );
              const color = arrow.color || '#1B5E3A';
              const strokeWidth = arrow.strokeWidth || 13;
              const baseOpacity = arrow.opacity ?? 0.72;

              if (arrow.animatedDemo) {
                return (
                  <g key={`arrow-demo-${demoOverlay?.id || 0}-${idx}`}>
                    <path
                      d={pathD}
                      fill="none"
                      stroke="#FFFFFF"
                      strokeOpacity={0.45}
                      strokeWidth={strokeWidth + 4}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d={pathD}
                      fill="none"
                      stroke={color}
                      strokeOpacity={0.36}
                      strokeWidth={strokeWidth}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      markerEnd={`url(#arrowhead-${boardUid}-${idx})`}
                    />
                    <motion.path
                      d={pathD}
                      fill="none"
                      stroke={color}
                      strokeOpacity={baseOpacity}
                      strokeWidth={strokeWidth}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 1.45, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </g>
                );
              }

              return (
                <g key={`arrow-${idx}`}>
                  <path
                    d={pathD}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeOpacity={0.45}
                    strokeWidth={strokeWidth + 3.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d={pathD}
                    fill="none"
                    stroke={color}
                    strokeOpacity={baseOpacity}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    markerEnd={`url(#arrowhead-${boardUid}-${idx})`}
                  />
                </g>
              );
            })}
          </svg>
        )}

        {/* Pawn Promotion Picker Modal */}
        {pendingPromotion && (
          <div className="absolute inset-0 bg-[#1C1B18]/60 backdrop-blur-[2px] z-40 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl border border-stone-200 shadow-lg p-5 max-w-xs w-full text-center">
              <p className="text-sm font-semibold text-[#1C1B18] mb-1">Coronación de Peón</p>
              <p className="text-xs text-stone-600 mb-4">
                Elige en qué pieza quieres transformar tu peón:
              </p>
              <div className="grid grid-cols-4 gap-2">
                {(['q', 'r', 'b', 'n'] as PieceType[]).map((promoType) => {
                  const labels: Record<string, string> = {
                    q: 'Dama',
                    r: 'Torre',
                    b: 'Alfil',
                    n: 'Caballo',
                  };
                  return (
                    <button
                      key={promoType}
                      type="button"
                      onClick={() => {
                        const { from, to } = pendingPromotion;
                        setPendingPromotion(null);
                        onMove(from, to, promoType);
                      }}
                      className="flex flex-col items-center justify-center p-2 rounded-lg border border-stone-200 hover:border-[#1B5E3A] hover:bg-[#1B5E3A]/5 transition-colors"
                    >
                      <div className="w-10 h-10">
                        <ChessPieceSvg type={promoType} color={pendingPromotion.color} />
                      </div>
                      <span className="text-[11px] font-medium text-stone-700 mt-1">
                        {labels[promoType]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
