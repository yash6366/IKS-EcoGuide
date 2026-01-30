'use client';

import React, { useState, useEffect, useCallback } from 'react';
import type { ChaturangaBoardState, ChaturangaPiece, ChaturangaPlayerColor, ChaturangaPosition, ChaturangaPieceName } from '@/types/iks';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RotateCcw } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext'; // Import useLanguage

const BOARD_SIZE = 8;
const initialPieceOrder: ChaturangaPieceName[] = ['Chariot', 'Horse', 'Elephant', 'Queen', 'King', 'Elephant', 'Horse', 'Chariot'];

const getPieceSymbol = (name: ChaturangaPieceName, color: ChaturangaPlayerColor): ChaturangaPiece['symbol'] => {
  if (color === 'White') {
    switch (name) {
      case 'King': return '♔';
      case 'Queen': return '♕';
      case 'Chariot': return '♖';
      case 'Elephant': return '♗';
      case 'Horse': return '♘';
      case 'Pawn': return '♙';
      default: return '';
    }
  } else {
    switch (name) {
      case 'King': return '♚';
      case 'Queen': return '♛';
      case 'Chariot': return '♜';
      case 'Elephant': return '♝';
      case 'Horse': return '♞';
      case 'Pawn': return '♟︎';
      default: return '';
    }
  }
};

const createInitialBoard = (): ChaturangaBoardState => {
  const board: ChaturangaBoardState = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));
  
  // Place major pieces for both players using the defined order
  board[0] = initialPieceOrder.map((pieceName, c) => ({
    name: pieceName,
    color: 'Black',
    symbol: getPieceSymbol(pieceName, 'Black'),
    hasMoved: false,
  }));
  
  board[7] = initialPieceOrder.map((pieceName, c) => ({
    name: pieceName,
    color: 'White',
    symbol: getPieceSymbol(pieceName, 'White'),
    hasMoved: false,
  }));

  // Place Pawns for both players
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
  const [gameMessage, setGameMessage] = useState<string>('');
  const [isAiEnabled, setIsAiEnabled] = useState(true);
  const { t } = useLanguage(); // Import useLanguage

  useEffect(() => {
    setGameMessage(t('chaturangaInitialMessage_whiteTurn') || "White's turn. Select a piece.");
  }, [t]);

  const getValidMovesForPiece = useCallback((r: number, c: number, piece: ChaturangaPiece, currentBoard: ChaturangaBoardState): ChaturangaPosition[] => {
    const moves: ChaturangaPosition[] = [];
    if (!piece) return moves;

    const addMove = (row: number, col: number) => {
        if (row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE) {
            const targetPiece = currentBoard[row][col];
            if (!targetPiece || targetPiece.color !== piece.color) {
                moves.push({ r: row, c: col });
            }
        }
    };
    
    const addSlidingMoves = (dr: number, dc: number) => {
        let nr = r + dr;
        let nc = c + dc;
        while (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE) {
            const targetPiece = currentBoard[nr][nc];
            if (!targetPiece) {
                moves.push({ r: nr, c: nc });
            } else {
                if (targetPiece.color !== piece.color) {
                    moves.push({ r: nr, c: nc });
                }
                break;
            }
            nr += dr;
            nc += dc;
        }
    };

    if (piece.name === 'Pawn') {
      const direction = piece.color === 'White' ? -1 : 1;
      const startRow = piece.color === 'White' ? 6 : 1;
      const oneStepForward = r + direction;

      // 1. Standard one-step forward move
      if (oneStepForward >= 0 && oneStepForward < BOARD_SIZE && !currentBoard[oneStepForward][c]) {
        moves.push({ r: oneStepForward, c: c });
        // 2. Initial two-step forward move (only if one step is possible)
        if (r === startRow) {
          const twoStepsForward = r + 2 * direction;
          if (twoStepsForward >= 0 && twoStepsForward < BOARD_SIZE && !currentBoard[twoStepsForward][c]) {
            moves.push({ r: twoStepsForward, c: c });
          }
        }
      }

      // 3. Diagonal capture moves
      for (const dc of [-1, 1]) {
        const captureCol = c + dc;
        if (captureCol >= 0 && captureCol < BOARD_SIZE && oneStepForward >= 0 && oneStepForward < BOARD_SIZE) {
          const targetPiece = currentBoard[oneStepForward][captureCol];
          if (targetPiece && targetPiece.color !== piece.color) {
            moves.push({ r: oneStepForward, c: captureCol });
          }
        }
      }
    } else if (piece.name === 'King') {
      for (const dr of [-1, 0, 1]) {
        for (const dc of [-1, 0, 1]) {
          if (dr === 0 && dc === 0) continue;
          addMove(r + dr, c + dc);
        }
      }
    } else if (piece.name === 'Queen') { // Mantri/Senapati move
      const queenMoves = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
      queenMoves.forEach(([dr, dc]) => addMove(r + dr, c + dc));
    }
    else if (piece.name === 'Chariot') { // Rook in modern chess
        addSlidingMoves(1, 0); addSlidingMoves(-1, 0);
        addSlidingMoves(0, 1); addSlidingMoves(0, -1);
    } else if (piece.name === 'Horse') { // Knight in modern chess
        const horseMoves = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
        horseMoves.forEach(([dr, dc]) => addMove(r + dr, c + dc));
    } else if (piece.name === 'Elephant') { // Different from modern bishop
        // Can jump 2 squares diagonally
        const elephantMoves = [[-2, -2], [-2, 2], [2, -2], [2, 2]];
        elephantMoves.forEach(([dr, dc]) => {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE) {
                const targetPiece = currentBoard[nr][nc];
                // Can move to an empty square or capture an opponent's piece
                if (!targetPiece || targetPiece.color !== piece.color) {
                    moves.push({ r: nr, c: nc });
                }
            }
        });
    }
    return moves;
  }, []);

  const handleSquareClick = (r: number, c: number) => {
    if (winner) return;
    if (isAiEnabled && currentPlayer === 'Black') {
      setGameMessage(t('chaturangaAiThinking') || "AI (Black) is thinking...");
      return;
    }

    const clickedPiece = board[r][c];

    if (selectedPiece) {
      if (validMoves.some(move => move.r === r && move.c === c)) {
        const newBoard = board.map(row_ => row_.map(p => p ? {...p} : null));
        const movingPiece = newBoard[selectedPiece.r][selectedPiece.c]!;
        const capturedPiece = newBoard[r][c];
        
        if (capturedPiece && capturedPiece.name === 'King') {
           setWinner(movingPiece.color);
           setGameMessage(t('chaturangaKingCaptureWin', { winner: movingPiece.color }) || `${movingPiece.color} wins by capturing the King!`);
        }
        newBoard[r][c] = { ...movingPiece, hasMoved: true };
        newBoard[selectedPiece.r][selectedPiece.c] = null;
        setBoard(newBoard);
        
        const nextPlayer = currentPlayer === 'White' ? 'Black' : 'White';
        setCurrentPlayer(nextPlayer);
        setGameMessage(t('chaturangaPlayerTurn', { player: nextPlayer }) || `${nextPlayer}'s turn.`);
        setSelectedPiece(null);
        setValidMoves([]);

        if (!winner && capturedPiece && capturedPiece.name === 'King') {
          setWinner(movingPiece.color);
          setGameMessage(t('chaturangaKingCaptureWin', { winner: movingPiece.color }) || `${movingPiece.color} wins by capturing the King!`);
        }

      } else {
        setSelectedPiece(null);
        setValidMoves([]);
        if (clickedPiece && clickedPiece.color === currentPlayer) {
          setSelectedPiece({ r, c });
          setValidMoves(getValidMovesForPiece(r, c, clickedPiece, board));
          setGameMessage(t('chaturangaPieceSelected_move', { player: currentPlayer, pieceName: clickedPiece.name }) || `${currentPlayer}'s turn. Selected ${clickedPiece.name}. Move to a highlighted square.`);
        } else {
          setGameMessage(t('chaturangaPlayerTurn_selectPiece', { player: currentPlayer }) || `${currentPlayer}'s turn. Select one of your pieces.`);
        }
      }
    } else {
      if (clickedPiece && clickedPiece.color === currentPlayer) {
        setSelectedPiece({ r, c });
        const moves = getValidMovesForPiece(r, c, clickedPiece, board);
        setValidMoves(moves);
        if (moves.length > 0) {
            setGameMessage(t('chaturangaPieceSelected_move', { player: currentPlayer, pieceName: clickedPiece.name }) || `${currentPlayer}'s turn. Selected ${clickedPiece.name}. Move to a highlighted square.`);
        } else {
            setGameMessage(t('chaturangaPieceSelected_noMoves', { player: currentPlayer, pieceName: clickedPiece.name }) || `${currentPlayer}'s turn. Selected ${clickedPiece.name}, but no valid moves.`);
        }
      } else {
        setGameMessage(t('chaturangaPlayerTurn_selectPiece', { player: currentPlayer }) || `${currentPlayer}'s turn. Select one of your pieces.`);
      }
    }
  };
  
  const makeAiMove = useCallback(() => {
    if (winner || currentPlayer !== 'Black') return;
    setGameMessage(t('chaturangaAiThinking') || "AI (Black) is thinking...");
    
    const allPossibleMoves: { from: ChaturangaPosition, to: ChaturangaPosition, piece: ChaturangaPiece }[] = [];
    for (let r_ = 0; r_ < BOARD_SIZE; r_++) {
      for (let c_ = 0; c_ < BOARD_SIZE; c_++) {
        const piece = board[r_][c_];
        if (piece && piece.color === 'Black') {
          const moves = getValidMovesForPiece(r_, c_, piece, board);
          moves.forEach(move => allPossibleMoves.push({ from: { r: r_, c: c_ }, to: move, piece }));
        }
      }
    }

    if (allPossibleMoves.length === 0) {
      setWinner('White');
      setGameMessage(t('chaturangaBlackNoMoves_whiteWins') || "Black has no moves. White wins!");
      return;
    }

    const captureMoves = allPossibleMoves.filter(move => {
        const targetPiece = board[move.to.r][move.to.c];
        return targetPiece && targetPiece.color === 'White';
    });

    const kingCaptureMoves = captureMoves.filter(move => {
        const targetPiece = board[move.to.r][move.to.c];
        return targetPiece?.name === 'King';
    });

    let chosenMove;
    if (kingCaptureMoves.length > 0) {
        chosenMove = kingCaptureMoves[0]; // Prioritize capturing the king
    } else if (captureMoves.length > 0) {
        chosenMove = captureMoves[Math.floor(Math.random() * captureMoves.length)]; // Pick a random capture
    } else {
        chosenMove = allPossibleMoves[Math.floor(Math.random() * allPossibleMoves.length)]; // Pick a random non-capture move
    }
    
    setTimeout(() => {
        const newBoard = board.map(row_ => row_.map(p => p ? {...p} : null));
        const movingPiece = newBoard[chosenMove.from.r][chosenMove.from.c]!;
        const capturedPiece = newBoard[chosenMove.to.r][chosenMove.to.c];
        
        if (capturedPiece && capturedPiece.name === 'King') {
            setWinner(movingPiece.color);
            setGameMessage(t('chaturangaAiKingCaptureWin', { winner: movingPiece.color }) || `AI (${movingPiece.color}) wins by capturing the King!`);
            setBoard(newBoard);
            return;
        }

        newBoard[chosenMove.to.r][chosenMove.to.c] = { ...movingPiece, hasMoved: true };
        newBoard[chosenMove.from.r][chosenMove.from.c] = null;
        setBoard(newBoard);
        setCurrentPlayer('White');
        setGameMessage(t('chaturangaPlayerTurn', { player: 'White' }) || "White's turn.");
    }, 500);
  }, [board, currentPlayer, winner, getValidMovesForPiece, t]);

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
    setGameMessage(t('chaturangaInitialMessage_whiteTurn') || "White's turn. Select a piece.");
  };

  return (
    <Card className="mt-8 shadow-lg w-full max-w-xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-primary">{t('chaturangaInteractiveTitle') || 'Interactive Chaturanga'}</CardTitle>
        <CardDescription>
          {t('chaturangaInteractiveDescription') || 'Ancient Indian strategy game. White vs Black (AI).'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-8 gap-0 border border-muted-foreground shadow-md aspect-square mx-auto" style={{width: 'min(90vw, 400px)'}}>
          {board.map((row, rIndex) =>
            row.map((square, cIndex) => {
              const isLightSquare = (rIndex + cIndex) % 2 === 0;
              const isSelected = selectedPiece?.r === rIndex && selectedPiece?.c === cIndex;
              const isValidMoveSquare = validMoves.some(m => m.r === rIndex && m.c === cIndex);
              return (
                <div
                  key={`${rIndex}-${cIndex}`}
                  className={`aspect-square flex items-center justify-center text-3xl cursor-pointer transition-colors
                    ${isLightSquare ? 'bg-orange-100 dark:bg-yellow-700' : 'bg-orange-300 dark:bg-yellow-900'}
                    ${isSelected ? 'ring-2 ring-accent ring-inset' : ''}
                    ${isValidMoveSquare ? 'bg-green-400/70 dark:bg-green-600/70 hover:bg-green-500/80 dark:hover:bg-green-700/80' : 'hover:bg-orange-200/70 dark:hover:bg-yellow-800/70'}
                    ${square?.color === 'White' ? 'text-gray-800 dark:text-gray-100' : 'text-black dark:text-neutral-300'}
                  `}
                  onClick={() => handleSquareClick(rIndex, cIndex)}
                  title={`${t('squareLabel') || 'Square'} ${String.fromCharCode(65 + cIndex)}${BOARD_SIZE - rIndex}`}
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
              🎉 {winner === 'Draw' ? (t('drawMessage') || "It's a Draw!") : t('chaturangaWinnerCelebration', { winner }) || `${winner} Wins!`} 🎉
            </p>
          )}
          <div className="flex items-center justify-center gap-4">
            <Button onClick={resetGame} variant="outline">
              <RotateCcw className="mr-2 h-4 w-4" /> {t('resetGameButton') || 'Reset Game'}
            </Button>
            <label htmlFor="aiToggle" className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
              <input type="checkbox" id="aiToggle" checked={isAiEnabled} onChange={() => setIsAiEnabled(!isAiEnabled)} className="form-checkbox h-4 w-4 text-primary focus:ring-primary border-muted-foreground rounded"/>
              {t('aiForBlackLabel') || 'AI for Black'}
            </label>
          </div>
        </div>
        <div className="mt-4 p-4 border rounded-md bg-card text-sm text-muted-foreground">
            <h4 className="font-semibold text-foreground mb-2">{t('howToPlaySimplifiedTitle') || 'How to Play'}:</h4>
            <ul className="list-disc list-inside ml-4 space-y-1">
                <li>{t('chaturangaRule1') || 'White plays first. Click a piece to select it, then click a highlighted square to move.'}</li>
                <li><strong>{t('chaturangaPawnRuleLabel') || 'Pawn (♙/♟︎)'}:</strong> {t('chaturangaPawnRuleDesc') || 'Moves one square forward. On its first move, it can move two squares forward. Captures one square diagonally forward.'}</li>
                <li><strong>{t('chaturangaKingRuleLabel') || 'King (♔/♚)'}:</strong> {t('chaturangaKingRuleDesc') || 'Moves one square in any direction.'}</li>
                <li><strong>{t('chaturangaQueenRuleLabel') || 'Queen (♕/♛)'}:</strong> {t('chaturangaQueenRuleDesc') || 'Moves one square diagonally. Represents the Mantri or General.'}</li>
                <li><strong>{t('chaturangaChariotRuleLabel') || 'Chariot (♖/♜)'}:</strong> {t('chaturangaChariotRuleDesc') || 'Moves any number of squares horizontally or vertically, like a Rook.'}</li>
                <li><strong>{t('chaturangaHorseRuleLabel') || 'Horse (♘/♞)'}:</strong> {t('chaturangaHorseRuleDesc') || 'Moves in an "L" shape, like a Knight.'}</li>
                <li><strong>{t('chaturangaElephantRuleLabel') || 'Elephant (♗/♝)'}:</strong> {t('chaturangaElephantRuleDesc') || 'Jumps two squares diagonally, over any piece.'}</li>
                <li>{t('chaturangaWinCondition') || 'Win by capturing the opponent\'s King.'}</li>
            </ul>
        </div>
      </CardContent>
    </Card>
  );
}
