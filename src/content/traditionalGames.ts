
import type { TraditionalGameInfo } from '@/types/iks';
import { Puzzle, Brain, Swords, Calculator, Dice5 } from 'lucide-react'; 

export const traditionalGames: TraditionalGameInfo[] = [
  {
    id: 'sarp-rajju',
    name: 'Sarp-Rajju (Snakes and Ropes)',
    description: 'A board game teaching moral lessons and the concept of the karmic path.',
    icon: Puzzle,
    imagePath: 'https://placehold.co/600x400.png',
    imageHint: 'traditional board game',
    purposeLearningOutcome: 'Moral lessons, philosophy',
    iksConnection: 'Hindu worldview, karmic journey',
    detailedContent: `
## Sarp-Rajju (Snakes and Ropes)

### Historical Context & Cultural Significance
Sarp-Rajju, often likened to the popular game "Snakes and Ladders," is deeply rooted in Hindu philosophy. The "ropes" (formerly ladders) represent virtues or good deeds that elevate a soul on its spiritual journey, while "snakes" represent vices or karmic missteps that lead to setbacks or lower births. Squares are often named after concepts like *moha* (delusion), *kaama* (desire), and *vaikuntha* (eternal bliss).

### Rules
The game is typically played on a board with a grid of squares. Players roll a die (or cowrie shells) to move their pieces.
- Landing on a square at the base of a rope allows the player to climb to the square at the top of the rope, signifying spiritual advancement.
- Landing on a square with a snake's head forces the player to slide down to the snake's tail, representing a fall due to negative actions.
- The goal is to reach the final square, often representing liberation (*moksha*) or a heavenly realm.

### Philosophy and Learning
Sarp-Rajju is more than just a game of chance; it's a didactic tool teaching:
- The concept of karma: actions have consequences.
- Moral lessons: distinguishing between virtues and vices.
- The cyclical nature of life and the pursuit of spiritual growth.
    `,
  },
  {
    id: 'bagh-bakri',
    name: 'Bagh-Bakri (Tiger and Goats)',
    description: 'A strategic game reflecting predator-prey dynamics and resource management.',
    icon: Brain,
    imagePath: 'https://placehold.co/600x400.png',
    imageHint: 'strategy game animals',
    purposeLearningOutcome: 'Strategy, ecology',
    iksConnection: 'Predator-prey, resource management',
    detailedContent: `
## Bagh-Bakri (Tiger and Goats)

### Historical Context & Cultural Significance
Bagh-Bakri is a traditional abstract strategy board game popular in various parts of India and Nepal. It simulates the dynamics between tigers (predators) and goats (prey), teaching strategic thinking and resource management. It reflects ecological understanding present in Indian folklore.

### Rules
The game is typically played on a grid (often triangular or a specific pattern).
- One player controls a small number of "tigers" (usually 1 to 4).
- The other player controls a larger number of "goats" (usually 15 to 20).
- **Tigers' Objective:** To "capture" (jump over and remove) enough goats so they cannot make any more moves, or to block all goats.
- **Goats' Objective:** To trap all the tigers so they cannot make any valid moves.
- **Movement:** Tigers can move one step to an adjacent empty point or jump over a single goat to an empty point beyond, capturing the goat. Goats can only move one step to an adjacent empty point. Goats cannot jump.
- Initially, goats are placed on the board one by one, then tigers are placed, or vice-versa depending on regional variations.

### Philosophy and Learning
Bagh-Bakri teaches:
- **Strategic Planning:** Players must think several moves ahead.
- **Resource Management:** The goat player must use their numbers wisely, while the tiger player must use their power effectively.
- **Understanding of Balance:** Reflects the predator-prey balance in nature.
- **Patience and Foresight.**
    `,
  },
  {
    id: 'chaturanga',
    name: 'Chaturanga',
    description: 'An ancient Indian strategy game, the precursor to chess, focusing on logic and planning.',
    icon: Swords,
    imagePath: 'https://placehold.co/600x400.png',
    imageHint: 'ancient chess board',
    purposeLearningOutcome: 'Logic, planning, strategic thinking',
    iksConnection: 'Chess origins, ancient Indian military strategy',
    detailedContent: `
## Chaturanga: The Forefather of Chess

### Historical Context & Significance
Chaturanga is an ancient Indian strategy board game believed to have originated around the 7th century AD. It is widely regarded as the direct ancestor of modern chess, as well as other regional variants like Shogi (Japan), Xiangqi (China), and Makruk (Thailand). The game was played on an 8×8 uncheckered board called an *ashtāpada*.

### The Four Limbs of the Army
The name "Chaturanga" translates to "four limbs" or "four divisions," referring to the four branches of the ancient Indian army represented by the game pieces:
-   **Elephants (Gaja/Hasti):** Corresponds to the modern Rook or Bishop in some variations.
-   **Chariots (Ratha):** Corresponds to the modern Rook.
-   **Cavalry (Ashva):** Corresponds to the modern Knight.
-   **Infantry (Padati/Bhata):** Corresponds to the modern Pawn.

Each player also had a **Raja** (King) and often a Mantri (Minister or Counselor), equivalent to the modern Queen but typically with more restricted movement.

### Objective
The primary objective in Chaturanga was typically to checkmate the opponent’s Raja (King). Another way to win was to reduce the opponent to a "bare king" (meaning the king is the only piece left).

### Gameplay & Strategy
While exact rules varied by region and time, Chaturanga involved:
-   **Strategic Movement:** Each piece had unique movement capabilities, requiring players to plan several moves ahead.
-   **Resource Management:** Protecting valuable pieces while effectively utilizing infantry.
-   **Territorial Control:** Occupying key squares and controlling the center of the board.
-   **Logical Thinking:** Anticipating opponent's moves and formulating counter-strategies.

Chaturanga was more than a recreational activity; it served as a tool for teaching military strategy and the importance of foresight, logic, and careful planning in various aspects of life. Its evolution into chess highlights its profound impact on strategic board games worldwide.
    `,
  },
  {
    id: 'dash-guti',
    name: 'Dash Guti (Ten Pieces)',
    description: 'A traditional Indian abstract strategy game promoting dexterity, counting, and math skills.',
    icon: Calculator,
    imagePath: 'https://placehold.co/600x400.png',
    imageHint: 'abstract board game',
    purposeLearningOutcome: 'Dexterity, counting, traditional math skills',
    iksConnection: 'Traditional mathematical games, spatial reasoning',
    detailedContent: `
## Dash Guti (The Game of Ten Pieces)

### Overview
Dash Guti, also known as "The Game of Ten’s," is a traditional two-player abstract strategy game hailing from India. It is played on a distinctive hourglass-shaped board (or a similarly structured board with specific line connections).

### Board and Setup
-   **Board:** The game board features a pattern of intersecting lines forming points. The specific shape can vary, but often resembles two triangles joined at their apexes, creating an hourglass figure.
-   **Pieces:** Each player starts with 10 pieces (gutis).
-   **Initial Setup:** Pieces are placed on designated intersections at the start of the game, typically leaving the central point(s) of the board empty.

### Gameplay
-   **Turns:** Players take turns moving one piece at a time.
-   **Movement:** A piece moves from its current intersection to an adjacent empty intersection, following the marked lines on the board. Diagonal moves are generally allowed if lines connect those points.

### Capturing
-   **Jump:** A player captures an opponent's piece by jumping over it with one of their own pieces. The jump must land on an empty intersection immediately beyond the opponent's piece, along a marked line.
-   **Chaining Captures:** If, after a capture, the same piece is in a position to make another capture, it must do so in the same turn. Multiple captures can be chained together.
-   **Compulsory Capture:** In many variations, if a capture is available, it must be made. If multiple capture options exist, the player can choose.

### Objective
The primary goal is to capture all of the opponent’s pieces. Alternatively, a player wins if they block all of the opponent's pieces so that the opponent has no legal moves left.

### End of Game
-   If neither player can make any more captures and both have pieces remaining, the player with more pieces on the board wins.
-   If both players have an equal number of pieces remaining and no more captures are possible, the game is a draw.

### Skills Developed
Dash Guti is an engaging game that helps develop:
-   **Dexterity:** Especially if played with physical pieces.
-   **Counting & Mental Math:** Calculating moves, potential captures, and remaining pieces.
-   **Spatial Reasoning:** Visualizing moves and board positions.
-   **Strategic Planning:** Thinking ahead to set up captures or defensive formations.
-   **Resource Management:** Efficiently using one's pieces.
    `,
  },
  {
    id: 'chaupar',
    name: 'Chaupar (Pachisi)',
    description: 'A classic dice-based board game, precursor to Ludo, popular in Indian royalty.',
    icon: Dice5, // Using Dice5 icon
    imagePath: 'https://placehold.co/600x400.png',
    imageHint: 'ancient dice game',
    purposeLearningOutcome: 'Strategy, probability, patience, social interaction',
    iksConnection: 'Ancient Indian board games, royal pastime, Ludo origins',
    detailedContent: `
## Chaupar (Pachisi): The Royal Game of India

### Historical Context & Significance
Chaupar, also widely known as Pachisi, is an ancient cross and circle board game that originated in India. It's often referred to as the "national game of India" and was a favorite pastime among royalty and commoners alike for centuries. Many believe Chaupar to be the direct ancestor of the modern Western game Ludo (Parchisi). The game is traditionally played on a cloth board in the shape of a symmetrical cross.

### Key Components
-   **Players:** Typically 2 to 4 players, often playing in partnerships if four are playing.
-   **Pawns (Gotis):** Each player usually has 4 distinctively colored pawns.
-   **Dice:** Traditionally, six cowrie shells were used to determine moves. The number of shells landing with their openings upwards indicated the value of the throw (e.g., 1 shell up = 10 points + another throw, 6 shells up = 6 points, etc., with specific values for different combinations). Modern versions often use one or two standard six-sided dice.
-   **Board:** The board is cruciform (cross-shaped). Each arm of the cross has three rows of squares, typically eight squares per row. The pawns move along the outer rows of their arm and then up the middle row to reach the "home" space in the center of the cross.
-   **Safe Squares (Castles):** Certain squares on the board are marked as "safe" (castles), where a pawn cannot be captured by an opponent.

### Objective
The objective of Chaupar is to be the first player (or team) to move all of their pawns from their starting area, around the entire board along a specific path, and into the central home square.

### Gameplay & Strategy
-   **Entering Pawns:** Pawns start in a home area (charkoni) and typically require a specific roll (often a grace throw like 10 or 25 with cowries, or a 1 or 6 with dice) to enter the main path.
-   **Movement:** Players roll the dice (or throw cowries) and move their pawns according to the value rolled. The path is usually counter-clockwise.
-   **Capturing:** If a player's pawn lands on a square occupied by a single opponent's pawn (and it's not a safe square), the opponent's pawn is "captured" and sent back to its starting home area.
-   **Forming Blocks:** Two or more of a player's own pawns on the same square can form a block, which cannot be passed or captured by an opponent's single pawn.
-   **Reaching Home:** Pawns must reach the central square by an exact roll.
-   **Strategy:** Chaupar involves a significant amount of strategy in deciding which pawn to move, when to play aggressively to capture opponents, when to form blocks for defense, and how to manage the risk versus reward of moving pawns. The element of chance from dice rolls adds unpredictability.

Chaupar is more than just a race; it's a game of strategy, probability, patience, and social interaction, reflecting complex decision-making and long-term planning.
    `,
  },
];

    