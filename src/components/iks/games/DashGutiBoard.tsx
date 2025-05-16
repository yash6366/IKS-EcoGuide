
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import type { DashGutiCell, DashGutiMove, DashGutiPlayer } from '@/types/iks';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RotateCcw } from 'lucide-react';

const NUM_POINTS = 21;
const INITIAL_PIECES_PER_PLAYER = 10;

// Coordinates based on the Python GUI example, scaled for a 400x350 viewbox (approx)
// Adjusted slightly for better visual appeal in SVG
const DASHGUTI_POINT_COORDS: { [key: number]: { x: number; y: number } } = {
    0: { x: 100, y: 50 }, 1: { x: 180, y: 50 }, 2: { x: 260, y: 50 },
    3: { x: 140, y: 100 }, 4: { x: 220, y: 100 },
    5: { x: 180, y: 150 }, // Center point
    6: { x: 100, y: 250 }, 7: { x: 180, y: 250 }, 8: { x: 260, y: 250 },
    9: { x: 140, y: 200 }, 10: { x: 220, y: 200 },
    11: { x: 60, y: 150 }, 12: { x: 300, y: 150 },
    13: { x: 20, y: 150 }, 14: { x: 340, y: 150 },
    15: { x: 140, y: 20 }, 16: { x: 220, y: 20 },
    17: { x: 140, y: 280 }, 18: { x: 220, y: 280 },
    19: { x: 180, y: 310 }, 20: { x: 180, y: -10 } // Adjusted y for 19 & 20 to be closer to board
};

const DASHGUTI_CONNECTIONS: Record<number, number[]> = {
    0: [1, 3, 15], 1: [0, 2, 3, 4, 5, 16, 20], // Point 1 connects to center 5, point 20 is an extension
    2: [1, 4],
    3: [0, 1, 5, 9], 4: [1, 2, 5, 10],
    5: [1, 3, 4, 6, 7, 8, 9, 10, 11, 12], // Center point connects to many
    6: [5, 7, 9, 17], 7: [5, 6, 8, 9, 10, 18, 19], // Point 7 connects to center 5, point 19 is an extension
    8: [5, 7, 10],
    9: [3, 5, 6, 7], 10: [4, 5, 7, 8],
    11: [5, 13], 12: [5, 14],
    13: [11], 14: [12],
    15: [0], 16: [1],
    17: [6], 18: [7],
    19: [7], 20: [1]
};


const createInitialBoard = (): DashGutiCell[] => {
  const board: DashGutiCell[] = Array(NUM_POINTS).fill(null);
  // Player X (Red) pieces - top/left leaning based on typical representations
  [0, 1, 2, 3, 4, 11, 13, 15, 16, 20].forEach(idx => board[idx] = 'X');
  // Player O (Black) pieces - bottom/right leaning
  [6, 7, 8, 9, 10, 12, 14, 17, 18, 19].forEach(idx => board[idx] = 'O');
  
  board[5] = null; // Center point is empty
  return board;
};

// Polygons for the tan/yellowish hourglass shape based on point coordinates
// These are approximate and define the visual background shapes, not gameplay lines.
const hourglassShapes = [
    // Top main triangle
    `${DASHGUTI_POINT_COORDS[15].x},${DASHGUTI_POINT_COORDS[15].y} ${DASHGUTI_POINT_COORDS[0].x},${DASHGUTI_POINT_COORDS[0].y} ${DASHGUTI_POINT_COORDS[3].x},${DASHGUTI_POINT_COORDS[3].y} ${DASHGUTI_POINT_COORDS[5].x},${DASHGUTI_POINT_COORDS[5].y} ${DASHGUTI_POINT_COORDS[4].x},${DASHGUTI_POINT_COORDS[4].y} ${DASHGUTI_POINT_COORDS[2].x},${DASHGUTI_POINT_COORDS[2].y} ${DASHGUTI_POINT_COORDS[16].x},${DASHGUTI_POINT_COORDS[16].y}`,
    // Bottom main triangle
    `${DASHGUTI_POINT_COORDS[17].x},${DASHGUTI_POINT_COORDS[17].y} ${DASHGUTI_POINT_COORDS[6].x},${DASHGUTI_POINT_COORDS[6].y} ${DASHGUTI_POINT_COORDS[9].x},${DASHGUTI_POINT_COORDS[9].y} ${DASHGUTI_POINT_COORDS[5].x},${DASHGUTI_POINT_COORDS[5].y} ${DASHGUTI_POINT_COORDS[10].x},${DASHGUTI_POINT_COORDS[10].y} ${DASHGUTI_POINT_COORDS[8].x},${DASHGUTI_POINT_COORDS[8].y} ${DASHGUTI_POINT_COORDS[18].x},${DASHGUTI_POINT_COORDS[18].y}`,
    // Left arm
    `${DASHGUTI_POINT_COORDS[13].x},${DASHGUTI_POINT_COORDS[13].y} ${DASHGUTI_POINT_COORDS[11].x},${DASHGUTI_POINT_COORDS[11].y} ${DASHGUTI_POINT_COORDS[5].x},${DASHGUTI_POINT_COORDS[5].y - 15} ${DASHGUTI_POINT_COORDS[5].x},${DASHGUTI_POINT_COORDS[5].y + 15}`, // simplified trapezoid
    // Right arm
    `${DASHGUTI_POINT_COORDS[14].x},${DASHGUTI_POINT_COORDS[14].y} ${DASHGUTI_POINT_COORDS[12].x},${DASHGUTI_POINT_COORDS[12].y} ${DASHGUTI_POINT_COORDS[5].x},${DASHGUTI_POINT_COORDS[5].y - 15} ${DASHGUTI_POINT_COORDS[5].x},${DASHGUTI_POINT_COORDS[5].y + 15}` // simplified trapezoid
];


export function DashGutiBoard() {
  const [board, setBoard] = useState<DashGutiCell[]>(createInitialBoard());
  const [currentPlayer, setCurrentPlayer] = useState<DashGutiPlayer>('X'); // X for Red
  const [selectedPieceIndex, setSelectedPieceIndex] = useState<number | null>(null);
  const [winner, setWinner] = useState<DashGutiPlayer | 'Draw' | null>(null);
  const [gameMessage, setGameMessage] = useState<string>("Red's turn (X). Select a piece.");
  const [isAiEnabled, setIsAiEnabled] = useState(true);
  const [aiPlayer] = useState<DashGutiPlayer>('O'); // O for Black/AI

  const CAPTURES_TO_WIN_SIMPLIFIED = 5; // Simplified for now
  const [captures, setCaptures] = useState<{ X: number, O: number }>({ X: 0, O: 0 });


  const getValidMovesForPoint = useCallback((pointIndex: number, currentBoard: DashGutiCell[], player: DashGutiPlayer): DashGutiMove[] => {
    const moves: DashGutiMove[] = [];
    if (currentBoard[pointIndex] !== player) return moves;

    const opponent: DashGutiPlayer = player === 'X' ? 'O' : 'X';
    const possibleCaptures: DashGutiMove[] = [];

    // Check for capture moves
    DASHGUTI_CONNECTIONS[pointIndex]?.forEach(adj => {
      if (currentBoard[adj] === opponent) {
        DASHGUTI_CONNECTIONS[adj]?.forEach(jumpDest => {
          if (jumpDest !== pointIndex && currentBoard[jumpDest] === null) {
            // Basic check: is jumpDest "in line" with pointIndex and adj?
            const p1 = DASHGUTI_POINT_COORDS[pointIndex];
            const p2 = DASHGUTI_POINT_COORDS[adj];
            const p3 = DASHGUTI_POINT_COORDS[jumpDest];

            // Check if p2 is midpoint of p1 and p3 (approximately for grid)
            // This logic is simplified; true geometric check is more complex for irregular grids.
            // A common way is if vector p1->p2 is same direction as p2->p3
            const dx1 = p2.x - p1.x; const dy1 = p2.y - p1.y;
            const dx2 = p3.x - p2.x; const dy2 = p3.y - p2.y;
            
            if (dx1 === dx2 && dy1 === dy2) { // Straight line jump
                 possibleCaptures.push({ from: pointIndex, to: jumpDest, isCapture: true, capturedPieceIndex: adj });
            }
          }
        });
      }
    });

    if (possibleCaptures.length > 0) {
      return possibleCaptures; // If captures are available, only they are valid
    }

    // Simple adjacent moves (if no captures)
    DASHGUTI_CONNECTIONS[pointIndex]?.forEach(dest => {
      if (currentBoard[dest] === null) {
        moves.push({ from: pointIndex, to: dest, isCapture: false });
      }
    });
    return moves;
  }, []);


  const handlePointClick = (index: number) => {
    if (winner || (isAiEnabled && currentPlayer === aiPlayer)) return;

    const pieceAtPoint = board[index];

    if (selectedPieceIndex !== null) { // A piece is already selected, trying to move it
      const validMoves = getValidMovesForPoint(selectedPieceIndex, board, currentPlayer);
      const move = validMoves.find(m => m.to === index);

      if (move) {
        let newBoard = [...board];
        newBoard[move.to] = newBoard[move.from];
        newBoard[move.from] = null;
        let newCaptures = { ...captures };
        let moveMsg = `${currentPlayer === 'X' ? 'Red' : 'Black'} moved.`;

        if (move.isCapture && move.capturedPieceIndex !== undefined) {
          newBoard[move.capturedPieceIndex] = null;
          newCaptures[currentPlayer]++;
          moveMsg = `${currentPlayer === 'X' ? 'Red' : 'Black'} captured a piece!`;
        }
        
        setBoard(newBoard);
        setCaptures(newCaptures);
        
        // Check for win (simplified for now)
        if (newCaptures[currentPlayer] >= CAPTURES_TO_WIN_SIMPLIFIED) {
          setWinner(currentPlayer);
          setGameMessage(`${currentPlayer === 'X' ? 'Red' : 'Black'} wins by capturing ${CAPTURES_TO_WIN_SIMPLIFIED} pieces!`);
          setSelectedPieceIndex(null);
          return;
        }
        
        // Check for opponent having no pieces left or no moves
        const opponent = currentPlayer === 'X' ? 'O' : 'X';
        const opponentPieces = newBoard.map((p, i) => p === opponent ? i : -1).filter(i => i !== -1);
        if (opponentPieces.length === 0) {
            setWinner(currentPlayer);
            setGameMessage(`${currentPlayer === 'X' ? 'Red' : 'Black'} wins! Opponent has no pieces left.`);
            setSelectedPieceIndex(null);
            return;
        }
        let opponentHasMoves = false;
        for (const oppPos of opponentPieces) {
            if (getValidMovesForPoint(oppPos, newBoard, opponent).length > 0) {
                opponentHasMoves = true;
                break;
            }
        }
        if (!opponentHasMoves) {
            setWinner(currentPlayer);
            setGameMessage(`${currentPlayer === 'X' ? 'Red' : 'Black'} wins! Opponent is blocked.`);
            setSelectedPieceIndex(null);
            return;
        }


        const nextPlayer = currentPlayer === 'X' ? 'O' : 'X';
        setCurrentPlayer(nextPlayer);
        if (!winner) {
          setGameMessage(moveMsg + ` ${nextPlayer === 'X' ? 'Red' : 'Black'}'s turn.`);
        }
      } else {
         setGameMessage(`Invalid move for ${currentPlayer === 'X' ? 'Red' : 'Black'}. Try again or select another piece.`);
      }
      setSelectedPieceIndex(null);
    } else { // No piece selected, try to select one
      if (pieceAtPoint === currentPlayer) {
        setSelectedPieceIndex(index);
        setGameMessage(`${currentPlayer === 'X' ? 'Red' : 'Black'} selected piece at point ${index + 1}. Click a destination.`);
      } else {
        setGameMessage(`${currentPlayer === 'X' ? 'Red' : 'Black'}'s turn. Select one of your pieces.`);
      }
    }
  };

  const makeAiMove = useCallback(() => {
    if (winner || currentPlayer !== aiPlayer) return;
    setGameMessage(`AI (${aiPlayer === 'X' ? 'Red' : 'Black'}) is thinking...`);

    let allMyPiecesMoves: DashGutiMove[] = [];
    for (let i = 0; i < NUM_POINTS; i++) {
        if (board[i] === aiPlayer) { // AI is current player
            allMyPiecesMoves.push(...getValidMovesForPoint(i, board, aiPlayer));
        }
    }
    
    const captureMoves = allMyPiecesMoves.filter(m => m.isCapture);
    const chosenMove = captureMoves.length > 0 ? captureMoves[Math.floor(Math.random() * captureMoves.length)] : 
                       allMyPiecesMoves.length > 0 ? allMyPiecesMoves[Math.floor(Math.random() * allMyPiecesMoves.length)] : null;

    setTimeout(() => {
      if (chosenMove) {
        let newBoard = [...board];
        newBoard[chosenMove.to] = newBoard[chosenMove.from];
        newBoard[chosenMove.from] = null;
        let newCaptures = { ...captures };
        let moveMsg = `AI (${aiPlayer === 'X' ? 'Red' : 'Black'}) moved.`;

        if (chosenMove.isCapture && chosenMove.capturedPieceIndex !== undefined) {
          newBoard[chosenMove.capturedPieceIndex] = null;
          newCaptures[aiPlayer as 'X' | 'O']++;
          moveMsg = `AI (${aiPlayer === 'X' ? 'Red' : 'Black'}) captured piece!`;
        }
        setBoard(newBoard);
        setCaptures(newCaptures);

        if (newCaptures[aiPlayer as 'X' | 'O'] >= CAPTURES_TO_WIN_SIMPLIFIED) {
            setWinner(aiPlayer);
            setGameMessage(`AI (${aiPlayer === 'X' ? 'Red' : 'Black'}) wins by capturing ${CAPTURES_TO_WIN_SIMPLIFIED} pieces!`);
            return;
        }

        const humanPlayer = aiPlayer === 'X' ? 'O' : 'X';
        const humanPieces = newBoard.map((p, i) => p === humanPlayer ? i : -1).filter(i => i !== -1);
        if (humanPieces.length === 0) {
             setWinner(aiPlayer);
             setGameMessage(`AI (${aiPlayer === 'X' ? 'Red' : 'Black'}) wins! Opponent has no pieces left.`);
             return;
        }
        let humanHasMoves = false;
        for (const humanPos of humanPieces) {
            if (getValidMovesForPoint(humanPos, newBoard, humanPlayer).length > 0) {
                humanHasMoves = true;
                break;
            }
        }
        if (!humanHasMoves) {
             setWinner(aiPlayer);
             setGameMessage(`AI (${aiPlayer === 'X' ? 'Red' : 'Black'}) wins! Opponent is blocked.`);
             return;
        }

        setCurrentPlayer(humanPlayer);
        setGameMessage(moveMsg + ` ${humanPlayer === 'X' ? 'Red' : 'Black'}'s turn.`);

      } else {
        const humanPlayer = aiPlayer === 'X' ? 'O' : 'X';
        setWinner(humanPlayer); 
        setGameMessage(`AI (${aiPlayer === 'X' ? 'Red' : 'Black'}) has no moves. ${humanPlayer === 'X' ? 'Red' : 'Black'} wins!`);
      }
    }, 700);
  }, [board, currentPlayer, winner, getValidMovesForPoint, captures, aiPlayer]);

  useEffect(() => {
    if (isAiEnabled && currentPlayer === aiPlayer && !winner) {
      makeAiMove();
    }
  }, [currentPlayer, isAiEnabled, winner, makeAiMove]);

  const resetGame = () => {
    setBoard(createInitialBoard());
    setCurrentPlayer('X');
    setSelectedPieceIndex(null);
    setWinner(null);
    setGameMessage("Red's turn (X). Select a piece.");
    setCaptures({ X: 0, O: 0 });
  };
  
  const pointRadius = 10;
  const pieceRadius = 8;
  const svgViewBox = "0 0 360 330"; // Adjusted to match coordinate space + padding

  return (
    <Card className="mt-8 shadow-lg w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-primary">Interactive Dash Guti</CardTitle>
        <CardDescription>
          Traditional Indian game. Red (X) vs Black (O). Goal: Capture all opponent pieces or block them.
        </CardDescription>
         <div className="text-sm">
            Red Captures: {captures.X} | Black Captures: {captures.O}
        </div>
      </CardHeader>
      <CardContent>
        <svg viewBox={svgViewBox} className="w-full h-auto rounded-md border border-muted-foreground shadow-inner bg-secondary/10">
            {/* Green Background */}
            <rect width="100%" height="100%" fill="hsl(var(--primary) / 0.7)" />

            {/* Decorative Border */}
            <rect x="5" y="5" width="calc(100% - 10px)" height="calc(100% - 10px)" fill="none" stroke="hsl(var(--border))" strokeWidth="3" rx="5"/>
            
            {/* Tan Hourglass Shapes */}
            {hourglassShapes.map((points, idx) => (
                <polygon key={`shape-${idx}`} points={points} fill="hsl(var(--secondary))" stroke="hsl(var(--secondary)-foreground / 0.5)" strokeWidth="1"/>
            ))}

            {/* Connection Lines */}
            {Object.entries(DASHGUTI_CONNECTIONS).map(([fromIndexStr, toIndices]) => {
                const fromIndex = parseInt(fromIndexStr);
                const fromCoord = DASHGUTI_POINT_COORDS[fromIndex];
                return toIndices.map(toIndex => {
                    if (toIndex > fromIndex) { // Draw each line once
                        const toCoord = DASHGUTI_POINT_COORDS[toIndex];
                        return (
                            <line
                                key={`line-${fromIndex}-${toIndex}`}
                                x1={fromCoord.x} y1={fromCoord.y}
                                x2={toCoord.x} y2={toCoord.y}
                                stroke="hsl(var(--background))" strokeWidth="1.5" opacity="0.7"
                            />
                        );
                    }
                    return null;
                });
            })}

            {/* Intersection Points & Pieces */}
            {Object.entries(DASHGUTI_POINT_COORDS).map(([idxStr, coord]) => {
                const idx = parseInt(idxStr);
                const piece = board[idx];
                const isSelected = selectedPieceIndex === idx;
                
                // Determine valid moves for highlighting (if a piece is selected)
                let isValidDest = false;
                if (selectedPieceIndex !== null) {
                    const moves = getValidMovesForPoint(selectedPieceIndex, board, currentPlayer);
                    isValidDest = moves.some(m => m.to === idx);
                }

                return (
                    <g key={`point-group-${idx}`} onClick={() => handlePointClick(idx)} className="cursor-pointer group">
                        {/* Clickable area, slightly larger than the point */}
                        <circle cx={coord.x} cy={coord.y} r={pointRadius + 4} fill="transparent" />
                        
                        {/* Visual for the point */}
                        <circle 
                            cx={coord.x} cy={coord.y} r={pointRadius} 
                            fill={isValidDest ? "hsl(var(--accent) / 0.5)" : "hsl(var(--background))"} 
                            stroke={isSelected ? "hsl(var(--accent))" : "hsl(var(--muted-foreground) / 0.7)"} 
                            strokeWidth={isSelected ? 2.5 : 1.5}
                            className="transition-all duration-150 group-hover:opacity-80"
                        />
                        
                        {piece && (
                            <circle
                                cx={coord.x} cy={coord.y} r={pieceRadius}
                                fill={piece === 'X' ? 'hsl(var(--destructive))' : 'hsl(var(--foreground))'} // Red for X, Dark for O
                                stroke="hsl(var(--background))" strokeWidth="1.5"
                                className="pointer-events-none"
                            />
                        )}
                    </g>
                );
            })}
        </svg>

        <div className="mt-6 text-center space-y-3">
           <p className={`text-md font-medium min-h-[2.5em] p-2 rounded-md ${winner ? (winner === 'Draw' ? 'bg-yellow-500/20 text-yellow-700' : (winner === 'X' ? 'bg-green-500/20 text-green-700' : 'bg-red-500/20 text-red-700')) : 'bg-secondary text-secondary-foreground'}`}>
            {gameMessage || " "}
          </p>
          {winner && (
            <p className="text-2xl font-bold">
              🎉 {winner === 'Draw' ? "It's a Draw!" : `${winner === 'X' ? 'Red' : 'Black'} Wins!`} 🎉
            </p>
          )}
          <div className="flex items-center justify-center gap-4">
            <Button onClick={resetGame} variant="outline">
              <RotateCcw className="mr-2 h-4 w-4" /> Reset Game
            </Button>
            <label htmlFor="aiToggleDashGuti" className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
              <input type="checkbox" id="aiToggleDashGuti" checked={isAiEnabled} onChange={() => setIsAiEnabled(!isAiEnabled)} className="form-checkbox h-4 w-4 text-primary focus:ring-primary border-muted-foreground rounded"/>
              AI for Black (O)
            </label>
          </div>
        </div>
        <div className="mt-4 p-4 border rounded-md bg-card text-sm text-muted-foreground">
            <h4 className="font-semibold text-foreground mb-2">How to Play (Dash Guti):</h4>
            <ul className="list-disc list-inside ml-4 space-y-1">
                <li>Red (X) plays first. Click your piece, then click an empty connected point to move.</li>
                <li>To capture, jump over an opponent's piece to an empty point immediately beyond it along a marked line.</li>
                <li>If a capture is available, you must take it. Chaining multiple captures in one turn is possible.</li>
                <li>Win by capturing all opponent pieces or by blocking all their moves.</li>
            </ul>
        </div>
      </CardContent>
    </Card>
  );
}

