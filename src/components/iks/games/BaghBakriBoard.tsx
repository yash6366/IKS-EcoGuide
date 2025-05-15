
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RotateCcw } from 'lucide-react';

const BOARD_ROWS = 5;
const BOARD_COLS = 5;
const NUM_GOATS_TO_PLACE = 20; // Consistent variable for total goats
const TIGERS_WIN_CAPTURES = 5;

type PlayerType = 'T' | 'G'; // Tiger or Goat
type CellState = PlayerType | null;
type BoardState = CellState[][];
type Position = [number, number]; // [row, col]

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

// SVG and Board rendering constants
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
  const [gameMessage, setGameMessage] = useState<string>(`Goat's turn: Place ${NUM_GOATS_TO_PLACE} goats. Click an empty intersection.`);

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
    setGameMessage(`Goat's turn: Place ${NUM_GOATS_TO_PLACE} goats. Click an empty intersection.`);
  }, []);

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
          positions.push([nr, nc]);
        }
      }
    }
    return positions;
  }, []);

  const getPossibleTigerMoves = useCallback((r: number, c: number, currentBoard: BoardState): Position[] => {
    const moves: Position[] = [];
    getAdjacentPositions(r, c).forEach(([nr, nc]) => {
      if (currentBoard[nr][nc] === null) {
        moves.push([nr, nc]);
      }
    });
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const midR = r + dr;
        const midC = c + dc;
        const endR = r + dr * 2;
        const endC = c + dc * 2;
        if (isValidBoardPosition(midR, midC) && currentBoard[midR][midC] === 'G' &&
            isValidBoardPosition(endR, endC) && currentBoard[endR][endC] === null) {
          moves.push([endR, endC]);
        }
      }
    }
    return moves;
  }, [getAdjacentPositions]);

  const isValidMove = (start: Position, end: Position, player: PlayerType, currentBoard: BoardState): boolean => {
    const [startR, startC] = start;
    const [endR, endC] = end;

    if (!isValidBoardPosition(endR, endC) || currentBoard[endR][endC] !== null) {
      return false; // Cannot move to an occupied square or off-board
    }

    const drMove = Math.abs(endR - startR);
    const dcMove = Math.abs(endC - startC);

    // Check if the move is to an adjacent square (max 1 step in any direction)
    const isAdjacentMove = drMove <= 1 && dcMove <= 1 && (drMove !== 0 || dcMove !== 0);

    if (player === 'G') {
      return isAdjacentMove; // Goats move 1 step to adjacent empty point
    } else if (player === 'T') {
      if (isAdjacentMove) {
        return true; // Normal 1-step move for Tiger
      }
      // Capture move (jump over a goat)
      // Check if it's a 2-step move (straight or diagonal jump)
      const isTwoStepJump = (drMove === 2 && dcMove === 0) || (drMove === 0 && dcMove === 2) || (drMove === 2 && dcMove === 2);
      if (isTwoStepJump) {
        const midR = startR + (endR - startR) / 2;
        const midC = startC + (endC - startC) / 2;
        // Ensure the jumped-over piece is a goat
        if (isValidBoardPosition(midR, midC) && currentBoard[midR][midC] === 'G') {
          return true;
        }
      }
    }
    return false;
  };
  
  const checkTigersWin = (captures: number): boolean => {
    return captures >= TIGERS_WIN_CAPTURES;
  };

  const checkGoatsWin = useCallback((currentBoard: BoardState, currentTigerPositions: Position[]): boolean => {
    if (phase !== 'movement') return false; // Goats can only win in movement phase
    for (const [tr, tc] of currentTigerPositions) {
      if (getPossibleTigerMoves(tr, tc, currentBoard).length > 0) {
        return false; // If any tiger can move, goats haven't won
      }
    }
    return true; // All tigers are blocked
  }, [phase, getPossibleTigerMoves]);

  const handleSquareClick = (row: number, col: number) => {
    if (winner) return; // Game already won

    const newBoard = board.map(r => [...r]);
    let newTigerPositions = [...tigerPositions];
    let newGoatPositions = [...goatPositions];
    let newCapturedGoats = capturedGoatsCount;
    let nextPlayer = currentPlayer;
    let currentPhase = phase;
    let currentGoatsToPlace = goatsToPlace;
    let message = '';

    if (currentPhase === 'placement') {
      if (currentPlayer === 'G' && currentGoatsToPlace > 0) {
        if (newBoard[row][col] === null) {
          newBoard[row][col] = 'G';
          newGoatPositions.push([row, col]);
          currentGoatsToPlace--;
          
          if (currentGoatsToPlace === 0) {
            currentPhase = 'movement';
            nextPlayer = 'T'; // Tigers start the movement phase
            message = `All ${NUM_GOATS_TO_PLACE} goats placed. Tiger's turn to move.`;
          } else {
            // In this version, goats place all first, then tigers move.
            // If tigers moved during placement, currentPlayer logic would change here.
            message = `Goat placed at [${row},${col}]. ${currentGoatsToPlace} goats left to place.`;
          }
        } else {
          message = `Cannot place goat at [${row},${col}]. Intersection occupied. Try again.`;
        }
      } else {
        message = "Invalid action during placement phase."; // Should not happen if UI restricts clicks
      }
    } else if (currentPhase === 'movement') {
      if (selectedPiece) {
        const [startR, startC] = selectedPiece;
        const pieceType = newBoard[startR][startC];

        if (pieceType !== currentPlayer) {
          message = `It's ${currentPlayer}'s turn. Cannot move opponent's piece.`;
          setSelectedPiece(null); // Deselect if wrong piece was somehow selected
        } else if (isValidMove(selectedPiece, [row, col], currentPlayer, newBoard)) {
          newBoard[startR][startC] = null;
          newBoard[row][col] = currentPlayer;

          if (currentPlayer === 'T') {
            newTigerPositions = newTigerPositions.filter(p => !(p[0] === startR && p[1] === startC));
            newTigerPositions.push([row, col]);
            
            const drMove = Math.abs(row - startR);
            const dcMove = Math.abs(col - startC);
            // Check if it was a jump (capture)
            if (drMove === 2 || dcMove === 2) { 
              const midR = startR + (row - startR) / 2;
              const midC = startC + (col - startC) / 2;
              // Ensure the piece at midR, midC was a goat for capture
              // This is implicitly handled by isValidMove, but good to be aware
              newBoard[midR][midC] = null; // Remove captured goat from board
              newGoatPositions = newGoatPositions.filter(p => !(p[0] === midR && p[1] === midC));
              newCapturedGoats++;
              message = `Tiger captured a goat at [${midR},${midC}]! Moved to [${row},${col}]. ${TIGERS_WIN_CAPTURES - newCapturedGoats} more to win. Goat's turn.`;
            } else {
              message = `Tiger moved from [${startR},${startC}] to [${row},${col}]. Goat's turn.`;
            }
            nextPlayer = 'G';
          } else { // Goat ('G') moved
            newGoatPositions = newGoatPositions.filter(p => !(p[0] === startR && p[1] === startC));
            newGoatPositions.push([row, col]);
            message = `Goat moved from [${startR},${startC}] to [${row},${col}]. Tiger's turn.`;
            nextPlayer = 'T';
          }
          setSelectedPiece(null); // Clear selection after a successful move
        } else {
          message = `Invalid move for ${currentPlayer === 'T' ? 'Tiger' : 'Goat'} from [${startR},${startC}] to [${row},${col}]. Try again.`;
          setSelectedPiece(null); // Deselect on invalid move attempt
        }
      } else { // No piece selected, try to select one
        if (newBoard[row][col] === currentPlayer) {
          setSelectedPiece([row, col]);
          message = `${currentPlayer === 'T' ? 'Tiger' : 'Goat'} at [${row},${col}] selected. Click an empty intersection to move.`;
        } else if (newBoard[row][col] !== null) {
           message = `Cannot select opponent's piece at [${row},${col}]. It's ${currentPlayer}'s turn.`;
        } else {
           message = `It's ${currentPlayer}'s turn. Select one of your pieces to move.`;
        }
      }
    }

    setBoard(newBoard);
    setTigerPositions(newTigerPositions);
    setGoatPositions(newGoatPositions);
    setCapturedGoatsCount(newCapturedGoats);
    setGoatsToPlace(currentGoatsToPlace); // Update remaining goats to place
    setPhase(currentPhase); // Update phase if changed
    // setCurrentPlayer will be set after win checks, or if no win, before next turn message

    let gameHasEnded = false;
    if (currentPhase === 'movement') {
      if (checkTigersWin(newCapturedGoats)) {
        setWinner('T');
        setGameMessage(`Tigers win! ${newCapturedGoats} goats captured.`);
        gameHasEnded = true;
      } else if (checkGoatsWin(newBoard, newTigerPositions)) {
        setWinner('G');
        setGameMessage('Goats win! All tigers are blocked.');
        gameHasEnded = true;
      }
    }
    
    if (!gameHasEnded) {
        setCurrentPlayer(nextPlayer); // Set for the next turn
        if (message) {
            setGameMessage(message); // Use the specific message from the action
        } else { // Fallback messages if none were set (should be rare)
            if (currentPhase === 'placement' && currentGoatsToPlace > 0) {
                 setGameMessage(`Goat's turn: Place ${currentGoatsToPlace} goats.`);
            } else if (currentPhase === 'movement') {
                 setGameMessage(`${nextPlayer === 'T' ? 'Tiger' : 'Goat'}'s turn to move.`);
            }
        }
    }
  };

  // Dynamic "How to Play" instructions
  const getHowToPlayText = () => {
    if (winner) return "Game Over.";
    if (phase === 'placement') {
      return `Goat Placement Phase: Player G (Goats) places ${NUM_GOATS_TO_PLACE} goats. ${goatsToPlace} remaining. Click an empty intersection.`;
    }
    if (phase === 'movement') {
      const playerLabel = currentPlayer === 'T' ? "Tiger (T)" : "Goat (G)";
      let instruction = `${playerLabel}'s turn. Select your piece, then click a destination.`;
      if (currentPlayer === 'T') {
        instruction += " Tigers can move to an adjacent empty spot or jump over a single goat to capture it.";
      } else {
        instruction += " Goats move to an adjacent empty spot. Goats cannot capture.";
      }
      return instruction;
    }
    return "Welcome to Bagh-Bakri!";
  };


  return (
    <Card className="mt-8 shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-primary">Bagh-Bakri Game Board</CardTitle>
        <CardDescription>
          Interactive Bagh-Bakri. Tigers (Red) vs Goats (Green).
          {phase === 'placement' && ` Goats to place: ${goatsToPlace}.`}
          {phase === 'movement' && ` Tigers captured: ${capturedGoatsCount}/${TIGERS_WIN_CAPTURES}.`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex justify-center items-center p-2 bg-muted/20 rounded-md shadow-inner" style={{ minHeight: svgHeight + 20 }}>
          <svg width={svgWidth} height={svgHeight} className="rounded-lg" style={{backgroundColor: BOARD_BG_COLOR}}>
            {/* Draw Grid Lines */}
            {Array.from({ length: BOARD_ROWS }).map((_, r) => (
              <line
                key={`hline-${r}`}
                x1={PADDING} y1={r * CELL_SIZE + PADDING}
                x2={(BOARD_COLS - 1) * CELL_SIZE + PADDING} y2={r * CELL_SIZE + PADDING}
                stroke={LINE_COLOR} strokeWidth="1.5"
              />
            ))}
            {Array.from({ length: BOARD_COLS }).map((_, c) => (
              <line
                key={`vline-${c}`}
                x1={c * CELL_SIZE + PADDING} y1={PADDING}
                x2={c * CELL_SIZE + PADDING} y2={(BOARD_ROWS - 1) * CELL_SIZE + PADDING}
                stroke={LINE_COLOR} strokeWidth="1.5"
              />
            ))}
            {Array.from({ length: BOARD_ROWS - 1 }).map((_, r) => (
              Array.from({ length: BOARD_COLS - 1 }).map((_, c) => (
                <React.Fragment key={`diag-cell-${r}-${c}`}>
                  <line
                    x1={c * CELL_SIZE + PADDING} y1={r * CELL_SIZE + PADDING}
                    x2={(c + 1) * CELL_SIZE + PADDING} y2={(r + 1) * CELL_SIZE + PADDING}
                    stroke={LINE_COLOR} strokeWidth="1.5"
                  />
                  <line
                    x1={(c + 1) * CELL_SIZE + PADDING} y1={r * CELL_SIZE + PADDING}
                    x2={c * CELL_SIZE + PADDING} y2={(r + 1) * CELL_SIZE + PADDING}
                    stroke={LINE_COLOR} strokeWidth="1.5"
                  />
                </React.Fragment>
              ))
            ))}

            {/* Draw Pieces and Clickable Areas */}
            {board.map((rowArr, r) =>
              rowArr.map((cell, c) => {
                const posX = c * CELL_SIZE + PADDING;
                const posY = r * CELL_SIZE + PADDING;
                const isSelected = selectedPiece && selectedPiece[0] === r && selectedPiece[1] === c;
                return (
                  <g key={`point-${r}-${c}`} onClick={() => handleSquareClick(r, c)} className="cursor-pointer group">
                    <circle cx={posX} cy={posY} r={CELL_SIZE / 2.5} fill="transparent" /> {/* Clickable area */}
                    {cell && (
                      <circle
                        cx={posX} cy={posY}
                        r={POINT_RADIUS}
                        fill={cell === 'T' ? TIGER_COLOR_FILL : GOAT_COLOR_FILL}
                        stroke={isSelected ? SELECTED_PIECE_STROKE : 'hsl(var(--foreground))'}
                        strokeWidth={isSelected ? 3 : 1}
                        className="transition-all duration-150 group-hover:opacity-80"
                      />
                    )}
                     {cell && (
                        <text x={posX} y={posY} dy=".35em" textAnchor="middle" 
                              fill={cell === 'T' ? 'hsl(var(--destructive-foreground))' : 'hsl(var(--primary-foreground))'} 
                              fontSize="12" fontWeight="bold" pointerEvents="none" className="transition-opacity duration-150 group-hover:opacity-100">
                            {cell}
                        </text>
                     )}
                     {!cell && phase === 'placement' && currentPlayer === 'G' && (
                        <circle cx={posX} cy={posY} r={POINT_RADIUS * 0.7} fill="hsl(var(--muted))" opacity="0.5" className="pointer-events-none group-hover:opacity-75" />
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
              🎉 {winner === 'T' ? 'Tigers' : 'Goats'} Win! 🎉
            </p>
          )}
           <Button onClick={resetGame} variant="outline">
            <RotateCcw className="mr-2 h-4 w-4" /> Reset Game
          </Button>
        </div>
        
        <div className="mt-4 p-4 border rounded-md bg-card text-sm text-muted-foreground">
            <h4 className="font-semibold text-foreground mb-2">How to Play:</h4>
            <p className="mb-1">{getHowToPlayText()}</p>
            <p className="mt-2"><strong>Winning Conditions:</strong></p>
            <ul className="list-disc list-inside ml-4">
                <li><strong>Tigers Win:</strong> By capturing {TIGERS_WIN_CAPTURES} goats.</li>
                <li><strong>Goats Win:</strong> By blocking all tigers so they cannot make a valid move.</li>
            </ul>
        </div>
      </CardContent>
    </Card>
  );
}

    