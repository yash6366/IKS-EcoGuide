
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import React from 'react';

// Define the points on a Bagh-Bakri board
const boardPointsConfig = [
  { id: 'a1', x: 5, y: 5 }, { id: 'a2', x: 50, y: 5 }, { id: 'a3', x: 95, y: 5 },
  { id: 'b1', x: 5, y: 27.5 }, { id: 'b2', x: 27.5, y: 27.5 }, { id: 'b3', x: 50, y: 27.5 }, { id: 'b4', x: 72.5, y: 27.5 }, { id: 'b5', x: 95, y: 27.5 },
  { id: 'c1', x: 5, y: 50 }, { id: 'c2', x: 27.5, y: 50 }, { id: 'c3', x: 50, y: 50 }, { id: 'c4', x: 72.5, y: 50 }, { id: 'c5', x: 95, y: 50 },
  { id: 'd1', x: 5, y: 72.5 }, { id: 'd2', x: 27.5, y: 72.5 }, { id: 'd3', x: 50, y: 72.5 }, { id: 'd4', x: 72.5, y: 72.5 }, { id: 'd5', x: 95, y: 72.5 },
  { id: 'e1', x: 5, y: 95 }, { id: 'e2', x: 50, y: 95 }, { id: 'e3', x: 95, y: 95 },
];

// Define connections between points
const boardLinesConfig = [
  // Horizontal lines
  ['a1', 'a2'], ['a2', 'a3'],
  ['b1', 'b2'], ['b2', 'b3'], ['b3', 'b4'], ['b4', 'b5'],
  ['c1', 'c2'], ['c2', 'c3'], ['c3', 'c4'], ['c4', 'c5'],
  ['d1', 'd2'], ['d2', 'd3'], ['d3', 'd4'], ['d4', 'd5'],
  ['e1', 'e2'], ['e2', 'e3'],
  // Vertical lines
  ['a1', 'b1'], ['a2', 'b3'], ['a3', 'b5'], // Outer verticals
  ['b1', 'c1'], ['b2', 'c2'], ['b3', 'c3'], ['b4', 'c4'], ['b5', 'c5'],
  ['c1', 'd1'], ['c2', 'd2'], ['c3', 'd3'], ['c4', 'd4'], ['c5', 'd5'],
  ['d1', 'e1'], ['d3', 'e2'], ['d5', 'e3'], // Outer verticals
  // Diagonal lines (X shapes)
  ['a1', 'c3'], ['a3', 'c3'], ['c3', 'e1'], ['c3', 'e3'], // Large X through center
  ['b1', 'c2'], ['b2', 'c1'], // Top-left small X
  ['b2', 'c3'], ['b3', 'c2'], // Top-mid small X
  ['b3', 'c4'], ['b4', 'c3'], // Top-right small X
  ['b4', 'c5'], ['b5', 'c4'], // Top-far-right small X
  ['c1', 'd2'], ['d1', 'c2'], // Mid-left small X
  ['c2', 'd3'], ['d2', 'c3'], // Center small X
  ['c3', 'd4'], ['d3', 'c4'], // Mid-right small X
  ['c4', 'd5'], ['d4', 'c5'], // Far-right small X
  // More diagonals for standard board
  ['a2', 'b2'], ['a2', 'b4'],
  ['e2', 'd2'], ['e2', 'd4']
];


interface Point { x: number; y: number; }

const getPointById = (id: string): Point | undefined => {
  const p = boardPointsConfig.find(p => p.id === id);
  return p ? { x: p.x, y: p.y } : undefined;
}

export function BaghBakriBoard() {
  // Placeholder for actual game state
  const tigers = ['a2', 'c1', 'c5']; // Example Tiger positions
  const goats = ['b2', 'b4', 'c3', 'd2', 'd4']; // Example Goat positions

  return (
    <Card className="mt-8 shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-primary">Bagh-Bakri Game Board</CardTitle>
        <CardDescription>
          This is a visual representation of the Bagh-Bakri board. Full interactivity and game rules implementation are coming soon!
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="relative w-full max-w-md mx-auto aspect-square bg-secondary/20 border-2 border-primary rounded-lg p-2 shadow-inner">
          <svg width="100%" height="100%" viewBox="0 0 100 100">
            {/* Render Lines */}
            {boardLinesConfig.map(([p1Id, p2Id], index) => {
              const p1 = getPointById(p1Id);
              const p2 = getPointById(p2Id);
              if (p1 && p2) {
                return (
                  <line
                    key={`line-${index}`}
                    x1={p1.x} y1={p1.y}
                    x2={p2.x} y2={p2.y}
                    stroke="var(--foreground)" 
                    strokeWidth="0.5"
                  />
                );
              }
              return null;
            })}

            {/* Render Board Points/Nodes */}
            {boardPointsConfig.map(point => (
              <circle
                key={point.id}
                cx={point.x}
                cy={point.y}
                r="1.5" // Radius of the circle
                fill="hsl(var(--background))"
                stroke="hsl(var(--primary))"
                strokeWidth="0.5"
                aria-label={`Board point ${point.id}`}
              />
            ))}

            {/* Placeholder Tigers */}
            {tigers.map((posId, index) => {
              const pos = getPointById(posId);
              if (!pos) return null;
              return (
                <g key={`tiger-${index}`} transform={`translate(${pos.x}, ${pos.y})`}>
                  <circle r="3" fill="hsl(var(--destructive))" stroke="hsl(var(--destructive-foreground))" strokeWidth="0.5" />
                  <text 
                    fontSize="3" 
                    fill="hsl(var(--destructive-foreground))" 
                    textAnchor="middle" 
                    dy=".3em"
                    className="font-bold"
                  >
                    T
                  </text>
                </g>
              );
            })}

            {/* Placeholder Goats */}
            {goats.map((posId, index) => {
              const pos = getPointById(posId);
              if (!pos) return null;
              return (
                 <g key={`goat-${index}`} transform={`translate(${pos.x}, ${pos.y})`}>
                  <circle r="2.5" fill="hsl(var(--muted-foreground))" stroke="hsl(var(--background))" strokeWidth="0.5" />
                   <text 
                    fontSize="2.5" 
                    fill="hsl(var(--background))" 
                    textAnchor="middle" 
                    dy=".3em"
                    className="font-bold"
                  >
                    G
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
        <p className="text-center mt-6 text-sm text-muted-foreground">
          Stay tuned for interactive gameplay where you can move the tigers and goats!
        </p>
      </CardContent>
    </Card>
  );
}
