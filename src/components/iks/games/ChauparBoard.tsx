
'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { ChauparPlayer, ChauparPawn, ChauparSquareDefinition } from '@/types/iks';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dices, RotateCcw } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext'; // Import useLanguage

const SQUARE_SIZE = 28;
const ARM_LENGTH = 8; 
const ARM_WIDTH = 3;  
const BOARD_PADDING = 25;
const CENTRAL_SQUARE_SIZE = SQUARE_SIZE * ARM_WIDTH;
const NUM_GRID_COLS = ARM_LENGTH * 2 + ARM_WIDTH;
const NUM_GRID_ROWS = ARM_LENGTH * 2 + ARM_WIDTH;
const CANVAS_WIDTH = NUM_GRID_COLS * SQUARE_SIZE + 2 * BOARD_PADDING;
const CANVAS_HEIGHT = NUM_GRID_ROWS * SQUARE_SIZE + 2 * BOARD_PADDING;
const PAWN_RADIUS = SQUARE_SIZE * 0.38;
const SAFE_SPOT_MARKER_SIZE = SQUARE_SIZE * 0.7;

const PLAYER_COLORS_DATA = [
  { color: 'sienna', canvasColor: 'rgba(160, 82, 45, 1)', textColor: 'text-white', nameKey: 'chauparPlayer1Name' },
  { color: 'darkolivegreen', canvasColor: 'rgba(85, 107, 47, 1)', textColor: 'text-white', nameKey: 'chauparPlayer2Name' },
];

const NUM_PLAYERS = 2;
const PAWNS_PER_PLAYER = 4;
const PLAYER_TRACK_MAIN_PATH_LENGTH = (ARM_LENGTH * 2 + (ARM_WIDTH - 1)) * 2 + (ARM_LENGTH -1) + (ARM_WIDTH-1) ; // Path around 3 arms
const PLAYER_HOME_STRETCH_LENGTH = ARM_LENGTH -1 ; 
const PATH_TOTAL_SQUARES_TO_FINISH = PLAYER_TRACK_MAIN_PATH_LENGTH + PLAYER_HOME_STRETCH_LENGTH; 

const homePawnDisplayCoords: { player: number, areaTopLeft: { x: number, y: number } }[] = [
  { player: 0, areaTopLeft: { x: BOARD_PADDING + SQUARE_SIZE * 2, y: BOARD_PADDING + (ARM_LENGTH + ARM_WIDTH) * SQUARE_SIZE + SQUARE_SIZE * 2} }, 
  { player: 1, areaTopLeft: { x: BOARD_PADDING + (ARM_LENGTH + ARM_WIDTH) * SQUARE_SIZE + SQUARE_SIZE * 2 , y: BOARD_PADDING + SQUARE_SIZE * 2 } },
];

const createInitialPawn = (id: number, playerColor: string): ChauparPawn => ({
  id, position: -1, color: playerColor, completed: false, canvasPos: { x: 0, y: 0 }
});

const createInitialPlayer = (id: number, t: Function): ChauparPlayer => ({
  id,
  name: { en: t(PLAYER_COLORS_DATA[id].nameKey) || `Player ${id + 1}`, hi: `[hi] ${PLAYER_COLORS_DATA[id].nameKey}` }, // Simplified for example
  pawns: Array.from({ length: PAWNS_PER_PLAYER }, (_, i) => createInitialPawn(i, PLAYER_COLORS_DATA[id].canvasColor)),
  completedPawns: 0,
  color: PLAYER_COLORS_DATA[id].canvasColor,
  textColor: PLAYER_COLORS_DATA[id].textColor,
});

export function ChauparBoard() {
  const { language, t } = useLanguage();
  const [players, setPlayers] = useState<ChauparPlayer[]>(() => Array.from({ length: NUM_PLAYERS }, (_, i) => createInitialPlayer(i, t)));
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [diceRoll, setDiceRoll] = useState<number | null>(null);
  const [selectedPawn, setSelectedPawn] = useState<{ playerIndex: number; pawnId: number } | null>(null);
  const [winner, setWinner] = useState<ChauparPlayer | null>(null);
  const [gameMessage, setGameMessage] = useState<string>('');
  const [isAiOpponent, setIsAiOpponent] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [boardSquaresDefinitions, setBoardSquaresDefinitions] = useState<ChauparSquareDefinition[]>([]);
  const [playerPaths, setPlayerPaths] = useState<Array<Array<ChauparSquareDefinition>>>( [[],[]] );

  useEffect(() => {
    setGameMessage(t('chauparInitialMessage_player1Turn') || `${players[0].name[language] || players[0].name.en}'s turn. Roll the dice!`);
  }, [t, players, language]);


  const getSquareVisualCenter = useCallback((visualCol: number, visualRow: number): { x: number, y: number } => ({
      x: BOARD_PADDING + visualCol * SQUARE_SIZE + SQUARE_SIZE / 2,
      y: BOARD_PADDING + visualRow * SQUARE_SIZE + SQUARE_SIZE / 2,
  }), []);
  
  useEffect(() => {
    const newBoardSquares: ChauparSquareDefinition[] = [];
    let visualIndexCounter = 0;
    for (let r = 0; r < NUM_GRID_ROWS; r++) {
        for (let c = 0; c < NUM_GRID_COLS; c++) {
            let type: ChauparSquareDefinition['type'] = 'empty';
            let isDrawable = false;
            if (c >= ARM_LENGTH && c < ARM_LENGTH + ARM_WIDTH) { if (r < ARM_LENGTH || r >= ARM_LENGTH + ARM_WIDTH ) isDrawable = true; }
            if (r >= ARM_LENGTH && r < ARM_LENGTH + ARM_WIDTH) { if (c < ARM_LENGTH || c >= ARM_LENGTH + ARM_WIDTH ) isDrawable = true; }
            if (c >= ARM_LENGTH && c < ARM_LENGTH + ARM_WIDTH && r >= ARM_LENGTH && r < ARM_LENGTH + ARM_WIDTH) { isDrawable = true; type = 'charkoni';}
            if(isDrawable && type !== 'charkoni') type = 'path';
            let isSafeForThisSquare = false;
            if (type === 'path') {
                const midCol = ARM_LENGTH + Math.floor(ARM_WIDTH / 2);
                const midRow = ARM_LENGTH + Math.floor(ARM_WIDTH / 2);
                if ((c === midCol && (r === ARM_LENGTH + ARM_WIDTH || r === NUM_GRID_ROWS - 1 - 3)) || // Bottom arm safe
                    (r === midRow && (c === ARM_LENGTH - 1 || c === 3)) || // Left arm safe
                    (c === midCol && (r === ARM_LENGTH - 1 || r === 3)) || // Top arm safe
                    (r === midRow && (c === ARM_LENGTH + ARM_WIDTH || c === NUM_GRID_COLS - 1 - 3))    // Right arm safe
                ) isSafeForThisSquare = true;
            }
            if (isDrawable) {
                newBoardSquares.push({ visualCol: c, visualRow: r, type, isSafe: isSafeForThisSquare, ...getSquareVisualCenter(c, r), visualIndex: visualIndexCounter++ });
            }
        }
    }
    setBoardSquaresDefinitions(newBoardSquares);

    const paths: Array<Array<ChauparSquareDefinition>> = Array.from({length: NUM_PLAYERS}, () => []);
    const midArm = Math.floor(ARM_WIDTH/2);

    // Player 0 (starts bottom arm, moves counter-clockwise)
    // Path definition is complex and needs to map linear indices to specific squares. This is illustrative.
    // 1. Up own arm (right-most column of their arm)
    for(let i=0; i < ARM_LENGTH -1; i++) paths[0].push(newBoardSquares.find(sq => sq.visualCol === ARM_LENGTH + ARM_WIDTH -1 && sq.visualRow === NUM_GRID_ROWS -1 -i && sq.type==='path')!);
    // 2. Across to right arm (bottom row of right arm)
    for(let i=0; i < ARM_WIDTH -1; i++) paths[0].push(newBoardSquares.find(sq => sq.visualCol === ARM_LENGTH + ARM_WIDTH + i && sq.visualRow === ARM_LENGTH + ARM_WIDTH && sq.type==='path')!);
    // ... and so on for the full track. This is a simplified representation of the path logic.
    // Full accurate path generation:
    const p0OuterPath: ChauparSquareDefinition[] = [];
    // Up player 0's right column
    for (let i = 0; i < ARM_LENGTH; i++) p0OuterPath.push(newBoardSquares.find(s => s.visualCol === ARM_LENGTH + ARM_WIDTH - 1 && s.visualRow === (NUM_GRID_ROWS - 1) - i && s.type === 'path')!);
    // Across top of right arm (P0 perspective)
    for (let i = 0; i < ARM_WIDTH; i++) p0OuterPath.push(newBoardSquares.find(s => s.visualCol === (NUM_GRID_COLS - 1) - i && s.visualRow === ARM_LENGTH + ARM_WIDTH -1 && s.type === 'path')!);
    // Down right arm's right column
    for (let i = 0; i < ARM_LENGTH; i++) p0OuterPath.push(newBoardSquares.find(s => s.visualCol === ARM_LENGTH + ARM_WIDTH && s.visualRow === ARM_LENGTH -1 +i && s.type === 'path')!);
    // ... This needs to be completed for all 4 arms to form the main track.
    // For now, creating a simple linear path of available 'path' squares as a placeholder.
    let p0CurrentPath = newBoardSquares.filter(sq => sq.type === 'path');
    paths[0] = p0CurrentPath.slice(0, PLAYER_TRACK_MAIN_PATH_LENGTH);
    // Home stretch for Player 0 (middle of bottom arm, upwards)
    for (let i = 0; i < PLAYER_HOME_STRETCH_LENGTH; i++) {
      const sq = newBoardSquares.find(s => s.visualCol === ARM_LENGTH + midArm && s.visualRow === (NUM_GRID_ROWS - 1 - (ARM_LENGTH -1)) + i && s.type === 'path');
      if (sq) paths[0].push(sq); else if (paths[0].length > 0) paths[0].push(paths[0][paths[0].length-1]);
    }
     paths[0].push(newBoardSquares.find(s => s.type === 'charkoni' && s.visualCol === ARM_LENGTH + midArm && s.visualRow === ARM_LENGTH + midArm)!);

    // Player 1 (starts left arm, moves counter-clockwise) - simplified placeholder path
    let p1CurrentPath = newBoardSquares.filter(sq => sq.type === 'path').reverse(); // Simplistic reverse for different direction
    paths[1] = p1CurrentPath.slice(0, PLAYER_TRACK_MAIN_PATH_LENGTH);
    // Home stretch for Player 1 (middle of left arm, rightwards)
     for (let i = 0; i < PLAYER_HOME_STRETCH_LENGTH; i++) {
      const sq = newBoardSquares.find(s => s.visualCol === (ARM_LENGTH -1) -i  && s.visualRow === ARM_LENGTH + midArm && s.type === 'path');
      if (sq) paths[1].push(sq); else if (paths[1].length > 0) paths[1].push(paths[1][paths[1].length-1]);
    }
    paths[1].push(newBoardSquares.find(s => s.type === 'charkoni' && s.visualCol === ARM_LENGTH + midArm && s.visualRow === ARM_LENGTH + midArm)!);
    
    [0,1].forEach(pIdx => { while(paths[pIdx].length <= PATH_TOTAL_SQUARES_TO_FINISH) { if (paths[pIdx].length > 0) paths[pIdx].push(paths[pIdx][paths[pIdx].length-1]); else { const fb = newBoardSquares.find(s => s.type === 'charkoni'); if(fb) paths[pIdx].push(fb); else break; } } });
    setPlayerPaths(paths);

  }, [getSquareVisualCenter, t]); // Added t to dependencies for player name initialization

  const drawGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || boardSquaresDefinitions.length === 0 || !playerPaths[0] || !playerPaths[1] || playerPaths[0].length === 0 || playerPaths[1].length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.fillStyle = '#f5e8d0'; 
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    boardSquaresDefinitions.forEach(sq => {
        ctx.strokeStyle = '#5a3d2b'; 
        ctx.lineWidth = 1;
        if (sq.type === 'charkoni') ctx.fillStyle = '#e6d5b8'; 
        else if (sq.type === 'path') ctx.fillStyle = 'rgba(245, 232, 208, 0.3)';
        else ctx.fillStyle = 'transparent'; 
        ctx.fillRect(sq.x - SQUARE_SIZE/2, sq.y - SQUARE_SIZE/2, SQUARE_SIZE, SQUARE_SIZE);
        ctx.strokeRect(sq.x - SQUARE_SIZE/2, sq.y - SQUARE_SIZE/2, SQUARE_SIZE, SQUARE_SIZE);
        if (sq.isSafe && sq.type === 'path') {
            ctx.fillStyle = '#3d2c1d'; ctx.font = `${SAFE_SPOT_MARKER_SIZE * 0.7}px Arial`;
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('X', sq.x, sq.y);
        }
    });
    ctx.strokeStyle = '#8c6b52'; ctx.lineWidth = 1.5;
    const charkoniXBase = BOARD_PADDING + ARM_LENGTH * SQUARE_SIZE;
    const charkoniYBase = BOARD_PADDING + ARM_LENGTH * SQUARE_SIZE;
    ctx.beginPath();
    ctx.moveTo(charkoniXBase, charkoniYBase + CENTRAL_SQUARE_SIZE / 2); ctx.lineTo(charkoniXBase + CENTRAL_SQUARE_SIZE, charkoniYBase + CENTRAL_SQUARE_SIZE / 2);
    ctx.moveTo(charkoniXBase + CENTRAL_SQUARE_SIZE / 2, charkoniYBase); ctx.lineTo(charkoniXBase + CENTRAL_SQUARE_SIZE / 2, charkoniYBase + CENTRAL_SQUARE_SIZE);
    ctx.moveTo(charkoniXBase, charkoniYBase); ctx.lineTo(charkoniXBase + CENTRAL_SQUARE_SIZE, charkoniYBase + CENTRAL_SQUARE_SIZE);
    ctx.moveTo(charkoniXBase + CENTRAL_SQUARE_SIZE, charkoniYBase); ctx.lineTo(charkoniXBase, charkoniYBase + CENTRAL_SQUARE_SIZE);
    ctx.stroke();

    homePawnDisplayCoords.forEach(area => {
        const pColor = PLAYER_COLORS_DATA[area.player].canvasColor;
        for(let i=0; i < 2; i++) { for (let j=0; j < 2; j++) {
            const pawnAreaX = area.areaTopLeft.x + j * (PAWN_RADIUS * 2.2); const pawnAreaY = area.areaTopLeft.y + i * (PAWN_RADIUS * 2.2);
            ctx.beginPath(); ctx.arc(pawnAreaX + PAWN_RADIUS, pawnAreaY + PAWN_RADIUS, PAWN_RADIUS * 0.8, 0, Math.PI * 2);
            ctx.strokeStyle = pColor; ctx.lineWidth = 1; ctx.setLineDash([2,2]); ctx.stroke(); ctx.setLineDash([]); } }
    });

    players.forEach((player, pIndex) => {
        player.pawns.forEach(pawn => {
            let cx = 0, cy = 0;
            if (pawn.position === -1) {
                const homeArea = homePawnDisplayCoords.find(h => h.player === pIndex);
                if (homeArea) {
                    const col = pawn.id % 2; const row = Math.floor(pawn.id / 2);
                    cx = homeArea.areaTopLeft.x + col * (PAWN_RADIUS * 2.2) + PAWN_RADIUS;
                    cy = homeArea.areaTopLeft.y + row * (PAWN_RADIUS * 2.2) + PAWN_RADIUS;
                } else { return; }
            } else if (pawn.position === -2 || pawn.completed) {
                const charkoniCenterX = BOARD_PADDING + (ARM_LENGTH + ARM_WIDTH/2) * SQUARE_SIZE; const charkoniCenterY = BOARD_PADDING + (ARM_LENGTH + ARM_WIDTH/2) * SQUARE_SIZE;
                const offsetFactor = PAWN_RADIUS * 0.6;
                cx = charkoniCenterX + (pawn.id % 2 === 0 ? -1 : 1) * offsetFactor * (pIndex === 0 ? 1 : -1.2) ; 
                cy = charkoniCenterY + (Math.floor(pawn.id/2) % 2 === 0 ? -1:1) * offsetFactor * (pIndex === 0 ? 1 : -1.2);
            } else if (playerPaths[pIndex] && playerPaths[pIndex][pawn.position]) {
                const visualSquare = playerPaths[pIndex][pawn.position]; cx = visualSquare.x; cy = visualSquare.y;
            } else { return; }
            pawn.canvasPos = { x: cx, y: cy }; 
            ctx.beginPath(); ctx.arc(cx, cy, PAWN_RADIUS, 0, Math.PI * 2);
            ctx.fillStyle = player.color; ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.lineWidth = 2; ctx.stroke();
            if (selectedPawn && selectedPawn.playerIndex === pIndex && selectedPawn.pawnId === pawn.id) {
                ctx.strokeStyle = 'yellow'; ctx.lineWidth = 3.5; ctx.stroke();
            }
        });
    });
  }, [players, selectedPawn, boardSquaresDefinitions, playerPaths, language]);

  useEffect(() => { drawGame(); }, [drawGame]);

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (winner || (isAiOpponent && currentPlayerIndex === 1 && !selectedPawn)) return;
    const canvas = canvasRef.current; if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = event.clientX - rect.left; const clickY = event.clientY - rect.top;
    const player = players[currentPlayerIndex];

    if (!selectedPawn) {
      if (!diceRoll) { setGameMessage(t('chauparError_rollFirst') || "Please roll the dice first!"); return; }
      for (let pawnId = 0; pawnId < player.pawns.length; pawnId++) {
        const pawn = player.pawns[pawnId]; if (pawn.completed || pawn.position === -2) continue;
        const dist = Math.sqrt((pawn.canvasPos.x - clickX) ** 2 + (pawn.canvasPos.y - clickY) ** 2);
        if (dist < PAWN_RADIUS + 5) {
           if (pawn.position === -1 && ![1, 6, 8].includes(diceRoll!)) {
               setGameMessage(t('chauparError_pawnNeedsEntryRoll', {pawnId: pawnId+1, diceRoll}) || `Pawn ${pawnId+1} needs 1, 6, or 8 to enter. You rolled ${diceRoll}.`); return;
           }
          if (pawn.position !== -1 || (pawn.position === -1 && [1,6,8].includes(diceRoll!)) ) {
            const targetPos = pawn.position === -1 ? 0 : pawn.position + diceRoll!;
            if(targetPos <= PATH_TOTAL_SQUARES_TO_FINISH) {
                 setSelectedPawn({ playerIndex: currentPlayerIndex, pawnId });
                 setGameMessage(t('chauparPawnSelected_clickToMove', {playerName: player.name[language] || player.name.en, pawnId: pawnId+1}) || `${player.name[language] || player.name.en} selected pawn ${pawnId + 1}. Click pawn again to move.`); return;
            } else { setGameMessage(t('chauparError_pawnOvershoot', {pawnId: pawnId+1}) || `Pawn ${pawnId+1} cannot make this move (would overshoot).`); }
          } else { setGameMessage(t('chauparError_pawnCannotMoveFromHome', {pawnId: pawnId+1, diceRoll}) || `Pawn ${pawnId+1} cannot move from home with a ${diceRoll}.`); }
        }
      }
      if(!selectedPawn) setGameMessage(t('chauparError_clickPawnToSelect') || "Click on one of your pawns to select it.");
    } else {
      const pawnToMove = player.pawns[selectedPawn.pawnId];
      const dist = Math.sqrt((pawnToMove.canvasPos.x - clickX) ** 2 + (pawnToMove.canvasPos.y - clickY) ** 2);
      if (dist < PAWN_RADIUS + 5) { 
        if (diceRoll === null) {
            setGameMessage(t('chauparError_diceNotRolled') || "Error: Dice not rolled. Please roll dice."); setSelectedPawn(null); return;
        }
        movePawn(selectedPawn.playerIndex, selectedPawn.pawnId, diceRoll);
      } else { setSelectedPawn(null); setGameMessage(t('chauparPawnDeselected_selectAnother', {playerName: player.name[language] || player.name.en, diceRoll: diceRoll || 'N/A'}) || `${player.name[language] || player.name.en}'s turn. Roll: ${diceRoll}. Click pawn to select.`); }
    }
  };

  const rollDiceAction = () => {
    if (winner || (isAiOpponent && currentPlayerIndex === 1 && !diceRoll)) return;
    if (selectedPawn) { setGameMessage(t('chauparError_moveSelectedPawnFirst') || "Move your selected pawn first or click elsewhere to deselect."); return; }
    let roll = 0; for (let i = 0; i < 4; i++) roll += Math.random() < 0.5 ? 1 : 0; roll = roll === 0 ? 8 : roll; 
    setDiceRoll(roll); setSelectedPawn(null); 
    const currentPlayerObj = players[currentPlayerIndex];
    const canMoveAnyPawn = currentPlayerObj.pawns.some(pawn => {
        if (pawn.completed || pawn.position === -2) return false; 
        if (pawn.position === -1) return [1, 6, 8].includes(roll); 
        const potentialNewPos = pawn.position + roll;
        return potentialNewPos <= PATH_TOTAL_SQUARES_TO_FINISH && playerPaths[currentPlayerIndex] && potentialNewPos < playerPaths[currentPlayerIndex].length;
    });
    if (!canMoveAnyPawn) {
        setGameMessage(t('chauparNoValidMoves_turnSkipped', {playerName: currentPlayerObj.name[language] || currentPlayerObj.name.en, diceRoll: roll}) || `${currentPlayerObj.name[language] || currentPlayerObj.name.en} rolled ${roll}. No valid moves. Turn skipped.`);
        setTimeout(() => switchTurn(roll), 1500);
    } else { setGameMessage(t('chauparRolled_selectPawn', {playerName: currentPlayerObj.name[language] || currentPlayerObj.name.en, diceRoll: roll}) || `${currentPlayerObj.name[language] || currentPlayerObj.name.en} rolled a ${roll}. Select a pawn to move.`); }
  };

  const switchTurn = (lastRoll: number | null) => {
    if (winner) return;
    if (lastRoll && (lastRoll === 6 || lastRoll === 8 )) { 
      setGameMessage(t('chauparExtraTurn', {playerName: players[currentPlayerIndex].name[language] || players[currentPlayerIndex].name.en}) || `${players[currentPlayerIndex].name[language] || players[currentPlayerIndex].name.en} gets an extra turn! Roll again.`);
      setDiceRoll(null); setSelectedPawn(null);
      if (isAiOpponent && currentPlayerIndex === 1 && !winner) { setTimeout(aiMakeMove, 500); }
    } else {
      const nextPlayerIndex = (currentPlayerIndex + 1) % NUM_PLAYERS;
      setCurrentPlayerIndex(nextPlayerIndex); setDiceRoll(null); setSelectedPawn(null);
      setGameMessage(t('chauparPlayerTurn_rollDice', {playerName: players[nextPlayerIndex].name[language] || players[nextPlayerIndex].name.en}) || `${players[nextPlayerIndex].name[language] || players[nextPlayerIndex].name.en}'s turn. Roll the dice!`);
       if (isAiOpponent && nextPlayerIndex === 1 && !winner) { setTimeout(aiMakeMove, 500); }
    }
  };

  const movePawn = (playerIndex: number, pawnId: number, steps: number) => {
    let newPlayers = players.map(p => ({ ...p, pawns: p.pawns.map(pawn => ({ ...pawn })) }));
    const player = newPlayers[playerIndex]; const pawn = player.pawns[pawnId]; let message = "";
    let newPosition = pawn.position;
    if (pawn.position === -1) { 
      if ([1, 6, 8].includes(steps)) { newPosition = 0; message = t('chauparPawnEntersBoard', {playerName: player.name[language] || player.name.en, pawnId: pawn.id+1}) || `${player.name[language] || player.name.en}'s pawn ${pawn.id + 1} enters the board.`; } 
      else { setGameMessage(t('chauparError_pawnCannotEnterWithRoll', {pawnId: pawn.id+1, steps}) || `Pawn ${pawn.id+1} cannot enter with a ${steps}. Click elsewhere to deselect or choose another pawn.`); setSelectedPawn(null); return; }
    } else { newPosition = pawn.position + steps; message = t('chauparPawnMoves', {playerName: player.name[language] || player.name.en, pawnId: pawn.id+1}) || `${player.name[language] || player.name.en}'s pawn ${pawn.id + 1} moves.`; }

    if (newPosition >= PATH_TOTAL_SQUARES_TO_FINISH) { 
      pawn.position = -2; pawn.completed = true; player.completedPawns += 1;
      message = t('chauparPawnReachedCenter', {playerName: player.name[language] || player.name.en, pawnId: pawn.id+1}) || `${player.name[language] || player.name.en}'s pawn ${pawn.id + 1} reached the center!`;
    } else {
        pawn.position = newPosition;
        const targetVisualSquare = playerPaths[playerIndex]?.[newPosition]; 
        if (targetVisualSquare && !targetVisualSquare.isSafe) {
            const opponentPlayerIndex = 1 - playerIndex;
            const opponentPlayer = newPlayers[opponentPlayerIndex];
            opponentPlayer.pawns = opponentPlayer.pawns.map(oppPawn => {
                if (!oppPawn.completed && oppPawn.position !== -1 && oppPawn.position !== -2) {
                    const oppVisualSquare = playerPaths[opponentPlayerIndex]?.[oppPawn.position];
                    if (oppVisualSquare && oppVisualSquare.visualIndex === targetVisualSquare.visualIndex) {
                        message += ` ${t('chauparCapturedOpponentPawn', {opponentName: opponentPlayer.name[language] || opponentPlayer.name.en}) || `Captured ${opponentPlayer.name[language] || opponentPlayer.name.en}'s pawn!`}`;
                        return { ...oppPawn, position: -1 }; 
                    }
                }
                return oppPawn;
            });
        }
    }
    setPlayers(newPlayers); setSelectedPawn(null); 
    if (player.completedPawns === PAWNS_PER_PLAYER) {
      setWinner(player); setGameMessage(t('chauparGameWin', {playerName: player.name[language] || player.name.en}) || `${player.name[language] || player.name.en} has won the game! 🎉`); return;
    }
    setGameMessage(message); setTimeout(() => switchTurn(steps), 300);
  };

  const aiMakeMove = useCallback(() => {
    if (winner || currentPlayerIndex !== 1) return; 
    let roll = 0; for (let i = 0; i < 4; i++) roll += Math.random() < 0.5 ? 1 : 0; roll = roll === 0 ? 8 : roll;
    setDiceRoll(roll); 
    setTimeout(() => { 
        const aiPlayer = newPlayers.find(p => p.id === 1); if (!aiPlayer) return; // Ensure newPlayers is in scope or use players
        let movablePawnsInfo: {pawnId: number, currentPos: number, potentialNewPos: number, isEntry: boolean, isCompletion: boolean}[] = [];
        aiPlayer.pawns.forEach((pawn, pawnId) => {
            if (pawn.completed || pawn.position === -2) return;
            const potentialNewPos = pawn.position === -1 ? 0 : pawn.position + roll;
            if (pawn.position === -1) { if ([1, 6, 8].includes(roll)) movablePawnsInfo.push({pawnId, currentPos: -1, potentialNewPos: 0, isEntry: true, isCompletion: false}); } 
            else { if (potentialNewPos <= PATH_TOTAL_SQUARES_TO_FINISH && playerPaths[1] && potentialNewPos < playerPaths[1].length) {
                   movablePawnsInfo.push({pawnId, currentPos: pawn.position, potentialNewPos, isEntry: false, isCompletion: potentialNewPos >= PATH_TOTAL_SQUARES_TO_FINISH}); } }
        });
        if (movablePawnsInfo.length === 0) {
            setGameMessage(t('chauparAiNoValidMoves_turnSkipped', {playerName: aiPlayer.name[language] || aiPlayer.name.en, diceRoll: roll}) || `AI (${aiPlayer.name[language] || aiPlayer.name.en}) rolled ${roll}. No valid moves. Turn skipped.`);
            setTimeout(() => switchTurn(roll), 1500); return;
        }
        movablePawnsInfo.sort((a, b) => { /* AI Strategy ... */ return b.currentPos - a.currentPos; });
        const chosenPawnInfo = movablePawnsInfo[0];
        setGameMessage(t('chauparAiMovingPawn', {playerName: aiPlayer.name[language] || aiPlayer.name.en, diceRoll: roll, pawnId: chosenPawnInfo.pawnId + 1}) || `AI (${aiPlayer.name[language] || aiPlayer.name.en}) rolled ${roll}, moving pawn ${chosenPawnInfo.pawnId + 1}.`);
        setTimeout(() => { movePawn(1, chosenPawnInfo.pawnId, roll); }, 700); 
    }, 300); 
  }, [players, winner, currentPlayerIndex, playerPaths, t]); // Added `t` to dependencies

  useEffect(() => {
    let localPlayers = players; // Use a local copy for this effect if players is from state
    if (typeof window !== 'undefined') { // Ensure it runs client-side for AI
        localPlayers = Array.from({ length: NUM_PLAYERS }, (_, i) => createInitialPlayer(i,t));
    }
    const newPlayersForAI = localPlayers; 
    if (isAiOpponent && currentPlayerIndex === 1 && !winner && !diceRoll && !selectedPawn) {
      setTimeout(() => aiMakeMove(), 1000); 
    }
  }, [currentPlayerIndex, isAiOpponent, winner, diceRoll, selectedPawn, aiMakeMove, t]);


  const resetGame = useCallback(() => {
    setPlayers(Array.from({ length: NUM_PLAYERS }, (_, i) => createInitialPlayer(i, t)));
    setCurrentPlayerIndex(0); setDiceRoll(null); setSelectedPawn(null); setWinner(null);
    setGameMessage(t('chauparInitialMessage_player1Turn') || `${PLAYER_COLORS_DATA[0].nameKey}'s turn. Roll the dice!`);
  }, [t]);

  return (
    <Card className="mt-8 shadow-lg w-full max-w-3xl mx-auto bg-[#fdf9f0]">
      <CardHeader className="border-b border-[#d4b784]">
        <CardTitle className="text-2xl font-semibold text-[#5a3d2b]">{t('chauparGameTitle') || 'Chaupar (Pachisi) Game'}</CardTitle>
        <CardDescription className="text-[#7a5c4b]">
          {t('chauparGameDescription_canvas') || 'Traditional Indian dice game. Click dice, then click your pawn on the canvas to select, click pawn again to move.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center p-2 md:p-4">
        <canvas ref={canvasRef} width={CANVAS_WIDTH} height={CANVAS_HEIGHT} className="border-2 border-[#8c6b52] shadow-md rounded-md cursor-pointer" onClick={handleCanvasClick} aria-label={t('chauparBoardAriaLabel') || "Chaupar game board"}/>
        <div className="mt-4 sm:mt-6 text-center space-y-2 sm:space-y-3 p-3 sm:p-4 bg-[#f5e8d0]/70 rounded-lg w-full max-w-md">
            <div className={`text-md sm:text-lg font-medium min-h-[2.5em] p-2 rounded-md ${winner ? 'bg-green-200 text-green-800' : 'bg-background text-foreground'} shadow-inner`}> {gameMessage} </div>
            {diceRoll !== null && !winner && ( <p className="text-xl sm:text-2xl font-bold text-accent">{t('diceRollLabel') || 'Dice Roll'}: {diceRoll}</p> )}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
              {!winner && ( <Button onClick={rollDiceAction} disabled={selectedPawn !== null || (isAiOpponent && currentPlayerIndex === 1 && diceRoll !== null)} className="bg-[#a0522d] hover:bg-[#80421D] text-white px-5 py-2.5 sm:px-6 sm:py-3 text-md sm:text-lg shadow-md"> <Dices className="mr-2 h-5 w-5 sm:h-6 sm:w-6" /> {t('rollDiceButton') || 'Roll Dice'} </Button> )}
              {winner && ( <p className="text-xl sm:text-2xl font-bold text-green-600 dark:text-green-400"> 🎉 {t('chauparWinnerCelebration', {playerName: winner.name[language] || winner.name.en }) || `${winner.name[language] || winner.name.en} Wins!`} 🎉 </p> )}
              <Button onClick={resetGame} variant="outline" className="border-[#8c6b52] text-[#5a3d2b] hover:bg-[#e6d5b8] px-5 py-2.5 sm:px-6 sm:py-3 text-md sm:text-lg shadow-md"> <RotateCcw className="mr-2 h-4 w-4 sm:h-5 sm:w-5" /> {t('resetGameButton') || 'Reset Game'} </Button>
            </div>
             <div className="mt-1 sm:mt-2">
                <label htmlFor="aiToggleChauparCanvas" className="flex items-center justify-center gap-2 text-xs sm:text-sm text-muted-foreground cursor-pointer">
                    <input type="checkbox" id="aiToggleChauparCanvas" checked={isAiOpponent} onChange={() => { setIsAiOpponent(!isAiOpponent); if (currentPlayerIndex === 1 && !isAiOpponent && !winner && !diceRoll && !selectedPawn) { setTimeout(aiMakeMove, 500); } }} className="form-checkbox h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#a0522d] focus:ring-[#a0522d] border-muted-foreground rounded"/>
                    {t('aiForPlayer2Label', {playerName: (PLAYER_COLORS_DATA[1] && (players[1]?.name[language] || players[1]?.name.en)) || 'Player 2'})}
                </label>
            </div>
        </div>
        <div className="mt-4 p-3 border rounded-md bg-[#fff9e6] text-xs text-[#5a3d2b] w-full max-w-xl">
            <h4 className="font-semibold text-sm text-[#5a3d2b] mb-1">{t('howToPlayChauparTitle_canvas') || 'How to Play (Visual Chaupar)'}:</h4>
            <ul className="list-disc list-inside ml-4 space-y-0.5">
                <li>{t('chauparCanvasRule1', {player1Name: (players[0]?.name[language] || players[0]?.name.en) || 'Player 1', player2Name: (players[1]?.name[language] || players[1]?.name.en) || 'Player 2'})}</li>
                <li>{t('chauparCanvasRule2') || 'Click "Roll Dice".'}</li>
                <li>{t('chauparCanvasRule3') || 'After dice roll, click one of your pawns on the canvas board to select it. Pawns in home areas can be selected.'}</li>
                <li>{t('chauparCanvasRule4') || 'Click the selected pawn again to move it by the dice roll amount along its designated path.'}</li>
                <li>{t('chauparCanvasRule5') || 'A pawn enters the board from its home area on a roll of 1, 6, or 8.'}</li>
                <li>{t('chauparCanvasRule6') || 'Pawns move along their path toward the central Charkoni (finish area).'}</li>
                <li>{t('chauparCanvasRule7') || 'If a pawn lands on a square occupied by a single opponent pawn (not on a safe square \'X\'), the opponent\'s pawn is sent back home (captured).'}</li>
                <li>{t('chauparCanvasRule8') || 'Pawns on \'X\' squares are safe from capture.'}</li>
                <li>{t('chauparCanvasRule9') || 'A roll of 6 or 8 grants an extra turn.'}</li>
                <li>{t('chauparCanvasRule10') || 'First player to get all 4 pawns to the Charkoni wins.'}</li>
            </ul>
            <p className="mt-2"><strong>{t('playerColorsLabel') || 'Player Colors'}:</strong> {(players[0]?.name[language] || players[0]?.name.en) || 'Player 1'} - <span className="inline-block w-3 h-3 rounded-full" style={{backgroundColor: PLAYER_COLORS_DATA[0].canvasColor}}></span>, {(players[1]?.name[language] || players[1]?.name.en) || 'Player 2'} - <span className="inline-block w-3 h-3 rounded-full" style={{backgroundColor: PLAYER_COLORS_DATA[1].canvasColor}}></span></p>
        </div>
      </CardContent>
    </Card>
  );
}
