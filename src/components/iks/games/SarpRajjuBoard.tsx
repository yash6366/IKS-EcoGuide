
'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { SarpRajjuSquare, SarpRajjuPlayer, SarpRajjuSquareData } from '@/types/iks';
import { Dices, RotateCcw } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const BOARD_SIZE = 72;
const NUM_ROWS = 9;
const NUM_COLS = 8;

const LadderIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M8 3v18" /><path d="M16 3v18" /><path d="M5 8h14" /><path d="M5 16h14" /><path d="M5 12h14" />
  </svg>
);

const SnakeIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M3 10s2-3 5-3 5 3 5 3 3-3 5-3" />
  </svg>
);

// Data based on the provided image and OCR
const FINAL_SQUARE_DETAILS: Record<number, SarpRajjuSquareData> = {
  1: { devanagari: 'जन्म', transliteration: 'janma', category: 'neutral' },
  2: { devanagari: 'माया', transliteration: 'māyā', category: 'special-loka' }, 
  3: { devanagari: 'क्रोध', transliteration: 'krodha', category: 'vice' },
  4: { devanagari: 'लोभ', transliteration: 'lobha', category: 'vice' },
  5: { devanagari: 'काम', transliteration: 'kāma', category: 'vice' },
  6: { devanagari: 'मोह', transliteration: 'moha', category: 'special-loka' }, // Bhurloka
  7: { devanagari: 'अभिमान', transliteration: 'abhimāna', category: 'vice' },
  8: { devanagari: 'मिथ्या', transliteration: 'mithyā', category: 'vice' },
  9: { devanagari: 'तप', transliteration: 'tapa', category: 'virtue' },
  10: { devanagari: 'गन्धर्व', transliteration: 'gandharva', category: 'neutral' },
  11: { devanagari: 'ईर्ष्या', transliteration: 'īrṣyā', category: 'vice' },
  12: { devanagari: 'अन्तरिक्ष', transliteration: 'antarikṣa', category: 'special-loka' }, // Bhuvarloka
  13: { devanagari: 'कुसङ्गति', transliteration: 'kusaṅgati', category: 'vice' }, // Snake
  14: { devanagari: 'सुसङ्गति', transliteration: 'susaṅgati', category: 'virtue' }, // Rope
  15: { devanagari: 'चिन्ता', transliteration: 'cintā', category: 'neutral' },
  16: { devanagari: 'परमार्थ', transliteration: 'paramārtha', category: 'virtue' },
  17: { devanagari: 'दया', transliteration: 'dayā', category: 'virtue' }, // Rope
  18: { devanagari: 'हर्ष', transliteration: 'harṣa', category: 'virtue' },
  19: { devanagari: 'कर्मयोग', transliteration: 'karmayoga', category: 'virtue' },
  20: { devanagari: 'दान', transliteration: 'dāna', category: 'virtue' }, // Rope
  21: { devanagari: 'प्रायश्चित्त', transliteration: 'prāyaścitta', category: 'neutral' },
  22: { devanagari: 'धर्म', transliteration: 'dharma', category: 'virtue' }, // Rope
  23: { devanagari: 'द्वेष', transliteration: 'dveṣa', category: 'vice' }, // Snake
  24: { devanagari: 'नागलोक', transliteration: 'nāgaloka', category: 'neutral' }, // Snake
  25: { devanagari: 'अधर्म', transliteration: 'adharma', category: 'vice' },
  26: { devanagari: 'सुधर्म', transliteration: 'sudharma', category: 'virtue' },
  27: { devanagari: 'उत्तमगति', transliteration: 'uttamagati', category: 'virtue' }, // Rope
  28: { devanagari: 'यक्षलोक', transliteration: 'yakṣaloka', category: 'special-loka' }, // Maharloka
  29: { devanagari: 'अविद्या', transliteration: 'avidyā', category: 'vice' }, // Snake
  30: { devanagari: 'सुविद्या', transliteration: 'suvidyā', category: 'virtue' },
  31: { devanagari: 'मनुष्यजन्म', transliteration: 'manuṣyajanma', category: 'neutral' },
  32: { devanagari: 'अग्निकुण्ड', transliteration: 'agnikuṇḍa', category: 'neutral' }, // Snake
  33: { devanagari: 'गन्धलोक', transliteration: 'gandhaloka', category: 'neutral' },
  34: { devanagari: 'रसलोक', transliteration: 'rasaloka', category: 'neutral' },
  35: { devanagari: 'नरक', transliteration: 'naraka', category: 'vice' },
  36: { devanagari: 'स्पष्टचेतना', transliteration: 'spaṣṭacetanā', category: 'virtue' },
  37: { devanagari: 'ज्ञान', transliteration: 'jñāna', category: 'virtue' }, // Rope
  38: { devanagari: 'प्राण', transliteration: 'prāṇa', category: 'neutral' },
  39: { devanagari: 'अपान', transliteration: 'apāna', category: 'neutral' },
  40: { devanagari: 'व्यान', transliteration: 'vyāna', category: 'virtue' }, // Rope
  41: { devanagari: 'जनलोक', transliteration: 'janaloka', category: 'special-loka' }, // Janaloka
  42: { devanagari: 'पृथ्वी', transliteration: 'pṛthvī', category: 'neutral' },
  43: { devanagari: 'हिंसा', transliteration: 'hiṃsā', category: 'vice' }, // Snake
  44: { devanagari: 'जललोक', transliteration: 'jalaloka', category: 'neutral' },
  45: { devanagari: 'भक्ति', transliteration: 'bhakti', category: 'virtue' }, 
  46: { devanagari: 'विवेक', transliteration: 'viveka', category: 'virtue' },
  47: { devanagari: 'सरस्वती', transliteration: 'sarasvatī', category: 'virtue' },
  48: { devanagari: 'यमुना', transliteration: 'yamunā', category: 'neutral' }, // Snake
  49: { devanagari: 'गङ्गा', transliteration: 'gaṅgā', category: 'virtue' },
  50: { devanagari: 'तपोलोक', transliteration: 'tapoloka', category: 'special-loka' }, // Tapoloka
  51: { devanagari: 'तेजोलोक', transliteration: 'tejoloka', category: 'neutral' },
  52: { devanagari: 'वायुलोक', transliteration: 'vāyuloka', category: 'neutral' },
  53: { devanagari: 'ओङ्कार', transliteration: 'oṅkāra', category: 'virtue' }, // Rope
  54: { devanagari: 'अहङ्कार', transliteration: 'ahaṅkāra', category: 'vice' }, // Snake
  55: { devanagari: 'भक्ति', transliteration: 'bhakti', category: 'virtue' }, 
  56: { devanagari: 'सत्यलोक', transliteration: 'satyaloka', category: 'special-loka' }, // Satyaloka
  57: { devanagari: 'सुबुद्धि', transliteration: 'subuddhi', category: 'virtue' }, // Rope
  58: { devanagari: 'दुर्बुद्धि', transliteration: 'durbuddhi', category: 'vice' }, // Snake
  59: { devanagari: 'सुखलोक', transliteration: 'sukhaloka', category: 'neutral' },
  60: { devanagari: 'तामसलोक', transliteration: 'tāmasaloka', category: 'neutral' }, // Snake
  61: { devanagari: 'प्रकृतिलोक', transliteration: 'prakṛtiloka', category: 'neutral' },
  62: { devanagari: 'दुष्कृतलोक', transliteration: 'duṣkṛtaloka', category: 'virtue' }, // Rope - should be सुकृत (Sukrita)
  63: { devanagari: 'आनन्दलोक', transliteration: 'ānandaloka', category: 'neutral' }, // Snake
  64: { devanagari: 'रुद्रलोक', transliteration: 'rudraloka', category: 'neutral' },
  65: { devanagari: 'ब्रह्मलोक', transliteration: 'brahmaloka', category: 'goal' },
  66: { devanagari: 'सत्त्वगुण', transliteration: 'sattvaguṇa', category: 'virtue' },
  67: { devanagari: 'रजोगुण', transliteration: 'rajoguṇa', category: 'neutral' },
  68: { devanagari: 'वैकुण्ठ', transliteration: 'vaikuṇṭha', category: 'goal' },
  69: { devanagari: 'सत्त्वगुण', transliteration: 'sattvaguṇa', category: 'virtue'},
  70: { devanagari: 'रजोगुण', transliteration: 'rajoguṇa', category: 'neutral'}, 
  71: { devanagari: 'तमोगुण', transliteration: 'tamoguṇa', category: 'goal'}, 
  72: { devanagari: 'तमोगुण', transliteration: 'tamoguṇa', category: 'goal' }
};

const FINAL_ROPES: Record<number, number> = {
    14: 31, 17: 37, 20: 38, 22: 40, 27: 46, 30: 51, 45: 55, 53: 68, 57: 66, 62: 70,
    9: 26, 37: 49, 40: 59, 
};

const CURRENT_SNAKES: Record<number, number> = {
    13: 3, 23: 6, 24: 7, 29: 8, 32: 11, 43: 2, 48: 15, 54: 35, 58: 5, 60: 21, 63: 26,
    3: 1, 4: 1, 7: 1, 
};

const initialPlayers: SarpRajjuPlayer[] = [
  { id: 0, position: 0, color: 'bg-rose-600', textColor: 'text-white', name: 'Player 1' },
  { id: 1, position: 0, color: 'bg-sky-600', textColor: 'text-white', name: 'Player 2' },
];

export function SarpRajjuBoard() {
  const [boardData, setBoardData] = useState<SarpRajjuSquare[]>([]);
  const [players, setPlayers] = useState<SarpRajjuPlayer[]>(initialPlayers);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [diceRoll, setDiceRoll] = useState<number | null>(null);
  const [winner, setWinner] = useState<SarpRajjuPlayer | null>(null);
  const [gameMessage, setGameMessage] = useState<string>('');
  const { t } = useLanguage();
  const [isAiOpponent, setIsAiOpponent] = useState(true);
  const aiPlayerIndex = 1;

  useEffect(() => {
    setGameMessage(t('sarpRajjuInitialMessage_player1') || "Player 1's turn. Roll the dice!");
  }, [t]);

  useEffect(() => {
    const newBoard: SarpRajjuSquare[] = [];
    for (let i = 1; i <= BOARD_SIZE; i++) {
      newBoard.push({
        id: i,
        details: FINAL_SQUARE_DETAILS[i] || { devanagari: `Sq. ${i}`, transliteration: `Square ${i}` },
        isRopeStart: FINAL_ROPES[i] ? FINAL_ROPES[i] : undefined,
        isSnakeHead: CURRENT_SNAKES[i] ? CURRENT_SNAKES[i] : undefined,
      });
    }
    setBoardData(newBoard);
  }, []);

  const displayBoard = useMemo(() => {
    if (boardData.length === 0) return [];
    const grid: (SarpRajjuSquare | null)[][] = Array(NUM_ROWS).fill(null).map(() => Array(NUM_COLS).fill(null));
    let currentSquareId = 1;
    for (let r = NUM_ROWS - 1; r >= 0; r--) { 
      const rowSquares: (SarpRajjuSquare | null)[] = Array(NUM_COLS).fill(null);
      if ((NUM_ROWS - 1 - r) % 2 === 0) { 
        for (let c = 0; c < NUM_COLS; c++) {
          if (currentSquareId <= BOARD_SIZE) {
            rowSquares[c] = boardData[currentSquareId - 1];
            currentSquareId++;
          }
        }
      } else { 
        for (let c = NUM_COLS - 1; c >= 0; c--) {
          if (currentSquareId <= BOARD_SIZE) {
            rowSquares[c] = boardData[currentSquareId - 1];
            currentSquareId++;
          }
        }
      }
      grid[r] = rowSquares;
    }
    return grid;
  }, [boardData]);

  const movePlayer = useCallback((playerIndex: number, steps: number) => {
    if (winner) return;

    const playerToMove = players[playerIndex];
    let newPosition = playerToMove.position === 0 ? steps : playerToMove.position + steps;
    let message = t('sarpRajjuPlayerRolled', { playerNum: playerToMove.id + 1, steps });
    
    if (newPosition > BOARD_SIZE) {
      newPosition = BOARD_SIZE - (newPosition - BOARD_SIZE); 
      message += ` ${t('sarpRajjuOvershot', { newPosition })}`;
    } else {
      message += ` ${t('sarpRajjuMovedTo', { position: newPosition })}`;
    }
    
    let finalPosition = newPosition;
    let landedOnSpecial = true;
    
    // Loop to handle chain reactions (e.g., ladder to snake)
    while (landedOnSpecial) {
        const currentSquareData = boardData.find(sq => sq.id === finalPosition);
        if (currentSquareData?.isRopeStart) {
            const ropeEndPosition = currentSquareData.isRopeStart;
            message += `. ${t('sarpRajjuClimbedLadder', { from: finalPosition, to: ropeEndPosition })}`;
            finalPosition = ropeEndPosition;
        } else if (currentSquareData?.isSnakeHead) {
            const snakeEndPosition = currentSquareData.isSnakeHead;
            message += `. ${t('sarpRajjuSlidSnake', { from: finalPosition, to: snakeEndPosition })}`;
            finalPosition = snakeEndPosition;
        } else {
            landedOnSpecial = false;
        }
    }
    newPosition = finalPosition;
    
    const finalSquareData = boardData.find(sq => sq.id === newPosition);
    if (finalSquareData?.details) {
        message += ` (${finalSquareData.details.devanagari} - ${finalSquareData.details.transliteration})`;
    }

    const updatedPlayers = players.map(p =>
      p.id === playerToMove.id ? { ...p, position: newPosition } : p
    );
    setPlayers(updatedPlayers);

    if (newPosition === BOARD_SIZE) {
      setWinner(playerToMove);
      const finalSquareName = FINAL_SQUARE_DETAILS[BOARD_SIZE]?.devanagari || t('sarpRajjuTheEnd');
      setGameMessage(t('sarpRajjuWinner', { playerNum: playerToMove.id + 1, finalSquareName }));
    } else {
      const nextPlayerIndex = (playerIndex + 1) % players.length;
      setCurrentPlayerIndex(nextPlayerIndex);
      setGameMessage(message + `\n${t('sarpRajjuNextPlayerTurn', { playerNum: nextPlayerIndex + 1 })}`);
    }
  }, [players, boardData, winner, t]);

  const rollDice = () => {
    if (winner || (isAiOpponent && currentPlayerIndex === aiPlayerIndex)) return;
    const roll = Math.floor(Math.random() * 6) + 1;
    setDiceRoll(roll);
    movePlayer(currentPlayerIndex, roll);
  };
  
  useEffect(() => {
    if (isAiOpponent && currentPlayerIndex === aiPlayerIndex && !winner) {
        const aiPlayerName = players[aiPlayerIndex]?.name || `Player ${aiPlayerIndex + 1}`;
        setGameMessage(t('sarpRajjuAiThinking', { playerName: aiPlayerName }));
        setTimeout(() => {
            const roll = Math.floor(Math.random() * 6) + 1;
            setDiceRoll(roll);
            movePlayer(aiPlayerIndex, roll);
        }, 1200);
    }
  }, [currentPlayerIndex, isAiOpponent, winner, players, movePlayer, t, aiPlayerIndex]);

  const resetGame = () => {
    setPlayers(initialPlayers.map(p => ({...p, position: 0})));
    setCurrentPlayerIndex(0);
    setDiceRoll(null);
    setWinner(null);
    setGameMessage(t('sarpRajjuInitialMessage_player1') || "Player 1's turn. Roll the dice!");
  };
  
  const getSquareClasses = (square: SarpRajjuSquare | null): string => {
    if (!square || !square.details) return 'bg-amber-50 dark:bg-stone-700'; 
    
    let classes = "border border-amber-700 dark:border-amber-500 aspect-square flex flex-col items-center justify-center p-0.5 relative text-center shadow-sm hover:shadow-md transition-shadow text-[0.5rem] sm:text-xs leading-tight ";

    const category = square.details.category;
    const isSnake = square.isSnakeHead;
    const isRope = square.isRopeStart;

    if (category === 'goal' || square.id === BOARD_SIZE || square.id === 68 || square.id === 65) { 
        classes += "bg-yellow-400 dark:bg-yellow-600 font-semibold text-yellow-900 dark:text-yellow-100";
    } else if (isRope) { 
        classes += "bg-emerald-300 dark:bg-emerald-700 text-emerald-900 dark:text-emerald-100";
    } else if (isSnake) { 
        classes += "bg-red-400 dark:bg-red-700 text-red-900 dark:text-red-100";
    } else if (category === 'virtue') {
        classes += "bg-lime-200 dark:bg-lime-800 text-lime-900 dark:text-lime-100";
    } else if (category === 'vice') {
        classes += "bg-rose-300 dark:bg-rose-800 text-rose-900 dark:text-rose-100";
    } else if (category === 'special-loka') {
        if (square.id === 6) classes += "bg-yellow-300 dark:bg-yellow-500"; 
        else if (square.id === 12) classes += "bg-orange-300 dark:bg-orange-500"; 
        else if (square.id === 14) classes += "bg-pink-300 dark:bg-pink-500";
        else if (square.id === 28) classes += "bg-green-400 dark:bg-green-600"; 
        else if (square.id === 41) classes += "bg-blue-400 dark:bg-blue-600";   
        else if (square.id === 50) classes += "bg-indigo-400 dark:bg-indigo-600"; 
        else if (square.id === 56) classes += "bg-violet-400 dark:bg-violet-600"; 
        else classes += "bg-amber-100 dark:bg-stone-600"; 
    } else if (category === 'neutral') {
        classes += "bg-amber-100 dark:bg-stone-600";
    } else { 
        classes += "bg-amber-50 dark:bg-stone-700";
    }
    
    return classes;
  }

  if (displayBoard.length === 0) {
    return <div className="text-center p-8">{t('sarpRajjuLoadingBoard') || 'Loading Sarp-Rajju board...'}</div>;
  }

  return (
    <Card className="mt-8 shadow-xl overflow-hidden bg-amber-50 dark:bg-stone-800">
      <CardHeader className="bg-gradient-to-r from-amber-200 via-amber-100 to-amber-200 dark:from-stone-700 dark:via-stone-800 dark:to-stone-700 border-b border-amber-400 dark:border-stone-600">
        <CardTitle className="text-2xl font-semibold text-amber-800 dark:text-amber-200">{t('sarpRajjuGameTitle') || 'Sarp-Rajju Game'}</CardTitle>
        <CardDescription className="text-amber-700 dark:text-amber-300">
          {t('sarpRajjuGameDescription', { finalSquareName: FINAL_SQUARE_DETAILS[BOARD_SIZE]?.devanagari || t('sarpRajjuTheEnd'), boardSize: BOARD_SIZE })}
        </CardDescription>
      </CardHeader>
      <CardContent className="p-2 sm:p-4 md:p-6">
        <div 
            className="grid gap-px border-2 border-amber-600 dark:border-amber-400 rounded-sm p-0.5 shadow-xl bg-amber-200 dark:bg-stone-900"
            style={{ gridTemplateColumns: `repeat(${NUM_COLS}, minmax(0, 1fr))` }}
            aria-label={t('sarpRajjuBoardAriaLabel') || "Sarp-Rajju game board"}
        >
          {displayBoard.map((row, rowIndex) => 
            row.map((square, colIndex) => {
              const key = `sq-${rowIndex}-${colIndex}-${square?.id || 'empty'}`;
              if (!square || !square.details) return <div key={key} className="aspect-square bg-amber-50 dark:bg-stone-700"></div>;
              return (
                <div
                  key={square.id}
                  className={getSquareClasses(square)}
                  title={`${square.id}: ${square.details.devanagari} (${square.details.transliteration})`}
                  role="gridcell"
                  aria-label={`${t('squareLabel') || 'Square'} ${square.id}, ${square.details.devanagari}, ${square.details.transliteration}`}
                >
                  <span className="absolute top-[2px] left-[2px] text-black/60 dark:text-white/60 text-[0.6rem] font-mono">{square.id}</span>
                  
                  <div className="flex flex-col items-center justify-center w-full h-full pt-2">
                    <span className="font-medium text-[0.7rem] sm:text-[0.75rem] leading-tight">{square.details.devanagari}</span>
                    <span className="text-[0.5rem] sm:text-[0.6rem] opacity-80 leading-tight">{square.details.transliteration}</span>
                  </div>

                  <div className="absolute bottom-1 right-1 flex">
                    {square.isRopeStart && <LadderIcon className="inline h-4 w-4 text-emerald-700 dark:text-emerald-300" title={`${t('ladderToLabel') || 'Ladder to'} ${square.isRopeStart}`} />}
                    {square.isSnakeHead && <SnakeIcon className="inline h-4 w-4 text-red-700 dark:text-red-300" title={`${t('snakeToLabel') || 'Snake to'} ${square.isSnakeHead}`} />}
                  </div>
                  
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                    {players.map(p => 
                      p.position === square.id && (
                        <div 
                            key={`player-${p.id}-at-${square.id}`} 
                            className={`w-3 h-3 sm:w-4 sm:h-4 rounded-full ${p.color} border-2 border-white dark:border-gray-900 shadow-lg flex items-center justify-center ${p.textColor} text-[0.5rem] sm:text-xs font-bold transform scale-110`}
                            title={`${t('playerLabel') || 'Player'} ${p.id + 1}`}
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
          <div className="p-3 bg-amber-100 dark:bg-stone-700 rounded-lg shadow text-amber-800 dark:text-amber-200 min-h-[60px] flex items-center justify-center">
            <p className="text-md font-medium whitespace-pre-line">{gameMessage}</p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {diceRoll !== null && !winner && (
                <p className="text-xl text-foreground">{t('diceRollLabel') || 'Dice Roll'}: <span className="font-bold text-accent text-3xl">{diceRoll}</span></p>
            )}
            {!winner ? (
              <Button onClick={rollDice} disabled={isAiOpponent && currentPlayerIndex === aiPlayerIndex} className="bg-accent hover:bg-accent/90 text-accent-foreground px-6 py-3 text-lg shadow-md">
                <Dices className="mr-2 h-6 w-6" /> {t('sarpRajjuRollButton', { playerNum: players[currentPlayerIndex].id + 1})}
              </Button>
            ) : (
                 <p className="text-2xl font-bold text-green-500">
                    {t('sarpRajjuWinnerMessage', { playerNum: winner.id + 1 })}
                </p>
            )}
            <Button onClick={resetGame} variant="outline" className="border-amber-600 text-amber-700 hover:bg-amber-100 dark:border-amber-400 dark:text-amber-300 dark:hover:bg-stone-700 px-6 py-3 text-lg shadow-md">
              <RotateCcw className="mr-2 h-5 w-5" /> {t('resetButtonLabel') || 'Reset'}
            </Button>
          </div>
            <div className="mt-2">
                <label htmlFor="aiToggleSarpRajju" className="flex items-center justify-center gap-2 text-sm text-muted-foreground cursor-pointer">
                    <input type="checkbox" id="aiToggleSarpRajju" checked={isAiOpponent} onChange={() => setIsAiOpponent(!isAiOpponent)} className="form-checkbox h-4 w-4 text-accent focus:ring-accent border-muted-foreground rounded"/>
                    {t('aiForPlayer2Label', { playerName: players[aiPlayerIndex]?.name || 'Player 2' })}
                </label>
            </div>
        </div>
        
        <div className="mt-6 p-3 border border-dashed border-amber-500/50 dark:border-stone-600/50 rounded-md bg-amber-50 dark:bg-stone-800 text-xs text-amber-700 dark:text-amber-300">
            <h4 className="font-semibold text-amber-800 dark:text-amber-200 mb-1">{t('legendTitle') || 'Legend'}:</h4>
            <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                <p><LadderIcon className="inline h-4 w-4 mr-1 text-emerald-600 dark:text-emerald-400" /> {t('legendLadder') || 'Ladder (Virtue) - Ascend'}</p>
                <p><SnakeIcon className="inline h-4 w-4 mr-1 text-red-600 dark:text-red-400" /> {t('legendSnake') || 'Snake (Vice) - Descend'}</p>
                <p><span className="inline-block w-3 h-3 rounded-sm bg-yellow-400 align-middle mr-1 border border-amber-600"></span> {t('legendGoalSquares') || 'Goal Squares'}</p>
                <p><span className="inline-block w-3 h-3 rounded-sm bg-lime-200 align-middle mr-1 border border-amber-600"></span> {t('legendVirtueSquares') || 'Virtue Squares'}</p>
                <p><span className="inline-block w-3 h-3 rounded-sm bg-rose-300 align-middle mr-1 border border-amber-600"></span> {t('legendViceSquares') || 'Vice Squares'}</p>
                <p><span className="inline-block w-3 h-3 rounded-sm bg-sky-200 align-middle mr-1 border border-amber-600"></span> {t('legendLokaSquares') || 'Loka Squares'}</p>
            </div>
            <p className="mt-2">{t('player1Label') || 'Player 1'}: <span className={`inline-block w-3 h-3 rounded-full ${initialPlayers[0]?.color} align-middle mr-1 shadow`}></span> {t('player2Label') || 'Player 2'}: <span className={`inline-block w-3 h-3 rounded-full ${initialPlayers[1]?.color} align-middle mr-1 shadow`}></span></p>
            <p className="mt-1">{t('sarpRajjuGoalDescription', { boardSize: BOARD_SIZE, finalSquareName: FINAL_SQUARE_DETAILS[BOARD_SIZE]?.devanagari || t('sarpRajjuTheEnd') })}</p>
        </div>
      </CardContent>
    </Card>
  );
}
