export const PIECES_PER_PLAYER = 4
export const TRACK_LENGTH = 52
export const HOME_COLUMN_LENGTH = 6

export type PlayerColor = 'blue' | 'red' | 'green' | 'yellow'

export const PLAYER_ORDER: PlayerColor[] = ['blue', 'red', 'green', 'yellow']

// Clockwise track start indices spaced by 13
export const START_INDEX_BY_COLOR: Record<PlayerColor, number> = {
	blue: 0,
	red: 13,
	green: 26,
	yellow: 39,
}

// Tiles considered safe (no capture). Includes each color's start tile + rosettes.
export const SAFE_TILES: number[] = [
	0, 8, 13, 21, 26, 34, 39, 47,
]

export const COLOR_TO_HEX: Record<PlayerColor, string> = {
	blue: '#1e90ff',
	red: '#ef4444',
	green: '#22c55e',
	yellow: '#f59e0b',
}

export const MAX_CONSECUTIVE_SIXES = 3

