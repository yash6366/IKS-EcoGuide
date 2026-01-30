
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import type { DashGutiCell, DashGutiMove, DashGutiPlayer } from '@/types/iks';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RotateCcw } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext'; // Import useLanguage

const NUM_POINTS = 21;

// Coordinates for visual representation
const DASHGUTI_POINT_POSITIONS: { [key: number]: { x: number; y: number } } = {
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

// Connections based on the Python example for game logic
const DASHGUTI_CONNECTIONS: Record<number, number[]> = {
    0: [1, 3, 15], 1: [0, 2, 3, 4, 5, 16, 20], 2: [1, 4],
    3: [0, 1, 5, 9], 4: [1, 2, 5, 10],
    5: [1, 3, 4, 6, 7, 8, 9, 10, 11, 12],
    6: [5, 7, 9, 17], 7: [5, 6, 8, 9, 10, 18, 19], 8: [5, 7, 10],
    9: [3, 5, 6, 7], 10: [4, 5, 7, 8],
    11: [5, 13], 12: [5, 14],
    13: [11], 14: [12], 15: [0], 16: [1],
    17: [6], 18: [7], 19: [7], 20: [1]
};

const createInitialBoard = (): DashGutiCell[] => {
  const board: DashGutiCell[] = Array(NUM_POINTS).fill(null);
  // Player X (Red) pieces - Traditionally top/left or as defined
  [0, 1, 2, 3, 4, 15, 16, 11, 13, 20].forEach(idx => board[idx] = 'X'); // 'X' for Red
  // Player O (Black) pieces - Traditionally bottom/right or as defined
  [6, 7, 8, 9, 10, 17, 18, 12, 14, 19].forEach(idx => board[idx] = 'O'); // 'O' for Black
  board[5] = null; // Center point is empty
  return board;
};

const hourglassShapes = [
    `${DASHGUTI_POINT_POSITIONS[15].x},${DASHGUTI_POINT_POSITIONS[15].y} ${DASHGUTI_POINT_POSITIONS[0].x},${DASHGUTI_POINT_POSITIONS[0].y} ${DASHGUTI_POINT_POSITIONS[3].x},${DASHGUTI_POINT_POSITIONS[3].y} ${DASHGUTI_POINT_POSITIONS[5].x},${DASHGUTI_POINT_POSITIONS[5].y} ${DASHGUTI_POINT_POSITIONS[4].x},${DASHGUTI_POINT_POSITIONS[4].y} ${DASHGUTI_POINT_POSITIONS[2].x},${DASHGUTI_POINT_POSITIONS[2].y} ${DASHGUTI_POINT_POSITIONS[16].x},${DASHGUTI_POINT_POSITIONS[16].y}`,
    `${DASHGUTI_POINT_POSITIONS[17].x},${DASHGUTI_POINT_POSITIONS[17].y} ${DASHGUTI_POINT_POSITIONS[6].x},${DASHGUTI_POINT_POSITIONS[6].y} ${DASHGUTI_POINT_POSITIONS[9].x},${DASHGUTI_POINT_POSITIONS[9].y} ${DASHGUTI_POINT_POSITIONS[5].x},${DASHGUTI_POINT_POSITIONS[5].y} ${DASHGUTI_POINT_POSITIONS[10].x},${DASHGUTI_POINT_POSITIONS[10].y} ${DASHGUTI_POINT_POSITIONS[8].x},${DASHGUTI_POINT_POSITIONS[8].y} ${DASHGUTI_POINT_POSITIONS[18].x},${DASHGUTI_POINT_POSITIONS[18].y}`,
    `${DASHGUTI_POINT_POSITIONS[13].x},${DASHGUTI_POINT_POSITIONS[13].y} ${DASHGUTI_POINT_POSITIONS[11].x},${DASHGUTI_POINT_POSITIONS[11].y} ${DASHGUTI_POINT_POSITIONS[5].x},${DASHGUTI_POINT_POSITIONS[5].y - 15} ${DASHGUTI_POINT_POSITIONS[5].x},${DASHGUTI_POINT_POSITIONS[5].y + 15}`,
    `${DASHGUTI_POINT_POSITIONS[14].x},${DASHGUTI_POINT_POSITIONS[14].y} ${DASHGUTI_POINT_POSITIONS[12].x},${DASHGUTI_POINT_POSITIONS[12].y} ${DASHGUTI_POINT_POSITIONS[5].x},${DASHGUTI_POINT_POSITIONS[5].y - 15} ${DASHGUTI_POINT_POSITIONS[5].x},${DASHGUTI_POINT_POSITIONS[5].y + 15}`
];


export function DashGutiBoard() {
  const [board, setBoard] = useState<DashGutiCell[]>(createInitialBoard());
  const [currentPlayer, setCurrentPlayer] = useState<DashGutiPlayer>('X'); // X for Red
  const [selectedPieceIndex, setSelectedPieceIndex] = useState<number | null>(null);
  const [winner, setWinner] = useState<DashGutiPlayer | 'Draw' | null>(null);
  const [gameMessage, setGameMessage] = useState<string>('');
  const [isAiEnabled, setIsAiEnabled] = useState(true);
  const aiPlayer: DashGutiPlayer = 'O'; // O for Black/AI
  const { t } = useLanguage(); // Use language context

  useEffect(() => {
    setGameMessage(t('dashGutiInitialMessage_redTurn') || "Red's turn (X). Select a piece.");
  }, [t]);

  const getCaptureMoves = useCallback((pointIndex: number, currentBoard: DashGutiCell[], player: DashGutiPlayer): DashGutiMove[] => {
    const captures: DashGutiMove[] = [];
    const opponent: DashGutiPlayer = player === 'X' ? 'O' : 'X';

    DASHGUTI_CONNECTIONS[pointIndex]?.forEach(adj => {
      if (currentBoard[adj] === opponent) {
        DASHGUTI_CONNECTIONS[adj]?.forEach(jumpDest => {
          if (jumpDest !== pointIndex && currentBoard[jumpDest] === null) {
            // Check if adj is between pointIndex and jumpDest along a line
            const p1 = DASHGUTI_POINT_POSITIONS[pointIndex];
            const p2 = DASHGUTI_POINT_POSITIONS[adj];
            const p3 = DASHGUTI_POINT_POSITIONS[jumpDest];
            const isCollinearAndMidpoint = (p1.x === p2.x && p2.x === p3.x && Math.abs(p3.y - p1.y) === 2 * Math.abs(p2.y - p1.y)) ||
                                        (p1.y === p2.y && p2.y === p3.y && Math.abs(p3.x - p1.x) === 2 * Math.abs(p2.x - p1.x)) ||
                                        (Math.abs(p3.x - p1.x) === 2 * Math.abs(p2.x - p1.x) && Math.abs(p3.y - p1.y) === 2 * Math.abs(p2.y - p1.y) && (p2.x-p1.x) === (p3.x-p2.x) && (p2.y-p1.y) === (p3.y-p2.y) );

            if (isCollinearAndMidpoint) {
              captures.push({ from: pointIndex, to: jumpDest, isCapture: true, capturedPieceIndex: adj });
            }
          }
        });
      }
    });
    return captures;
  }, []);
  
  const getValidMovesForPoint = useCallback((pointIndex: number, currentBoard: DashGutiCell[], player: DashGutiPlayer): DashGutiMove[] => {
    // If a capture is available for ANY piece, only captures are valid moves for the whole turn.
    let anyCapturePossible = false;
    for (let i = 0; i < currentBoard.length; i++) {
        if (currentBoard[i] === player) {
            if (getCaptureMoves(i, currentBoard, player).length > 0) {
                anyCapturePossible = true;
                break;
            }
        }
    }

    const captureMoves = getCaptureMoves(pointIndex, currentBoard, player);
    if (anyCapturePossible) {
        return captureMoves; // Only return captures if any capture is possible on the board
    }

    // If no captures are possible for any piece, return simple moves for the selected piece
    const simpleMoves: DashGutiMove[] = [];
    DASHGUTI_CONNECTIONS[pointIndex]?.forEach(dest => {
      if (currentBoard[dest] === null) {
        simpleMoves.push({ from: pointIndex, to: dest, isCapture: false });
      }
    });
    return simpleMoves;
  }, [getCaptureMoves]);

  const handlePointClick = (index: number) => {
    if (winner || (isAiEnabled && currentPlayer === aiPlayer)) return;
    const pieceAtPoint = board[index];

    if (selectedPieceIndex !== null) {
      const validMoves = getValidMovesForPoint(selectedPieceIndex, board, currentPlayer);
      const move = validMoves.find(m => m.to === index);

      if (move) {
        let newBoard = [...board];
        newBoard[move.to] = newBoard[move.from];
        newBoard[move.from] = null;
        let moveMsg = "";

        if (move.isCapture && move.capturedPieceIndex !== undefined) {
          newBoard[move.capturedPieceIndex] = null;
          moveMsg = t('dashGutiPlayerCaptured', { player: currentPlayer === 'X' ? (t('redPlayerLabel')||'Red') : (t('blackPlayerLabel')||'Black') });
          
          const furtherCaptures = getCaptureMoves(move.to, newBoard, currentPlayer);
          if (furtherCaptures.length > 0) {
              setBoard(newBoard);
              setSelectedPieceIndex(move.to);
              setGameMessage(t('dashGutiMultiCapture', {player: currentPlayer}) || "Another capture is available! You must take it.");
              return; // Do not switch player
          }

        } else {
            moveMsg = t('dashGutiPlayerMoved', { player: currentPlayer === 'X' ? (t('redPlayerLabel')||'Red') : (t('blackPlayerLabel')||'Black') });
        }
        setBoard(newBoard);
        setSelectedPieceIndex(null);
        
        const opponent = currentPlayer === 'X' ? 'O' : 'X';
        const opponentPieces = newBoard.filter(p => p === opponent);
        if (opponentPieces.length === 0) {
            setWinner(currentPlayer);
            setGameMessage(t('dashGutiWin_noOpponentPieces', { player: currentPlayer === 'X' ? (t('redPlayerLabel')||'Red') : (t('blackPlayerLabel')||'Black') }));
            return;
        }
        let opponentHasMoves = false;
        for (let i = 0; i < NUM_POINTS; i++) {
            if (newBoard[i] === opponent && getValidMovesForPoint(i, newBoard, opponent).length > 0) {
                opponentHasMoves = true; break;
            }
        }
        if (!opponentHasMoves) {
            setWinner(currentPlayer);
            setGameMessage(t('dashGutiWin_opponentBlocked', { player: currentPlayer === 'X' ? (t('redPlayerLabel')||'Red') : (t('blackPlayerLabel')||'Black') }));
            return;
        }

        const nextPlayer = currentPlayer === 'X' ? 'O' : 'X';
        setCurrentPlayer(nextPlayer);
        if (!winner) {
          setGameMessage(moveMsg + ` ${t('dashGutiPlayerTurn', { player: nextPlayer === 'X' ? (t('redPlayerLabel')||'Red') : (t('blackPlayerLabel')||'Black') })}`);
        }
      } else {
         setGameMessage(t('dashGutiInvalidMove', { player: currentPlayer === 'X' ? (t('redPlayerLabel')||'Red') : (t('blackPlayerLabel')||'Black') }));
         setSelectedPieceIndex(null);
      }
      
    } else {
      if (pieceAtPoint === currentPlayer) {
        setSelectedPieceIndex(index);
        setGameMessage(t('dashGutiPieceSelected', { player: currentPlayer === 'X' ? (t('redPlayerLabel')||'Red') : (t('blackPlayerLabel')||'Black'), point: index + 1 }));
      } else {
        setGameMessage(t('dashGutiSelectYourPiece', { player: currentPlayer === 'X' ? (t('redPlayerLabel')||'Red') : (t('blackPlayerLabel')||'Black') }));
      }
    }
  };

  const makeAiMove = useCallback(() => {
    if (winner || currentPlayer !== aiPlayer) return;
    setGameMessage(t('dashGutiAiThinking', { player: aiPlayer === 'X' ? (t('redPlayerLabel')||'Red') : (t('blackPlayerLabel')||'Black') }));

    let allMyPiecesMoves: DashGutiMove[] = [];
    for (let i = 0; i < NUM_POINTS; i++) {
        if (board[i] === aiPlayer) {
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
        let moveMsg = t('dashGutiAiMoved', { player: aiPlayer === 'X' ? (t('redPlayerLabel')||'Red') : (t('blackPlayerLabel')||'Black') });
        let shouldSwitchPlayer = true;

        if (chosenMove.isCapture && chosenMove.capturedPieceIndex !== undefined) {
          newBoard[chosenMove.capturedPieceIndex] = null;
          moveMsg = t('dashGutiAiCaptured', { player: aiPlayer === 'X' ? (t('redPlayerLabel')||'Red') : (t('blackPlayerLabel')||'Black') });

          const furtherCaptures = getCaptureMoves(chosenMove.to, newBoard, aiPlayer);
          if (furtherCaptures.length > 0) {
            shouldSwitchPlayer = false; // Don't switch, multi-capture turn
            moveMsg += " " + (t('dashGutiMultiCapture', {player: 'AI'}) || 'AI has another capture!');
          }
        }
        setBoard(newBoard);
        setGameMessage(moveMsg);

        if (shouldSwitchPlayer) {
            const humanPlayer = aiPlayer === 'X' ? 'O' : 'X';
            const humanPieces = newBoard.filter(p => p === humanPlayer);
            if (humanPieces.length === 0) {
                setWinner(aiPlayer);
                setGameMessage(t('dashGutiAiWin_noOpponentPieces', { player: aiPlayer === 'X' ? (t('redPlayerLabel')||'Red') : (t('blackPlayerLabel')||'Black') })); return;
            }
            let humanHasMoves = false;
            for (let i = 0; i < NUM_POINTS; i++) {
                if (newBoard[i] === humanPlayer && getValidMovesForPoint(i, newBoard, humanPlayer).length > 0) {
                    humanHasMoves = true; break;
                }
            }
            if (!humanHasMoves) {
                setWinner(aiPlayer);
                setGameMessage(t('dashGutiAiWin_opponentBlocked', { player: aiPlayer === 'X' ? (t('redPlayerLabel')||'Red') : (t('blackPlayerLabel')||'Black') })); return;
            }
            setCurrentPlayer(humanPlayer);
            setGameMessage(moveMsg + ` ${t('dashGutiPlayerTurn', { player: humanPlayer === 'X' ? (t('redPlayerLabel')||'Red') : (t('blackPlayerLabel')||'Black') })}`);
        }
      } else {
        const humanPlayer = aiPlayer === 'X' ? 'O' : 'X';
        setWinner(humanPlayer); 
        setGameMessage(t('dashGutiAiNoMoves_humanWins', { player: aiPlayer === 'X' ? (t('redPlayerLabel')||'Red') : (t('blackPlayerLabel')||'Black'), humanPlayer: humanPlayer === 'X' ? (t('redPlayerLabel')||'Red') : (t('blackPlayerLabel')||'Black') }));
      }
    }, 700);
  }, [board, currentPlayer, winner, getValidMovesForPoint, aiPlayer, t, getCaptureMoves]);

  useEffect(() => {
    if (isAiEnabled && currentPlayer === aiPlayer && !winner) {
      makeAiMove();
    }
  }, [currentPlayer, isAiEnabled, winner, makeAiMove, board]);

  const resetGame = () => {
    setBoard(createInitialBoard());
    setCurrentPlayer('X');
    setSelectedPieceIndex(null);
    setWinner(null);
    setGameMessage(t('dashGutiInitialMessage_redTurn') || "Red's turn (X). Select a piece.");
  };
  
  const pointRadius = 10;
  const pieceRadius = 8;
  const svgViewBox = "0 0 360 330";

  return (
    <Card className="mt-8 shadow-lg w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-primary">{t('dashGutiInteractiveTitle') || 'Interactive Dash Guti'}</CardTitle>
        <CardDescription>
          {t('dashGutiInteractiveDescription') || 'Traditional Indian game. Red (X) vs Black (O). Goal: Capture all opponent pieces or block them.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <svg viewBox={svgViewBox} className="w-full h-auto rounded-md border border-muted-foreground shadow-inner bg-secondary/10">
             <defs>
                <pattern id="bg-pattern-dash" patternUnits="userSpaceOnUse" width="20" height="20" patternTransform="scale(1) rotate(45)">
                    <rect width="20" height="20" fill="hsl(var(--background))"/>
                    <path d="M 10,0 l 0,20" stroke="hsl(var(--border))" strokeWidth="0.5"/>
                    <path d="M 0,10 l 20,0" stroke="hsl(var(--border))" strokeWidth="0.5"/>
                </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#bg-pattern-dash)" />
            <rect x="5" y="5" width="calc(100% - 10px)" height="calc(100% - 10px)" fill="none" stroke="hsl(var(--border))" strokeWidth="3" rx="5"/>
            {hourglassShapes.map((points, idx) => (
                <polygon key={`shape-${idx}`} points={points} fill="hsl(var(--secondary))" stroke="hsl(var(--secondary)-foreground / 0.5)" strokeWidth="1"/>
            ))}
            {Object.entries(DASHGUTI_CONNECTIONS).map(([fromIndexStr, toIndices]) => {
                const fromIndex = parseInt(fromIndexStr);
                const fromCoord = DASHGUTI_POINT_POSITIONS[fromIndex];
                return toIndices.map(toIndex => {
                    if (toIndex > fromIndex && DASHGUTI_POINT_POSITIONS[toIndex]) {
                        const toCoord = DASHGUTI_POINT_POSITIONS[toIndex];
                        return (
                            <line key={`line-${fromIndex}-${toIndex}`} x1={fromCoord.x} y1={fromCoord.y} x2={toCoord.x} y2={toCoord.y} stroke="hsl(var(--muted-foreground))" strokeWidth="1.5" opacity="0.7"/>
                        );
                    }
                    return null;
                });
            })}
            {Object.entries(DASHGUTI_POINT_POSITIONS).map(([idxStr, coord]) => {
                const idx = parseInt(idxStr);
                const piece = board[idx];
                const isSelected = selectedPieceIndex === idx;
                let isValidDest = false;
                if (selectedPieceIndex !== null) {
                    const moves = getValidMovesForPoint(selectedPieceIndex, board, currentPlayer);
                    isValidDest = moves.some(m => m.to === idx);
                }
                return (
                    <g key={`point-group-${idx}`} onClick={() => handlePointClick(idx)} className="cursor-pointer group">
                        <circle cx={coord.x} cy={coord.y} r={pointRadius + 4} fill="transparent" />
                        <circle cx={coord.x} cy={coord.y} r={pointRadius} fill={isValidDest ? "hsl(var(--accent) / 0.5)" : "hsl(var(--card))"} stroke={isSelected ? "hsl(var(--accent))" : "hsl(var(--muted-foreground) / 0.7)"} strokeWidth={isSelected ? 2.5 : 1.5} className="transition-all duration-150 group-hover:opacity-80"/>
                        {piece && (
                            <circle cx={coord.x} cy={coord.y} r={pieceRadius} fill={piece === 'X' ? 'hsl(var(--destructive))' : 'hsl(var(--foreground))'} stroke="hsl(var(--background))" strokeWidth="1.5" className="pointer-events-none"/>
                        )}
                    </g>
                );
            })}
        </svg>
        <div className="mt-6 text-center space-y-3">
           <p className={`text-md font-medium min-h-[2.5em] p-2 rounded-md ${winner ? (winner === 'Draw' ? 'bg-yellow-500/20 text-yellow-700' : (winner === 'X' ? 'bg-red-500/20 text-red-700' : 'bg-green-500/20 text-green-700')) : 'bg-secondary text-secondary-foreground'}`}> {/* Adjusted winner colors */}
            {gameMessage || " "}
          </p>
          {winner && (
            <p className="text-2xl font-bold">
              🎉 {winner === 'Draw' ? (t('drawMessage') || "It's a Draw!") : (winner === 'X' ? (t('redWinsMessage') || 'Red Wins!') : (t('blackWinsMessage') || 'Black Wins!'))} 🎉
            </p>
          )}
          <div className="flex items-center justify-center gap-4">
            <Button onClick={resetGame} variant="outline">
              <RotateCcw className="mr-2 h-4 w-4" /> {t('resetGameButton') || 'Reset Game'}
            </Button>
            <label htmlFor="aiToggleDashGuti" className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
              <input type="checkbox" id="aiToggleDashGuti" checked={isAiEnabled} onChange={() => setIsAiEnabled(!isAiEnabled)} className="form-checkbox h-4 w-4 text-primary focus:ring-primary border-muted-foreground rounded"/>
              {t('aiForBlackPlayerLabel') || 'AI for Black (O)'}
            </label>
          </div>
        </div>
        <div className="mt-4 p-4 border rounded-md bg-card text-sm text-muted-foreground">
            <h4 className="font-semibold text-foreground mb-2">{t('howToPlayDashGutiTitle') || 'How to Play (Dash Guti)'}:</h4>
            <ul className="list-disc list-inside ml-4 space-y-1">
                <li>{t('dashGutiRule1') || 'Red (X) plays first. Click your piece, then click an empty connected point to move.'}</li>
                <li>{t('dashGutiRule2') || 'To capture, jump over an opponent\'s piece to an empty point immediately beyond it along a marked line.'}</li>
                <li>{t('dashGutiRule3') || 'If a capture is available, you must take it. Multiple captures in one turn are possible.'}</li>
                <li>{t('dashGutiRule4') || 'Win by capturing all opponent pieces or by blocking all their moves.'}</li>
            </ul>
        </div>
      </CardContent>
    </Card>
  );
}

    