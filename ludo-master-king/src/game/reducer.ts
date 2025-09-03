import { createInitialState, getLegalMoves, applyMove, advanceTurn } from './rules'
import type { GameState, Action } from './types'

export function gameReducer(state: GameState, action: Action): GameState {
	switch (action.type) {
		case 'RESET':
			return createInitialState(state.currentTurn)
		case 'ROLL': {
			if (state.rolledValue !== null) return state
			const value = 1 + Math.floor(Math.random() * 6)
			return { ...state, rolledValue: value }
		}
		case 'SET_ROLL': {
			return { ...state, rolledValue: action.value }
		}
		case 'MOVE': {
			if (state.rolledValue === null) return state
			const legal = getLegalMoves(state, state.currentTurn, state.rolledValue)
			const option = legal.find((m) => m.pieceId === action.pieceId)
			if (!option) return state
			const afterMove = applyMove(state, option.pieceId, option.destination)
			const advanced = advanceTurn(afterMove, state.rolledValue, true)
			return advanced
		}
		default:
			return state
	}
}

