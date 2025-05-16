
'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { ChauparPlayer, ChauparPawn } from '@/types/iks'; 
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dices, RotateCcw, Bot } from 'lucide-react';

const NUM_PLAYERS = 2;
const PAWNS_PER_PLAYER = 4;
const PATH_LENGTH = 24; 

// Canvas and drawing constants
const CANVAS_WIDTH = 500;
const CANVAS_HEIGHT = 500;
const PATH_RADIUS = 180;
const CENTER_X = CANVAS_WIDTH / 2;
const CENTER_Y = CANVAS_HEIGHT / 2;
const PAWN_RADIUS = 12;
const SQUARE_RADIUS = 15; 

const PLAYER_COLORS_DATA = [
  { color: 'blue', canvasColor: 'rgba(0, 0, 255, 0.8)', textColor: 'text-white', name: 'Player 1 (Blue)' },
  { color: 'red', canvasColor: 'rgba(255, 0, 0, 0.8)', textColor: 'text-white', name: 'Player 2 (Red)' },
];

const createInitialPawn = (id: number): ChauparPawn => ({
  id,
  position: -1, 
  color: '', // Color will be from player
});

const createInitialPlayer = (id: number): ChauparPlayer => ({
  id,
  name: PLAYER_COLORS_DATA[id].name,
  pawns: Array.from({ length: PAWNS_PER_PLAYER }, (_, i) => createInitialPawn(i)),
  completedPawns: 0,
  startSquareOnTrack: 0, 
  homeExitSquare: 0,    
  color: PLAYER_COLORS_DATA[id].color,
  textColor: PLAYER_COLORS_DATA[id].textColor,
});

const pathCoords: [number, number][] = [];
for (let i = 0; i < PATH_LENGTH; i++) {
  const angle = (2 * Math.PI / PATH_LENGTH) * i - Math.PI / 2; 
  const x = CENTER_X + PATH_RADIUS * Math.cos(angle);
  const y = CENTER_Y + PATH_RADIUS * Math.sin(angle);
  pathCoords.push([x, y]);
}

const homePawnDisplayCoords: { [playerIndex: number]: [number, number][] } = {
  0: [[50, CANVAS_HEIGHT - 70], [100, CANVAS_HEIGHT - 70], [50, CANVAS_HEIGHT - 120], [100, CANVAS_HEIGHT - 120]], 
  1: [[CANVAS_WIDTH - 100, 70], [CANVAS_WIDTH - 50, 70], [CANVAS_WIDTH - 100, 120], [CANVAS_WIDTH - 50, 120]], 
};
const finishAreaCoord: [number, number] = [CENTER_X, CENTER_Y];


export function ChauparBoard() {
  const [players, setPlayers] = useState<ChauparPlayer[]>(() =>
    Array.from({ length: NUM_PLAYERS }, (_, i) => createInitialPlayer(i))
  );
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [diceRoll, setDiceRoll] = useState<number | null>(null);
  const [selectedPawn, setSelectedPawn] = useState<{ playerIndex: number; pawnId: number } | null>(null);
  const [winner, setWinner] = useState<ChauparPlayer | null>(null);
  const [gameMessage, setGameMessage] = useState<string>(`${PLAYER_COLORS_DATA[0].name}'s turn. Roll the dice!`);
  const [isAiOpponent, setIsAiOpponent] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const resetGame = useCallback(() => {
    setPlayers(Array.from({ length: NUM_PLAYERS }, (_, i) => createInitialPlayer(i)));
    setCurrentPlayerIndex(0);
    setDiceRoll(null);
    setSelectedPawn(null);
    setWinner(null);
    setGameMessage(`${PLAYER_COLORS_DATA[0].name}'s turn. Roll the dice!`);
  }, []);

  const drawGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.fillStyle = 'hsl(var(--card))'; // Match card background
    ctx.fillRect(0,0, CANVAS_WIDTH, CANVAS_HEIGHT);


    // Draw path squares
    ctx.strokeStyle = 'hsl(var(--muted-foreground))';
    ctx.lineWidth = 1;
    pathCoords.forEach(([x, y], index) => {
      ctx.beginPath();
      ctx.arc(x, y, SQUARE_RADIUS, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'hsl(var(--foreground))';
      ctx.font = '10px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText((index + 1).toString(), x, y);
    });
    
    // Draw home areas outlines
    ctx.strokeStyle = PLAYER_COLORS_DATA[0].canvasColor;
    ctx.strokeRect(20, CANVAS_HEIGHT - 150, 150, 130);
    ctx.fillStyle = 'hsl(var(--foreground))';
    ctx.fillText("P1 Home", 95, CANVAS_HEIGHT - 15);

    ctx.strokeStyle = PLAYER_COLORS_DATA[1].canvasColor;
    ctx.strokeRect(CANVAS_WIDTH - 170, 20, 150, 130);
    ctx.fillStyle = 'hsl(var(--foreground))';
    ctx.fillText("P2 Home", CANVAS_WIDTH - 95, 15);

    // Draw finish area (center circle)
    ctx.beginPath();
    ctx.arc(finishAreaCoord[0], finishAreaCoord[1], SQUARE_RADIUS * 1.5, 0, Math.PI * 2);
    ctx.fillStyle = 'lightgreen';
    ctx.fill();
    ctx.strokeStyle = 'hsl(var(--muted-foreground))';
    ctx.stroke();
    ctx.fillStyle = 'hsl(var(--foreground))';
    ctx.fillText("Finish", finishAreaCoord[0], finishAreaCoord[1]);

    // Draw pawns
    players.forEach((player, pIndex) => {
      player.pawns.forEach((pawn, pawnId) => {
        let drawX, drawY;
        ctx.fillStyle = PLAYER_COLORS_DATA[pIndex].canvasColor;
        ctx.strokeStyle = 'hsl(var(--background))'; // Contrast border
        ctx.lineWidth = 2;

        if (pawn.position === -1) { // Home
          [drawX, drawY] = homePawnDisplayCoords[pIndex][pawnId];
        } else if (pawn.position === -2) { // Finished
          const offsetFactor = pawnId * (PAWN_RADIUS / 2);
          drawX = finishAreaCoord[0] + (pIndex === 0 ? -PAWN_RADIUS + offsetFactor : PAWN_RADIUS - offsetFactor);
          drawY = finishAreaCoord[1] + (pawnId % 2 === 0 ? -5 : 5) ;
        } else { // On path
          [drawX, drawY] = pathCoords[pawn.position % pathCoords.length];
        }

        ctx.beginPath();
        ctx.arc(drawX, drawY, PAWN_RADIUS, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Highlight selected pawn
        if (selectedPawn && selectedPawn.playerIndex === pIndex && selectedPawn.pawnId === pawnId) {
          ctx.strokeStyle = 'yellow';
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      });
    });
  }, [players, selectedPawn]);

  useEffect(() => {
    drawGame();
  }, [drawGame]);


  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (winner || (isAiOpponent && currentPlayerIndex === 1 && !selectedPawn)) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const clickY = event.clientY - rect.top;

    const player = players[currentPlayerIndex];

    if (!selectedPawn) {
      if (!diceRoll) {
        setGameMessage("Please roll the dice first!");
        return;
      }
      for (let pawnId = 0; pawnId < player.pawns.length; pawnId++) {
        const pawn = player.pawns[pawnId];
        if (pawn.position === -2) continue; 

        let pawnDrawX, pawnDrawY;
        if (pawn.position === -1) {
          [pawnDrawX, pawnDrawY] = homePawnDisplayCoords[currentPlayerIndex][pawnId];
        } else {
          [pawnDrawX, pawnDrawY] = pathCoords[pawn.position % pathCoords.length];
        }
        const dist = Math.sqrt((pawnDrawX - clickX) ** 2 + (pawnDrawY - clickY) ** 2);
        if (dist < PAWN_RADIUS + 5) { // Increased click radius slightly
           if (pawn.position === -1 && ![1,6,8].includes(diceRoll!)) {
               setGameMessage(`Pawn ${pawnId+1} needs 1, 6, or 8 to enter. You rolled ${diceRoll}.`);
               return;
           }
          setSelectedPawn({ playerIndex: currentPlayerIndex, pawnId });
          setGameMessage(`${player.name} selected pawn ${pawnId + 1}. Click pawn again to move.`);
          return;
        }
      }
      setGameMessage("Click on one of your pawns to select it.");
    } else {
      // A pawn is selected, try to move it (by clicking it again)
      const pawnToMove = player.pawns[selectedPawn.pawnId];
      let pawnDrawX, pawnDrawY;
       if (pawnToMove.position === -1) {
          [pawnDrawX, pawnDrawY] = homePawnDisplayCoords[currentPlayerIndex][selectedPawn.pawnId];
        } else if (pawnToMove.position === -2) {
            setSelectedPawn(null); // Cannot move completed pawn
            setGameMessage("This pawn has finished. Select another.");
            return;
        } else {
          [pawnDrawX, pawnDrawY] = pathCoords[pawnToMove.position % pathCoords.length];
        }
      const dist = Math.sqrt((pawnDrawX - clickX) ** 2 + (pawnDrawY - clickY) ** 2);

      if (dist < PAWN_RADIUS + 5) { 
        if (diceRoll === null) {
            setGameMessage("Error: Dice not rolled. Please roll dice.");
            setSelectedPawn(null);
            return;
        }
        movePawn(selectedPawn.playerIndex, selectedPawn.pawnId, diceRoll);
      } else {
        // Clicked elsewhere, deselect
        setSelectedPawn(null); 
        setGameMessage(`${player.name}'s turn. Roll: ${diceRoll}. Click pawn to select.`);
      }
    }
  };

  const rollDiceAction = () => {
    if (winner || (isAiOpponent && currentPlayerIndex === 1)) return;
    if (selectedPawn) {
        setGameMessage("Move your selected pawn first or click it again to deselect.");
        return;
    }

    let roll = 0;
    const shellValues = Array.from({ length: 4 }, () => Math.random() < 0.5 ? 1 : 0);
    const sum = shellValues.reduce((acc, val) => acc + val, 0);
    roll = sum === 0 ? 8 : sum; 

    setDiceRoll(roll);
    setSelectedPawn(null); 
    
    const currentPlayer = players[currentPlayerIndex];
    const canMoveAnyPawn = currentPlayer.pawns.some(pawn => {
        if (pawn.position === -2) return false; 
        if (pawn.position === -1) return [1, 6, 8].includes(roll);
        return true; 
    });

    if (!canMoveAnyPawn) {
        setGameMessage(`${players[currentPlayerIndex].name} rolled ${roll}. No valid moves. Turn skipped.`);
        setTimeout(() => switchTurn(roll), 1500);
    } else {
        setGameMessage(`${players[currentPlayerIndex].name} rolled a ${roll}. Select a pawn to move.`);
    }
  };

  const switchTurn = (lastRoll: number | null) => {
    if (winner) return;
    if (lastRoll && (lastRoll === 6 || lastRoll === 8)) {
      setGameMessage(`${players[currentPlayerIndex].name} gets an extra turn! Roll again.`);
      setDiceRoll(null);
      setSelectedPawn(null);
      if (isAiOpponent && currentPlayerIndex === 1 && !winner) {
          setTimeout(aiMakeMove, 500);
      }
    } else {
      const nextPlayerIndex = (currentPlayerIndex + 1) % NUM_PLAYERS;
      setCurrentPlayerIndex(nextPlayerIndex);
      setDiceRoll(null);
      setSelectedPawn(null);
      setGameMessage(`${PLAYER_COLORS_DATA[nextPlayerIndex].name}'s turn. Roll the dice!`);
       if (isAiOpponent && nextPlayerIndex === 1 && !winner) {
          setTimeout(aiMakeMove, 500);
      }
    }
  };

  const movePawn = (playerIndex: number, pawnId: number, steps: number) => {
    let newPlayers = players.map(p => ({
      ...p,
      pawns: p.pawns.map(pawn => ({ ...pawn }))
    }));
    const player = newPlayers[playerIndex];
    const pawn = player.pawns[pawnId];
    let message = "";

    if (pawn.position === -1) { 
      if ([1, 6, 8].includes(steps)) { 
        pawn.position = player.homeExitSquare; 
        message = `${player.name}'s pawn ${pawnId + 1} enters the board.`;
      } else {
        // This case should ideally be caught before calling movePawn by handleCanvasClick or rollDiceAction
        setGameMessage(`Pawn ${pawnId+1} cannot enter with a ${steps}. Invalid move.`);
        setSelectedPawn(null); 
        return; 
      }
    } else { 
      let newPosition = pawn.position + steps;
      if (newPosition >= PATH_LENGTH) { 
        pawn.position = -2; 
        player.completedPawns += 1;
        message = `${player.name}'s pawn ${pawnId + 1} reached the center!`;
      } else {
        pawn.position = newPosition;
        message = `${player.name}'s pawn ${pawnId + 1} moves to square ${pawn.position + 1}.`;
      }
    }

    setPlayers(newPlayers);
    setSelectedPawn(null); 

    if (player.completedPawns === PAWNS_PER_PLAYER) {
      setWinner(player);
      setGameMessage(`${player.name} has won the game! 🎉`);
      return;
    }
    
    setGameMessage(message); 
    setTimeout(() => switchTurn(steps), selectedPawn ? 0 : 300); // If selectedPawn was just moved, switch immediately. Else slight delay.
  };

  const aiMakeMove = useCallback(() => {
    if (winner || currentPlayerIndex !== 1) return; 

    const aiPlayer = players[1];
    let roll = 0;
    const shellValues = Array.from({ length: 4 }, () => Math.random() < 0.5 ? 1 : 0);
    const sum = shellValues.reduce((acc, val) => acc + val, 0);
    roll = sum === 0 ? 8 : sum;
    
    // AI needs to "see" the dice roll
    setDiceRoll(roll); 

    // Short delay to simulate AI thinking after "rolling"
    setTimeout(() => {
        const currentAiPlayerState = players.find(p => p.id === 1); // Get fresh state
        if(!currentAiPlayerState) return;

        let movablePawns = currentAiPlayerState.pawns
            .map((pawn, id) => ({ ...pawn, id })) 
            .filter(p => p.position !== -2 && (p.position !== -1 || [1, 6, 8].includes(roll)));

        if (movablePawns.length === 0) {
          setGameMessage(`AI (${aiPlayer.name}) rolled ${roll}. No valid moves. Turn skipped.`);
          setTimeout(() => switchTurn(roll), 1500);
          return;
        }
        
        movablePawns.sort((a, b) => {
            if (a.position === -1 && b.position !== -1) return 1; 
            if (a.position !== -1 && b.position === -1) return -1;
            return b.position - a.position; 
        });
        
        const chosenPawn = movablePawns[0];

        setGameMessage(`AI (${aiPlayer.name}) rolled ${roll}, moving pawn ${chosenPawn.id + 1}.`);
        // Another delay before actual move execution
        setTimeout(() => { 
          movePawn(1, chosenPawn.id, roll);
        }, 700);
    }, 300); // Delay for AI "seeing" the roll
  }, [players, winner, currentPlayerIndex]); // Removed diceRoll from dependencies

  useEffect(() => {
    if (isAiOpponent && currentPlayerIndex === 1 && !winner && !diceRoll && !selectedPawn) {
      setTimeout(aiMakeMove, 1000); 
    }
  }, [currentPlayerIndex, isAiOpponent, winner, diceRoll, selectedPawn, aiMakeMove]);

  return (
    <Card className="mt-8 shadow-lg w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-primary">Chaupar (Pachisi) Game</CardTitle>
        <CardDescription>
          Canvas Version: Click dice, then click a pawn to select, click pawn again to move.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center">
        <canvas 
            ref={canvasRef} 
            width={CANVAS_WIDTH} 
            height={CANVAS_HEIGHT} 
            className="border-2 border-muted-foreground bg-secondary/20 shadow-md rounded-md cursor-pointer"
            onClick={handleCanvasClick}
            aria-label="Chaupar game board"
        />
        <div className="mt-6 text-center space-y-3 p-4 bg-secondary/30 rounded-lg w-full">
            <p className={`text-lg font-medium min-h-[2.5em] p-2 rounded-md ${winner ? 'bg-green-200 text-green-800' : 'bg-background text-foreground'}`}>
              {gameMessage}
            </p>
            
            {diceRoll !== null && !winner && (
              <p className="text-2xl font-bold text-accent">Dice Roll: {diceRoll}</p>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              {!winner && (
                <Button 
                  onClick={rollDiceAction} 
                  disabled={selectedPawn !== null || (isAiOpponent && currentPlayerIndex === 1)}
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
                <label htmlFor="aiToggleChauparCanvas" className="flex items-center justify-center gap-2 text-sm text-muted-foreground cursor-pointer">
                    <input 
                        type="checkbox" 
                        id="aiToggleChauparCanvas" 
                        checked={isAiOpponent} 
                        onChange={() => {
                            setIsAiOpponent(!isAiOpponent);
                             if (currentPlayerIndex === 1 && !isAiOpponent && !winner && !diceRoll && !selectedPawn) { 
                                setTimeout(aiMakeMove, 500);
                            }
                        }}
                        className="form-checkbox h-4 w-4 text-primary focus:ring-primary border-muted-foreground rounded"
                    />
                    AI for Player 2 (Red)
                </label>
            </div>
        </div>
        <div className="mt-4 p-4 border rounded-md bg-card text-sm text-muted-foreground w-full">
            <h4 className="font-semibold text-foreground mb-2">How to Play (Canvas Chaupar):</h4>
            <ul className="list-disc list-inside ml-4 space-y-1">
                <li>Players (Blue vs Red AI) take turns. Blue starts.</li>
                <li>Click "Roll Dice".</li>
                <li>After dice roll, click on one of your pawns on the canvas to select it. Pawns at home are near the corners.</li>
                <li>Click the selected pawn again to move it by the dice roll amount.</li>
                <li>A pawn enters the circular path from its home area on a roll of 1, 6, or 8.</li>
                <li>Pawns move along the circular path of {PATH_LENGTH} squares. The goal is to get all 4 pawns to the finish area (center green circle).</li>
                <li>A roll of 6 or 8 grants an extra turn.</li>
                <li>First player to get all 4 pawns to the finish wins.</li>
                <li>Simplified: No captures or safe spots in this version.</li>
            </ul>
        </div>
      </CardContent>
    </Card>
  );
}

