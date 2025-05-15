
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RotateCcw } from 'lucide-react';

const BOARD_ROWS = 5;
const BOARD_COLS = 5;
const NUM_GOATS_TO_PLACE = 20;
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

export function BaghBakriBoard() {
  const [board, setBoard] = useState<BoardState>(createInitialBoard());
  const [phase, setPhase] = useState<'placement' | 'movement'>('placement');
  const [goatsToPlace, setGoatsToPlace] = useState(NUM_GOATS_TO_PLACE);
  const [goatPositions, setGoatPositions] = useState<Position[]>([]);
  const [tigerPositions, setTigerPositions] = useState<Position[]>(initialTigerPositions);
  const [capturedGoatsCount, setCapturedGoatsCount] = useState(0);
  const [currentPlayer, setCurrentPlayer] = useState<PlayerType>('G'); // Goats place first
  const [selectedPiece, setSelectedPiece] = useState<Position | null>(null);
  const [winner, setWinner] = useState<'T' | 'G' | null>(null);
  const [gameMessage, setGameMessage] = useState<string>(`Goat's turn: Place ${NUM_GOATS_TO_PLACE} goats. Click an empty square.`);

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
    setGameMessage(`Goat's turn: Place ${NUM_GOATS_TO_PLACE} goats. Click an empty square.`);
  }, []);

  const isValidBoardPosition = (row: number, col: number): boolean => {
    return row >= 0 && row < BOARD_ROWS && col >= 0 && col < BOARD_COLS;
  };

  const getAdjacentPositions = (r: number, c: number): Position[] => {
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
  };

  const isValidMove = (start: Position, end: Position, player: PlayerType, currentBoard: BoardState): boolean => {
    const [startR, startC] = start;
    const [endR, endC] = end;

    if (!isValidBoardPosition(endR, endC) || currentBoard[endR][endC] !== null) {
      return false; // End position is off-board or occupied
    }

    if (player === 'G') {
      // Goats can move to any adjacent empty square (includes diagonals)
      const dr = Math.abs(endR - startR);
      const dc = Math.abs(endC - startC);
      return (dr <= 1 && dc <= 1 && (dr !== 0 || dc !== 0));
    } else if (player === 'T') {
      // Tiger normal move (1 step to adjacent empty square)
      const dr = Math.abs(endR - startR);
      const dc = Math.abs(endC - startC);
      if (dr <= 1 && dc <= 1 && (dr !== 0 || dc !== 0)) {
        return true;
      }
      // Tiger capture move (jump over a goat)
      if ((dr === 2 && dc === 0) || (dr === 0 && dc === 2) || (dr === 2 && dc === 2)) {
        const midR = startR + (endR - startR) / 2;
        const midC = startC + (endC - startC) / 2;
        if (isValidBoardPosition(midR, midC) && currentBoard[midR][midC] === 'G') {
          return true;
        }
      }
    }
    return false;
  };

  const getPossibleTigerMoves = useCallback((r: number, c: number, currentBoard: BoardState): Position[] => {
    const moves: Position[] = [];
    // Normal moves (1 step)
    getAdjacentPositions(r, c).forEach(([nr, nc]) => {
      if (currentBoard[nr][nc] === null) {
        moves.push([nr, nc]);
      }
    });
    // Capture moves (jump over goat)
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
  }, []);


  const checkTigersWin = (captures: number): boolean => {
    return captures >= TIGERS_WIN_CAPTURES;
  };

  const checkGoatsWin = useCallback((currentBoard: BoardState, currentTigerPositions: Position[]): boolean => {
    if (phase !== 'movement') return false;
    for (const [tr, tc] of currentTigerPositions) {
      if (getPossibleTigerMoves(tr, tc, currentBoard).length > 0) {
        return false; // Found a tiger that can move
      }
    }
    return true; // All tigers are blocked
  }, [phase, getPossibleTigerMoves]);


  const handleSquareClick = (row: number, col: number) => {
    if (winner) return;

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
          setGoatsToPlace(currentGoatsToPlace);
          setGoatPositions(newGoatPositions);
          
          if (currentGoatsToPlace === 0) {
            currentPhase = 'movement';
            setPhase('movement');
            nextPlayer = 'T'; // Tigers move first after placement
            message = "All goats placed. Tiger's turn to move.";
          } else {
            // Still Goat's turn to place, but Python switches turn after each placement conceptually
            // For UI, it's simpler if Goat player continues placing. Message reflects goats left.
            message = `Goat placed. ${currentGoatsToPlace} goats left. Goat's turn.`;
          }
        } else {
          message = 'Cannot place goat here. Square occupied. Try again.';
        }
      }
    } else if (currentPhase === 'movement') {
      if (selectedPiece) {
        const [startR, startC] = selectedPiece;
        const pieceType = newBoard[startR][startC];

        if (pieceType === currentPlayer) {
          if (isValidMove(selectedPiece, [row, col], currentPlayer, newBoard)) {
            newBoard[startR][startC] = null;
            newBoard[row][col] = currentPlayer;

            if (currentPlayer === 'T') {
              newTigerPositions = newTigerPositions.filter(p => !(p[0] === startR && p[1] === startC));
              newTigerPositions.push([row, col]);
              setTigerPositions(newTigerPositions);

              // Capture logic for Tiger
              const dr = Math.abs(row - startR);
              const dc = Math.abs(col - startC);
              if (dr === 2 || dc === 2) { // It's a jump
                const midR = startR + (row - startR) / 2;
                const midC = startC + (col - startC) / 2;
                if (newBoard[midR][midC] === 'G') {
                  newBoard[midR][midC] = null; // Remove captured goat
                  newGoatPositions = newGoatPositions.filter(p => !(p[0] === midR && p[1] === midC));
                  setGoatPositions(newGoatPositions);
                  newCapturedGoats++;
                  setCapturedGoatsCount(newCapturedGoats);
                  message = `Tiger captured a goat! ${TIGERS_WIN_CAPTURES - newCapturedGoats} more to win. Goat's turn.`;
                }
              } else {
                message = "Tiger moved. Goat's turn.";
              }
              nextPlayer = 'G';
            } else { // Goat moved
              newGoatPositions = newGoatPositions.filter(p => !(p[0] === startR && p[1] === startC));
              newGoatPositions.push([row, col]);
              setGoatPositions(newGoatPositions);
              message = "Goat moved. Tiger's turn.";
              nextPlayer = 'T';
            }
            setSelectedPiece(null);
          } else {
            message = `Invalid move for ${currentPlayer === 'T' ? 'Tiger' : 'Goat'}. Try again.`;
            setSelectedPiece(null);
          }
        } else {
           // Should not happen if selection logic is correct
          message = "It's not your turn or invalid piece. Deselecting.";
          setSelectedPiece(null);
        }
      } else { // No piece selected, try to select one
        if (newBoard[row][col] === currentPlayer) {
          setSelectedPiece([row, col]);
          message = `${currentPlayer === 'T' ? 'Tiger' : 'Goat'} selected. Click an empty square to move.`;
        } else if (newBoard[row][col] !== null) {
           message = `Cannot select opponent's piece. It's ${currentPlayer}'s turn.`;
        } else {
           message = `It's ${currentPlayer}'s turn. Select one of your pieces.`;
        }
      }
    }

    setBoard(newBoard);
    setCurrentPlayer(nextPlayer); // Update player for the next turn

    if (currentPhase === 'movement') { // Check win conditions only in movement phase
      if (checkTigersWin(newCapturedGoats)) {
        setWinner('T');
        setGameMessage(`Tigers win! ${TIGERS_WIN_CAPTURES} goats captured.`);
        return;
      }
      if (checkGoatsWin(newBoard, newTigerPositions)) {
        setWinner('G');
        setGameMessage('Goats win! All tigers are blocked.');
        return;
      }
    }
    
    // Update game message if not set by win condition
    if (winner) return; // Don't override win message

    if(message) {
        setGameMessage(message);
    } else if (currentPhase === 'placement' && currentGoatsToPlace > 0) {
        setGameMessage(`Goat's turn: Place ${currentGoatsToPlace} goats.`);
    } else if (currentPhase === 'movement') {
        setGameMessage(`${nextPlayer === 'T' ? 'Tiger' : 'Goat'}'s turn to move.`);
    }

  };

  const getSquareClasses = (r: number, c: number, cell: CellState) => {
    let classes = "aspect-square border border-muted-foreground/50 flex items-center justify-center text-2xl font-bold ";
    if ((r + c) % 2 === 0) {
      classes += "bg-secondary/30 ";
    } else {
      classes += "bg-secondary/10 ";
    }
    if (selectedPiece && selectedPiece[0] === r && selectedPiece[1] === c) {
      classes += "ring-2 ring-accent ring-offset-2 ";
    }

    let cursorClass = "cursor-default";
    if (winner) {
        cursorClass = "cursor-not-allowed";
    } else if (phase === 'placement' && currentPlayer === 'G' && cell === null) {
        cursorClass = "cursor-copy";
    } else if (phase === 'movement') {
        if (cell === currentPlayer) {
            cursorClass = "cursor-grab";
        } else if (selectedPiece && cell === null) {
            // Check if this empty square is a valid move for the selected piece
            // This can be complex to check here for visual cues, could highlight valid moves separately
            cursorClass = "cursor-pointer hover:bg-accent/20";
        }
    }
    classes += cursorClass + " ";

    if (cell === 'T') classes += "text-red-600";
    if (cell === 'G') classes += "text-green-600";
    
    return classes;
  };

  return (
    <Card className="mt-8 shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-primary">Bagh-Bakri Game Board</CardTitle>
        <CardDescription>
          Interactive Bagh-Bakri. Tigers (T) vs Goats (G).
          {phase === 'placement' && ` Goats to place: ${goatsToPlace}.`}
          {phase === 'movement' && ` Tigers captured: ${capturedGoatsCount}/${TIGERS_WIN_CAPTURES}.`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className={`grid grid-cols-${BOARD_COLS} gap-0.5 p-2 border-2 border-primary rounded-lg bg-secondary/20 shadow-inner max-w-sm mx-auto`}>
          {board.map((rowArr, r) =>
            rowArr.map((cell, c) => (
              <div
                key={`${r}-${c}`}
                className={getSquareClasses(r,c,cell)}
                onClick={() => handleSquareClick(r, c)}
                role="button"
                tabIndex={0}
                aria-label={`Square ${r+1}-${c+1}, ${cell ? (cell === 'T' ? 'Tiger' : 'Goat') : 'Empty'}`}
              >
                {cell}
              </div>
            ))
          )}
        </div>

        <div className="mt-6 text-center space-y-3">
          <p className={`text-lg font-medium ${winner === 'T' ? 'text-red-600' : winner === 'G' ? 'text-green-600' : 'text-foreground'}`}>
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
            {phase === 'placement' && (
                <p><strong>Goat Placement:</strong> Click on empty squares to place your {NUM_GOATS_TO_PLACE} goats.</p>
            )}
            {phase === 'movement' && currentPlayer === 'T' && (
                <p><strong>Tiger's Turn:</strong> Click a Tiger (T) to select it, then click an adjacent empty square to move, or an empty square two spaces away over a goat to capture it.</p>
            )}
             {phase === 'movement' && currentPlayer === 'G' && (
                <p><strong>Goat's Turn:</strong> Click a Goat (G) to select it, then click an adjacent empty square to move. Goats cannot capture.</p>
            )}
            <p className="mt-2"><strong>Win Conditions:</strong></p>
            <ul className="list-disc list-inside ml-4">
                <li><strong>Tigers Win:</strong> By capturing {TIGERS_WIN_CAPTURES} goats.</li>
                <li><strong>Goats Win:</strong> By blocking all tigers so they cannot make a valid move.</li>
            </ul>
        </div>
      </CardContent>
    </Card>
  );
}
