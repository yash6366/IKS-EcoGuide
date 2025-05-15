
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { SarpRajjuSquare, SarpRajjuPlayer } from '@/types/iks';
import { Dices, RotateCcw, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';

const BOARD_SIZE = 72;
const NUM_ROWS = 9;
const NUM_COLS = 8;

const ROPES: Record<number, number> = {
  3: 22, 7: 29, 11: 40, 20: 38, 27: 53, 36: 57, 50: 69, 62: 71
};
const SNAKES: Record<number, number> = {
  17: 4, 24: 16, 32: 10, 48: 30, 55: 44, 63: 52, 70: 59
};
const SQUARE_NAMES: Record<number, string> = {
  1: 'Moha (Delusion)', 5: 'Kaama (Desire)', 10: 'Dharma (Duty)', 15: 'Karma (Action)',
  22: 'Satya (Truth)', 30: 'Ahimsa (Non-violence)', 38: 'Bhakti (Devotion)', 50: 'Dhyana (Meditation)',
  57: 'Jnana (Knowledge)', 68: 'Vaikuntha (Eternal Bliss)', 72: 'Moksha (Liberation)'
};
const VIRTUE_SQUARES = Object.keys(ROPES).map(Number);
const VICE_SQUARES = Object.keys(SNAKES).map(Number);


const initialPlayers: SarpRajjuPlayer[] = [
  { id: 0, position: 0, color: 'bg-red-600', textColor: 'text-white' },
  { id: 1, position: 0, color: 'bg-blue-600', textColor: 'text-white' },
];

export function SarpRajjuBoard() {
  const [boardData, setBoardData] = useState<SarpRajjuSquare[]>([]);
  const [players, setPlayers] = useState<SarpRajjuPlayer[]>(initialPlayers);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [diceRoll, setDiceRoll] = useState<number | null>(null);
  const [winner, setWinner] = useState<SarpRajjuPlayer | null>(null);
  const [gameMessage, setGameMessage] = useState<string>(`Player 1's turn. Roll the dice!`);

  useEffect(() => {
    const newBoard: SarpRajjuSquare[] = [];
    for (let i = 1; i <= BOARD_SIZE; i++) {
      newBoard.push({
        id: i,
        name: SQUARE_NAMES[i],
        isRopeStart: ROPES[i] ? ROPES[i] : undefined, // Store destination
        isSnakeHead: SNAKES[i] ? SNAKES[i] : undefined, // Store destination
      });
    }
    setBoardData(newBoard);
  }, []);

  const displayBoard = useMemo(() => {
    if (boardData.length === 0) return [];
    
    const grid: (SarpRajjuSquare | null)[][] = Array(NUM_ROWS).fill(null).map(() => Array(NUM_COLS).fill(null));
    let currentSquareId = 1;
    for (let r = NUM_ROWS - 1; r >= 0; r--) { // Visual bottom row to top row
      const rowSquares: (SarpRajjuSquare | null)[] = [];
      if ((NUM_ROWS - 1 - r) % 2 === 0) { // Rows 0, 2, 4... (from bottom) are LTR for numbers
        for (let c = 0; c < NUM_COLS; c++) {
          rowSquares.push(boardData.find(sq => sq.id === currentSquareId) || null);
          currentSquareId++;
        }
      } else { // Rows 1, 3, 5... (from bottom) are RTL for numbers
        for (let c = NUM_COLS - 1; c >= 0; c--) {
          rowSquares[c] = boardData.find(sq => sq.id === currentSquareId) || null;
          currentSquareId++;
        }
      }
      grid[r] = rowSquares;
    }
    return grid;
  }, [boardData]);


  const rollDice = () => {
    if (winner) return;
    const roll = Math.floor(Math.random() * 6) + 1;
    setDiceRoll(roll);
    movePlayer(roll);
  };

  const movePlayer = (steps: number) => {
    const playerToMove = players[currentPlayerIndex];
    let newPosition = playerToMove.position + steps;
    let message = `Player ${playerToMove.id + 1} rolled a ${steps}.`;

    if (playerToMove.position === 0 && steps !== 6) { // Must roll 6 to start for some variations, simplified here: any roll starts
        // message += ` Needs a 6 to start. Rolled ${steps}.`;
        // setGameMessage(message + `\nPlayer ${ (currentPlayerIndex + 1) % players.length + 1}'s turn.`);
        // setCurrentPlayerIndex((currentPlayerIndex + 1) % players.length);
        // return;
    }
    
    if (playerToMove.position === 0) newPosition = steps; // Start from 1 not 0 for board pos

    if (newPosition > BOARD_SIZE) {
      newPosition = BOARD_SIZE - (newPosition - BOARD_SIZE); // Bounce back
      message += ` Overshot! Bounced back to ${newPosition}`;
    } else {
      message += ` Moved to square ${newPosition}`;
    }
    
    const currentSquareData = boardData.find(sq => sq.id === newPosition);
    if (currentSquareData?.name) {
        message += ` (${currentSquareData.name})`;
    }

    if (currentSquareData?.isRopeStart) {
      newPosition = currentSquareData.isRopeStart;
      message += `. Climbed a Virtuous Rope to ${newPosition}!`;
      const destSquareData = boardData.find(sq => sq.id === newPosition);
      if (destSquareData?.name) message += ` (${destSquareData.name})`;
    } else if (currentSquareData?.isSnakeHead) {
      newPosition = currentSquareData.isSnakeHead;
      message += `. Slid down a Vicious Snake to ${newPosition}!`;
      const destSquareData = boardData.find(sq => sq.id === newPosition);
      if (destSquareData?.name) message += ` (${destSquareData.name})`;
    }
    
    const updatedPlayers = players.map(p =>
      p.id === playerToMove.id ? { ...p, position: newPosition } : p
    );
    setPlayers(updatedPlayers);

    if (newPosition === BOARD_SIZE) {
      setWinner(playerToMove);
      setGameMessage(`Player ${playerToMove.id + 1} attains Moksha (Liberation)! 🎉`);
    } else {
      const nextPlayerIndex = (currentPlayerIndex + 1) % players.length;
      setCurrentPlayerIndex(nextPlayerIndex);
      setGameMessage(message + `\nPlayer ${nextPlayerIndex + 1}'s turn.`);
    }
  };

  const resetGame = () => {
    setPlayers(initialPlayers.map(p => ({...p, position: 0})));
    setCurrentPlayerIndex(0);
    setDiceRoll(null);
    setWinner(null);
    setGameMessage(`Player 1's turn. Roll the dice!`);
  };
  
  const getSquareClasses = (square: SarpRajjuSquare | null): string => {
    if (!square) return 'bg-stone-100 dark:bg-stone-700';
    
    let classes = "border border-stone-400 dark:border-stone-600 aspect-square flex flex-col items-center justify-center p-1 relative text-center shadow-sm hover:shadow-md transition-shadow ";

    if (square.id === BOARD_SIZE || square.id === 68) { // Moksha or Vaikuntha
        classes += "bg-yellow-300 dark:bg-yellow-700 font-semibold text-yellow-900 dark:text-yellow-100";
    } else if (square.isRopeStart) {
        classes += "bg-emerald-200 dark:bg-emerald-800 text-emerald-900 dark:text-emerald-100";
    } else if (square.isSnakeHead) {
        classes += "bg-red-200 dark:bg-red-800 text-red-900 dark:text-red-100";
    } else if (VIRTUE_SQUARES.includes(square.id) || VICE_SQUARES.includes(square.id)) { // Squares that are just part of a snake/rope path or named
        classes += "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200";
    }
     else {
        classes += "bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-300";
    }
    // Color based on row for subtle pattern
    // const rowIndex = displayBoard.findIndex(row => row.includes(square));
    // if (rowIndex !== -1 && rowIndex % 2 === 0) {
    //    classes += square.isRopeStart || square.isSnakeHead || square.id === BOARD_SIZE || square.id === 68 ? "" : " bg-opacity-80";
    // }


    return classes;
  }

  if (displayBoard.length === 0) {
    return <div className="text-center p-8">Loading Sarp-Rajju board...</div>;
  }

  return (
    <Card className="mt-8 shadow-xl overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-primary/10 to-accent/10">
        <CardTitle className="text-2xl font-semibold text-primary">Sarp-Rajju Game</CardTitle>
        <CardDescription className="text-muted-foreground">
          Navigate the karmic path. Ropes (Virtues) ascend, Snakes (Vices) descend. Reach Moksha (Square 72).
        </CardDescription>
      </CardHeader>
      <CardContent className="p-2 sm:p-4 md:p-6">
        <div 
            className="grid gap-0.5 border-2 border-amber-600 dark:border-amber-400 rounded-lg p-1 shadow-xl bg-stone-200 dark:bg-stone-900"
            style={{ gridTemplateColumns: `repeat(${NUM_COLS}, minmax(0, 1fr))` }}
            aria-label="Sarp-Rajju game board"
        >
          {displayBoard.map((row, rowIndex) => 
            row.map((square, colIndex) => {
              if (!square) return <div key={`empty-${rowIndex}-${colIndex}`} className="aspect-square"></div>;
              return (
                <div
                  key={square.id}
                  className={getSquareClasses(square)}
                  title={square.name ? `${square.id}: ${square.name}` : `Square ${square.id}`}
                  role="gridcell"
                  aria-label={square.name ? `Square ${square.id}, ${square.name}` : `Square ${square.id}`}
                >
                  <span className="text-xs font-medium absolute top-0.5 left-0.5 text-stone-500 dark:text-stone-400">{square.id}</span>
                  
                  <div className="flex items-center justify-center w-full h-full">
                    {square.isRopeStart && <ArrowUpCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400" title={`Rope to ${square.isRopeStart}`} />}
                    {square.isSnakeHead && <ArrowDownCircle className="h-5 w-5 text-red-600 dark:text-red-400" title={`Snake to ${square.isSnakeHead}`} />}
                  </div>

                  {square.name && (
                    <span className="text-[0.5rem] sm:text-[0.6rem] leading-tight absolute bottom-0.5 px-0.5 w-full truncate">
                      {square.name.split(' ')[0]} {/* Show first word of name */}
                    </span>
                  )}
                  
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    {players.map(p => 
                      p.position === square.id && (
                        <div 
                            key={`player-${p.id}-at-${square.id}`} 
                            className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full ${p.color} border-2 border-white dark:border-gray-900 shadow-lg flex items-center justify-center ${p.textColor} text-xs font-bold`}
                            title={`Player ${p.id + 1}`}
                        >
                          P{p.id + 1}
                        </div>
                      )
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="mt-6 text-center space-y-4">
          <div className="p-3 bg-secondary/50 rounded-lg shadow text-secondary-foreground min-h-[60px] flex items-center justify-center">
            <p className="text-md font-medium whitespace-pre-line">{gameMessage}</p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {diceRoll !== null && !winner && (
                <p className="text-xl">Dice Roll: <span className="font-bold text-accent text-3xl">{diceRoll}</span></p>
            )}
            {!winner ? (
              <Button onClick={rollDice} className="bg-accent hover:bg-accent/90 text-accent-foreground px-6 py-3 text-lg shadow-md">
                <Dices className="mr-2 h-6 w-6" /> Roll (Player {currentPlayerIndex + 1})
              </Button>
            ) : (
                 <p className="text-2xl font-bold text-green-500">
                    Player {winner.id + 1} is the Winner!
                </p>
            )}
            <Button onClick={resetGame} variant="outline" className="px-6 py-3 text-lg shadow-md">
              <RotateCcw className="mr-2 h-5 w-5" /> Reset
            </Button>
          </div>
        </div>
        
        <div className="mt-6 p-3 border border-dashed border-muted-foreground/50 rounded-md bg-card text-xs text-muted-foreground">
            <h4 className="font-semibold text-foreground mb-1">Legend:</h4>
            <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                <p><ArrowUpCircle className="inline h-4 w-4 mr-1 text-emerald-600 dark:text-emerald-400" /> Rope (Virtue) - Ascend</p>
                <p><ArrowDownCircle className="inline h-4 w-4 mr-1 text-red-600 dark:text-red-400" /> Snake (Vice) - Descend</p>
                <p><span className="inline-block w-3 h-3 rounded-full bg-yellow-300 dark:bg-yellow-700 align-middle mr-1 border border-stone-400"></span> Key Goal Squares</p>
                <p><span className="inline-block w-3 h-3 rounded-full bg-stone-50 dark:bg-stone-800 align-middle mr-1 border border-stone-400"></span> Neutral Square</p>
            </div>
            <p className="mt-2">Player 1: <span className={`inline-block w-3 h-3 rounded-full ${players[0]?.color} align-middle mr-1 shadow`}></span> Player 2: <span className={`inline-block w-3 h-3 rounded-full ${players[1]?.color} align-middle mr-1 shadow`}></span></p>
            <p className="mt-1">Goal: Be the first to reach square 72 (Moksha).</p>
        </div>
      </CardContent>
    </Card>
  );
}

