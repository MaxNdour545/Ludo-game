import type { PlayerColor } from './constants'

export type PieceLocation =
	| { kind: 'yard' }
	| { kind: 'track'; index: number } // 0..51
	| { kind: 'homeColumn'; steps: number } // 1..HOME_COLUMN_LENGTH
	| { kind: 'home' }

export interface Piece {
	id: string
	color: PlayerColor
	location: PieceLocation
}

export interface PlayerState {
	color: PlayerColor
	pieces: Piece[]
}

export interface GameState {
	players: Record<PlayerColor, PlayerState>
	currentTurn: PlayerColor
	rolledValue: number | null
	consecutiveSixes: number
	winner: PlayerColor | null
}

export type Action =
	| { type: 'ROLL' }
	| { type: 'SET_ROLL'; value: number } // for testing or deterministic dice
	| { type: 'MOVE'; pieceId: string }
	| { type: 'RESET' }

export interface MoveOption {
	pieceId: string
	destination: PieceLocation
	canCapture: boolean
}

