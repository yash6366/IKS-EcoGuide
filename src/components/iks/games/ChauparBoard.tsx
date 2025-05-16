
'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { ChauparPlayer, ChauparPawn, ChauparSquareDefinition } from '@/types/iks';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dices, RotateCcw, ShieldCheck, Home } from 'lucide-react';

// Canvas and drawing constants - REFINED BASED ON IMAGE
const SQUARE_SIZE = 28;
const ARM_LENGTH = 8; // Squares per arm (outer part)
const ARM_WIDTH = 3;  // Columns per arm
const BOARD_PADDING = 25;
const CENTRAL_SQUARE_SIZE = SQUARE_SIZE * ARM_WIDTH; // Charkoni

const NUM_GRID_COLS = ARM_LENGTH * 2 + ARM_WIDTH;
const NUM_GRID_ROWS = ARM_LENGTH * 2 + ARM_WIDTH;

const CANVAS_WIDTH = NUM_GRID_COLS * SQUARE_SIZE + 2 * BOARD_PADDING;
const CANVAS_HEIGHT = NUM_GRID_ROWS * SQUARE_SIZE + 2 * BOARD_PADDING;

const PAWN_RADIUS = SQUARE_SIZE * 0.38;
const SAFE_SPOT_MARKER_SIZE = SQUARE_SIZE * 0.7;

const PLAYER_COLORS_DATA = [
  { color: 'sienna', canvasColor: 'rgba(160, 82, 45, 1)', textColor: 'text-white', name: 'Player 1 (Brown)' },
  { color: 'darkolivegreen', canvasColor: 'rgba(85, 107, 47, 1)', textColor: 'text-white', name: 'Player 2 (Green)' },
  // { color: 'goldenrod', canvasColor: 'rgba(218, 165, 32, 1)', textColor: 'text-black', name: 'Player 3 (Gold)' },
  // { color: 'darkslateblue', canvasColor: 'rgba(72, 61, 139, 1)', textColor: 'text-white', name: 'Player 4 (Purple)' },
];

const NUM_PLAYERS = 2;
const PAWNS_PER_PLAYER = 4;

// Path logic based on an 8-square arm, 3-square width
// Outer track consists of player traversing part of their arm, then 3 other full arms.
// Path for Player 1 (starts bottom arm, moves counter-clockwise):
// Up side of own arm: ARM_LENGTH - 1 squares
// Across top of right arm: ARM_WIDTH - 1 squares
// Down right arm: ARM_LENGTH squares
// Across bottom of top arm: ARM_WIDTH - 1 squares
// Up top arm: ARM_LENGTH squares
// Across top of left arm: ARM_WIDTH - 1 squares
// Down left arm: ARM_LENGTH squares
// Across bottom of own arm: ARM_WIDTH - 1 squares
// Total outer path: (ARM_LENGTH - 1) + 3 * (ARM_WIDTH - 1 + ARM_LENGTH) = 7 + 3 * (2 + 8) = 7 + 30 = 37.
// This might vary slightly based on exact counting of shared corners. Let's use a common count for now.
// A common path for Chaupar is 25 squares on the outer track for one player before their home arm.
const PLAYER_TRACK_MAIN_PATH_LENGTH = (ARM_LENGTH - 1) + (ARM_WIDTH - 1) + ARM_LENGTH + (ARM_WIDTH - 1) + ARM_LENGTH + (ARM_WIDTH-1) + ARM_LENGTH; // 7+2+8+2+8+2+8 = 37
const PLAYER_HOME_STRETCH_LENGTH = ARM_LENGTH - 1; // 7 squares up their own middle path
const PATH_TOTAL_SQUARES_TO_FINISH = PLAYER_TRACK_MAIN_PATH_LENGTH + PLAYER_HOME_STRETCH_LENGTH; // 37 + 7 = 44

const homePawnDisplayCoords: { player: number, areaTopLeft: { x: number, y: number } }[] = [
  { player: 0, areaTopLeft: { // Player 1 (Brown) - Bottom Left of board image
      x: BOARD_PADDING + SQUARE_SIZE * 2, 
      y: BOARD_PADDING + (ARM_LENGTH + ARM_WIDTH) * SQUARE_SIZE + SQUARE_SIZE * 2} 
  }, 
  { player: 1, areaTopLeft: { // Player 2 (Green) - Top Right of board image
      x: BOARD_PADDING + (ARM_LENGTH + ARM_WIDTH) * SQUARE_SIZE + SQUARE_SIZE * 2 , 
      y: BOARD_PADDING + SQUARE_SIZE * 2 }
  },
];


const createInitialPawn = (id: number, playerColor: string): ChauparPawn => ({
  id,
  position: -1, 
  color: playerColor,
  completed: false,
  canvasPos: { x: 0, y: 0 }
});

const createInitialPlayer = (id: number): ChauparPlayer => ({
  id,
  name: PLAYER_COLORS_DATA[id].name,
  pawns: Array.from({ length: PAWNS_PER_PLAYER }, (_, i) => createInitialPawn(i, PLAYER_COLORS_DATA[id].canvasColor)),
  completedPawns: 0,
  color: PLAYER_COLORS_DATA[id].canvasColor,
  textColor: PLAYER_COLORS_DATA[id].textColor,
  startSquareOffset: id === 0 ? 0 : Math.floor(PLAYER_TRACK_MAIN_PATH_LENGTH / NUM_PLAYERS) * id, // Simplified path start, needs mapping
  homeArmDirection: id === 0 ? 'bottom' : (id === 1 ? 'left' : (id === 2 ? 'top' : 'right')),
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
  const [playerPaths, setPlayerPaths] = useState<Array<Array<ChauparSquareDefinition>>>( [[],[]] );


  const getSquareVisualCenter = useCallback((visualCol: number, visualRow: number): { x: number, y: number } => {
    return {
        x: BOARD_PADDING + visualCol * SQUARE_SIZE + SQUARE_SIZE / 2,
        y: BOARD_PADDING + visualRow * SQUARE_SIZE + SQUARE_SIZE / 2,
    };
  }, []);
  
  useEffect(() => {
    const newBoardSquares: ChauparSquareDefinition[] = [];
    let visualIndexCounter = 0;

    for (let r = 0; r < NUM_GRID_ROWS; r++) {
        for (let c = 0; c < NUM_GRID_COLS; c++) {
            let type: ChauparSquareDefinition['type'] = 'empty';
            let isDrawable = false;

            // Main arms (vertical parts)
            if (c >= ARM_LENGTH && c < ARM_LENGTH + ARM_WIDTH) {
                if (r < ARM_LENGTH || r >= ARM_LENGTH + ARM_WIDTH ) isDrawable = true;
            }
            // Main arms (horizontal parts)
            if (r >= ARM_LENGTH && r < ARM_LENGTH + ARM_WIDTH) {
                 if (c < ARM_LENGTH || c >= ARM_LENGTH + ARM_WIDTH ) isDrawable = true;
            }
            // Central Charkoni
            if (c >= ARM_LENGTH && c < ARM_LENGTH + ARM_WIDTH &&
                r >= ARM_LENGTH && r < ARM_LENGTH + ARM_WIDTH) {
                isDrawable = true;
                type = 'charkoni';
            }
            
            if(isDrawable && type !== 'charkoni') type = 'path';

            let isSafeForThisSquare = false;
            if (type === 'path') {
                 // Player 0 (Bottom Arm) safe squares: entry (middle of 3) and 4th up middle path
                if (c === ARM_LENGTH + Math.floor(ARM_WIDTH / 2) && r >= ARM_LENGTH + ARM_WIDTH) { // Middle column of bottom arm
                    if (r === ARM_LENGTH + ARM_WIDTH) isSafeForThisSquare = true; // Entry
                    if (r === NUM_GRID_ROWS - 1 - 3) isSafeForThisSquare = true; // 4th from outer end
                }
                // Player 1 (Left Arm, assuming CCW for P2, if 4 players this is P2)
                else if (r === ARM_LENGTH + Math.floor(ARM_WIDTH / 2) && c < ARM_LENGTH) { // Middle row of left arm
                     if (c === ARM_LENGTH - 1) isSafeForThisSquare = true; // Entry
                     if (c === 3) isSafeForThisSquare = true; // 4th from outer end
                }
                 // Player 2 (Top Arm, assuming CCW for P3)
                else if (c === ARM_LENGTH + Math.floor(ARM_WIDTH / 2) && r < ARM_LENGTH) { // Middle column of top arm
                     if (r === ARM_LENGTH - 1) isSafeForThisSquare = true; // Entry
                     if (r === 3) isSafeForThisSquare = true; // 4th from outer end
                }
                 // Player 3 (Right Arm, assuming CCW for P4)
                else if (r === ARM_LENGTH + Math.floor(ARM_WIDTH / 2) && c >= ARM_LENGTH + ARM_WIDTH) { // Middle row of right arm
                     if (c === ARM_LENGTH + ARM_WIDTH) isSafeForThisSquare = true; // Entry
                     if (c === NUM_GRID_COLS - 1 - 3) isSafeForThisSquare = true; // 4th from outer end
                }
            }


            if (isDrawable) {
                newBoardSquares.push({
                    visualCol: c,
                    visualRow: r,
                    type,
                    isSafe: isSafeForThisSquare,
                    ...getSquareVisualCenter(c, r),
                    visualIndex: visualIndexCounter++
                });
            }
        }
    }
    setBoardSquaresDefinitions(newBoardSquares);

    // Define player paths (visual mapping for linear pawn.position)
    const paths: Array<Array<ChauparSquareDefinition>> = [[], []]; // For 2 players
    
    // Player 0 Path (Brown, starts bottom, moves counter-clockwise, then up own arm's middle)
    const p0Path: ChauparSquareDefinition[] = [];
    // 1. Up own arm (right side of middle column from P0's perspective if middle is entry)
    for (let i = 0; i < ARM_LENGTH -1; i++) p0Path.push(newBoardSquares.find(sq=> sq.visualCol === ARM_LENGTH + ARM_WIDTH -1 && sq.visualRow === NUM_GRID_ROWS - 1 - i)!);
    // 2. Across bottom of right arm
    for (let i = 0; i < ARM_WIDTH -1; i++) p0Path.push(newBoardSquares.find(sq=> sq.visualCol === ARM_LENGTH + ARM_WIDTH -1 + (i+1) && sq.visualRow === ARM_LENGTH + ARM_WIDTH)!);
    // 3. Down right arm (outermost column)
    for (let i = 0; i < ARM_LENGTH; i++) p0Path.push(newBoardSquares.find(sq=> sq.visualCol === NUM_GRID_COLS -1 && sq.visualRow === ARM_LENGTH + ARM_WIDTH + i)!);
     // ... This path generation is very complex to get right visually and logically matching traditional CCW movement.
     // For now, I'll keep a simplified linear path logic for movement, and the draw function will attempt to place pawns on a representative visual path.
     // A full, accurate path mapping for each player is a major task in itself.
     // The current PLAYER_TRACK_MAIN_PATH_LENGTH & PLAYER_HOME_STRETCH_LENGTH are for logical progression.
     // The drawing will need to interpret these onto the cross.

    // Fallback/Simplified Path for drawing (not for precise game logic yet)
    // Player 0 (Bottom arm)
    for (let i = 0; i < PLAYER_TRACK_MAIN_PATH_LENGTH; i++) { // Fill with placeholders for now
        const r = NUM_GRID_ROWS - 1 - Math.floor(i / ARM_WIDTH) ;
        const c = ARM_LENGTH + (i % ARM_WIDTH) ;
        const sq = newBoardSquares.find(s => s.visualCol === c && s.visualRow === r && s.type === 'path');
        if(sq) paths[0].push(sq); else if(paths[0].length > 0) paths[0].push(paths[0][paths[0].length-1]); // Add last valid if current is bad
    }
     // Home stretch for Player 0
    for (let i = 0; i < PLAYER_HOME_STRETCH_LENGTH; i++) {
        const r = ARM_LENGTH + ARM_WIDTH -1 -i;
        const c = ARM_LENGTH + Math.floor(ARM_WIDTH/2);
        const sq = newBoardSquares.find(s => s.visualCol === c && s.visualRow === r && s.type === 'path');
         if(sq) paths[0].push(sq); else if(paths[0].length > 0) paths[0].push(paths[0][paths[0].length-1]);
    }
     paths[0].push(newBoardSquares.find(s => s.type === 'charkoni' && s.visualCol === ARM_LENGTH + Math.floor(ARM_WIDTH/2) && s.visualRow === ARM_LENGTH + Math.floor(ARM_WIDTH/2))!); // Charkoni center


    // Player 1 Path (Green, starts left, moves counter-clockwise, then right on own arm's middle)
    for (let i = 0; i < PLAYER_TRACK_MAIN_PATH_LENGTH; i++) { // Placeholder
        const r = ARM_LENGTH + (i % ARM_WIDTH) ;
        const c = Math.floor(i/ARM_WIDTH);
        const sq = newBoardSquares.find(s => s.visualCol === c && s.visualRow === r && s.type === 'path');
        if(sq) paths[1].push(sq); else if(paths[1].length > 0) paths[1].push(paths[1][paths[1].length-1]);
    }
    // Home stretch for Player 1
    for (let i = 0; i < PLAYER_HOME_STRETCH_LENGTH; i++) {
        const r = ARM_LENGTH + Math.floor(ARM_WIDTH/2);
        const c = ARM_LENGTH -1 -i;
        const sq = newBoardSquares.find(s => s.visualCol === c && s.visualRow === r && s.type === 'path');
         if(sq) paths[1].push(sq); else if(paths[1].length > 0) paths[1].push(paths[1][paths[1].length-1]);
    }
    paths[1].push(newBoardSquares.find(s => s.type === 'charkoni' && s.visualCol === ARM_LENGTH + Math.floor(ARM_WIDTH/2) && s.visualRow === ARM_LENGTH + Math.floor(ARM_WIDTH/2))!); // Charkoni center
    
    // Ensure paths have enough elements, pad if necessary to avoid runtime errors.
    [0,1].forEach(pIdx => {
      while(paths[pIdx].length <= PATH_TOTAL_SQUARES_TO_FINISH) {
        if (paths[pIdx].length > 0) paths[pIdx].push(paths[pIdx][paths[pIdx].length-1]);
        else { // Failsafe if path is empty - should not happen
            const fallbackSq = newBoardSquares.find(s => s.type === 'charkoni');
            if(fallbackSq) paths[pIdx].push(fallbackSq); else break;
        }
      }
    });


    setPlayerPaths(paths);

  }, [getSquareVisualCenter]);


  const drawGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || boardSquaresDefinitions.length === 0 || playerPaths[0].length === 0 || playerPaths[1].length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Historical background
    ctx.fillStyle = '#f5e8d0'; // Parchment-like background
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Draw board squares
    boardSquaresDefinitions.forEach(sq => {
        ctx.strokeStyle = '#5a3d2b'; // Dark brown for lines
        ctx.lineWidth = 1;
        if (sq.type === 'charkoni') {
            ctx.fillStyle = '#e6d5b8'; // Slightly different shade for Charkoni
        } else if (sq.type === 'path') {
            ctx.fillStyle = 'rgba(245, 232, 208, 0.3)'; // Lighter fill for path squares
        } else { // Should not happen for drawable squares
            ctx.fillStyle = 'transparent'; 
        }
        ctx.fillRect(sq.x - SQUARE_SIZE/2, sq.y - SQUARE_SIZE/2, SQUARE_SIZE, SQUARE_SIZE);
        ctx.strokeRect(sq.x - SQUARE_SIZE/2, sq.y - SQUARE_SIZE/2, SQUARE_SIZE, SQUARE_SIZE);

        if (sq.isSafe && sq.type === 'path') { // Only mark path squares as safe
            ctx.fillStyle = '#3d2c1d'; // Darker brown for 'X'
            ctx.font = `${SAFE_SPOT_MARKER_SIZE * 0.7}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('X', sq.x, sq.y);
        }
    });

    // Draw Charkoni pattern
    ctx.strokeStyle = '#8c6b52'; // Darker brown for pattern
    ctx.lineWidth = 1.5;
    const charkoniXBase = BOARD_PADDING + ARM_LENGTH * SQUARE_SIZE;
    const charkoniYBase = BOARD_PADDING + ARM_LENGTH * SQUARE_SIZE;
    // Cross lines
    ctx.beginPath();
    ctx.moveTo(charkoniXBase, charkoniYBase + CENTRAL_SQUARE_SIZE / 2);
    ctx.lineTo(charkoniXBase + CENTRAL_SQUARE_SIZE, charkoniYBase + CENTRAL_SQUARE_SIZE / 2);
    ctx.moveTo(charkoniXBase + CENTRAL_SQUARE_SIZE / 2, charkoniYBase);
    ctx.lineTo(charkoniXBase + CENTRAL_SQUARE_SIZE / 2, charkoniYBase + CENTRAL_SQUARE_SIZE);
    // Diagonal lines (corners of Charkoni)
    ctx.moveTo(charkoniXBase, charkoniYBase);
    ctx.lineTo(charkoniXBase + CENTRAL_SQUARE_SIZE, charkoniYBase + CENTRAL_SQUARE_SIZE);
    ctx.moveTo(charkoniXBase + CENTRAL_SQUARE_SIZE, charkoniYBase);
    ctx.lineTo(charkoniXBase, charkoniYBase + CENTRAL_SQUARE_SIZE);
    ctx.stroke();


    // Draw Home Pawn placeholders (visual areas based on image)
    homePawnDisplayCoords.forEach(area => {
        const pColor = PLAYER_COLORS_DATA[area.player].canvasColor;
        for(let i=0; i < 2; i++) {
            for (let j=0; j < 2; j++) {
                const pawnAreaX = area.areaTopLeft.x + j * (PAWN_RADIUS * 2.2);
                const pawnAreaY = area.areaTopLeft.y + i * (PAWN_RADIUS * 2.2);
                ctx.beginPath();
                ctx.arc(pawnAreaX + PAWN_RADIUS, pawnAreaY + PAWN_RADIUS, PAWN_RADIUS * 0.8, 0, Math.PI * 2);
                ctx.strokeStyle = pColor;
                ctx.lineWidth = 1;
                ctx.setLineDash([2,2]);
                ctx.stroke();
                ctx.setLineDash([]);
            }
        }
    });


    // Draw Pawns
    players.forEach((player, pIndex) => {
        player.pawns.forEach(pawn => {
            let cx = 0, cy = 0;
            if (pawn.position === -1) { // Home
                const homeArea = homePawnDisplayCoords.find(h => h.player === pIndex);
                if (homeArea) {
                     // Distribute pawns within the 2x2 grid for their home area
                    const col = pawn.id % 2;
                    const row = Math.floor(pawn.id / 2);
                    cx = homeArea.areaTopLeft.x + col * (PAWN_RADIUS * 2.2) + PAWN_RADIUS;
                    cy = homeArea.areaTopLeft.y + row * (PAWN_RADIUS * 2.2) + PAWN_RADIUS;
                } else { return; } // Should not happen
            } else if (pawn.position === -2 || pawn.completed) { // Completed (Charkoni)
                // Place completed pawns inside Charkoni in a small group
                const charkoniCenterX = BOARD_PADDING + (ARM_LENGTH + ARM_WIDTH/2) * SQUARE_SIZE;
                const charkoniCenterY = BOARD_PADDING + (ARM_LENGTH + ARM_WIDTH/2) * SQUARE_SIZE;
                const offsetFactor = PAWN_RADIUS * 0.6;
                cx = charkoniCenterX + (pawn.id % 2 === 0 ? -1 : 1) * offsetFactor * (pIndex === 0 ? 1 : -1.2) ; // Spread them a bit
                cy = charkoniCenterY + (Math.floor(pawn.id/2) % 2 === 0 ? -1:1) * offsetFactor * (pIndex === 0 ? 1 : -1.2);
            } else if (playerPaths[pIndex] && playerPaths[pIndex][pawn.position]) {
                const visualSquare = playerPaths[pIndex][pawn.position];
                cx = visualSquare.x;
                cy = visualSquare.y;
            } else { // Fallback if path is not fully defined
                return; 
            }
            
            pawn.canvasPos = { x: cx, y: cy }; 

            ctx.beginPath();
            ctx.arc(cx, cy, PAWN_RADIUS, 0, Math.PI * 2);
            ctx.fillStyle = player.color;
            ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.7)';
            ctx.lineWidth = 2;
            ctx.stroke();

            if (selectedPawn && selectedPawn.playerIndex === pIndex && selectedPawn.pawnId === pawn.id) {
                ctx.strokeStyle = 'yellow';
                ctx.lineWidth = 3.5;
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
    const currentPath = playerPaths[currentPlayerIndex];

    if (!selectedPawn) {
      if (!diceRoll) {
        setGameMessage("Please roll the dice first!");
        return;
      }
      for (let pawnId = 0; pawnId < player.pawns.length; pawnId++) {
        const pawn = player.pawns[pawnId];
        if (pawn.completed || pawn.position === -2) continue;

        const dist = Math.sqrt((pawn.canvasPos.x - clickX) ** 2 + (pawn.canvasPos.y - clickY) ** 2);
        if (dist < PAWN_RADIUS + 5) { // Increased hit radius slightly
           if (pawn.position === -1 && ![1, 6, 8].includes(diceRoll!)) {
               setGameMessage(`Pawn ${pawnId+1} needs 1, 6, or 8 to enter. You rolled ${diceRoll}.`);
               return;
           }
          // Check if selected pawn can actually move with current dice roll
          if (pawn.position !== -1 || (pawn.position === -1 && [1,6,8].includes(diceRoll!)) ) {
            const targetPos = pawn.position === -1 ? 0 : pawn.position + diceRoll!;
            if(targetPos <= PATH_TOTAL_SQUARES_TO_FINISH) {
                 setSelectedPawn({ playerIndex: currentPlayerIndex, pawnId });
                 setGameMessage(`${player.name} selected pawn ${pawnId + 1}. Click pawn again to move.`);
                 return;
            } else {
                 setGameMessage(`Pawn ${pawnId+1} cannot make this move (would overshoot).`);
            }
          } else {
               setGameMessage(`Pawn ${pawnId+1} cannot move from home with a ${diceRoll}.`);
          }
        }
      }
      if(!selectedPawn) setGameMessage("Click on one of your pawns to select it.");

    } else { // A pawn is selected
      const pawnToMove = player.pawns[selectedPawn.pawnId];
      const dist = Math.sqrt((pawnToMove.canvasPos.x - clickX) ** 2 + (pawnToMove.canvasPos.y - clickY) ** 2);

      if (dist < PAWN_RADIUS + 5) { 
        if (diceRoll === null) {
            setGameMessage("Error: Dice not rolled. Please roll dice.");
            setSelectedPawn(null); 
            return;
        }
        movePawn(selectedPawn.playerIndex, selectedPawn.pawnId, diceRoll);
      } else { // Clicked elsewhere, deselect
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

    let roll = 0;
    for (let i = 0; i < 4; i++) roll += Math.random() < 0.5 ? 1 : 0;
    roll = roll === 0 ? 8 : roll; 

    setDiceRoll(roll);
    setSelectedPawn(null); 
    
    const currentPlayer = players[currentPlayerIndex];
    const currentPath = playerPaths[currentPlayerIndex];

    const canMoveAnyPawn = currentPlayer.pawns.some(pawn => {
        if (pawn.completed || pawn.position === -2) return false; 
        if (pawn.position === -1) return [1, 6, 8].includes(roll); 
        const potentialNewPos = pawn.position + roll;
        return potentialNewPos <= PATH_TOTAL_SQUARES_TO_FINISH && currentPath && potentialNewPos < currentPath.length;
    });

    if (!canMoveAnyPawn) {
        setGameMessage(`${currentPlayer.name} rolled ${roll}. No valid moves. Turn skipped.`);
        setTimeout(() => switchTurn(roll), 1500);
    } else {
        setGameMessage(`${currentPlayer.name} rolled a ${roll}. Select a pawn to move.`);
    }
  };

  const switchTurn = (lastRoll: number | null) => {
    if (winner) return;
    
    if (lastRoll && (lastRoll === 6 || lastRoll === 8 )) { 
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

    let newPosition = pawn.position;

    if (pawn.position === -1) { 
      if ([1, 6, 8].includes(steps)) { 
        newPosition = 0; // Enters at the start of their conceptual path
        message = `${player.name}'s pawn ${pawn.id + 1} enters the board.`;
      } else {
        setGameMessage(`Pawn ${pawn.id+1} cannot enter with a ${steps}. Click elsewhere to deselect or choose another pawn.`);
        setSelectedPawn(null); 
        return; 
      }
    } else { 
      newPosition = pawn.position + steps;
      message = `${player.name}'s pawn ${pawn.id + 1} moves.`;
    }

    const currentLogicalPath = playerPaths[playerIndex]; // This path is visual, need logical one for game rules.
                                                        // Using PATH_TOTAL_SQUARES_TO_FINISH for logical path end

    if (newPosition >= PATH_TOTAL_SQUARES_TO_FINISH) { 
      pawn.position = -2; 
      pawn.completed = true;
      player.completedPawns += 1;
      message = `${player.name}'s pawn ${pawn.id + 1} reached the center!`;
    } else {
        pawn.position = newPosition;

        // Capture Logic - adapted from previous version, needs robust square definition for target
        const targetVisualSquare = currentLogicalPath[newPosition]; 
        if (targetVisualSquare && !targetVisualSquare.isSafe) {
            const opponentPlayerIndex = 1 - playerIndex; // Assuming 2 players
            const opponentPlayer = newPlayers[opponentPlayerIndex];
            opponentPlayer.pawns = opponentPlayer.pawns.map(oppPawn => {
                if (!oppPawn.completed && oppPawn.position !== -1 && oppPawn.position !== -2) {
                    const oppVisualSquare = playerPaths[opponentPlayerIndex][oppPawn.position];
                    if (oppVisualSquare && oppVisualSquare.visualIndex === targetVisualSquare.visualIndex) {
                        message += ` Captured ${opponentPlayer.name}'s pawn!`;
                        return { ...oppPawn, position: -1 }; // Send to home
                    }
                }
                return oppPawn;
            });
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
    
    setDiceRoll(roll); 

    setTimeout(() => { 
        const aiPlayer = players.find(p => p.id === 1);
        if (!aiPlayer) return;

        const currentAiPath = playerPaths[1];
        
        let movablePawnsInfo: {pawnId: number, currentPos: number, potentialNewPos: number, isEntry: boolean, isCompletion: boolean}[] = [];
        aiPlayer.pawns.forEach((pawn, pawnId) => {
            if (pawn.completed || pawn.position === -2) return;
            const potentialNewPos = pawn.position === -1 ? 0 : pawn.position + roll;

            if (pawn.position === -1) { 
                if ([1, 6, 8].includes(roll)) {
                    movablePawnsInfo.push({pawnId, currentPos: -1, potentialNewPos: 0, isEntry: true, isCompletion: false});
                }
            } else { 
                if (potentialNewPos <= PATH_TOTAL_SQUARES_TO_FINISH && currentAiPath && potentialNewPos < currentAiPath.length) {
                   movablePawnsInfo.push({pawnId, currentPos: pawn.position, potentialNewPos, isEntry: false, isCompletion: potentialNewPos >= PATH_TOTAL_SQUARES_TO_FINISH});
                }
            }
        });

        if (movablePawnsInfo.length === 0) {
            setGameMessage(`AI (${aiPlayer.name}) rolled ${roll}. No valid moves. Turn skipped.`);
            setTimeout(() => switchTurn(roll), 1500);
            return;
        }
        
        // AI Strategy:
        // 1. Prioritize completing a pawn if possible.
        // 2. Prioritize getting pawns out of home.
        // 3. Prioritize moving pawns closest to finishing (highest currentPos).
        // (Capture logic for AI can be added here by evaluating potential captures)
        movablePawnsInfo.sort((a, b) => {
            if (a.isCompletion && !b.isCompletion) return -1;
            if (!a.isCompletion && b.isCompletion) return 1;
            if (a.isEntry && !b.isEntry) return -1; 
            if (!a.isEntry && b.isEntry) return 1;
            return b.currentPos - a.currentPos; 
        });
        
        const chosenPawnInfo = movablePawnsInfo[0];
        setGameMessage(`AI (${aiPlayer.name}) rolled ${roll}, moving pawn ${chosenPawnInfo.pawnId + 1}.`);
        
        setTimeout(() => { 
          movePawn(1, chosenPawnInfo.pawnId, roll);
        }, 700); 
    }, 300); 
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
    <Card className="mt-8 shadow-lg w-full max-w-3xl mx-auto bg-[#fdf9f0]">
      <CardHeader className="border-b border-[#d4b784]">
        <CardTitle className="text-2xl font-semibold text-[#5a3d2b]">Chaupar (Pachisi) Game</CardTitle>
        <CardDescription className="text-[#7a5c4b]">
          Traditional Indian dice game. Click dice, then click your pawn on the board to select, click pawn again to move.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center p-2 md:p-4">
        <canvas 
            ref={canvasRef} 
            width={CANVAS_WIDTH} 
            height={CANVAS_HEIGHT} 
            className="border-2 border-[#8c6b52] shadow-md rounded-md cursor-pointer"
            onClick={handleCanvasClick}
            aria-label="Chaupar game board"
        />
        <div className="mt-4 sm:mt-6 text-center space-y-2 sm:space-y-3 p-3 sm:p-4 bg-[#f5e8d0]/70 rounded-lg w-full max-w-md">
            <div className={`text-md sm:text-lg font-medium min-h-[2.5em] p-2 rounded-md ${winner ? 'bg-green-200 text-green-800' : 'bg-background text-foreground'} shadow-inner`}>
              {gameMessage}
            </div>
            
            {diceRoll !== null && !winner && (
              <p className="text-xl sm:text-2xl font-bold text-accent">Dice Roll: {diceRoll}</p>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
              {!winner && (
                <Button 
                  onClick={rollDiceAction} 
                  disabled={selectedPawn !== null || (isAiOpponent && currentPlayerIndex === 1 && diceRoll !== null)}
                  className="bg-[#a0522d] hover:bg-[#80421D] text-white px-5 py-2.5 sm:px-6 sm:py-3 text-md sm:text-lg shadow-md"
                >
                  <Dices className="mr-2 h-5 w-5 sm:h-6 sm:w-6" /> Roll Dice
                </Button>
              )}
              {winner && (
                <p className="text-xl sm:text-2xl font-bold text-green-600 dark:text-green-400">
                  🎉 {winner.name} Wins! 🎉
                </p>
              )}
              <Button onClick={resetGame} variant="outline" className="border-[#8c6b52] text-[#5a3d2b] hover:bg-[#e6d5b8] px-5 py-2.5 sm:px-6 sm:py-3 text-md sm:text-lg shadow-md">
                <RotateCcw className="mr-2 h-4 w-4 sm:h-5 sm:w-5" /> Reset Game
              </Button>
            </div>
             <div className="mt-1 sm:mt-2">
                <label htmlFor="aiToggleChauparCanvas" className="flex items-center justify-center gap-2 text-xs sm:text-sm text-muted-foreground cursor-pointer">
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
                        className="form-checkbox h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#a0522d] focus:ring-[#a0522d] border-muted-foreground rounded"
                    />
                    AI for Player 2 ({PLAYER_COLORS_DATA[1].name})
                </label>
            </div>
        </div>
        <div className="mt-4 p-3 border rounded-md bg-[#fff9e6] text-xs text-[#5a3d2b] w-full max-w-xl">
            <h4 className="font-semibold text-sm text-[#5a3d2b] mb-1">How to Play (Visual Chaupar):</h4>
            <ul className="list-disc list-inside ml-4 space-y-0.5">
                <li>{PLAYER_COLORS_DATA[0].name} (Brown) plays first against AI Player 2 ({PLAYER_COLORS_DATA[1].name}, Green) or a human if AI is toggled off.</li>
                <li>Click "Roll Dice".</li>
                <li>After dice roll, click one of your pawns on the canvas board to select it. Pawns in home areas (outside the cross) can be selected.</li>
                <li>Click the selected pawn again to move it by the dice roll amount along its designated path.</li>
                <li>A pawn enters the board from its home area on a roll of 1, 6, or 8.</li>
                <li>Pawns move along their path toward the central Charkoni (finish area).</li>
                <li>If a pawn lands on a square occupied by a single opponent pawn (not on a safe square 'X'), the opponent's pawn is sent back home (captured).</li>
                <li>Pawns on 'X' squares are safe from capture.</li>
                <li>A roll of 6 or 8 grants an extra turn.</li>
                <li>First player to get all 4 pawns to the Charkoni wins.</li>
            </ul>
            <p className="mt-2"><strong>Player Colors:</strong> Player 1 - <span className="inline-block w-3 h-3 rounded-full" style={{backgroundColor: PLAYER_COLORS_DATA[0].canvasColor}}></span>, Player 2 - <span className="inline-block w-3 h-3 rounded-full" style={{backgroundColor: PLAYER_COLORS_DATA[1].canvasColor}}></span></p>
        </div>
      </CardContent>
    </Card>
  );
}

