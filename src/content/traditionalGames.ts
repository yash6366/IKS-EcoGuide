
import type { TraditionalGameInfo } from '@/types/iks';
import { Gamepad2, Puzzle, Brain, Users } from 'lucide-react'; // Using generic icons for now

export const traditionalGames: TraditionalGameInfo[] = [
  {
    id: 'sarp-rajju',
    name: 'Sarp-Rajju (Snakes and Ropes)',
    description: 'A board game teaching moral lessons and the concept of the karmic path.',
    icon: Puzzle, // Placeholder icon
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
    icon: Brain, // Placeholder icon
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
  // Add more games here later
];
