
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle, RotateCcw } from 'lucide-react';

const BOARD_ROWS = 5;
const BOARD_COLS = 5;
const NUM_GOATS_TO_PLACE = 20;
const NUM_TIGERS = 4;
const TIGERS_WIN_CAPTURES = 5; // Number of goats tigers need to capture to win

type PlayerType = 'T' | 'G'; // Tiger or Goat
type CellState = PlayerType | null;
type BoardState = CellState[][];
type Position = [number, number]; // [row, col]

const initialTigerPositions: Position[] = [
  [0, 0], [0, BOARD_COLS - 1],
  [BOARD_ROWS - 1, 0], [BOARD_ROWS - 1, BOARD_COLS - 1]
];

const createInitialBoard = (): BoardState => {
  const board = Array(BOARD_ROWS).fill(null).map(() => Array(BOARD_COLS).fill(null));
  initialTigerPositions.forEach(([r, c]) => {
    board[r][c] = 'T';
  });
  return board;
};

export function BaghBakriBoard() {
  const [board, setBoard] = useState<BoardState>(createInitialBoard());
  const [phase, setPhase] = useState<'placement' | 'movement'>('placement'); // placement, movement
  const [goatsToPlace, setGoatsToPlace] = useState(NUM_GOATS_TO_PLACE);
  const [placedGoats, setPlacedGoats] = useState<Position[]>([]);
  const [tigerPositions, setTigerPositions] = useState<Position[]>(initialTigerPositions);
  const [capturedGoatsCount, setCapturedGoatsCount] = useState(0);
  const [currentPlayer, setCurrentPlayer] = useState<'goat_placement' | 'tiger_move' | 'goat_move'>('goat_placement');
  const [selectedPiece, setSelectedPiece] = useState<Position | null>(null);
  const [winner, setWinner] = useState<'T' | 'G' | null>(null);
  const [gameMessage, setGameMessage] = useState<string>(`Place ${NUM_GOATS_TO_PLACE} goats. Click an empty square.`);

  const resetGame = useCallback(() => {
    setBoard(createInitialBoard());
    setPhase('placement');
    setGoatsToPlace(NUM_GOATS_TO_PLACE);
    setPlacedGoats([]);
    setTigerPositions(initialTigerPositions);
    setCapturedGoatsCount(0);
    setCurrentPlayer('goat_placement');
    setSelectedPiece(null);
    setWinner(null);
    setGameMessage(`Place ${NUM_GOATS_TO_PLACE} goats. Click an empty square.`);
  }, []);

  useEffect(() => {
    // This effect can be used for initialization or reactions to state changes if needed.
    // For now, resetGame handles initialization.
  }, [resetGame]);


  const isValidBoardPosition = (row: number, col: number): boolean => {
    return row >= 0 && row < BOARD_ROWS && col >= 0 && col < BOARD_COLS;
  };

  const getPossibleTigerMoves = useCallback((r: number, c: number): Position[] => {
    const moves: Position[] = [];
    const directions = [
      [-1, -1], [-1, 0], [-1, 1],
      [0, -1],          [0, 1],
      [1, -1], [1, 0], [1, 1]
    ];

    // Normal moves (1 step)
    for (const [dr, dc] of directions) {
      const nr = r + dr;
      const nc = c + dc;
      if (isValidBoardPosition(nr, nc) && board[nr][nc] === null) {
        moves.push([nr, nc]);
      }
    }
    // Capture moves (jump over goat)
    for (const [dr, dc] of directions) {
      const midR = r + dr;
      const midC = c + dc; // Goat position
      const endR = r + dr * 2;
      const endC = c + dc * 2; // Landing position
      if (isValidBoardPosition(midR, midC) && board[midR][midC] === 'G' &&
          isValidBoardPosition(endR, endC) && board[endR][endC] === null) {
        moves.push([endR, endC]);
      }
    }
    return moves;
  }, [board]);

  const getPossibleGoatMoves = useCallback((r: number, c: number): Position[] => {
    if (phase === 'placement') return []; // No moves during placement
    const moves: Position[] = [];
    // Goats move orthogonally and diagonally (as per most common rules for Bagh Chal)
    const directions = [
      [-1, -1], [-1, 0], [-1, 1],
      [0, -1],          [0, 1],
      [1, -1], [1, 0], [1, 1]
    ];
    for (const [dr, dc] of directions) {
      const nr = r + dr;
      const nc = c + dc;
      if (isValidBoardPosition(nr, nc) && board[nr][nc] === null) {
        moves.push([nr, nc]);
      }
    }
    return moves;
  }, [board, phase]);


  const checkWinConditions = useCallback((currentBoard: BoardState, currentTigerPositions: Position[], currentCapturedGoats: number) => {
    if (currentCapturedGoats >= TIGERS_WIN_CAPTURES) {
      setWinner('T');
      setGameMessage(`Tigers win! ${TIGERS_WIN_CAPTURES} goats captured.`);
      return true;
    }

    // Goats win if tigers have no valid moves
    if (phase === 'movement') {
        let allTigersBlocked = true;
        for (const [tr, tc] of currentTigerPositions) {
            if (getPossibleTigerMoves(tr, tc).length > 0) {
                allTigersBlocked = false;
                break;
            }
        }
        if (allTigersBlocked) {
            setWinner('G');
            setGameMessage('Goats win! All tigers are blocked.');
            return true;
        }
    }
    return false;
  }, [phase, getPossibleTigerMoves]);


  const handleSquareClick = (row: number, col: number) => {
    if (winner) return; // Game is over

    const newBoard = board.map(r => [...r]);
    let newTigerPositions = [...tigerPositions];
    let newPlacedGoats = [...placedGoats];
    let newCapturedGoatsCount = capturedGoatsCount;

    if (phase === 'placement') {
      if (currentPlayer === 'goat_placement' && goatsToPlace > 0) {
        if (newBoard[row][col] === null) {
          newBoard[row][col] = 'G';
          setGoatsToPlace(prev => prev - 1);
          newPlacedGoats.push([row, col]);
          setPlacedGoats(newPlacedGoats);
          if (goatsToPlace - 1 === 0) {
            setPhase('movement');
            setCurrentPlayer('tiger_move');
            setGameMessage('All goats placed. Tiger\'s turn to move.');
          } else {
            setGameMessage(`Goat placed. ${goatsToPlace - 1} goats left to place.`);
          }
        } else {
          setGameMessage('Cannot place goat here. Square occupied. Try again.');
        }
      }
    } else if (phase === 'movement') {
      if (selectedPiece) {
        const [startRow, startCol] = selectedPiece;
        const pieceType = newBoard[startRow][startCol];

        if (pieceType === 'T' && currentPlayer === 'tiger_move') {
          const possibleMoves = getPossibleTigerMoves(startRow, startCol);
          if (possibleMoves.some(m => m[0] === row && m[1] === col)) {
            newBoard[startRow][startCol] = null;
            newBoard[row][col] = 'T';
            newTigerPositions = newTigerPositions.filter(p => !(p[0] === startRow && p[1] === startCol));
            newTigerPositions.push([row, col]);
            
            // Capture logic
            const dr = (row - startRow) / 2;
            const dc = (col - startCol) / 2;
            if (Math.abs(row-startRow) === 2 || Math.abs(col-startCol) === 2) { // It's a jump
                const midRow = startRow + dr;
                const midCol = startCol + dc;
                if (newBoard[midRow][midCol] === 'G') {
                    newBoard[midRow][midCol] = null; // Remove captured goat
                    newCapturedGoatsCount++;
                    setCapturedGoatsCount(newCapturedGoatsCount);
                    setGameMessage(`Tiger captured a goat! ${TIGERS_WIN_CAPTURES - newCapturedGoatsCount} more to win.`);
                    newPlacedGoats = newPlacedGoats.filter(p => !(p[0] === midRow && p[1] === midCol));
                    setPlacedGoats(newPlacedGoats);
                }
            } else {
                 setGameMessage('Tiger moved. Goat\'s turn.');
            }

            setTigerPositions(newTigerPositions);
            setSelectedPiece(null);
            if (!checkWinConditions(newBoard, newTigerPositions, newCapturedGoatsCount)) {
                setCurrentPlayer('goat_move');
                setGameMessage('Goat\'s turn. Select a goat to move.');
            }
          } else {
            setGameMessage('Invalid move for Tiger. Try again.');
            setSelectedPiece(null); // Deselect
          }
        } else if (pieceType === 'G' && currentPlayer === 'goat_move') {
            const possibleMoves = getPossibleGoatMoves(startRow, startCol);
            if (possibleMoves.some(m => m[0] === row && m[1] === col)) {
                newBoard[startRow][startCol] = null;
                newBoard[row][col] = 'G';
                newPlacedGoats = newPlacedGoats.filter(p => !(p[0] === startRow && p[1] === startCol));
                newPlacedGoats.push([row,col]);
                setPlacedGoats(newPlacedGoats);
                setSelectedPiece(null);
                if (!checkWinConditions(newBoard, newTigerPositions, newCapturedGoatsCount)) {
                    setCurrentPlayer('tiger_move');
                    setGameMessage('Goat moved. Tiger\'s turn.');
                }
            } else {
                 setGameMessage('Invalid move for Goat. Try again.');
                 setSelectedPiece(null); // Deselect
            }
        } else {
            setSelectedPiece(null); // Clicked on something else, deselect
        }
      } else { // No piece selected
        if (newBoard[row][col] === 'T' && currentPlayer === 'tiger_move') {
          setSelectedPiece([row, col]);
          setGameMessage('Tiger selected. Click an empty square to move or jump.');
        } else if (newBoard[row][col] === 'G' && currentPlayer === 'goat_move') {
          setSelectedPiece([row, col]);
          setGameMessage('Goat selected. Click an adjacent empty square to move.');
        }
      }
    }
    setBoard(newBoard);
    // checkWinConditions is called within move handlers after state updates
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
    if (cell === 'T') classes += "text-red-600 cursor-pointer";
    if (cell === 'G') classes += "text-green-600 cursor-pointer";
    if (cell === null && phase === 'placement' && currentPlayer === 'goat_placement') classes += "cursor-copy";
    if (cell === null && phase === 'movement' && selectedPiece) classes += "cursor-pointer hover:bg-accent/20";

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
          <p className={`text-lg font-medium ${winner === 'T' ? 'text-red-600' : winner === 'G' ? 'text-green-600' : ''}`}>
            {gameMessage || " "}
          </p>
          
          {winner && (
            <p className="text-2xl font-bold">
              🎉 {winner === 'T' ? 'Tigers' : 'Goats'} Win! 🎉
            </p>
          )}
           <Button onClick={resetGame} variant="outline" className="ml-4">
            <RotateCcw className="mr-2 h-4 w-4" /> Reset Game
          </Button>
        </div>
        
        <div className="mt-4 p-4 border rounded-md bg-card text-sm text-muted-foreground">
            <h4 className="font-semibold text-foreground mb-2">How to Play:</h4>
            {phase === 'placement' && (
                <p><strong>Goat Placement:</strong> Click on empty squares to place your {NUM_GOATS_TO_PLACE} goats.</p>
            )}
            {phase === 'movement' && currentPlayer === 'tiger_move' && (
                <p><strong>Tiger's Turn:</strong> Click a Tiger (T) to select it, then click an adjacent empty square to move, or an empty square two spaces away over a goat to capture it.</p>
            )}
             {phase === 'movement' && currentPlayer === 'goat_move' && (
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

    

    