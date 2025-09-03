import {
	HOME_COLUMN_LENGTH,
	MAX_CONSECUTIVE_SIXES,
	PIECES_PER_PLAYER,
	PLAYER_ORDER,
	SAFE_TILES,
	START_INDEX_BY_COLOR,
	TRACK_LENGTH,
} from './constants'
import type { PlayerColor } from './constants'
import type { GameState, MoveOption, Piece, PieceLocation } from './types'

export function createInitialState(startPlayer: PlayerColor = 'blue'): GameState {
	const players: GameState['players'] = {
		blue: makePlayer('blue'),
		red: makePlayer('red'),
		green: makePlayer('green'),
		yellow: makePlayer('yellow'),
	}
	return {
		players,
		currentTurn: startPlayer,
		rolledValue: null,
		consecutiveSixes: 0,
		winner: null,
	}
}

function makePlayer(color: PlayerColor) {
	const pieces: Piece[] = Array.from({ length: PIECES_PER_PLAYER }).map((_, i) => ({
		id: `${color}-${i + 1}`,
		color,
		location: { kind: 'yard' },
	}))
	return { color, pieces }
}

export function allPieces(state: GameState): Piece[] {
	return PLAYER_ORDER.flatMap((c) => state.players[c].pieces)
}

export function isOccupiedByOpponent(state: GameState, index: number, color: PlayerColor): Piece[] {
	return allPieces(state).filter(
		(p) => p.color !== color && p.location.kind === 'track' && p.location.index === index,
	)
}

export function isSafe(index: number): boolean {
	return SAFE_TILES.includes(index)
}

export function moduloTrack(index: number): number {
	return ((index % TRACK_LENGTH) + TRACK_LENGTH) % TRACK_LENGTH
}

export function getLegalMoves(state: GameState, color: PlayerColor, roll: number): MoveOption[] {
	if (state.winner) return []
	const player = state.players[color]
	const startIndex = START_INDEX_BY_COLOR[color]

	const options: MoveOption[] = []

	for (const piece of player.pieces) {
		const loc = piece.location
		if (loc.kind === 'yard') {
			if (roll === 6) {
				const destIndex = startIndex
				const opponents = isOccupiedByOpponent(state, destIndex, color)
				const canCapture = opponents.length > 0 && !isSafe(destIndex)
				options.push({ pieceId: piece.id, destination: { kind: 'track', index: destIndex }, canCapture })
			}
			continue
		}
		if (loc.kind === 'track') {
			const entryIndex = moduloTrack(startIndex + TRACK_LENGTH - 1)
			const distanceToEntry = (moduloTrack(entryIndex - loc.index) + TRACK_LENGTH) % TRACK_LENGTH + 1
			if (roll <= distanceToEntry - 1) {
				// remain on track
				const dest = moduloTrack(loc.index + roll)
				const opponents = isOccupiedByOpponent(state, dest, color)
				const canCapture = opponents.length > 0 && !isSafe(dest)
				options.push({ pieceId: piece.id, destination: { kind: 'track', index: dest }, canCapture })
			} else {
				const stepsIntoHome = roll - (distanceToEntry - 1)
				if (stepsIntoHome <= HOME_COLUMN_LENGTH) {
					options.push({ pieceId: piece.id, destination: { kind: 'homeColumn', steps: stepsIntoHome }, canCapture: false })
				}
			}
			continue
		}
		if (loc.kind === 'homeColumn') {
			const newSteps = loc.steps + roll
			if (newSteps < HOME_COLUMN_LENGTH) {
				options.push({ pieceId: piece.id, destination: { kind: 'homeColumn', steps: newSteps }, canCapture: false })
			} else if (newSteps === HOME_COLUMN_LENGTH) {
				options.push({ pieceId: piece.id, destination: { kind: 'home' }, canCapture: false })
			}
			continue
		}
	}

	return options
}

export function applyMove(state: GameState, pieceId: string, destination: PieceLocation): GameState {
	const next = structuredClone(state) as GameState
	const piece = allPieces(next).find((p) => p.id === pieceId)!
	if (destination.kind === 'track') {
		// capture if necessary
		const opponents = isOccupiedByOpponent(next, destination.index, piece.color)
		if (opponents.length > 0 && !isSafe(destination.index)) {
			for (const opp of opponents) {
				opp.location = { kind: 'yard' }
			}
		}
	}
	piece.location = destination

	// Check win
	const player = next.players[piece.color]
	const allHome = player.pieces.every((pc) => pc.location.kind === 'home')
	if (allHome) {
		next.winner = piece.color
	}
	return next
}

export function advanceTurn(state: GameState, rolled: number, didMove: boolean): GameState {
	if (state.winner) return state
	const next = structuredClone(state) as GameState
	let { consecutiveSixes } = next
	if (rolled === 6) {
		consecutiveSixes += 1
	} else {
		consecutiveSixes = 0
	}

	// Three sixes rule: if a player rolls 6 three times in a row without a move that ends turn, the last roll is forfeited and turn passes
	if (consecutiveSixes >= MAX_CONSECUTIVE_SIXES) {
		consecutiveSixes = 0
		const nextPlayer = nextPlayerAfter(next.currentTurn)
		next.currentTurn = nextPlayer
		next.rolledValue = null
		next.consecutiveSixes = 0
		return next
	}

	if (rolled === 6 && didMove) {
		// extra turn
		next.rolledValue = null
		next.consecutiveSixes = consecutiveSixes
		return next
	}

	if (!didMove) {
		// no legal moves or chose skip (not typical) -> pass turn
		const nextPlayer = nextPlayerAfter(next.currentTurn)
		next.currentTurn = nextPlayer
		next.rolledValue = null
		next.consecutiveSixes = consecutiveSixes
		return next
	}

	// normal turn advance
	const nextPlayer = nextPlayerAfter(next.currentTurn)
	next.currentTurn = nextPlayer
	next.rolledValue = null
	next.consecutiveSixes = consecutiveSixes
	return next
}

export function nextPlayerAfter(color: PlayerColor): PlayerColor {
	const idx = PLAYER_ORDER.indexOf(color)
	return PLAYER_ORDER[(idx + 1) % PLAYER_ORDER.length]
}

