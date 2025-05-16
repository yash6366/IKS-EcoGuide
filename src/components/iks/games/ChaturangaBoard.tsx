
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import type { ChaturangaBoardState, ChaturangaPiece, ChaturangaPlayerColor, ChaturangaPosition, ChaturangaPieceName } from '@/types/iks';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RotateCcw, Check, AlertTriangle } from 'lucide-react';

const BOARD_SIZE = 8;

const initialPieceOrder: ChaturangaPieceName[] = ['Chariot', 'Horse', 'Elephant', 'King', 'Elephant', 'Horse', 'Chariot']; // Simplified, no Queen/Mantri

const getPieceSymbol = (name: ChaturangaPieceName, color: ChaturangaPlayerColor): ChaturangaPiece['symbol'] => {
  if (color === 'White') {
    switch (name) {
      case 'King': return '♔';
      // case 'Queen': return '♕'; // Mantri
      case 'Chariot': return '♖'; // Rook
      case 'Elephant': return '♗'; // Bishop-like
      case 'Horse': return '♘'; // Knight
      case 'Pawn': return '♙';
      default: return '';
    }
  } else {
    switch (name) {
      case 'King': return '♚';
      // case 'Queen': return '♛';
      case 'Chariot': return '♜';
      case 'Elephant': return '♝';
      case 'Horse': return '♞';
      case 'Pawn': return '♟︎'; // Use alternate pawn symbol for black if available/desired
      default: return '';
    }
  }
};

const createInitialBoard = (): ChaturangaBoardState => {
  const board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));

  // Place pieces for White and Black
  for (let c = 0; c < initialPieceOrder.length; c++) {
    const pieceName = initialPieceOrder[c];
    board[0][c] = { name: pieceName, color: 'Black', symbol: getPieceSymbol(pieceName, 'Black'), hasMoved: false };
    board[7][c] = { name: pieceName, color: 'White', symbol: getPieceSymbol(pieceName, 'White'), hasMoved: false };
  }
  // Place King manually as it's not in initialPieceOrder (if different from your Python example)
  // Python code has 'King' in pieces_order, so this will be set. Let's adjust if needed.
  // The python example has 'King' as the 4th element (index 3)
   board[0][3] = { name: 'King', color: 'Black', symbol: getPieceSymbol('King', 'Black'), hasMoved: false };
   board[7][3] = { name: 'King', color: 'White', symbol: getPieceSymbol('King', 'White'), hasMoved: false };


  for (let c = 0; c < BOARD_SIZE; c++) {
    board[1][c] = { name: 'Pawn', color: 'Black', symbol: getPieceSymbol('Pawn', 'Black'), hasMoved: false };
    board[6][c] = { name: 'Pawn', color: 'White', symbol: getPieceSymbol('Pawn', 'White'), hasMoved: false };
  }
  return board;
};


export function ChaturangaBoard() {
  const [board, setBoard] = useState<ChaturangaBoardState>(createInitialBoard());
  const [currentPlayer, setCurrentPlayer] = useState<ChaturangaPlayerColor>('White');
  const [selectedPiece, setSelectedPiece] = useState<ChaturangaPosition | null>(null);
  const [validMoves, setValidMoves] = useState<ChaturangaPosition[]>([]);
  const [winner, setWinner] = useState<ChaturangaPlayerColor | 'Draw' | null>(null);
  const [gameMessage, setGameMessage] = useState<string>("White's turn. Select a piece.");
  const [isAiEnabled, setIsAiEnabled] = useState(true); // Default AI on for Black

  const getValidMovesForPiece = useCallback((r: number, c: number, piece: ChaturangaPiece, currentBoard: ChaturangaBoardState): ChaturangaPosition[] => {
    const moves: ChaturangaPosition[] = [];
    if (!piece) return moves;

    if (piece.name === 'Pawn') {
      const direction = piece.color === 'White' ? -1 : 1;
      const startRow = piece.color === 'White' ? 6 : 1;

      // Move 1 step forward
      if (r + direction >= 0 && r + direction < BOARD_SIZE && !currentBoard[r + direction][c]) {
        moves.push({ r: r + direction, c });
        // Move 2 steps forward from start
        if (r === startRow && !currentBoard[r + 2 * direction][c]) {
          moves.push({ r: r + 2 * direction, c });
        }
      }
      // Capture diagonally
      for (const dc of [-1, 1]) {
        if (c + dc >= 0 && c + dc < BOARD_SIZE && r + direction >= 0 && r + direction < BOARD_SIZE) {
          const targetPiece = currentBoard[r + direction][c + dc];
          if (targetPiece && targetPiece.color !== piece.color) {
            moves.push({ r: r + direction, c: c + dc });
          }
        }
      }
    } else if (piece.name === 'King') {
      for (const dr of [-1, 0, 1]) {
        for (const dc of [-1, 0, 1]) {
          if (dr === 0 && dc === 0) continue;
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE) {
            const targetPiece = currentBoard[nr][nc];
            if (!targetPiece || targetPiece.color !== piece.color) {
              moves.push({ r: nr, c: nc });
            }
          }
        }
      }
    }
    // TODO: Implement moves for Chariot, Horse, Elephant
    return moves;
  }, []);

  const handleSquareClick = (r: number, c: number) => {
    if (winner) return;
    if (isAiEnabled && currentPlayer === 'Black') {
      setGameMessage("AI (Black) is thinking...");
      return; // Prevent human player from moving AI pieces
    }

    const clickedPiece = board[r][c];

    if (selectedPiece) {
      if (validMoves.some(move => move.r === r && move.c === c)) {
        // Make the move
        const newBoard = board.map(row => row.map(p => p ? {...p} : null)); // Deep copy
        const movingPiece = newBoard[selectedPiece.r][selectedPiece.c];
        if (movingPiece) {
          const capturedPiece = newBoard[r][c];
          if (capturedPiece && capturedPiece.name === 'King') {
             setWinner(movingPiece.color);
             setGameMessage(`${movingPiece.color} wins by capturing the King!`);
          }
          newBoard[r][c] = { ...movingPiece, hasMoved: true };
          newBoard[selectedPiece.r][selectedPiece.c] = null;
          setBoard(newBoard);
          
          const nextPlayer = currentPlayer === 'White' ? 'Black' : 'White';
          setCurrentPlayer(nextPlayer);
          setGameMessage(`${nextPlayer}'s turn.`);
          setSelectedPiece(null);
          setValidMoves([]);

          // Check for King capture after move
          if (!winner && capturedPiece && capturedPiece.name === 'King') {
            setWinner(movingPiece.color);
            setGameMessage(`${movingPiece.color} wins by capturing the King!`);
          }

        }
      } else {
        // Invalid move or clicked another of own pieces
        setSelectedPiece(null);
        setValidMoves([]);
        if (clickedPiece && clickedPiece.color === currentPlayer) {
          setSelectedPiece({ r, c });
          setValidMoves(getValidMovesForPiece(r, c, clickedPiece, board));
          setGameMessage(`${currentPlayer}'s turn. Selected ${clickedPiece.name}. Move to a highlighted square.`);
        } else {
          setGameMessage(`${currentPlayer}'s turn. Select one of your pieces.`);
        }
      }
    } else {
      // No piece selected, try to select one
      if (clickedPiece && clickedPiece.color === currentPlayer) {
        setSelectedPiece({ r, c });
        const moves = getValidMovesForPiece(r, c, clickedPiece, board);
        setValidMoves(moves);
        if (moves.length > 0) {
            setGameMessage(`${currentPlayer}'s turn. Selected ${clickedPiece.name}. Move to a highlighted square.`);
        } else {
            setGameMessage(`${currentPlayer}'s turn. Selected ${clickedPiece.name}, but no valid moves.`);
        }
      } else {
        setGameMessage(`${currentPlayer}'s turn. Select one of your pieces.`);
      }
    }
  };
  
  const makeAiMove = useCallback(() => {
    if (winner || currentPlayer !== 'Black') return;

    setGameMessage("AI (Black) is thinking...");
    
    const allPossibleMoves: { from: ChaturangaPosition, to: ChaturangaPosition, piece: ChaturangaPiece }[] = [];
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        const piece = board[r][c];
        if (piece && piece.color === 'Black') {
          const moves = getValidMovesForPiece(r, c, piece, board);
          moves.forEach(move => allPossibleMoves.push({ from: { r, c }, to: move, piece }));
        }
      }
    }

    if (allPossibleMoves.length === 0) {
      setWinner('White'); // Black has no moves, White wins
      setGameMessage("Black has no moves. White wins!");
      return;
    }

    const randomMove = allPossibleMoves[Math.floor(Math.random() * allPossibleMoves.length)];
    
    setTimeout(() => { // Simulate thinking time
        const newBoard = board.map(row => row.map(p => p ? {...p} : null)); // Deep copy
        const movingPiece = newBoard[randomMove.from.r][randomMove.from.c];
        
        if (movingPiece) {
          const capturedPiece = newBoard[randomMove.to.r][randomMove.to.c];
           if (capturedPiece && capturedPiece.name === 'King') {
             setWinner(movingPiece.color); // Should be Black
             setGameMessage(`AI (Black) wins by capturing the King!`);
             setBoard(newBoard); // Update board before early exit
             return;
           }

          newBoard[randomMove.to.r][randomMove.to.c] = { ...movingPiece, hasMoved: true };
          newBoard[randomMove.from.r][randomMove.from.c] = null;
          setBoard(newBoard);
          
          setCurrentPlayer('White');
          setGameMessage("White's turn.");
        }
    }, 500);

  }, [board, currentPlayer, winner, getValidMovesForPiece]);

  useEffect(() => {
    if (isAiEnabled && currentPlayer === 'Black' && !winner) {
      makeAiMove();
    }
  }, [currentPlayer, isAiEnabled, winner, makeAiMove]);


  const resetGame = () => {
    setBoard(createInitialBoard());
    setCurrentPlayer('White');
    setSelectedPiece(null);
    setValidMoves([]);
    setWinner(null);
    setGameMessage("White's turn. Select a piece.");
  };

  return (
    <Card className="mt-8 shadow-lg w-full max-w-xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-primary">Interactive Chaturanga</CardTitle>
        <CardDescription>
          Ancient Indian strategy game. White vs Black (AI). Simplified rules (Pawn & King moves only for now).
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-8 gap-0 border border-muted-foreground shadow-md aspect-square mx-auto" style={{width: 'min(90vw, 400px)'}}>
          {board.map((row, rIndex) =>
            row.map((square, cIndex) => {
              const isLightSquare = (rIndex + cIndex) % 2 === 0;
              const isSelected = selectedPiece?.r === rIndex && selectedPiece?.c === cIndex;
              const isValidMove = validMoves.some(m => m.r === rIndex && m.c === cIndex);
              return (
                <div
                  key={`${rIndex}-${cIndex}`}
                  className={`aspect-square flex items-center justify-center text-3xl cursor-pointer transition-colors
                    ${isLightSquare ? 'bg-orange-100 dark:bg-yellow-700' : 'bg-orange-300 dark:bg-yellow-900'}
                    ${isSelected ? 'ring-2 ring-accent ring-inset' : ''}
                    ${isValidMove ? 'bg-green-400/70 dark:bg-green-600/70 hover:bg-green-500/80 dark:hover:bg-green-700/80' : 'hover:bg-orange-200/70 dark:hover:bg-yellow-800/70'}
                    ${square?.color === 'White' ? 'text-gray-800 dark:text-gray-100' : 'text-black dark:text-neutral-300'}
                  `}
                  onClick={() => handleSquareClick(rIndex, cIndex)}
                  title={`Square ${String.fromCharCode(65 + cIndex)}${BOARD_SIZE - rIndex}`}
                >
                  {square?.symbol}
                </div>
              );
            })
          )}
        </div>
        <div className="mt-6 text-center space-y-3">
           <p className={`text-lg font-medium min-h-[2.5em] p-2 rounded-md ${winner ? (winner === 'Draw' ? 'bg-yellow-500/20 text-yellow-700' : 'bg-green-500/20 text-green-700') : 'bg-secondary text-secondary-foreground'}`}>
            {gameMessage || " "}
          </p>
          {winner && (
            <p className="text-2xl font-bold">
              🎉 {winner === 'Draw' ? "It's a Draw!" : `${winner} Wins!`} 🎉
            </p>
          )}
          <div className="flex items-center justify-center gap-4">
            <Button onClick={resetGame} variant="outline">
              <RotateCcw className="mr-2 h-4 w-4" /> Reset Game
            </Button>
            <label htmlFor="aiToggle" className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
              <input type="checkbox" id="aiToggle" checked={isAiEnabled} onChange={() => setIsAiEnabled(!isAiEnabled)} className="form-checkbox h-4 w-4 text-primary focus:ring-primary border-muted-foreground rounded"/>
              AI for Black
            </label>
          </div>
        </div>
        <div className="mt-4 p-4 border rounded-md bg-card text-sm text-muted-foreground">
            <h4 className="font-semibold text-foreground mb-2">How to Play (Simplified):</h4>
            <ul className="list-disc list-inside ml-4 space-y-1">
                <li>White plays first. Click a piece to select it, then click a highlighted square to move.</li>
                <li><strong>Pawn (♙/♟︎):</strong> Moves one square forward. Can move two squares forward on its first move. Captures one square diagonally forward.</li>
                <li><strong>King (♔/♚):</strong> Moves one square in any direction (horizontal, vertical, or diagonal).</li>
                <li>Win by capturing the opponent's King.</li>
                <li>Other pieces (Chariot ♖/♜, Horse ♘/♞, Elephant ♗/♝) are on the board but their movement is not yet implemented in this version.</li>
            </ul>
        </div>
      </CardContent>
    </Card>
  );
}
