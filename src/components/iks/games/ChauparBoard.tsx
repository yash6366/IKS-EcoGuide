
'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { ChauparPlayer, ChauparPawn, ChauparSquareDefinition } from '@/types/iks';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dices, RotateCcw } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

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
// Recalculating path length based on a 2-player game. Path is 3 arms + home stretch.
const SINGLE_ARM_PATH = ARM_LENGTH;
const CROSS_PATH = ARM_LENGTH * 2 + ARM_WIDTH;
const PLAYER_TRACK_MAIN_PATH_LENGTH = SINGLE_ARM_PATH * 3 + (ARM_WIDTH -1) * 3;
const PLAYER_HOME_STRETCH_LENGTH = ARM_LENGTH - 1;
const PATH_TOTAL_LENGTH = PLAYER_TRACK_MAIN_PATH_LENGTH + PLAYER_HOME_STRETCH_LENGTH;


const homePawnDisplayCoords: { player: number, areaTopLeft: { x: number, y: number } }[] = [
  { player: 0, areaTopLeft: { x: BOARD_PADDING + SQUARE_SIZE * 2, y: BOARD_PADDING + (ARM_LENGTH + ARM_WIDTH) * SQUARE_SIZE + SQUARE_SIZE * 2 } },
  { player: 1, areaTopLeft: { x: BOARD_PADDING + (ARM_LENGTH + ARM_WIDTH) * SQUARE_SIZE + SQUARE_SIZE * 2, y: BOARD_PADDING + SQUARE_SIZE * 2 } },
];

const createInitialPawn = (id: number, playerColor: string): ChauparPawn => ({
  id, position: -1, completed: false, color: playerColor, canvasPos: { x: 0, y: 0 }
});

const createInitialPlayer = (id: number, t: (key: string, params?: any) => string): ChauparPlayer => ({
  id,
  name: { en: t(PLAYER_COLORS_DATA[id].nameKey), hi: t(PLAYER_COLORS_DATA[id].nameKey) },
  pawns: Array.from({ length: PAWNS_PER_PLAYER }, (_, i) => createInitialPawn(i, PLAYER_COLORS_DATA[id].canvasColor)),
  completedPawns: 0,
  color: PLAYER_COLORS_DATA[id].canvasColor,
  textColor: PLAYER_COLORS_DATA[id].textColor,
});


export function ChauparBoard() {
  const { language, t } = useLanguage();
  const [boardSquaresDefinitions, setBoardSquaresDefinitions] = useState<ChauparSquareDefinition[]>([]);
  const [playerPaths, setPlayerPaths] = useState<Array<Array<ChauparSquareDefinition | null>>>([[], []]);

  const initializePlayers = useCallback(() => {
    return Array.from({ length: NUM_PLAYERS }, (_, i) => createInitialPlayer(i, t));
  }, [t]);

  const [players, setPlayers] = useState<ChauparPlayer[]>(initializePlayers);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [diceRoll, setDiceRoll] = useState<number | null>(null);
  const [selectedPawn, setSelectedPawn] = useState<{ playerIndex: number; pawnId: number } | null>(null);
  const [winner, setWinner] = useState<ChauparPlayer | null>(null);
  const [gameMessage, setGameMessage] = useState<string>('');
  const [isAiOpponent, setIsAiOpponent] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  const movePawn = useCallback((playerIndex: number, pawnId: number, steps: number) => {
    let newPlayers = players.map(p => ({ ...p, pawns: p.pawns.map(pawn => ({ ...pawn })) }));
    const player = newPlayers[playerIndex]; const pawn = player.pawns[pawnId]; let message = "";
    let newPosition = pawn.position;
    if (pawn.position === -1) {
      if ([1, 6, 8].includes(steps)) { newPosition = 0; message = t('chauparPawnEntersBoard', { playerName: player.name.en, pawnId: pawn.id + 1 }) || `${player.name.en}'s pawn ${pawn.id + 1} enters the board.`; }
      else { setGameMessage(t('chauparError_pawnCannotEnterWithRoll', { pawnId: pawn.id + 1, steps }) || `Pawn ${pawn.id + 1} cannot enter with a ${steps}. Click elsewhere to deselect or choose another pawn.`); setSelectedPawn(null); return; }
    } else { newPosition = pawn.position + steps; message = t('chauparPawnMoves', { playerName: player.name.en, pawnId: pawn.id + 1 }) || `${player.name.en}'s pawn ${pawn.id + 1} moves.`; }

    if (newPosition >= PATH_TOTAL_LENGTH) {
      pawn.position = newPosition; pawn.completed = true; player.completedPawns += 1;
      message = t('chauparPawnReachedCenter', { playerName: player.name.en, pawnId: pawn.id + 1 }) || `${player.name.en}'s pawn ${pawn.id + 1} reached the center!`;
    } else {
        const targetVisualSquare = playerPaths[playerIndex]?.[newPosition];
        if (targetVisualSquare) {
            const opponentPlayerIndex = 1 - playerIndex;
            const opponentPlayer = newPlayers[opponentPlayerIndex];
            
            const pawnsAtTarget = opponentPlayer.pawns.filter(oppPawn => {
                if(oppPawn.completed || oppPawn.position === -1) return false;
                const oppVisualSquare = playerPaths[opponentPlayerIndex]?.[oppPawn.position];
                return oppVisualSquare?.visualIndex === targetVisualSquare.visualIndex;
            });

            if (!targetVisualSquare.isSafe && pawnsAtTarget.length === 1) {
                const capturedPawn = pawnsAtTarget[0];
                opponentPlayer.pawns[capturedPawn.id].position = -1; // Send back to home
                message += ` ${t('chauparCapturedOpponentPawn', { opponentName: opponentPlayer.name.en }) || `Captured ${opponentPlayer.name.en}'s pawn!`}`;
            } else if (pawnsAtTarget.length > 1) {
                // Cannot move to a square with an opponent's "gaddi" (stack)
                setGameMessage(t('chauparError_blockedByGaddi', { playerName: player.name.en }) || `Move blocked. ${player.name.en} cannot land on an opponent's stack.`);
                setSelectedPawn(null);
                return; // Abort the move
            }
        }
        pawn.position = newPosition;
    }

    setPlayers(newPlayers); setSelectedPawn(null);
    if (player.completedPawns === PAWNS_PER_PLAYER) {
      setWinner(player); setGameMessage(t('chauparGameWin', { playerName: player.name.en }) || `${player.name.en} has won the game! 🎉`); return;
    }
    const lastRoll = steps;
    // This logic is moved here from switchTurn to avoid stale state issues.
    if (lastRoll && (lastRoll === 6 || lastRoll === 8)) {
      setGameMessage(message + `\n${t('chauparExtraTurn', { playerName: players[currentPlayerIndex].name.en })}`);
      setDiceRoll(null); setSelectedPawn(null);
      if (isAiOpponent && currentPlayerIndex === 1 && !winner) { setTimeout(() => aiMakeMove(), 500); }
    } else {
      const nextPlayerIndex = (currentPlayerIndex + 1) % NUM_PLAYERS;
      setCurrentPlayerIndex(nextPlayerIndex); setDiceRoll(null); setSelectedPawn(null);
      setGameMessage(message + `\n${t('chauparPlayerTurn_rollDice', { playerName: newPlayers[nextPlayerIndex].name.en })}`);
      if (isAiOpponent && nextPlayerIndex === 1 && !winner) { setTimeout(() => aiMakeMove(), 500); }
    }
  }, [players, playerPaths, t, currentPlayerIndex, isAiOpponent]);


  const resetGame = useCallback(() => {
    const initialPlayers = initializePlayers();
    setPlayers(initialPlayers);
    setCurrentPlayerIndex(0); 
    setDiceRoll(null); 
    setSelectedPawn(null); 
    setWinner(null);
    setGameMessage(t('chauparInitialMessage_player1Turn') || `${initialPlayers[0].name.en}'s turn. Roll the dice!`);
  }, [initializePlayers, t]);
  
  useEffect(() => {
    resetGame();
  }, [language, resetGame]); 

  const getSquareVisualCenter = useCallback((visualCol: number, visualRow: number): { x: number, y: number } => ({
    x: BOARD_PADDING + visualCol * SQUARE_SIZE + SQUARE_SIZE / 2,
    y: BOARD_PADDING + visualRow * SQUARE_SIZE + SQUARE_SIZE / 2,
  }), []);

  useEffect(() => {
    const newBoardSquares: ChauparSquareDefinition[] = [];
    let visualIndexCounter = 0;
    const midArmCol = ARM_LENGTH + Math.floor(ARM_WIDTH / 2);
    const midArmRow = ARM_LENGTH + Math.floor(ARM_WIDTH / 2);

    for (let r = 0; r < NUM_GRID_ROWS; r++) {
      for (let c = 0; c < NUM_GRID_COLS; c++) {
        let type: ChauparSquareDefinition['type'] = 'empty';
        let isDrawable = false;
        
        const isVerticalArm = c >= ARM_LENGTH && c < ARM_LENGTH + ARM_WIDTH;
        const isHorizontalArm = r >= ARM_LENGTH && r < ARM_LENGTH + ARM_WIDTH;

        if ((isVerticalArm && !isHorizontalArm) || (isHorizontalArm && !isVerticalArm) || (isVerticalArm && isHorizontalArm)) {
            isDrawable = true;
            type = (isVerticalArm && isHorizontalArm) ? 'charkoni' : 'path';
        }

        let isSafeForThisSquare = false;
        if (type === 'path') {
            if ((c === midArmCol && (r === ARM_LENGTH - 1 || r === ARM_LENGTH + ARM_WIDTH)) || 
                (r === midArmRow && (c === ARM_LENGTH - 1 || c === ARM_LENGTH + ARM_WIDTH)) || 
                (c === midArmCol && (r === 4 || r === NUM_GRID_ROWS - 1 - 4)) || 
                (r === midArmRow && (c === 4 || c === NUM_GRID_COLS - 1 - 4)) 
            ) {
              isSafeForThisSquare = true;
            }
        }
        
        if (isDrawable) {
          newBoardSquares.push({ visualCol: c, visualRow: r, type, isSafe: isSafeForThisSquare, ...getSquareVisualCenter(c, r), visualIndex: visualIndexCounter++ });
        }
      }
    }
    setBoardSquaresDefinitions(newBoardSquares);
  }, [getSquareVisualCenter]);

  useEffect(() => {
    if (boardSquaresDefinitions.length === 0) return;

    const findSq = (col: number, row: number) => boardSquaresDefinitions.find(s => s.visualCol === col && s.visualRow === row) || null;
    const midArm = Math.floor(ARM_WIDTH / 2);

    const buildPathForPlayer = (startArm: 'bottom' | 'top') => {
        const path: (ChauparSquareDefinition | null)[] = [];
        const startCol = ARM_LENGTH + midArm;
        const startRow = NUM_GRID_ROWS - 1 - ARM_LENGTH;

        if(startArm === 'bottom') {
            for(let i=0; i<ARM_LENGTH; i++) path.push(findSq(startCol, NUM_GRID_ROWS - 1 - i)); // Up arm
            for(let i=1; i<ARM_LENGTH; i++) path.push(findSq(startCol-i, ARM_LENGTH + ARM_WIDTH-1)); // Left on top h-arm
            path.push(findSq(midArm, ARM_LENGTH + ARM_WIDTH -1)); // Corner
            for(let i=1; i<ARM_LENGTH; i++) path.push(findSq(midArm, ARM_LENGTH + midArm -i)); // Down on left v-arm
            path.push(findSq(midArm, midArm)); // Corner
            for(let i=1; i<ARM_LENGTH; i++) path.push(findSq(midArm+i, midArm)); // Right on bottom h-arm
            path.push(findSq(ARM_LENGTH + midArm, midArm)); // Corner
            for(let i=1; i<ARM_LENGTH; i++) path.push(findSq(ARM_LENGTH + midArm, midArm+i)); // Up on right v-arm
            path.push(findSq(ARM_LENGTH+midArm, ARM_LENGTH+midArm)); // Charkoni Corner
            for(let i=1; i<ARM_LENGTH; i++) path.push(findSq(ARM_LENGTH+midArm+i, ARM_LENGTH+midArm)); // Right on top h-arm
            path.push(findSq(NUM_GRID_COLS-1-midArm, ARM_LENGTH+midArm)); // Corner
            for(let i=1; i<ARM_LENGTH; i++) path.push(findSq(NUM_GRID_COLS-1-midArm, ARM_LENGTH+midArm+i)); // Down on right v-arm
            path.push(findSq(NUM_GRID_COLS-1-midArm, NUM_GRID_ROWS-1-midArm)); // Corner
            for(let i=1; i<ARM_LENGTH; i++) path.push(findSq(NUM_GRID_COLS-1-midArm-i, NUM_GRID_ROWS-1-midArm)); // Left on bottom h-arm
            // Home stretch
            for(let i=1; i<ARM_LENGTH; i++) path.push(findSq(startCol, NUM_GRID_ROWS-1-i));
        } else if (startArm === 'top') {
             for(let i=0; i<ARM_LENGTH; i++) path.push(findSq(startCol, i)); // Down arm
             for(let i=1; i<ARM_LENGTH; i++) path.push(findSq(startCol+i, ARM_LENGTH-1)); // Right on bottom h-arm
             path.push(findSq(NUM_GRID_COLS-1-midArm, ARM_LENGTH-1)); // Corner
             for(let i=1; i<ARM_LENGTH; i++) path.push(findSq(NUM_GRID_COLS-1-midArm, ARM_LENGTH-1+i)); // Up on right v-arm
             path.push(findSq(NUM_GRID_COLS-1-midArm, ARM_LENGTH+midArm)); // Corner
             for(let i=1; i<ARM_LENGTH; i++) path.push(findSq(NUM_GRID_COLS-1-midArm-i, ARM_LENGTH+midArm)); // Left on top h-arm
             path.push(findSq(ARM_LENGTH+midArm, ARM_LENGTH+midArm)); // Charkoni corner
             for(let i=1; i<ARM_LENGTH; i++) path.push(findSq(ARM_LENGTH+midArm, ARM_LENGTH+midArm-i)); // Down on left v-arm
             path.push(findSq(ARM_LENGTH+midArm, midArm)); // Corner
             for(let i=1; i<ARM_LENGTH; i++) path.push(findSq(ARM_LENGTH+midArm-i, midArm)); // Left on top h-arm
             path.push(findSq(midArm, midArm)); // Corner
             for(let i=1; i<ARM_LENGTH; i++) path.push(findSq(midArm, midArm+i)); // Down on left v-arm
             path.push(findSq(midArm, ARM_LENGTH+midArm)); // Charkoni corner
            // Home stretch
            for(let i=1; i<ARM_LENGTH; i++) path.push(findSq(startCol, i));
        }
        return path;
    }
    
    setPlayerPaths([
        buildPathForPlayer('bottom'),
        buildPathForPlayer('top')
    ]);

  }, [boardSquaresDefinitions]);

  const drawGame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || boardSquaresDefinitions.length === 0 || players.length === 0 || !playerPaths[0].length) return;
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
      ctx.fillRect(sq.x - SQUARE_SIZE / 2, sq.y - SQUARE_SIZE / 2, SQUARE_SIZE, SQUARE_SIZE);
      ctx.strokeRect(sq.x - SQUARE_SIZE / 2, sq.y - SQUARE_SIZE / 2, SQUARE_SIZE, SQUARE_SIZE);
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
      for (let i = 0; i < 2; i++) {
        for (let j = 0; j < 2; j++) {
          const pawnAreaX = area.areaTopLeft.x + j * (PAWN_RADIUS * 2.2); const pawnAreaY = area.areaTopLeft.y + i * (PAWN_RADIUS * 2.2);
          ctx.beginPath(); ctx.arc(pawnAreaX + PAWN_RADIUS, pawnAreaY + PAWN_RADIUS, PAWN_RADIUS * 0.8, 0, Math.PI * 2);
          ctx.strokeStyle = pColor; ctx.lineWidth = 1; ctx.setLineDash([2, 2]); ctx.stroke(); ctx.setLineDash([]);
        }
      }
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
        } else if (pawn.completed) {
          const charkoniCenterX = BOARD_PADDING + (ARM_LENGTH + ARM_WIDTH / 2) * SQUARE_SIZE; const charkoniCenterY = BOARD_PADDING + (ARM_LENGTH + ARM_WIDTH / 2) * SQUARE_SIZE;
          const offsetFactor = PAWN_RADIUS * 0.6;
          cx = charkoniCenterX + (pawn.id % 2 === 0 ? -1 : 1) * offsetFactor * (pIndex === 0 ? 1 : -1.2);
          cy = charkoniCenterY + (Math.floor(pawn.id / 2) % 2 === 0 ? -1 : 1) * offsetFactor * (pIndex === 0 ? 1 : -1.2);
        } else if (playerPaths[pIndex] && pawn.position < playerPaths[pIndex].length) {
            const visualSquare = playerPaths[pIndex][pawn.position];
            if(visualSquare) {
              cx = visualSquare.x; cy = visualSquare.y;
            } else { return; }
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
  }, [players, selectedPawn, boardSquaresDefinitions, playerPaths]);

  useEffect(() => { drawGame(); }, [drawGame]);

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (winner || (isAiOpponent && currentPlayerIndex === 1 && !selectedPawn) || players.length === 0) return;
    const canvas = canvasRef.current; if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = event.clientX - rect.left; const clickY = event.clientY - rect.top;
    const player = players[currentPlayerIndex];

    if (!selectedPawn) {
      if (!diceRoll) { setGameMessage(t('chauparError_rollFirst') || "Please roll the dice first!"); return; }
      for (let pawnId = 0; pawnId < player.pawns.length; pawnId++) {
        const pawn = player.pawns[pawnId]; if (pawn.completed) continue;
        const dist = Math.sqrt((pawn.canvasPos.x - clickX) ** 2 + (pawn.canvasPos.y - clickY) ** 2);
        if (dist < PAWN_RADIUS + 5) {
          if (pawn.position === -1 && ![1, 6, 8].includes(diceRoll!)) {
            setGameMessage(t('chauparError_pawnNeedsEntryRoll', { pawnId: pawn.id + 1, diceRoll }) || `Pawn ${pawn.id + 1} needs 1, 6, or 8 to enter. You rolled ${diceRoll}.`); return;
          }
          const targetPos = pawn.position === -1 ? 0 : pawn.position + diceRoll!;
          if (targetPos <= PATH_TOTAL_LENGTH) {
            setSelectedPawn({ playerIndex: currentPlayerIndex, pawnId });
            setGameMessage(t('chauparPawnSelected_clickToMove', { playerName: player.name.en, pawnId: pawnId + 1 }) || `${player.name.en} selected pawn ${pawnId + 1}. Click pawn again to move.`); return;
          } else { setGameMessage(t('chauparError_pawnOvershoot', { pawnId: pawn.id + 1 }) || `Pawn ${pawn.id + 1} cannot make this move (would overshoot).`); }
        }
      }
      if (!selectedPawn) setGameMessage(t('chauparError_clickPawnToSelect') || "Click on one of your pawns to select it.");
    } else {
      const pawnToMove = player.pawns[selectedPawn.pawnId];
      const dist = Math.sqrt((pawnToMove.canvasPos.x - clickX) ** 2 + (pawnToMove.canvasPos.y - clickY) ** 2);
      if (dist < PAWN_RADIUS + 5) {
        if (diceRoll === null) {
          setGameMessage(t('chauparError_diceNotRolled') || "Error: Dice not rolled. Please roll dice."); setSelectedPawn(null); return;
        }
        movePawn(selectedPawn.playerIndex, selectedPawn.pawnId, diceRoll);
      } else { setSelectedPawn(null); setGameMessage(t('chauparPawnDeselected_selectAnother', { playerName: player.name.en, diceRoll: diceRoll || 'N/A' }) || `${player.name.en}'s turn. Roll: ${diceRoll}. Click pawn to select.`); }
    }
  };
  
  const switchTurn = useCallback((lastRoll: number | null) => {
    if (winner || players.length === 0) return;
    if (lastRoll && (lastRoll === 6 || lastRoll === 8)) {
      setGameMessage(t('chauparExtraTurn', { playerName: players[currentPlayerIndex].name.en }) || `${players[currentPlayerIndex].name.en} gets an extra turn! Roll again.`);
      setDiceRoll(null); setSelectedPawn(null);
      if (isAiOpponent && currentPlayerIndex === 1 && !winner) { setTimeout(() => aiMakeMove(), 500); }
    } else {
      const nextPlayerIndex = (currentPlayerIndex + 1) % NUM_PLAYERS;
      setCurrentPlayerIndex(nextPlayerIndex); setDiceRoll(null); setSelectedPawn(null);
      setGameMessage(t('chauparPlayerTurn_rollDice', { playerName: players[nextPlayerIndex].name.en }) || `${players[nextPlayerIndex].name.en}'s turn. Roll the dice!`);
      if (isAiOpponent && nextPlayerIndex === 1 && !winner) { setTimeout(() => aiMakeMove(), 500); }
    }
  }, [winner, players, currentPlayerIndex, isAiOpponent, t]);

  const rollDiceAction = () => {
    if (winner || (isAiOpponent && currentPlayerIndex === 1 && !diceRoll) || players.length === 0) return;
    if (selectedPawn) { setGameMessage(t('chauparError_moveSelectedPawnFirst') || "Move your selected pawn first or click elsewhere to deselect."); return; }
    let roll = 0; for (let i = 0; i < 4; i++) roll += Math.random() < 0.5 ? 1 : 0; roll = roll === 0 ? 8 : roll;
    setDiceRoll(roll); setSelectedPawn(null);
    const currentPlayerObj = players[currentPlayerIndex];
    const canMoveAnyPawn = currentPlayerObj.pawns.some(pawn => {
      if (pawn.completed) return false;
      if (pawn.position === -1) return [1, 6, 8].includes(roll);
      const potentialNewPos = pawn.position + roll;
      return potentialNewPos <= PATH_TOTAL_LENGTH && playerPaths[currentPlayerIndex] && potentialNewPos < playerPaths[currentPlayerIndex].length;
    });
    if (!canMoveAnyPawn) {
      setGameMessage(t('chauparNoValidMoves_turnSkipped', { playerName: currentPlayerObj.name.en, diceRoll: roll }) || `${currentPlayerObj.name.en} rolled ${roll}. No valid moves. Turn skipped.`);
      setTimeout(() => switchTurn(roll), 1500);
    } else { setGameMessage(t('chauparRolled_selectPawn', { playerName: currentPlayerObj.name.en, diceRoll: roll }) || `${currentPlayerObj.name.en} rolled a ${roll}. Select a pawn to move.`); }
  };
  
  const aiMakeMove = useCallback(() => {
    if (winner || currentPlayerIndex !== 1 || players.length === 0) return;
    let roll = 0; for (let i = 0; i < 4; i++) roll += Math.random() < 0.5 ? 1 : 0; roll = roll === 0 ? 8 : roll;
    setDiceRoll(roll);

    setTimeout(() => {
        const aiPlayer = players.find(p => p.id === 1); if (!aiPlayer) return;
        let movablePawnsInfo: { pawnId: number, currentPos: number, potentialNewPos: number, score: number }[] = [];

        aiPlayer.pawns.forEach((pawn, pawnId) => {
            if (pawn.completed) return;

            const isEntryMove = pawn.position === -1;
            if (isEntryMove && ![1, 6, 8].includes(roll)) return;
            
            const potentialNewPos = isEntryMove ? 0 : pawn.position + roll;
            if (potentialNewPos > PATH_TOTAL_LENGTH + 1) return; // Allow to land exactly on finish

            const targetVisualSquare = playerPaths[1]?.[potentialNewPos];
            
            // This is a fix for a potential issue where the target square is not found for the final move.
            if (!targetVisualSquare && potentialNewPos < PATH_TOTAL_LENGTH + 1) return;

            const opponentPlayer = players[0];
            let isBlockedByOpponentStack = false;
            if(targetVisualSquare) {
                const pawnsAtTarget = opponentPlayer.pawns.filter(oppPawn => {
                    if(oppPawn.completed || oppPawn.position === -1) return false;
                    const oppVisualSquare = playerPaths[0]?.[oppPawn.position];
                    return oppVisualSquare?.visualIndex === targetVisualSquare.visualIndex;
                });
                if (pawnsAtTarget.length > 1 && !targetVisualSquare.isSafe) {
                    isBlockedByOpponentStack = true;
                }
            }
            if(isBlockedByOpponentStack) return;

            let score = 0;
            const isCompletion = potentialNewPos >= PATH_TOTAL_LENGTH;

            if (isCompletion) {
                score += 1000;
            }
            
            if(targetVisualSquare){
                const opponentPawnsOnTarget = opponentPlayer.pawns.filter(oppPawn => {
                    if (oppPawn.completed || oppPawn.position === -1) return false;
                    const oppVisualSquare = playerPaths[0]?.[oppPawn.position];
                    return oppVisualSquare?.visualIndex === targetVisualSquare.visualIndex;
                });

                if (opponentPawnsOnTarget.length === 1 && !targetVisualSquare.isSafe) {
                    score += 500; // Prioritize capture
                }
                if (targetVisualSquare.isSafe) {
                    score += 50;
                }
            }

            if(isEntryMove) {
                score += 20;
            }

            score += potentialNewPos; // Progress score

            movablePawnsInfo.push({
                pawnId,
                currentPos: pawn.position,
                potentialNewPos,
                score
            });
        });

        if (movablePawnsInfo.length === 0) {
            setGameMessage(t('chauparAiNoValidMoves_turnSkipped', { playerName: aiPlayer.name.en, diceRoll: roll }) || `AI (${aiPlayer.name.en}) rolled ${roll}. No valid moves. Turn skipped.`);
            setTimeout(() => switchTurn(roll), 1500);
            return;
        }

        movablePawnsInfo.sort((a, b) => b.score - a.score);
        const chosenPawnInfo = movablePawnsInfo[0];
        
        if (!chosenPawnInfo) {
             setGameMessage(t('chauparAiNoValidMoves_turnSkipped', { playerName: aiPlayer.name.en, diceRoll: roll }) || `AI (${aiPlayer.name.en}) rolled ${roll}. No valid moves. Turn skipped.`);
             setTimeout(() => switchTurn(roll), 1500);
             return;
        }

        setGameMessage(t('chauparAiMovingPawn', { playerName: aiPlayer.name.en, diceRoll: roll, pawnId: chosenPawnInfo.pawnId + 1 }) || `AI (${aiPlayer.name.en}) rolled ${roll}, moving pawn ${chosenPawnInfo.pawnId + 1}.`);
        setTimeout(() => { movePawn(1, chosenPawnInfo.pawnId, roll); }, 700);
    }, 300);
  }, [players, winner, currentPlayerIndex, playerPaths, t, movePawn, switchTurn]);

  useEffect(() => {
    if (isAiOpponent && currentPlayerIndex === 1 && !winner && !diceRoll && !selectedPawn && players.length > 0) {
      setTimeout(() => aiMakeMove(), 1000);
    }
  }, [currentPlayerIndex, isAiOpponent, winner, diceRoll, selectedPawn, aiMakeMove, players]);

  return (
    <Card className="mt-8 shadow-lg w-full max-w-3xl mx-auto bg-[#fdf9f0]">
      <CardHeader className="border-b border-[#d4b784]">
        <CardTitle className="text-2xl font-semibold text-[#5a3d2b]">{t('chauparGameTitle') || 'Chaupar (Pachisi) Game'}</CardTitle>
        <CardDescription className="text-[#7a5c4b]">
          {t('chauparGameDescription_canvas') || 'Traditional Indian dice game. Click dice, then click your pawn on the canvas to select, click pawn again to move.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center p-2 md:p-4">
        <canvas ref={canvasRef} width={CANVAS_WIDTH} height={CANVAS_HEIGHT} className="border-2 border-[#8c6b52] shadow-md rounded-md cursor-pointer" onClick={handleCanvasClick} aria-label={t('chauparBoardAriaLabel') || "Chaupar game board"} />
        <div className="mt-4 sm:mt-6 text-center space-y-2 sm:space-y-3 p-3 sm:p-4 bg-[#f5e8d0]/70 rounded-lg w-full max-w-md">
          <div className={`text-md sm:text-lg font-medium min-h-[2.5em] p-2 rounded-md ${winner ? 'bg-green-200 text-green-800' : 'bg-background text-foreground'} shadow-inner`}> {gameMessage} </div>
          {diceRoll !== null && !winner && (<p className="text-xl sm:text-2xl font-bold text-accent">{t('diceRollLabel') || 'Dice Roll'}: {diceRoll}</p>)}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            {!winner && (<Button onClick={rollDiceAction} disabled={selectedPawn !== null || (isAiOpponent && currentPlayerIndex === 1 && diceRoll !== null)} className="bg-[#a0522d] hover:bg-[#80421D] text-white px-5 py-2.5 sm:px-6 sm:py-3 text-md sm:text-lg shadow-md"> <Dices className="mr-2 h-5 w-5 sm:h-6 sm:w-6" /> {t('rollDiceButton') || 'Roll Dice'} </Button>)}
            {winner && (<p className="text-xl sm:text-2xl font-bold text-green-600 dark:text-green-400"> 🎉 {t('chauparWinnerCelebration', { playerName: winner.name.en }) || `${winner.name.en} Wins!`} 🎉 </p>)}
            <Button onClick={resetGame} variant="outline" className="border-[#8c6b52] text-[#5a3d2b] hover:bg-[#e6d5b8] px-5 py-2.5 sm:px-6 sm:py-3 text-md sm:text-lg shadow-md"> <RotateCcw className="mr-2 h-4 w-4 sm:h-5 sm:w-5" /> {t('resetGameButton') || 'Reset Game'} </Button>
          </div>
          <div className="mt-1 sm:mt-2">
            <label htmlFor="aiToggleChauparCanvas" className="flex items-center justify-center gap-2 text-xs sm:text-sm text-muted-foreground cursor-pointer">
              <input type="checkbox" id="aiToggleChauparCanvas" checked={isAiOpponent} onChange={() => { setIsAiOpponent(!isAiOpponent); }} className="form-checkbox h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#a0522d] focus:ring-[#a0522d] border-muted-foreground rounded" />
              {players.length > 1 && t('aiForPlayer2Label', { playerName: (players[1]?.name.en) || 'Player 2' })}
            </label>
          </div>
        </div>
        <div className="mt-4 p-3 border rounded-md bg-[#fff9e6] text-xs text-[#5a3d2b] w-full max-w-xl">
            <h4 className="font-semibold text-sm text-[#5a3d2b] mb-1">{t('howToPlayChauparTitle_canvas') || 'How to Play (Visual Chaupar)'}:</h4>
            <ul className="list-disc list-inside ml-4 space-y-0.5">
                <li>{players.length > 1 && t('chauparCanvasRule1', {player1Name: (players[0]?.name.en) || 'Player 1', player2Name: (players[1]?.name.en) || 'Player 2'})}</li>
                <li>{t('chauparCanvasRule2')}</li>
                <li>{t('chauparCanvasRule3')}</li>
                <li>{t('chauparCanvasRule4')}</li>
                <li>{t('chauparCanvasRule5')}</li>
                <li>{t('chauparCanvasRule6')}</li>
                <li>{t('chauparCanvasRule7')}</li>
                <li>{t('chauparCanvasRule8')}</li>
                <li>{t('chauparCanvasRule9')}</li>
                <li>{t('chauparCanvasRule10')}</li>
            </ul>
            <p className="mt-2"><strong>{t('playerColorsLabel') || 'Player Colors'}:</strong> {players.length > 1 && <>
              {(players[0]?.name.en) || 'Player 1'} - <span className="inline-block w-3 h-3 rounded-full" style={{backgroundColor: PLAYER_COLORS_DATA[0].canvasColor}}></span>, {(players[1]?.name.en) || 'Player 2'} - <span className="inline-block w-3 h-3 rounded-full" style={{backgroundColor: PLAYER_COLORS_DATA[1].canvasColor}}></span>
            </>}
            </p>
        </div>
      </CardContent>
    </Card>
  );
}
