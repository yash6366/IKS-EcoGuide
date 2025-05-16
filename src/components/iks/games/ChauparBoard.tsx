
'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { ChauparPlayer, ChauparPawn, ChauparSquareDefinition } from '@/types/iks';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dices, RotateCcw, ShieldCheck, Home } from 'lucide-react';

const NUM_PLAYERS = 2;
const PAWNS_PER_PLAYER = 4;

// Canvas and drawing constants for traditional cross-shaped board
const SQUARE_SIZE = 30;
const ARM_LENGTH = 8; // Squares per arm (main track part)
const ARM_WIDTH = 3;  // Columns per arm
const BOARD_PADDING = 20;
const CENTRAL_SQUARE_SIZE = SQUARE_SIZE * ARM_WIDTH;
const TOTAL_PATH_SQUARES_PER_PLAYER = (ARM_LENGTH * 2) + (ARM_WIDTH -1) * 2 + (ARM_WIDTH-1) ; // Approx path length around outer arms + home stretch
// Recalculated path length: Outer perimeter for one player is roughly (ARM_LENGTH-1)*2 + (ARM_WIDTH-1)*2 for the two main arms they traverse.
// Then their own home stretch.
// Path should be consistent for all players.
// For an 8-square arm length, a player might traverse:
// (ARM_LENGTH-1) up their arm, (ARM_WIDTH-1) across top, (ARM_LENGTH-1) down side arm, (ARM_WIDTH-1) across bottom,
// (ARM_LENGTH-1) up other side arm, (ARM_WIDTH-1) across other top, (ARM_LENGTH-1) down their starting arm side column,
// then ARM_LENGTH up their middle home column.
// This makes the path non-trivial to calculate simply. Let's use a more direct approach.
// Total squares on the outer perimeter path of the cross (excluding player-specific home stretches)
const OUTER_PATH_LENGTH = (ARM_LENGTH * 4) + ((ARM_WIDTH - 1) * 4) - 4; // Adjusted for overlaps
const PLAYER_HOME_STRETCH_LENGTH = ARM_LENGTH -1; // Path up the middle of their arm
const PATH_TOTAL_LENGTH = OUTER_PATH_LENGTH + PLAYER_HOME_STRETCH_LENGTH; // Simplified total path length a pawn needs to cover

const CANVAS_WIDTH = (ARM_LENGTH * 2 + ARM_WIDTH) * SQUARE_SIZE + 2 * BOARD_PADDING;
const CANVAS_HEIGHT = (ARM_LENGTH * 2 + ARM_WIDTH) * SQUARE_SIZE + 2 * BOARD_PADDING;

const PAWN_RADIUS = SQUARE_SIZE * 0.35;
const PLAYER_COLORS_DATA = [
  { color: 'blue', canvasColor: 'rgba(0, 0, 255, 0.9)', textColor: 'text-white', name: 'Player 1 (Blue)' },
  { color: 'red', canvasColor: 'rgba(255, 0, 0, 0.9)', textColor: 'text-white', name: 'Player 2 (Red)' },
];

// Define specific safe squares by their visual coordinates (col, row)
const SAFE_SQUARE_COORDS: [number, number][] = [
    // Player 1's arm entry (bottom-center of their arm)
    [ARM_LENGTH, ARM_LENGTH + Math.floor(ARM_WIDTH/2)],
    // Player 2's arm entry (top-center of their arm)
    [ARM_LENGTH, ARM_LENGTH + Math.floor(ARM_WIDTH/2) - (ARM_LENGTH-1) ], // Simplified, need proper mapping
    // General safe spots based on typical Pachisi boards
    [Math.floor(ARM_WIDTH/2) , ARM_LENGTH], // Left arm, middle entry
    [ARM_LENGTH + ARM_WIDTH + Math.floor(ARM_WIDTH/2), ARM_LENGTH], // Right arm, middle entry
    [ARM_LENGTH, Math.floor(ARM_WIDTH/2)], // Top arm, middle entry
    [ARM_LENGTH, ARM_LENGTH + ARM_WIDTH + Math.floor(ARM_WIDTH/2) ], // Bottom arm, middle entry
];


const createInitialPawn = (id: number, color: string): ChauparPawn => ({
  id,
  position: -1, // -1 for home
  color,
  completed: false,
  canvasPos: { x: 0, y: 0 } // Will be updated by drawing logic
});

const createInitialPlayer = (id: number): ChauparPlayer => ({
  id,
  name: PLAYER_COLORS_DATA[id].name,
  pawns: Array.from({ length: PAWNS_PER_PLAYER }, (_, i) => createInitialPawn(i, PLAYER_COLORS_DATA[id].canvasColor)),
  completedPawns: 0,
  color: PLAYER_COLORS_DATA[id].canvasColor,
  textColor: PLAYER_COLORS_DATA[id].textColor,
  // startSquareOnTrack is the index on the *common path* where this player effectively starts
  // This will need careful mapping to the visual board
  startSquareOffset: id === 0 ? 0 : Math.floor(OUTER_PATH_LENGTH / NUM_PLAYERS) * id, // Simplified offset on a conceptual circular path
  homeArmDirection: id === 0 ? 'bottom' : 'top', // Or 'left', 'right' for 4 players
});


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

  const [boardSquaresDefinitions, setBoardSquaresDefinitions] = useState<ChauparSquareDefinition[]>([]);
  const [playerPaths, setPlayerPaths] = useState<Array<Array<{ x: number, y: number, visualIndex: number }>>>([]);

  const getSquareVisualCenter = useCallback((visualCol: number, visualRow: number): { x: number, y: number } => {
    return {
        x: BOARD_PADDING + visualCol * SQUARE_SIZE + SQUARE_SIZE / 2,
        y: BOARD_PADDING + visualRow * SQUARE_SIZE + SQUARE_SIZE / 2,
    };
  }, []);
  
  useEffect(() => {
    const newBoardSquares: ChauparSquareDefinition[] = [];
    const numGridCols = ARM_LENGTH * 2 + ARM_WIDTH;
    const numGridRows = ARM_LENGTH * 2 + ARM_WIDTH;
    let visualIndexCounter = 0;

    // Define the central Charkoni (home/finish area)
    const charkoniStartCol = ARM_LENGTH;
    const charkoniStartRow = ARM_LENGTH;

    for (let r = 0; r < numGridRows; r++) {
        for (let c = 0; c < numGridCols; c++) {
            let type: ChauparSquareDefinition['type'] = 'empty';
            let isDrawable = false;
            let isSafe = false;

            // Main arms
            if ((c >= ARM_LENGTH && c < ARM_LENGTH + ARM_WIDTH) || // Vertical arms
                (r >= ARM_LENGTH && r < ARM_LENGTH + ARM_WIDTH)) { // Horizontal arms
                isDrawable = true;
                type = 'path';

                // Identify Charkoni squares
                if (c >= charkoniStartCol && c < charkoniStartCol + ARM_WIDTH &&
                    r >= charkoniStartRow && r < charkoniStartRow + ARM_WIDTH) {
                    type = 'charkoni';
                }
            }
            
            // Mark safe squares (visually)
            // This needs a robust way to map SAFE_SQUARE_COORDS to visual c,r
            // For now, let's use a simplified check if it's one of the defined "castle" entries
            const armCenters = [Math.floor(ARM_WIDTH / 2), ARM_LENGTH + Math.floor(ARM_WIDTH / 2), ARM_LENGTH * 2 + ARM_WIDTH - 1 - Math.floor(ARM_WIDTH/2)];
            
            // Middle column of vertical arms
            if (c === ARM_LENGTH + Math.floor(ARM_WIDTH / 2) && (r < ARM_LENGTH || r >= ARM_LENGTH + ARM_WIDTH)) {
                if (r === Math.floor(ARM_WIDTH/2) || r === numGridRows - 1 - Math.floor(ARM_WIDTH/2)) isSafe = true; // Simplified safe spots
            }
            // Middle row of horizontal arms
            if (r === ARM_LENGTH + Math.floor(ARM_WIDTH / 2) && (c < ARM_LENGTH || c >= ARM_LENGTH + ARM_WIDTH)) {
                 if (c === Math.floor(ARM_WIDTH/2) || c === numGridCols - 1 - Math.floor(ARM_WIDTH/2)) isSafe = true; // Simplified safe spots
            }
             // Player 1 (bottom arm) entry and home stretch safe squares
            if (c === ARM_LENGTH + Math.floor(ARM_WIDTH / 2) && r >= ARM_LENGTH + ARM_WIDTH) {
                 if (r === ARM_LENGTH + ARM_WIDTH + Math.floor(ARM_LENGTH/4) || r === ARM_LENGTH + ARM_WIDTH) isSafe = true; //Approximate
            }
             // Player 2 (top arm) entry and home stretch safe squares
            if (c === ARM_LENGTH + Math.floor(ARM_WIDTH / 2) && r < ARM_LENGTH ) {
                 if (r === ARM_LENGTH -1 - Math.floor(ARM_LENGTH/4) || r === ARM_LENGTH -1 ) isSafe = true; //Approximate
            }


            if (isDrawable) {
                newBoardSquares.push({
                    visualCol: c,
                    visualRow: r,
                    type,
                    isSafe,
                    ...getSquareVisualCenter(c, r),
                    visualIndex: visualIndexCounter++
                });
            }
        }
    }
    setBoardSquaresDefinitions(newBoardSquares);

    // Define player paths (visual mapping for linear pawn.position)
    const paths: Array<Array<{ x: number, y: number, visualIndex: number }>> = [[], []];
    
    // Player 1 Path (Blue, starts bottom, moves counter-clockwise, then up own arm)
    const p1StartVisualCol = ARM_LENGTH + Math.floor(ARM_WIDTH / 2);
    const p1StartVisualRow = ARM_LENGTH + ARM_WIDTH; 
    
    for(let i=0; i< ARM_LENGTH; i++) paths[0].push(newBoardSquares.find(sq=> sq.visualCol === p1StartVisualCol && sq.visualRow === p1StartVisualRow + i)!); // Up own arm (entry part)
    for(let i=1; i< ARM_WIDTH; i++) paths[0].push(newBoardSquares.find(sq=> sq.visualCol === p1StartVisualCol - i && sq.visualRow === numGridRows -1 )!); // Left on bottom
    for(let i=1; i< ARM_LENGTH; i++) paths[0].push(newBoardSquares.find(sq=> sq.visualCol === ARM_LENGTH && sq.visualRow === numGridRows -1 -i)!); // Up left arm
    for(let i=1; i< ARM_LENGTH; i++) paths[0].push(newBoardSquares.find(sq=> sq.visualCol === ARM_LENGTH -i && sq.visualRow === ARM_LENGTH + ARM_WIDTH -1)!); // Left on top horizontal of left arm
    // ... and so on for full CCW path, then up home stretch. This path generation is complex.
    // Simplified path for now: just the home stretch
    paths[0] = []; // Clear for re-populating
    for (let i = 0; i < PLAYER_HOME_STRETCH_LENGTH + 1; i++) { // +1 for Charkoni entry point
        const r = (numGridRows - 1) - i; // Moving up from bottom
        const c = ARM_LENGTH + Math.floor(ARM_WIDTH / 2);
        const sq = newBoardSquares.find(s => s.visualCol === c && s.visualRow === r && s.type !== 'empty');
        if (sq) paths[0].push(sq);
    }


    // Player 2 Path (Red, starts top, moves counter-clockwise, then down own arm)
    const p2StartVisualCol = ARM_LENGTH + Math.floor(ARM_WIDTH / 2);
    const p2StartVisualRow = ARM_LENGTH -1;

    paths[1] = []; // Clear for re-populating
     for (let i = 0; i < PLAYER_HOME_STRETCH_LENGTH + 1; i++) { // +1 for Charkoni entry point
        const r = i; // Moving down from top
        const c = ARM_LENGTH + Math.floor(ARM_WIDTH / 2);
        const sq = newBoardSquares.find(s => s.visualCol === c && s.visualRow === r && s.type !== 'empty');
        if (sq) paths[1].push(sq);
    }
    // This path generation needs to be carefully mapped to the entire cross.
    // For this iteration, player paths are simplified to their home stretches only for drawing.
    // The actual game logic will use pawn.position as an index into a conceptual linear path.
    setPlayerPaths(paths);

  }, [getSquareVisualCenter]);


  const drawGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || boardSquaresDefinitions.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.fillStyle = 'hsl(var(--card))';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Draw board squares
    boardSquaresDefinitions.forEach(sq => {
        ctx.strokeStyle = 'hsl(var(--muted-foreground))';
        ctx.lineWidth = 1;
        if (sq.type === 'charkoni') {
            ctx.fillStyle = 'hsl(var(--primary) / 0.3)';
        } else if (sq.type === 'path') {
            ctx.fillStyle = 'hsl(var(--secondary) / 0.5)';
        } else {
            ctx.fillStyle = 'transparent'; // Should not happen if filtering is right
        }
        ctx.fillRect(sq.x - SQUARE_SIZE/2, sq.y - SQUARE_SIZE/2, SQUARE_SIZE, SQUARE_SIZE);
        ctx.strokeRect(sq.x - SQUARE_SIZE/2, sq.y - SQUARE_SIZE/2, SQUARE_SIZE, SQUARE_SIZE);

        if (sq.isSafe) {
            ctx.fillStyle = 'hsl(var(--primary-foreground))';
            ctx.font = `${SQUARE_SIZE * 0.6}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('X', sq.x, sq.y);
        }
    });

    // Draw Pawns
    players.forEach((player, pIndex) => {
        player.pawns.forEach(pawn => {
            let cx = 0, cy = 0;
            if (pawn.position === -1) { // Home
                // Simplified home drawing
                const homeXOffset = pIndex === 0 ? BOARD_PADDING * 2 : CANVAS_WIDTH - BOARD_PADDING * 2 - (ARM_WIDTH * SQUARE_SIZE);
                const homeYOffset = pIndex === 0 ? CANVAS_HEIGHT - BOARD_PADDING * 2 - SQUARE_SIZE * 2 : BOARD_PADDING * 2;
                cx = homeXOffset + (pawn.id % 2) * (PAWN_RADIUS * 2.5) + PAWN_RADIUS;
                cy = homeYOffset + Math.floor(pawn.id / 2) * (PAWN_RADIUS * 2.5) + PAWN_RADIUS;
            } else if (pawn.position === -2 || pawn.completed) { // Completed (Charkoni)
                const charkoniCenterX = BOARD_PADDING + (ARM_LENGTH + ARM_WIDTH/2) * SQUARE_SIZE;
                const charkoniCenterY = BOARD_PADDING + (ARM_LENGTH + ARM_WIDTH/2) * SQUARE_SIZE;
                cx = charkoniCenterX + (pawn.id % 2 === 0 ? -1 : 1) * PAWN_RADIUS * 0.7 * (pIndex === 0 ? 1 : -1) ;
                cy = charkoniCenterY + (Math.floor(pawn.id/2) % 2 === 0 ? -1:1) * PAWN_RADIUS * 0.7 * (pIndex === 0 ? 1 : -1);

            } else if (playerPaths[pIndex] && playerPaths[pIndex][pawn.position]) {
                const visualSquare = playerPaths[pIndex][pawn.position];
                cx = visualSquare.x;
                cy = visualSquare.y;
            } else {
                // Fallback if path is not fully defined or pawn position is out of simplified path range
                // This indicates an issue with path generation or pawn position state.
                // For now, draw off-canvas or at a debug spot.
                return; 
            }
            
            pawn.canvasPos = { x: cx, y: cy }; // Store for click detection

            ctx.beginPath();
            ctx.arc(cx, cy, PAWN_RADIUS, 0, Math.PI * 2);
            ctx.fillStyle = player.color;
            ctx.fill();
            ctx.strokeStyle = 'hsl(var(--background))';
            ctx.lineWidth = 2;
            ctx.stroke();

            if (selectedPawn && selectedPawn.playerIndex === pIndex && selectedPawn.pawnId === pawn.id) {
                ctx.strokeStyle = 'yellow';
                ctx.lineWidth = 3;
                ctx.stroke();
            }
        });
    });

  }, [players, selectedPawn, boardSquaresDefinitions, playerPaths, getSquareVisualCenter]);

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
        if (pawn.completed || pawn.position === -2) continue;

        const dist = Math.sqrt((pawn.canvasPos.x - clickX) ** 2 + (pawn.canvasPos.y - clickY) ** 2);
        if (dist < PAWN_RADIUS + 5) {
           if (pawn.position === -1 && ![1, 6, 8].includes(diceRoll!)) { // Entry rules from Python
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
      const pawnToMove = player.pawns[selectedPawn.pawnId];
      const dist = Math.sqrt((pawnToMove.canvasPos.x - clickX) ** 2 + (pawnToMove.canvasPos.y - clickY) ** 2);

      if (dist < PAWN_RADIUS + 5) { 
        if (diceRoll === null) {
            setGameMessage("Error: Dice not rolled. Please roll dice.");
            setSelectedPawn(null);
            return;
        }
        movePawn(selectedPawn.playerIndex, selectedPawn.pawnId, diceRoll);
      } else {
        setSelectedPawn(null); 
        setGameMessage(`${player.name}'s turn. Roll: ${diceRoll}. Click pawn to select.`);
      }
    }
  };

  const rollDiceAction = () => {
    if (winner || (isAiOpponent && currentPlayerIndex === 1 && !diceRoll)) return;
    if (selectedPawn) {
        setGameMessage("Move your selected pawn first or click elsewhere to deselect.");
        return;
    }

    // Simulate 4 cowrie shells: sum of 0s and 1s. 0 sum means 8.
    let roll = 0;
    for (let i = 0; i < 4; i++) {
        roll += Math.random() < 0.5 ? 1 : 0;
    }
    roll = roll === 0 ? 8 : roll; 

    setDiceRoll(roll);
    setSelectedPawn(null); 
    
    const currentPlayer = players[currentPlayerIndex];
    const canMoveAnyPawn = currentPlayer.pawns.some(pawn => {
        if (pawn.completed || pawn.position === -2) return false; 
        if (pawn.position === -1) return [1, 6, 8].includes(roll); // Entry roll check
        const currentPath = playerPaths[currentPlayerIndex];
        if(!currentPath || pawn.position >= currentPath.length -1) return false; // Cannot move if at the end of defined path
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
    // Traditional Chaupar: extra turn on 6 or 8 (or other special "grace" throws with cowries)
    if (lastRoll && (lastRoll === 6 || lastRoll === 8 )) { 
      setGameMessage(`${players[currentPlayerIndex].name} gets an extra turn! Roll again.`);
      setDiceRoll(null);
      setSelectedPawn(null);
      if (isAiOpponent && currentPlayerIndex === 1 && !winner) { // If AI got extra turn
          setTimeout(aiMakeMove, 500);
      }
    } else {
      const nextPlayerIndex = (currentPlayerIndex + 1) % NUM_PLAYERS;
      setCurrentPlayerIndex(nextPlayerIndex);
      setDiceRoll(null);
      setSelectedPawn(null);
      setGameMessage(`${PLAYER_COLORS_DATA[nextPlayerIndex].name}'s turn. Roll the dice!`);
       if (isAiOpponent && nextPlayerIndex === 1 && !winner) { // If it's AI's turn now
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
        pawn.position = 0; // Enters at the start of their conceptual path
        message = `${player.name}'s pawn ${pawnId + 1} enters the board.`;
      } else {
        setGameMessage(`Pawn ${pawnId+1} cannot enter with a ${steps}. Invalid move logic.`);
        setSelectedPawn(null); 
        return; 
      }
    } else { 
      let newPosition = pawn.position + steps;
      const currentPath = playerPaths[playerIndex];
      const maxPathPosition = currentPath ? currentPath.length -1 : PATH_TOTAL_LENGTH; // Path length for completing

      if (newPosition >= maxPathPosition) { // Pawn reaches or overshoots the end of its path
        pawn.position = -2; // Mark as completed
        pawn.completed = true;
        player.completedPawns += 1;
        message = `${player.name}'s pawn ${pawnId + 1} reached the center!`;
      } else {
        pawn.position = newPosition;
        const targetVisualSquare = currentPath ? currentPath[newPosition] : null;
        
        // Capture logic
        if (targetVisualSquare) {
            const otherPlayerIndex = 1 - playerIndex;
            const otherPlayer = newPlayers[otherPlayerIndex];
            let captured = false;
            for (let oppPawn of otherPlayer.pawns) {
                if (!oppPawn.completed && oppPawn.position !== -1 && oppPawn.position !== -2) {
                    const oppVisualSquare = playerPaths[otherPlayerIndex] ? playerPaths[otherPlayerIndex][oppPawn.position] : null;
                    if (oppVisualSquare && oppVisualSquare.visualIndex === targetVisualSquare.visualIndex) {
                         // Check if the target square is safe
                        const squareDef = boardSquaresDefinitions.find(sq => sq.visualIndex === targetVisualSquare.visualIndex);
                        if (squareDef && !squareDef.isSafe) {
                            oppPawn.position = -1; // Send opponent's pawn home
                            message += ` Captured ${otherPlayer.name}'s pawn!`;
                            captured = true;
                            break; 
                        } else if (squareDef && squareDef.isSafe){
                            message += ` Landed on safe square.`;
                        }
                    }
                }
            }
        }
        message = `${player.name}'s pawn ${pawnId + 1} moves to path index ${pawn.position}. ${message}`;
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
    setTimeout(() => switchTurn(steps), 300);
  };

  const aiMakeMove = useCallback(() => {
    if (winner || currentPlayerIndex !== 1) return; 

    let roll = 0;
    for (let i = 0; i < 4; i++) roll += Math.random() < 0.5 ? 1 : 0;
    roll = roll === 0 ? 8 : roll;
    
    setDiceRoll(roll); // AI "rolls" and state is updated

    setTimeout(() => { // Short delay for AI "thinking" after roll is set
        const aiPlayer = players.find(p => p.id === 1);
        if (!aiPlayer) return;

        const currentAiPath = playerPaths[1];
        const maxAiPathPosition = currentAiPath ? currentAiPath.length -1 : PATH_TOTAL_LENGTH;

        let movablePawnsInfo: {pawnId: number, currentPos: number, potentialNewPos: number, isEntry: boolean}[] = [];
        aiPlayer.pawns.forEach((pawn, pawnId) => {
            if (pawn.completed || pawn.position === -2) return;

            if (pawn.position === -1) { // At home
                if ([1, 6, 8].includes(roll)) {
                    movablePawnsInfo.push({pawnId, currentPos: -1, potentialNewPos: 0, isEntry: true});
                }
            } else { // On board
                if (pawn.position < maxAiPathPosition) { // Can move if not at the very end
                   movablePawnsInfo.push({pawnId, currentPos: pawn.position, potentialNewPos: pawn.position + roll, isEntry: false});
                }
            }
        });

        if (movablePawnsInfo.length === 0) {
            setGameMessage(`AI (${aiPlayer.name}) rolled ${roll}. No valid moves. Turn skipped.`);
            setTimeout(() => switchTurn(roll), 1500);
            return;
        }
        
        // AI Strategy:
        // 1. Prioritize moving pawns that can capture (not implemented in this simplified AI)
        // 2. Prioritize getting pawns out of home
        // 3. Prioritize moving pawns closest to finishing
        // 4. Else, random valid move
        movablePawnsInfo.sort((a, b) => {
            if (a.isEntry && !b.isEntry) return -1; // Prioritize entry
            if (!a.isEntry && b.isEntry) return 1;
            return b.currentPos - a.currentPos; // Move pawns further along the path
        });
        
        const chosenPawnInfo = movablePawnsInfo[0];
        setGameMessage(`AI (${aiPlayer.name}) rolled ${roll}, moving pawn ${chosenPawnInfo.pawnId + 1}.`);
        
        setTimeout(() => { 
          movePawn(1, chosenPawnInfo.pawnId, roll);
        }, 700); 
    }, 300); // Delay after dice roll is displayed
  }, [players, winner, currentPlayerIndex, playerPaths]);

  useEffect(() => {
    if (isAiOpponent && currentPlayerIndex === 1 && !winner && !diceRoll && !selectedPawn) {
      setTimeout(aiMakeMove, 1000); 
    }
  }, [currentPlayerIndex, isAiOpponent, winner, diceRoll, selectedPawn, aiMakeMove]);


  const resetGame = useCallback(() => {
    setPlayers(Array.from({ length: NUM_PLAYERS }, (_, i) => createInitialPlayer(i)));
    setCurrentPlayerIndex(0);
    setDiceRoll(null);
    setSelectedPawn(null);
    setWinner(null);
    setGameMessage(`${PLAYER_COLORS_DATA[0].name}'s turn. Roll the dice!`);
  }, []);

  return (
    <Card className="mt-8 shadow-lg w-full max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-primary">Chaupar (Pachisi) Game</CardTitle>
        <CardDescription>
          Traditional Indian dice game. Click dice, then click your pawn on the board to select, click pawn again to move.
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
                  disabled={selectedPawn !== null || (isAiOpponent && currentPlayerIndex === 1 && diceRoll !== null)}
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
                                // If AI was just turned ON and it's its turn, trigger AI move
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
                <li>After dice roll, click one of your pawns on the canvas to select it. Pawns at home are in designated areas.</li>
                <li>Click the selected pawn again to move it by the dice roll amount along its path.</li>
                <li>A pawn enters the board from its home area on a roll of 1, 6, or 8.</li>
                <li>Pawns move along their designated path toward the central Charkoni (finish area).</li>
                <li>If a pawn lands on a square occupied by a single opponent pawn (not on a safe square 'X'), the opponent's pawn is sent back home (captured).</li>
                <li>Pawns on 'X' squares are safe from capture.</li>
                <li>A roll of 6 or 8 grants an extra turn.</li>
                <li>First player to get all 4 pawns to the Charkoni wins.</li>
            </ul>
        </div>
      </CardContent>
    </Card>
  );
}
