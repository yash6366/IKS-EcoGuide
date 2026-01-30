
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RotateCcw } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext'; // Import useLanguage

const BOARD_ROWS = 5;
const BOARD_COLS = 5;
const NUM_GOATS_TO_PLACE = 20;
const TIGERS_WIN_CAPTURES = 5;

type PlayerType = 'T' | 'G'; // Tiger or Goat
type CellState = PlayerType | null;
type BoardState = CellState[][];
type Position = [number, number]; // [row, col]
type Move = { from: Position, to: Position, isCapture: boolean };

const initialTigerPositions: Position[] = [
  [0, 0], [0, BOARD_COLS - 1],
  [BOARD_ROWS - 1, 0], [BOARD_ROWS - 1, BOARD_COLS - 1]
];

const createInitialBoard = (): BoardState => {
  const board = Array(BOARD_ROWS).fill(null).map(() => Array(BOARD_COLS).fill(null).map(() => null as CellState));
  initialTigerPositions.forEach(([r, c]) => {
    board[r][c] = 'T';
  });
  return board;
};

const CELL_SIZE = 60;
const PADDING = 30;
const POINT_RADIUS = 12;
const TIGER_COLOR_FILL = 'hsl(var(--destructive))';
const GOAT_COLOR_FILL = 'hsl(var(--primary))';
const SELECTED_PIECE_STROKE = 'hsl(var(--accent))';
const LINE_COLOR = 'hsl(var(--muted-foreground))';
const BOARD_BG_COLOR = 'hsl(var(--card))';

export function BaghBakriBoard() {
  const [board, setBoard] = useState<BoardState>(createInitialBoard());
  const [phase, setPhase] = useState<'placement' | 'movement'>('placement');
  const [goatsToPlace, setGoatsToPlace] = useState(NUM_GOATS_TO_PLACE);
  const [goatPositions, setGoatPositions] = useState<Position[]>([]);
  const [tigerPositions, setTigerPositions] = useState<Position[]>([...initialTigerPositions]);
  const [capturedGoatsCount, setCapturedGoatsCount] = useState(0);
  const [currentPlayer, setCurrentPlayer] = useState<PlayerType>('G');
  const [selectedPiece, setSelectedPiece] = useState<Position | null>(null);
  const [winner, setWinner] = useState<'T' | 'G' | null>(null);
  const [gameMessage, setGameMessage] = useState<string>('');
  const [isAiEnabled, setIsAiEnabled] = useState(true);
  const aiPlayer: PlayerType = 'T';
  const { t } = useLanguage(); // Use language context

  useEffect(() => {
    setGameMessage(
        t('baghBakriInitialMessage_goatPlacement', { count: NUM_GOATS_TO_PLACE, total: NUM_GOATS_TO_PLACE }) ||
        `Goat's turn: ${NUM_GOATS_TO_PLACE} of ${NUM_GOATS_TO_PLACE} goats remaining to place. Click an empty spot.`
    );
  }, [t]);


  const svgWidth = (BOARD_COLS - 1) * CELL_SIZE + 2 * PADDING;
  const svgHeight = (BOARD_ROWS - 1) * CELL_SIZE + 2 * PADDING;

  const resetGame = useCallback(() => {
    setBoard(createInitialBoard());
    setPhase('placement');
    setGoatsToPlace(NUM_GOATS_TO_PLACE);
    setGoatPositions([]);
    setTigerPositions([...initialTigerPositions]);
    setCapturedGoatsCount(0);
    setCurrentPlayer('G');
    setSelectedPiece(null);
    setWinner(null);
    setGameMessage(
        t('baghBakriInitialMessage_goatPlacement', { count: NUM_GOATS_TO_PLACE, total: NUM_GOATS_TO_PLACE }) ||
        `Goat's turn: ${NUM_GOATS_TO_PLACE} of ${NUM_GOATS_TO_PLACE} goats remaining to place. Click an empty spot.`
    );
  }, [t]);

  const isValidBoardPosition = (row: number, col: number): boolean => {
    return row >= 0 && row < BOARD_ROWS && col >= 0 && col < BOARD_COLS;
  };

  const getAdjacentPositions = useCallback((r: number, c: number): Position[] => {
    const positions: Position[] = [];
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (isValidBoardPosition(nr, nc)) {
          // Check for valid connections - In Bagh Bakri, all adjacent positions are valid.
          const isDiagonal = Math.abs(dr) === 1 && Math.abs(dc) === 1;
          const isOrthogonal = (dr === 0 && Math.abs(dc) === 1) || (Math.abs(dr) === 1 && dc === 0);

          if(isDiagonal || isOrthogonal) {
             positions.push([nr, nc]);
          }
        }
      }
    }
    return positions;
  }, []);

  const getPossibleTigerMoves = useCallback((r: number, c: number, currentBoard: BoardState): Move[] => {
    const moves: Move[] = [];
    // Regular moves to adjacent empty spots
    getAdjacentPositions(r, c).forEach(([nr, nc]) => {
      if (currentBoard[nr][nc] === null) {
        moves.push({ from: [r, c], to: [nr, nc], isCapture: false });
      }
    });

    // Capture moves (jumps)
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        
        const midR = r + dr; const midC = c + dc;
        const endR = r + dr * 2; const endC = c + dc * 2;
        
        if (isValidBoardPosition(midR, midC) && currentBoard[midR][midC] === 'G' &&
            isValidBoardPosition(endR, endC) && currentBoard[endR][endC] === null) {
          
          // Ensure this jump is along a valid line
          const isDiagonal = Math.abs(dr) === 1 && Math.abs(dc) === 1;
          const isOrthogonal = (dr === 0 && Math.abs(dc) === 1) || (Math.abs(dr) === 1 && dc === 0);

          if(isDiagonal || isOrthogonal) {
             moves.push({ from: [r, c], to: [endR, endC], isCapture: true });
          }
        }
      }
    }
    return moves;
  }, [getAdjacentPositions]);

  const isValidMove = (start: Position, end: Position, player: PlayerType, currentBoard: BoardState): boolean => {
    const [startR, startC] = start;
    const [endR, endC] = end;

    if (!isValidBoardPosition(endR, endC) || currentBoard[endR][endC] !== null) return false;

    // Is it a valid destination from the start?
    const possibleMoves = getPossibleTigerMoves(startR, startC, currentBoard);
    const simpleMoves = getAdjacentPositions(startR, startC).filter(([nr, nc]) => currentBoard[nr][nc] === null).map(pos => ({from: start, to:pos, isCapture: false}));
    
    if (player === 'G') {
        return simpleMoves.some(m => m.to[0] === endR && m.to[1] === endC);
    }
    if (player === 'T') {
        return possibleMoves.some(m => m.to[0] === endR && m.to[1] === endC);
    }
    return false;
  };
  
  const checkTigersWin = (captures: number): boolean => captures >= TIGERS_WIN_CAPTURES;

  const checkGoatsWin = useCallback((currentBoard: BoardState, currentTigerPositions: Position[]): boolean => {
    for (const [tr, tc] of currentTigerPositions) {
      if (getPossibleTigerMoves(tr, tc, currentBoard).length > 0) return false;
    }
    return true;
  }, [getPossibleTigerMoves]);
  
   const executeMove = (move: {from: Position, to: Position, piece: PlayerType}) => {
    let newBoard = board.map(r_ => [...r_]);
    let newTigerPositions = [...tigerPositions];
    let newGoatPositions = [...goatPositions];
    let newCapturedGoats = capturedGoatsCount;
    let nextPlayer: PlayerType = currentPlayer === 'T' ? 'G' : 'T';
    let message = '';

    const [startR, startC] = move.from;
    const [endR, endC] = move.to;

    newBoard[startR][startC] = null;
    newBoard[endR][endC] = move.piece;

    if (move.piece === 'T') {
        newTigerPositions = newTigerPositions.filter(p => !(p[0] === startR && p[1] === startC));
        newTigerPositions.push([endR, endC]);
        
        const drMove = Math.abs(endR - startR);
        const dcMove = Math.abs(endC - startC);
        if (drMove >= 2 || dcMove >= 2) { 
            const midR = startR + (endR - startR) / 2;
            const midC = startC + (endC - startC) / 2;
            newBoard[midR][midC] = null;
            newGoatPositions = newGoatPositions.filter(p => !(p[0] === midR && p[1] === midC));
            newCapturedGoats++;

            const furtherCapturesAvailable = getPossibleTigerMoves(endR, endC, newBoard).some(m => m.isCapture);
            if (furtherCapturesAvailable) {
                nextPlayer = 'T'; // Keep it Tiger's turn for multi-capture
                message = t('baghBakriMultiCapture') || 'Tiger has another capture available and must take it!';
                setSelectedPiece([endR, endC]);
            } else {
                message = t('baghBakriTigerCapturedGoat', { remaining: TIGERS_WIN_CAPTURES - newCapturedGoats}) || `Tiger captured a goat! ${TIGERS_WIN_CAPTURES - newCapturedGoats} more needed to win. Goat's turn.`;
                setSelectedPiece(null);
            }
        } else {
             if (phase === 'movement') {
                message = t('baghBakriTigerMoved_goatTurn') || `Tiger moved. Goat's turn. Select a Goat.`;
            } else { // Tiger move during placement phase
                message = t('baghBakriTigerMoved_goatPlacementTurn', { remaining: goatsToPlace }) || `Tiger moved. Goat's turn to place. ${goatsToPlace} remaining.`;
            }
            setSelectedPiece(null);
        }
    } else { // Goat move
        newGoatPositions = newGoatPositions.filter(p => !(p[0] === startR && p[1] === startC));
        newGoatPositions.push([endR, endC]);
        message = t('baghBakriGoatMoved_tigerTurn') || `Goat moved. Tiger's turn. Select a Tiger.`;
        setSelectedPiece(null);
    }

    setBoard(newBoard);
    setTigerPositions(newTigerPositions);
    setGoatPositions(newGoatPositions);
    setCapturedGoatsCount(newCapturedGoats);
    
    let gameHasEnded = false;
    if (checkTigersWin(newCapturedGoats)) {
        setWinner('T');
        setGameMessage(t('baghBakriTigersWin', { count: newCapturedGoats }) || `Tigers win! ${newCapturedGoats} goats captured.`);
        gameHasEnded = true;
    } else if (phase === 'movement' && checkGoatsWin(newBoard, newTigerPositions)) {
        setWinner('G');
        setGameMessage(t('baghBakriGoatsWin') || 'Goats win! All tigers are blocked.');
        gameHasEnded = true;
    }

    if (!gameHasEnded) {
        setCurrentPlayer(nextPlayer);
        setGameMessage(message);
    }
  };

  const handleSquareClick = (row: number, col: number) => {
    if (winner || (isAiEnabled && currentPlayer === aiPlayer)) return;
    
    if (phase === 'placement' && currentPlayer === 'G') {
        if (goatsToPlace > 0 && board[row][col] === null) {
            const newBoard = board.map(r_ => [...r_]);
            newBoard[row][col] = 'G';
            setBoard(newBoard);
            setGoatPositions(prev => [...prev, [row, col]]);
            const newGoatsToPlace = goatsToPlace - 1;
            setGoatsToPlace(newGoatsToPlace);
            
            if (newGoatsToPlace === 0) {
                setPhase('movement');
                setGameMessage(t('baghBakriAllGoatsPlaced_tigerTurn', { total: NUM_GOATS_TO_PLACE }) || `All ${NUM_GOATS_TO_PLACE} goats placed. Tiger's turn to move.`);
            } else {
                setGameMessage(t('baghBakriGoatPlaced_tigerTurn', { remaining: newGoatsToPlace }) || `Goat placed. ${newGoatsToPlace} remaining. Tiger's turn.`);
            }
            setCurrentPlayer('T');
        } else if (board[row][col] !== null) {
            setGameMessage(t('baghBakriCannotPlaceGoatOccupied') || `Cannot place goat here. Intersection occupied. Try again.`);
        }
    } else { // Handles Tiger moves (placement & movement) and Goat moves (movement)
        if (selectedPiece) {
            const [startR, startC] = selectedPiece;
            const pieceType = board[startR][startC];

            if (pieceType !== currentPlayer) {
                setGameMessage(t('baghBakriOpponentTurn', { player: currentPlayer === 'T' ? (t('tigerLabel') || 'Tiger') : (t('goatLabel') || 'Goat')}) || `It's ${currentPlayer === 'T' ? 'Tiger' : 'Goat'}'s turn. Cannot move opponent's piece.`);
                setSelectedPiece(null);
            } else if (isValidMove(selectedPiece, [row, col], currentPlayer, board)) {
                executeMove({from: selectedPiece, to: [row, col], piece: currentPlayer});
            } else {
                setGameMessage(t('baghBakriInvalidMove', { player: currentPlayer === 'T' ? (t('tigerLabel') || 'Tiger') : (t('goatLabel') || 'Goat') }) || `Invalid move for ${currentPlayer === 'T' ? 'Tiger' : 'Goat'}. Try again or select another piece.`);
                setSelectedPiece(null);
            }
        } else {
            if (board[row][col] === currentPlayer) {
                setSelectedPiece([row, col]);
                setGameMessage(t('baghBakriPieceSelected', { player: currentPlayer === 'T' ? (t('tigerLabel') || 'Tiger') : (t('goatLabel') || 'Goat'), row, col }) || `${currentPlayer === 'T' ? 'Tiger' : 'Goat'} at [${row},${col}] selected. Click a valid destination.`);
            } else if (board[row][col] !== null) {
                setGameMessage(t('baghBakriCannotSelectOpponentPiece', { player: currentPlayer === 'T' ? (t('tigerLabel') || 'Tiger') : (t('goatLabel') || 'Goat') }) || `Cannot select opponent's piece. It's ${currentPlayer === 'T' ? 'Tiger' : 'Goat'}'s turn.`);
            } else {
                setGameMessage(t('baghBakriSelectYourPiece', { player: currentPlayer === 'T' ? (t('tigerLabel') || 'Tiger') : (t('goatLabel') || 'Goat') }) || `It's ${currentPlayer === 'T' ? 'Tiger' : 'Goat'}'s turn. Select one of your pieces.`);
            }
        }
    }
};

  const makeAiMove = useCallback(() => {
    if (winner || currentPlayer !== aiPlayer) return;
    setGameMessage(t('baghBakriAiThinking', { player: t('tigerLabel') || 'Tiger' }) || "AI (Tiger) is thinking...");

    const allPossibleMoves: Move[] = [];
    tigerPositions.forEach(([r, c]) => {
      allPossibleMoves.push(...getPossibleTigerMoves(r, c, board));
    });

    const captureMoves = allPossibleMoves.filter(m => m.isCapture);
    
    // Prioritize captures
    const chosenMove = captureMoves.length > 0
      ? captureMoves[Math.floor(Math.random() * captureMoves.length)]
      : allPossibleMoves[Math.floor(Math.random() * allPossibleMoves.length)];

    setTimeout(() => {
      if (chosenMove) {
        executeMove({ from: chosenMove.from, to: chosenMove.to, piece: aiPlayer });
      } else {
        // This case means the Tigers are blocked, so Goats win.
        setWinner('G');
        setGameMessage(t('baghBakriGoatsWin') || 'Goats win! All tigers are blocked.');
      }
    }, 700);

  }, [board, currentPlayer, winner, tigerPositions, getPossibleTigerMoves, executeMove, aiPlayer, t]);


  useEffect(() => {
    if (isAiEnabled && currentPlayer === aiPlayer && !winner) {
      makeAiMove();
    }
  }, [currentPlayer, isAiEnabled, winner, makeAiMove]);


  const getHowToPlayText = () => {
    if (winner) return t('baghBakriGameOver') || "Game Over.";
    if (phase === 'placement') {
      if(currentPlayer === 'G') {
        return t('baghBakriHowToPlay_placement', { count: goatsToPlace, total: NUM_GOATS_TO_PLACE }) || `Goat Placement Phase: Place your goats. ${goatsToPlace} of ${NUM_GOATS_TO_PLACE} remaining. Click an empty intersection.`;
      } else {
        return t('baghBakriHowToPlay_tigerMovePlacementPhase') || `Tiger's turn during placement. Select a tiger to move or capture.`
      }
    }
    if (phase === 'movement') {
      const playerLabel = currentPlayer === 'T' ? (t('tigerLabel') || "Tiger (T)") : (t('goatLabel') || "Goat (G)");
      if (selectedPiece) {
        const [sr, sc] = selectedPiece;
        let instruction = t('baghBakriHowToPlay_pieceSelected', { player: playerLabel, row: sr, col: sc }) || `${playerLabel} at [${sr},${sc}] is selected. Click an empty valid intersection to move.`;
        if (currentPlayer === 'T') {
          instruction += ` ${t('baghBakriHowToPlay_tigerCaptureInfo') || "If moving two steps over a goat, you will capture it."}`;
        }
        return instruction;
      } else {
        let instruction = t('baghBakriHowToPlay_selectPiece', { player: playerLabel }) || `${playerLabel}'s turn. Select one of your pieces to move.`;
        if (currentPlayer === 'T') {
          instruction += ` ${t('baghBakriHowToPlay_tigerMoveInfo') || "Tigers can move to an adjacent empty spot or jump over a single goat to capture it (move two steps)."}`;
        } else {
          instruction += ` ${t('baghBakriHowToPlay_goatMoveInfo') || "Goats move to an adjacent empty spot. Goats cannot capture."}`;
        }
        return instruction;
      }
    }
    return t('baghBakriWelcomeMessage') || "Welcome to Bagh-Bakri!";
  };

  return (
    <Card className="mt-8 shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-primary">{t('baghBakriBoardTitle') || 'Bagh-Bakri Game Board'}</CardTitle>
        <CardDescription>
          {t('baghBakriBoardDescription') || 'Interactive Bagh-Bakri. Goats (Green) vs Tigers (Red).'}
          {phase === 'placement' && ` ${t('goatsToPlaceLabel') || 'Goats to place'}: ${goatsToPlace}/${NUM_GOATS_TO_PLACE}.`}
          {` ${t('tigersCapturedLabel') || 'Goats Captured'}: ${capturedGoatsCount}/${TIGERS_WIN_CAPTURES}.`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex justify-center items-center p-2 bg-muted/20 rounded-md shadow-inner" style={{ minHeight: svgHeight + 20 }}>
          <svg width={svgWidth} height={svgHeight} className="rounded-lg">
            <defs>
                <pattern id="bg-pattern-bagh" patternUnits="userSpaceOnUse" width="20" height="20" patternTransform="scale(1) rotate(45)">
                    <rect width="20" height="20" fill="hsl(var(--background))"/>
                    <path d="M 10,0 l 0,20" stroke="hsl(var(--border))" strokeWidth="0.5"/>
                    <path d="M 0,10 l 20,0" stroke="hsl(var(--border))" strokeWidth="0.5"/>
                </pattern>
            </defs>
            <rect width={svgWidth} height={svgHeight} fill="url(#bg-pattern-bagh)" />
            {Array.from({ length: BOARD_ROWS }).map((_, r) => (
              <line key={`hline-${r}`} x1={PADDING} y1={r * CELL_SIZE + PADDING} x2={(BOARD_COLS - 1) * CELL_SIZE + PADDING} y2={r * CELL_SIZE + PADDING} stroke={LINE_COLOR} strokeWidth="1.5"/>
            ))}
            {Array.from({ length: BOARD_COLS }).map((_, c) => (
              <line key={`vline-${c}`} x1={c * CELL_SIZE + PADDING} y1={PADDING} x2={c * CELL_SIZE + PADDING} y2={(BOARD_ROWS - 1) * CELL_SIZE + PADDING} stroke={LINE_COLOR} strokeWidth="1.5"/>
            ))}
            {Array.from({ length: BOARD_ROWS - 1 }).map((_, r) => (
              Array.from({ length: BOARD_COLS - 1 }).map((_, c) => (
                <React.Fragment key={`diag-cell-${r}-${c}`}>
                  <line x1={c * CELL_SIZE + PADDING} y1={r * CELL_SIZE + PADDING} x2={(c + 1) * CELL_SIZE + PADDING} y2={(r + 1) * CELL_SIZE + PADDING} stroke={LINE_COLOR} strokeWidth="1.5"/>
                  <line x1={(c + 1) * CELL_SIZE + PADDING} y1={r * CELL_SIZE + PADDING} x2={c * CELL_SIZE + PADDING} y2={(r + 1) * CELL_SIZE + PADDING} stroke={LINE_COLOR} strokeWidth="1.5"/>
                </React.Fragment>
              ))
            ))}
            {board.map((rowArr, r) =>
              rowArr.map((cell, c) => {
                const posX = c * CELL_SIZE + PADDING;
                const posY = r * CELL_SIZE + PADDING;
                const isSelected = selectedPiece && selectedPiece[0] === r && selectedPiece[1] === c;
                return (
                  <g key={`point-${r}-${c}`} onClick={() => handleSquareClick(r, c)} className="cursor-pointer group">
                    <circle cx={posX} cy={posY} r={CELL_SIZE / 2.5} fill="transparent" />
                    {cell && (
                      <g>
                        <circle cx={posX} cy={posY} r={POINT_RADIUS * (cell === 'T' ? 1.1 : 0.9)} fill={cell === 'T' ? TIGER_COLOR_FILL : GOAT_COLOR_FILL} />
                        <circle cx={posX} cy={posY} r={POINT_RADIUS * (cell === 'T' ? 1.1 : 0.9)} fill="transparent" stroke={isSelected ? SELECTED_PIECE_STROKE : 'hsl(var(--foreground) / 0.5)'} strokeWidth={isSelected ? 3 : 1} className="transition-all duration-150 group-hover:opacity-80"/>
                      </g>
                    )}
                     {!cell && phase === 'placement' && currentPlayer === 'G' && (
                        <circle cx={posX} cy={posY} r={POINT_RADIUS * 0.6} fill="hsl(var(--muted))" opacity="0.3" className="pointer-events-none group-hover:opacity-60" />
                     )}
                  </g>
                );
              })
            )}
          </svg>
        </div>
        <div className="mt-6 text-center space-y-3">
          <p className={`text-lg font-medium min-h-[2.5em] p-2 rounded-md ${winner ? (winner === 'T' ? 'bg-destructive/20 text-destructive' : 'bg-primary/20 text-primary') : 'bg-secondary text-secondary-foreground'}`}>
            {gameMessage || " "}
          </p>
          {winner && (
            <p className="text-2xl font-bold">
              🎉 {winner === 'T' ? (t('tigersWinCelebration') || 'Tigers Win!') : (t('goatsWinCelebration') || 'Goats Win!')} 🎉
            </p>
          )}
          <div className="flex items-center justify-center gap-4">
             <Button onClick={resetGame} variant="outline">
              <RotateCcw className="mr-2 h-4 w-4" /> {t('resetGameButton') || 'Reset Game'}
            </Button>
            <label htmlFor="aiToggle" className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
              <input type="checkbox" id="aiToggle" checked={isAiEnabled} onChange={() => setIsAiEnabled(!isAiEnabled)} className="form-checkbox h-4 w-4 text-primary focus:ring-primary border-muted-foreground rounded"/>
              {t('aiForTigerLabel') || 'AI for Tigers'}
            </label>
          </div>
        </div>
        <div className="mt-4 p-4 border rounded-md bg-card text-sm text-muted-foreground">
            <h4 className="font-semibold text-foreground mb-2">{t('howToPlayTitle') || 'How to Play'}:</h4>
            <p className="mb-1 whitespace-pre-line">{getHowToPlayText()}</p>
            <p className="mt-2"><strong>{t('winningConditionsTitle') || 'Winning Conditions'}:</strong></p>
            <ul className="list-disc list-inside ml-4">
                <li><strong>{t('tigersWinConditionLabel') || 'Tigers Win'}:</strong> {t('tigersWinConditionText', { count: TIGERS_WIN_CAPTURES }) || `By capturing ${TIGERS_WIN_CAPTURES} goats.`}</li>
                <li><strong>{t('goatsWinConditionLabel') || 'Goats Win'}:</strong> {t('goatsWinConditionText') || 'By blocking all tigers so they cannot make a valid move.'}</li>
            </ul>
        </div>
      </CardContent>
    </Card>
  );
}
