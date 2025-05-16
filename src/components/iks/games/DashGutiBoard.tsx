
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import type { DashGutiBoard, DashGutiPlayer, DashGutiCell, DashGutiMove } from '@/types/iks';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RotateCcw, AlertTriangle } from 'lucide-react';

const NUM_POINTS = 21;
const INITIAL_PIECES_PER_PLAYER = 10;
const CAPTURES_TO_WIN = 5; // Simplified win condition for now

// Connections based on typical Dash Guti board (adjust if layout is different)
const CONNECTIONS: Record<number, number[]> = {
    0: [1, 5], 1: [0, 2, 6], 2: [1, 3, 7], 3: [2, 4, 8], 4: [3, 9],
    5: [0, 6, 10], 6: [1, 5, 7, 11], 7: [2, 6, 8, 12], 8: [3, 7, 9, 13], 9: [4, 8, 14],
    10: [5, 11, 15], 11: [6, 10, 12, 16], 12: [7, 11, 13, 17], 13: [8, 12, 14, 18], 14: [9, 13, 19],
    15: [10, 16], 16: [11, 15, 17], 17: [12, 16, 18], 18: [13, 17, 19], 19: [14, 18],
    20: [6, 7, 8, 11, 12, 13, 16, 17, 18] // Central point: connects to many, often unique rules. For now, standard adj.
};

// Visual layout of points (index corresponds to point number 0-20)
// This is a simplified grid layout for demonstration and can be improved.
const POINT_POSITIONS = [
  { r: 0, c: 0 }, { r: 0, c: 1 }, { r: 0, c: 2 }, { r: 0, c: 3 }, { r: 0, c: 4 }, // 0-4
  { r: 1, c: 0 }, { r: 1, c: 1 }, { r: 1, c: 2 }, { r: 1, c: 3 }, { r: 1, c: 4 }, // 5-9
  { r: 2, c: 0 }, { r: 2, c: 1 }, { r: 2, c: 2 }, { r: 2, c: 3 }, { r: 2, c: 4 }, // 10-14
  { r: 3, c: 0 }, { r: 3, c: 1 }, { r: 3, c: 2 }, { r: 3, c: 3 }, { r: 3, c: 4 }, // 15-19
  { r: 1.5, c: 2 } // 20 (Central point, visually offset)
];

const createInitialBoard = (): DashGutiBoard => {
  const board: DashGutiBoard = Array(NUM_POINTS).fill(null);
  for (let i = 0; i < INITIAL_PIECES_PER_PLAYER; i++) {
    board[i] = 'X'; // Player X
    board[NUM_POINTS - 1 - i] = 'O'; // Player O
  }
  // Center point (20) is typically empty or has special rules.
  // For simplicity, we ensure it's empty if players would overlap.
  if (INITIAL_PIECES_PER_PLAYER * 2 >= NUM_POINTS) {
      board[Math.floor(NUM_POINTS/2)] = null; // ensure center is empty if board is full
  }
  return board;
};

export function DashGutiBoard() {
  const [board, setBoard] = useState<DashGutiBoard>(createInitialBoard());
  const [currentPlayer, setCurrentPlayer] = useState<DashGutiPlayer>('X');
  const [selectedPieceIndex, setSelectedPieceIndex] = useState<number | null>(null);
  const [winner, setWinner] = useState<DashGutiPlayer | 'Draw' | null>(null);
  const [gameMessage, setGameMessage] = useState<string>("Player X's turn. Select a piece.");
  const [isAiEnabled, setIsAiEnabled] = useState(true);
  const [captures, setCaptures] = useState<{ X: number, O: number }>({ X: 0, O: 0 });

  const getValidMovesForPoint = useCallback((pointIndex: number, currentBoard: DashGutiBoard, player: DashGutiPlayer): DashGutiMove[] => {
    const moves: DashGutiMove[] = [];
    if (currentBoard[pointIndex] !== player) return moves;

    const opponent: DashGutiPlayer = player === 'X' ? 'O' : 'X';

    // Simple adjacent moves
    CONNECTIONS[pointIndex]?.forEach(dest => {
      if (currentBoard[dest] === null) {
        moves.push({ from: pointIndex, to: dest, isCapture: false });
      }
    });

    // Capture moves
    CONNECTIONS[pointIndex]?.forEach(adj => {
      if (currentBoard[adj] === opponent) {
        // Try to find a jump point
        const jumpTo = CONNECTIONS[adj]?.find(jumpDest => {
            // Check if jumpDest is in a "straight line" from pointIndex through adj
            // This is a simplified check for Dash Guti jumps. Real geometry is more complex.
            const dx1 = POINT_POSITIONS[adj].c - POINT_POSITIONS[pointIndex].c;
            const dy1 = POINT_POSITIONS[adj].r - POINT_POSITIONS[pointIndex].r;
            const dx2 = POINT_POSITIONS[jumpDest].c - POINT_POSITIONS[adj].c;
            const dy2 = POINT_POSITIONS[jumpDest].r - POINT_POSITIONS[adj].r;
            
            // Check if the jump is in the same direction and same "distance" (simplified)
            return dx1 === dx2 && dy1 === dy2 && currentBoard[jumpDest] === null;
        });

        if (jumpTo !== undefined) {
            moves.push({ from: pointIndex, to: jumpTo, isCapture: true, capturedPieceIndex: adj });
        }
      }
    });
    return moves;
  }, []);


  const handlePointClick = (index: number) => {
    if (winner || (isAiEnabled && currentPlayer === 'O')) return;

    const pieceAtPoint = board[index];

    if (selectedPieceIndex !== null) {
      const validMoves = getValidMovesForPoint(selectedPieceIndex, board, currentPlayer);
      const move = validMoves.find(m => m.to === index);

      if (move) {
        let newBoard = [...board];
        newBoard[move.to] = newBoard[move.from];
        newBoard[move.from] = null;
        let newCaptures = { ...captures };

        if (move.isCapture && move.capturedPieceIndex !== undefined) {
          newBoard[move.capturedPieceIndex] = null;
          newCaptures[currentPlayer]++;
          setGameMessage(`Player ${currentPlayer} captured a piece!`);
        } else {
          setGameMessage(`Player ${currentPlayer} moved.`);
        }
        
        setBoard(newBoard);
        setCaptures(newCaptures);

        // Check for win
        if (newCaptures[currentPlayer] >= CAPTURES_TO_WIN) {
          setWinner(currentPlayer);
          setGameMessage(`Player ${currentPlayer} wins by capturing ${CAPTURES_TO_WIN} pieces!`);
          setSelectedPieceIndex(null);
          return;
        }
        
        // TODO: Implement compulsory multi-capture chaining here
        // For now, just switch turn

        const nextPlayer = currentPlayer === 'X' ? 'O' : 'X';
        setCurrentPlayer(nextPlayer);
        if (!winner) {
          setGameMessage(prev => prev + ` Player ${nextPlayer}'s turn.`);
        }

      } else {
         setGameMessage(`Invalid move for Player ${currentPlayer}. Try again or select another piece.`);
      }
      setSelectedPieceIndex(null);
    } else {
      if (pieceAtPoint === currentPlayer) {
        setSelectedPieceIndex(index);
        setGameMessage(`Player ${currentPlayer} selected piece at point ${index + 1}. Click a destination.`);
      } else {
        setGameMessage(`Player ${currentPlayer}'s turn. Select one of your pieces.`);
      }
    }
  };

  const makeAiMove = useCallback(() => {
    if (winner || currentPlayer !== 'O') return;
    setGameMessage("AI (Player O) is thinking...");

    let allMyPiecesMoves: DashGutiMove[] = [];
    for (let i = 0; i < NUM_POINTS; i++) {
        if (board[i] === 'O') {
            allMyPiecesMoves.push(...getValidMovesForPoint(i, board, 'O'));
        }
    }
    
    // Prioritize captures
    const captureMoves = allMyPiecesMoves.filter(m => m.isCapture);
    const chosenMove = captureMoves.length > 0 ? captureMoves[Math.floor(Math.random() * captureMoves.length)] : 
                       allMyPiecesMoves.length > 0 ? allMyPiecesMoves[Math.floor(Math.random() * allMyPiecesMoves.length)] : null;


    setTimeout(() => {
      if (chosenMove) {
        let newBoard = [...board];
        newBoard[chosenMove.to] = newBoard[chosenMove.from];
        newBoard[chosenMove.from] = null;
        let newCaptures = { ...captures };
        let moveMsg = `AI (Player O) moved from ${chosenMove.from + 1} to ${chosenMove.to + 1}.`;

        if (chosenMove.isCapture && chosenMove.capturedPieceIndex !== undefined) {
          newBoard[chosenMove.capturedPieceIndex] = null;
          newCaptures.O++;
          moveMsg = `AI (Player O) captured piece at ${chosenMove.capturedPieceIndex + 1}! Moved from ${chosenMove.from + 1} to ${chosenMove.to + 1}.`;
        }
        setBoard(newBoard);
        setCaptures(newCaptures);

        if (newCaptures.O >= CAPTURES_TO_WIN) {
            setWinner('O');
            setGameMessage(`AI (Player O) wins by capturing ${CAPTURES_TO_WIN} pieces!`);
            return;
        }
        // TODO: AI multi-capture chaining

        setCurrentPlayer('X');
        setGameMessage(moveMsg + ` Player X's turn.`);

      } else {
        setWinner('X'); // AI has no moves, Player X wins
        setGameMessage("AI (Player O) has no moves. Player X wins!");
      }
    }, 700);
  }, [board, currentPlayer, winner, getValidMovesForPoint, captures]);

  useEffect(() => {
    if (isAiEnabled && currentPlayer === 'O' && !winner) {
      makeAiMove();
    }
  }, [currentPlayer, isAiEnabled, winner, makeAiMove]);

  const resetGame = () => {
    setBoard(createInitialBoard());
    setCurrentPlayer('X');
    setSelectedPieceIndex(null);
    setWinner(null);
    setGameMessage("Player X's turn. Select a piece.");
    setCaptures({ X: 0, O: 0 });
  };

  // Simple grid for point rendering
  const boardGrid: (DashGutiCell | 'point' | null)[][] = Array(4).fill(null).map(() => Array(5).fill(null));
  POINT_POSITIONS.forEach((pos, index) => {
      if (pos.r < 4 && pos.c < 5) { // Ensure it fits in a 4x5 grid structure for display
        boardGrid[Math.floor(pos.r)][Math.floor(pos.c)] = board[index] || 'point'; // 'point' for empty clickable
      }
  });
  // Manually place center point if it's different (index 20)
  const centerPos = POINT_POSITIONS[20];
  // This simple grid doesn't fully represent the Dash Guti connections visually.
  // It's a functional layout for clicking points.

  return (
    <Card className="mt-8 shadow-lg w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-primary">Interactive Dash Guti</CardTitle>
        <CardDescription>
          Traditional Indian game. Player X vs Player O (AI). Goal: Capture {CAPTURES_TO_WIN} opponent pieces.
        </CardDescription>
         <div className="text-sm">
            Player X Captures: {captures.X} | Player O Captures: {captures.O}
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-5 gap-2 border border-muted-foreground shadow-md p-2 aspect-[5/4] mx-auto bg-secondary/10 rounded" style={{width: 'min(90vw, 300px)'}}>
          {/* Render a 5x4 grid for the 20 outer points + 1 center point visually */}
          {POINT_POSITIONS.map((pos, index) => (
            <div
                key={`point-${index}`}
                onClick={() => handlePointClick(index)}
                className={`
                    flex items-center justify-center rounded-full cursor-pointer
                    w-10 h-10 sm:w-12 sm:h-12 border-2
                    ${selectedPieceIndex === index ? 'border-accent ring-2 ring-accent' : 'border-muted-foreground hover:border-primary'}
                    ${board[index] === 'X' ? 'bg-blue-500 text-white' : board[index] === 'O' ? 'bg-red-500 text-white' : 'bg-background hover:bg-primary/10'}
                `}
                style={{
                    // Crude positioning for a visual representation, not true board structure
                    gridRowStart: Math.floor(pos.r) + 1,
                    gridColumnStart: Math.floor(pos.c) + 1,
                    // Make center point distinct if possible (index 20)
                    transform: index === 20 ? 'scale(0.9)' : 'none', 
                }}
                title={`Point ${index + 1}`}
            >
                <span className="text-lg font-bold">{board[index]}</span>
                {board[index] === null && <span className="text-xs text-muted-foreground">{index + 1}</span>}
            </div>
          ))}
        </div>

        <div className="mt-6 text-center space-y-3">
           <p className={`text-md font-medium min-h-[2.5em] p-2 rounded-md ${winner ? (winner === 'Draw' ? 'bg-yellow-500/20 text-yellow-700' : winner === 'X' ? 'bg-green-500/20 text-green-700' : 'bg-red-500/20 text-red-700') : 'bg-secondary text-secondary-foreground'}`}>
            {gameMessage || " "}
          </p>
          {winner && (
            <p className="text-2xl font-bold">
              🎉 {winner === 'Draw' ? "It's a Draw!" : `Player ${winner} Wins!`} 🎉
            </p>
          )}
          <div className="flex items-center justify-center gap-4">
            <Button onClick={resetGame} variant="outline">
              <RotateCcw className="mr-2 h-4 w-4" /> Reset Game
            </Button>
            <label htmlFor="aiToggleDashGuti" className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
              <input type="checkbox" id="aiToggleDashGuti" checked={isAiEnabled} onChange={() => setIsAiEnabled(!isAiEnabled)} className="form-checkbox h-4 w-4 text-primary focus:ring-primary border-muted-foreground rounded"/>
              AI for Player O
            </label>
          </div>
        </div>
        <div className="mt-4 p-4 border rounded-md bg-card text-sm text-muted-foreground">
            <h4 className="font-semibold text-foreground mb-2">How to Play (Simplified):</h4>
            <ul className="list-disc list-inside ml-4 space-y-1">
                <li>Player X starts. Click your piece, then click an empty connected point to move.</li>
                <li>To capture, jump over an opponent's piece to an empty point immediately beyond it along a line.</li>
                <li>Compulsory capture and chaining are part of the full game (simplified here).</li>
                <li>Win by capturing {CAPTURES_TO_WIN} opponent pieces.</li>
                <li>The board visual is a simplified representation. Actual Dash Guti boards have specific line connections.</li>
            </ul>
        </div>
      </CardContent>
    </Card>
  );
}
