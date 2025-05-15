
'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { SarpRajjuSquare, SarpRajjuPlayer } from '@/types/iks';
import { Dices } from 'lucide-react';

const BOARD_SIZE = 72;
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

const initialPlayers: SarpRajjuPlayer[] = [
  { id: 0, position: 0, color: 'bg-red-500' },
  { id: 1, position: 0, color: 'bg-blue-500' },
];

export function SarpRajjuBoard() {
  const [board, setBoard] = useState<SarpRajjuSquare[]>([]);
  const [players, setPlayers] = useState<SarpRajjuPlayer[]>(initialPlayers);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [diceRoll, setDiceRoll] = useState<number | null>(null);
  const [winner, setWinner] = useState<SarpRajjuPlayer | null>(null);
  const [gameMessage, setGameMessage] = useState<string>('Player 1, roll the dice!');

  useEffect(() => {
    const newBoard: SarpRajjuSquare[] = [];
    for (let i = 1; i <= BOARD_SIZE; i++) {
      newBoard.push({
        id: i,
        name: SQUARE_NAMES[i],
        isRopeStart: ROPES[i],
        isSnakeHead: SNAKES[i],
      });
    }
    setBoard(newBoard.reverse()); // Reverse for typical top-to-bottom board rendering
  }, []);

  const rollDice = () => {
    if (winner) return;
    const roll = Math.floor(Math.random() * 6) + 1;
    setDiceRoll(roll);
    movePlayer(roll);
  };

  const movePlayer = (steps: number) => {
    const playerToMove = players[currentPlayerIndex];
    let newPosition = playerToMove.position + steps;

    if (newPosition > BOARD_SIZE) {
      newPosition = BOARD_SIZE - (newPosition - BOARD_SIZE); // Bounce back
    }

    let message = `Player ${playerToMove.id + 1} rolled ${steps} and moved to square ${newPosition}`;
    if (SQUARE_NAMES[newPosition]) {
        message += ` (${SQUARE_NAMES[newPosition]})`;
    }


    if (ROPES[newPosition]) {
      newPosition = ROPES[newPosition];
      message += `. Climbed a rope to ${newPosition}!`;
      if (SQUARE_NAMES[newPosition]) {
        message += ` (${SQUARE_NAMES[newPosition]})`;
      }
    } else if (SNAKES[newPosition]) {
      newPosition = SNAKES[newPosition];
      message += `. Slid down a snake to ${newPosition}!`;
      if (SQUARE_NAMES[newPosition]) {
        message += ` (${SQUARE_NAMES[newPosition]})`;
      }
    }
    
    const updatedPlayers = players.map(p =>
      p.id === playerToMove.id ? { ...p, position: newPosition } : p
    );
    setPlayers(updatedPlayers);

    if (newPosition === BOARD_SIZE) {
      setWinner(playerToMove);
      setGameMessage(`Player ${playerToMove.id + 1} wins by reaching Moksha!`);
    } else {
      const nextPlayerIndex = (currentPlayerIndex + 1) % players.length;
      setCurrentPlayerIndex(nextPlayerIndex);
      setGameMessage(message + `\nPlayer ${nextPlayerIndex + 1}'s turn.`);
    }
  };

  const resetGame = () => {
    setPlayers(initialPlayers.map(p => ({...p, position: 0}))); // Ensure position is reset
    setCurrentPlayerIndex(0);
    setDiceRoll(null);
    setWinner(null);
    setGameMessage('Player 1, roll the dice!');
  };
  
  // Simple grid for now, 10 columns
  const boardGrid = [];
  const reversedBoardForDisplay = [...board].reverse(); // Original order for id mapping
  for (let i = 0; i < BOARD_SIZE; i += 10) {
    boardGrid.push(reversedBoardForDisplay.slice(i, i + 10));
  }


  return (
    <Card className="mt-8 shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-primary">Sarp-Rajju Game Board</CardTitle>
        <CardDescription>
          An interactive version of Snakes and Ropes. Land on ropes to advance, but beware of snakes!
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-10 gap-1 p-2 border-2 border-primary rounded-lg bg-secondary/20 shadow-inner max-w-2xl mx-auto">
          {board.map((square) => (
            <div
              key={square.id}
              className={`aspect-square border border-muted-foreground/50 flex items-center justify-center relative 
                          ${square.isRopeStart ? 'bg-green-200' : ''} 
                          ${square.isSnakeHead ? 'bg-red-200' : ''}`}
              title={square.name || `Square ${square.id}`}
            >
              <span className="text-xs text-muted-foreground absolute top-0 left-0.5">{square.id}</span>
              {square.isRopeStart && <span className="text-lg">🪜</span>}
              {square.isSnakeHead && <span className="text-lg">🐍</span>}
              
              <div className="flex space-x-0.5">
                {players.map(p => 
                  p.position === square.id && (
                    <div key={`player-${p.id}-at-${square.id}`} className={`w-3 h-3 rounded-full ${p.color} border border-white`} />
                  )
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 text-center space-y-3">
          <p className="text-lg font-medium whitespace-pre-line">{gameMessage}</p>
          {diceRoll && <p className="text-xl">Dice Roll: <span className="font-bold text-accent">{diceRoll}</span></p>}
          
          {!winner && (
            <Button onClick={rollDice} className="bg-accent hover:bg-accent/90 text-accent-foreground">
              <Dices className="mr-2 h-5 w-5" /> Roll Dice (Player {currentPlayerIndex + 1})
            </Button>
          )}
          {winner && (
            <p className="text-2xl font-bold text-green-600">
              🎉 Player {winner.id + 1} is the Winner! 🎉
            </p>
          )}
           <Button onClick={resetGame} variant="outline" className="ml-4">
            Reset Game
          </Button>
        </div>
        
        <div className="mt-4 p-2 text-xs text-muted-foreground">
            <p><strong>Legend:</strong> 🪜 (Rope Start) 🐍 (Snake Head)</p>
            <p>Player 1: <span className="inline-block w-3 h-3 rounded-full bg-red-500 align-middle"></span> Player 2: <span className="inline-block w-3 h-3 rounded-full bg-blue-500 align-middle"></span></p>
            <p>Goal: Reach square 72 (Moksha).</p>
        </div>
      </CardContent>
    </Card>
  );
}
