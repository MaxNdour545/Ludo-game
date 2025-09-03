Ludo Master King – Core Engine

This folder contains the pure game logic for Ludo. It is UI-agnostic and fully typed.

Modules:
- constants.ts – board sizes, color ids, track indices
- types.ts – TypeScript types for pieces, players, game state, moves
- rules.ts – legal move generation and rule validation
- reducer.ts – state machine to apply actions (roll, move, capture, win)
- ai.ts – simple heuristics AI (will be added later)

The engine follows official Ludo rules: start on rolling 6, extra turn on 6, capture opponents on shared squares, safe tiles, home columns, and win when all four pieces are home.

