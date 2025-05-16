
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import type { ChauparPlayer, ChauparPawn } from '@/types/iks';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dices, RotateCcw, User, Bot } from 'lucide-react';

const NUM_PLAYERS = 2;
const PAWNS_PER_PLAYER = 4;
const PATH_LENGTH = 24; // Simplified linear path for each player arm before center
const HOME_AREA_SIZE = 4; // Number of squares visually representing home
const FINISH_AREA_SIZE = 1; // Single finish square in center (conceptually)

const PLAYER_COLORS = [
  { color: 'bg-red-500', textColor: 'text-white', name: 'Player 1 (Red)' },
  { color: 'bg-blue-500', textColor: 'text-white', name: 'Player 2 (Blue)' },
  // Add more for 3 or 4 players if needed
];

// Initial state for a pawn
const createInitialPawn = (id: number, playerColor: string): ChauparPawn => ({
  id,
  position: -1, // -1 for home
  color: playerColor,
});

// Initial state for a player
const createInitialPlayer = (id: number): ChauparPlayer => ({
  id,
  name: PLAYER_COLORS[id].name,
  pawns: Array.from({ length: PAWNS_PER_PLAYER }, (_, i) => createInitialPawn(i, PLAYER_COLORS[id].color)),
  completedPawns: 0,
  // These would be more complex in a full cross-board, simplified here
  startSquareOnTrack: 0, 
  homeExitSquare: 0, 
  color: PLAYER_COLORS[id].color,
  textColor: PLAYER_COLORS[id].textColor,
});

export function ChauparBoard() {
  const [players, setPlayers] = useState<ChauparPlayer[]>(() =>
    Array.from({ length: NUM_PLAYERS }, (_, i) => createInitialPlayer(i))
  );
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [diceRoll, setDiceRoll] = useState<number | null>(null);
  const [selectedPawn, setSelectedPawn] = useState<{ playerIndex: number; pawnId: number } | null>(null);
  const [winner, setWinner] = useState<ChauparPlayer | null>(null);
  const [gameMessage, setGameMessage] = useState<string>(`${PLAYER_COLORS[0].name}'s turn. Roll the dice!`);
  const [isAiOpponent, setIsAiOpponent] = useState(true); // AI for Player 2

  const resetGame = useCallback(() => {
    setPlayers(Array.from({ length: NUM_PLAYERS }, (_, i) => createInitialPlayer(i)));
    setCurrentPlayerIndex(0);
    setDiceRoll(null);
    setSelectedPawn(null);
    setWinner(null);
    setGameMessage(`${PLAYER_COLORS[0].name}'s turn. Roll the dice!`);
  }, []);

  const rollDice = () => {
    if (winner || (isAiOpponent && currentPlayerIndex === 1)) return;

    let roll = 0;
    // Simulate 4 cowrie shells (0 or 1 each). Sum of 1s. If sum is 0, result is 8 (grace).
    // Some variations use 6 shells or different scoring. This matches common "throw_dice" logic.
    const shellValues = Array.from({ length: 4 }, () => Math.random() < 0.5 ? 1 : 0);
    const sum = shellValues.reduce((acc, val) => acc + val, 0);
    
    // Common Chaupar dice rules: 1, 2, 3, 4, 5, 6, 10 (grace), 25 (grace)
    // Simplified for this version: 1-6 from standard dice, or use Python example's cowrie logic
    // For now, using the Python example's cowrie logic (sum of 4 0/1s, or 8 if sum is 0)
    roll = sum === 0 ? 8 : sum; 
    // Another common simplification for dice: random 1-6
    // roll = Math.floor(Math.random() * 6) + 1;

    setDiceRoll(roll);
    setGameMessage(`${players[currentPlayerIndex].name} rolled a ${roll}. Select a pawn to move.`);
    setSelectedPawn(null); // Clear pawn selection after rolling

    // Check if any pawn can move with this roll
    const currentPlayer = players[currentPlayerIndex];
    const canMoveAnyPawn = currentPlayer.pawns.some(pawn => {
        if (pawn.position === -2) return false; // Completed
        if (pawn.position === -1) return [1, 6, 8].includes(roll); // Can enter from home
        return true; // Can always move if on board
    });

    if (!canMoveAnyPawn) {
        setGameMessage(`${players[currentPlayerIndex].name} rolled ${roll}. No valid moves. Turn skipped.`);
        setTimeout(() => switchTurn(roll), 1500); // Auto-switch turn after delay
    }
  };

  const switchTurn = (lastRoll: number | null) => {
    if (winner) return;
    // Extra turn on rolls of 6 or 8 (common Chaupar rule)
    if (lastRoll && (lastRoll === 6 || lastRoll === 8)) {
      setGameMessage(`${players[currentPlayerIndex].name} gets an extra turn! Roll again.`);
      setDiceRoll(null);
      setSelectedPawn(null);
      // AI handles its own extra turn if applicable
      if (isAiOpponent && currentPlayerIndex === 1) {
          setTimeout(aiMakeMove, 500);
      }
    } else {
      const nextPlayerIndex = (currentPlayerIndex + 1) % NUM_PLAYERS;
      setCurrentPlayerIndex(nextPlayerIndex);
      setDiceRoll(null);
      setSelectedPawn(null);
      setGameMessage(`${players[nextPlayerIndex].name}'s turn. Roll the dice!`);
       if (isAiOpponent && nextPlayerIndex === 1) {
          setTimeout(aiMakeMove, 500);
      }
    }
  };

  const handlePawnClick = (playerIndex: number, pawnId: number) => {
    if (winner || currentPlayerIndex !== playerIndex || !diceRoll || (isAiOpponent && currentPlayerIndex === 1) ) {
      return;
    }

    const player = players[playerIndex];
    const pawn = player.pawns[pawnId];

    if (pawn.position === -2) { // Completed
      setGameMessage("This pawn has completed its journey.");
      return;
    }
    if (pawn.position === -1 && ![1, 6, 8].includes(diceRoll)) { // In home, cannot enter
      setGameMessage(`Need a 1, 6, or 8 to enter a pawn. You rolled ${diceRoll}.`);
      return;
    }
    
    // If a pawn can move, mark it as selected or move it
    // For simplicity now, directly attempt to move
    movePawn(playerIndex, pawnId, diceRoll);
  };

  const movePawn = (playerIndex: number, pawnId: number, steps: number) => {
    let newPlayers = players.map(p => ({
      ...p,
      pawns: p.pawns.map(pawn => ({ ...pawn }))
    }));
    const player = newPlayers[playerIndex];
    const pawn = player.pawns[pawnId];

    let message = "";

    if (pawn.position === -1) { // In home
      if ([1, 6, 8].includes(steps)) { // Entry condition
        pawn.position = 0; // player.homeExitSquare; simplified to 0
        message = `${player.name}'s pawn ${pawnId + 1} enters the board.`;
      } else {
        // This case should be handled by handlePawnClick, but as a safeguard:
        setGameMessage(`Pawn ${pawnId+1} cannot enter with a ${steps}.`);
        return; 
      }
    } else { // On board
      let newPosition = pawn.position + steps;
      // Path length for finishing (simplified)
      // In a real Chaupar board, this logic is much more complex due to specific player paths
      if (newPosition >= PATH_LENGTH) { 
        pawn.position = -2; // Mark as completed
        player.completedPawns += 1;
        message = `${player.name}'s pawn ${pawnId + 1} reached the center!`;
      } else {
        pawn.position = newPosition;
        message = `${player.name}'s pawn ${pawnId + 1} moves to square ${pawn.position + 1}.`;
      }
    }

    setPlayers(newPlayers);
    setGameMessage(message);

    if (player.completedPawns === PAWNS_PER_PLAYER) {
      setWinner(player);
      setGameMessage(`${player.name} has won the game! 🎉`);
      return;
    }
    
    // Check for opponent captures (Simplified: no captures yet)
    // Check for landing on safe spots (Simplified: no safe spots yet)

    switchTurn(steps);
  };

  const aiMakeMove = useCallback(() => {
    if (winner || currentPlayerIndex !== 1) return; // AI is Player 2 (index 1)

    const aiPlayer = players[1];
    let roll = 0;
    const shellValues = Array.from({ length: 4 }, () => Math.random() < 0.5 ? 1 : 0);
    const sum = shellValues.reduce((acc, val) => acc + val, 0);
    roll = sum === 0 ? 8 : sum;
    
    setDiceRoll(roll); // Show AI's roll

    // AI Logic: Find a valid pawn to move
    // Prioritize moving pawns already on board, then entering new pawns
    let movablePawnsOnBoard = aiPlayer.pawns.filter(p => p.position >= 0 && p.position !== -2);
    let pawnsInHome = aiPlayer.pawns.filter(p => p.position === -1);

    let chosenPawnId = -1;

    if (movablePawnsOnBoard.length > 0) {
      // Try to move the pawn closest to finishing if multiple are on board
      movablePawnsOnBoard.sort((a, b) => b.position - a.position); // Higher position is closer
      chosenPawnId = movablePawnsOnBoard[0].id;
    } else if (pawnsInHome.length > 0 && [1, 6, 8].includes(roll)) {
      chosenPawnId = pawnsInHome[0].id; // Enter first available pawn from home
    }

    if (chosenPawnId !== -1) {
      setGameMessage(`AI (${aiPlayer.name}) rolled ${roll}, moving pawn ${chosenPawnId + 1}.`);
      setTimeout(() => { // Short delay to simulate thinking & show roll
        movePawn(1, chosenPawnId, roll);
      }, 1000);
    } else {
      setGameMessage(`AI (${aiPlayer.name}) rolled ${roll}. No valid moves. Turn skipped.`);
      setTimeout(() => switchTurn(roll), 1500);
    }
  }, [players, winner, currentPlayerIndex]);

  // Trigger AI move if it's AI's turn
  useEffect(() => {
    if (isAiOpponent && currentPlayerIndex === 1 && !winner && !diceRoll) {
      setTimeout(aiMakeMove, 1000); // Initial delay for AI's first turn or after player's turn
    }
  }, [currentPlayerIndex, isAiOpponent, winner, diceRoll, aiMakeMove]);


  const getPawnDisplayPosition = (pawn: ChauparPawn, playerIndex: number) => {
    if (pawn.position === -1) return `H`; // Home
    if (pawn.position === -2) return `F`; // Finished
    return `${pawn.position + 1}`; // 1-indexed display
  };

  return (
    <Card className="mt-8 shadow-lg w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-primary">Chaupar (Pachisi) Game</CardTitle>
        <CardDescription>
          Simplified 2-player version. Roll dice, move your pawns to the center.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Game Board Area - Simplified Visual */}
          <div className="space-y-4">
            {players.map((player, pIndex) => (
              <div key={player.id} className={`p-3 rounded-lg border-2 ${player.id === currentPlayerIndex && !winner ? 'border-accent shadow-md' : 'border-muted'} ${player.color} ${player.textColor}`}>
                <h3 className="text-lg font-semibold mb-2 flex items-center">
                  {player.name} {player.id === currentPlayerIndex && !winner && <Dices className="ml-2 h-5 w-5 animate-spin" />}
                  {player.id === 1 && isAiOpponent && <Bot className="ml-2 h-5 w-5" />}
                </h3>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {player.pawns.map(pawn => (
                    <Button
                      key={pawn.id}
                      variant="outline"
                      className={`h-16 text-lg font-bold flex flex-col items-center justify-center 
                                  ${pawn.color} ${player.textColor} border-2 border-current 
                                  hover:opacity-80 disabled:opacity-50
                                  ${selectedPawn?.playerIndex === pIndex && selectedPawn.pawnId === pawn.id ? 'ring-4 ring-offset-2 ring-yellow-400' : ''}`}
                      onClick={() => handlePawnClick(pIndex, pawn.id)}
                      disabled={winner !== null || currentPlayerIndex !== pIndex || !diceRoll || (pawn.position === -1 && ![1,6,8].includes(diceRoll ?? 0)) || pawn.position === -2 || (isAiOpponent && currentPlayerIndex === 1) }
                      aria-label={`Player ${pIndex + 1} Pawn ${pawn.id + 1} at ${getPawnDisplayPosition(pawn, pIndex)}`}
                    >
                      <span>P{pawn.id + 1}</span>
                      <span className="text-sm mt-1">{getPawnDisplayPosition(pawn, pIndex)}</span>
                    </Button>
                  ))}
                </div>
                <p className="text-sm mt-2">Completed: {player.completedPawns}/{PAWNS_PER_PLAYER}</p>
              </div>
            ))}
          </div>

          {/* Game Controls and Status */}
          <div className="mt-6 text-center space-y-3 p-4 bg-secondary/30 rounded-lg">
            <p className={`text-lg font-medium min-h-[2.5em] p-2 rounded-md ${winner ? 'bg-green-200 text-green-800' : 'bg-background text-foreground'}`}>
              {gameMessage}
            </p>
            
            {diceRoll !== null && !winner && (
              <p className="text-2xl font-bold text-accent">Dice Roll: {diceRoll}</p>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              {!winner && (
                <Button 
                  onClick={rollDice} 
                  disabled={diceRoll !== null || (isAiOpponent && currentPlayerIndex === 1)}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 text-lg shadow-md"
                >
                  <Dices className="mr-2 h-6 w-6" /> Roll Dice
                </Button>
              )}
              {winner && (
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  🎉 {winner.name} Wins! 🎉
                </p>
              )}
              <Button onClick={resetGame} variant="outline" className="px-6 py-3 text-lg shadow-md">
                <RotateCcw className="mr-2 h-5 w-5" /> Reset Game
              </Button>
            </div>
             <div className="mt-2">
                <label htmlFor="aiToggleChaupar" className="flex items-center justify-center gap-2 text-sm text-muted-foreground cursor-pointer">
                    <input 
                        type="checkbox" 
                        id="aiToggleChaupar" 
                        checked={isAiOpponent} 
                        onChange={() => {
                            setIsAiOpponent(!isAiOpponent);
                            if (currentPlayerIndex === 1 && !isAiOpponent && !winner) { // If AI was off and now turned on for AI's turn
                                setTimeout(aiMakeMove, 500);
                            }
                        }}
                        className="form-checkbox h-4 w-4 text-primary focus:ring-primary border-muted-foreground rounded"
                    />
                    AI for Player 2 (Blue)
                </label>
            </div>
          </div>
        </div>
        <div className="mt-4 p-4 border rounded-md bg-card text-sm text-muted-foreground">
            <h4 className="font-semibold text-foreground mb-2">How to Play (Simplified Chaupar):</h4>
            <ul className="list-disc list-inside ml-4 space-y-1">
                <li>Players take turns rolling dice (simulated cowrie shells: 1-6, or 8 for grace).</li>
                <li>Red (Player 1) plays first.</li>
                <li>A pawn can enter the board from home (H) on a roll of 1, 6, or 8.</li>
                <li>Click "Roll Dice", then click on a pawn you want to move.</li>
                <li>Pawns move along a simplified linear track of {PATH_LENGTH} squares. The goal is to get all 4 pawns to the finish (F).</li>
                <li>A roll of 6 or 8 grants an extra turn.</li>
                <li>First player to get all 4 pawns to the finish wins.</li>
                <li>Capturing and safe spots are not implemented in this version.</li>
            </ul>
        </div>
      </CardContent>
    </Card>
  );
}


    