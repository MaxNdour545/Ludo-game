import { COLOR_TO_HEX, TRACK_LENGTH } from '../game'
import type { PlayerColor } from '../game'
import type { GameState, MoveOption, Piece } from '../game/types'

type Props = {
	state: GameState
	legalMoves: MoveOption[]
	onPieceClick: (pieceId: string) => void
	onRoll: () => void
}

const size = 520
const cell = size / 15

function piecePosition(piece: Piece): { x: number; y: number } {
	// Simple track mapping: lay the 52 squares around a standard loop
	// Coordinates are approximate to achieve a classic Ludo look using a 15x15 grid
	const seq: { x: number; y: number }[] = []
	// bottom row -> left
	for (let i = 0; i < 5; i++) seq.push({ x: 6 + i, y: 14 })
	for (let i = 0; i < 5; i++) seq.push({ x: 11, y: 13 - i })
	for (let i = 0; i < 5; i++) seq.push({ x: 10 - i, y: 8 })
	for (let i = 0; i < 5; i++) seq.push({ x: 6, y: 7 - i })
	for (let i = 0; i < 5; i++) seq.push({ x: 5 - i, y: 2 })
	for (let i = 0; i < 5; i++) seq.push({ x: 0, y: 3 + i })
	for (let i = 0; i < 5; i++) seq.push({ x: 1 + i, y: 8 })
	for (let i = 0; i < 5; i++) seq.push({ x: 6, y: 9 + i })
	for (let i = 0; i < 5; i++) seq.push({ x: 7 + i, y: 14 })
	for (let i = 0; i < 5; i++) seq.push({ x: 12, y: 13 - i })
	for (let i = 0; i < 5; i++) seq.push({ x: 13 - i, y: 8 })
	for (let i = 0; i < 5; i++) seq.push({ x: 8, y: 7 - i })
	// seq length should reach >= 52; slice to 52
	const track = seq.slice(0, TRACK_LENGTH)

	if (piece.location.kind === 'track') {
		const c = track[piece.location.index]
		return { x: c.x * cell + cell / 2, y: c.y * cell + cell / 2 }
	}
	if (piece.location.kind === 'homeColumn') {
		const base = homeColumnStart(piece.color)
		const step = piece.location.steps
		return { x: base.x * cell + cell / 2, y: (base.y - step) * cell + cell / 2 }
	}
	if (piece.location.kind === 'home') {
		const h = homeCircle(piece.color)
		return h
	}
	// yard positions
	const y = yardSlot(piece.color, piece.id)
	return { x: y.x * cell + cell * 0.5, y: y.y * cell + cell * 0.5 }
}

function yardSlot(color: PlayerColor, pieceId: string) {
	const base =
		color === 'blue' ? { x: 1.5, y: 10.5 } :
		color === 'red' ? { x: 10.5, y: 10.5 } :
		color === 'green' ? { x: 10.5, y: 1.5 } : { x: 1.5, y: 1.5 }
	const n = parseInt(pieceId.split('-')[1]) - 1
	const dx = (n % 2) * 2
	const dy = Math.floor(n / 2) * 2
	return { x: base.x + dx, y: base.y + dy }
}

function homeCircle(color: PlayerColor) {
	return color === 'blue'
		? { x: 6.5 * cell, y: 8.5 * cell }
		: color === 'red'
		? { x: 8.5 * cell, y: 8.5 * cell }
		: color === 'green'
		? { x: 8.5 * cell, y: 6.5 * cell }
		: { x: 6.5 * cell, y: 6.5 * cell }
}

function homeColumnStart(color: PlayerColor) {
	if (color === 'blue') return { x: 7, y: 13 }
	if (color === 'red') return { x: 13, y: 7 }
	if (color === 'green') return { x: 7, y: 1 }
	return { x: 1, y: 7 }
}

export function Board({ state, legalMoves, onPieceClick, onRoll }: Props) {
	return (
		<div style={{ display: 'grid', gap: 16 }}>
			<svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Plateau Ludo">
				<rect x={0} y={0} width={size} height={size} fill="#0f172a" rx={12} />
				{/* Simplified board background */}
				{(['blue','red','green','yellow'] as PlayerColor[]).map((c) => (
					<g key={c}>
						{renderHome(c)}
					</g>
				))}

				{/* Pieces */}
				{(['blue','red','green','yellow'] as PlayerColor[]).flatMap((c) => state.players[c].pieces).map((p) => {
					const pos = piecePosition(p)
					const isActionable = legalMoves.some((m) => m.pieceId === p.id)
					return (
						<g key={p.id} onClick={() => isActionable && onPieceClick(p.id)} style={{ cursor: isActionable ? 'pointer' : 'default' }}>
							<circle cx={pos.x} cy={pos.y} r={cell * 0.42} fill={COLOR_TO_HEX[p.color]} stroke="#111827" strokeWidth={3} />
							<circle cx={pos.x} cy={pos.y} r={cell * 0.2} fill="#fff" opacity={0.9} />
						</g>
					)
				})}
			</svg>
			<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
				<div>
					<strong>Tour:</strong> <span style={{ color: COLOR_TO_HEX[state.currentTurn] }}>{state.currentTurn.toUpperCase()}</span>
				</div>
				<button onClick={onRoll} disabled={state.rolledValue !== null || !!state.winner}>
					{state.rolledValue ? `Dé: ${state.rolledValue}` : 'Lancer le dé'}
				</button>
				<div>
					{state.winner ? `Gagnant: ${state.winner}` : legalMoves.length ? `${legalMoves.length} coups` : 'Pas de coup'}
				</div>
			</div>
		</div>
	)
}

function renderHome(color: PlayerColor) {
	const fill = COLOR_TO_HEX[color]
	const sx = color === 'blue' ? 0 : color === 'red' ? size / 2 : color === 'green' ? size / 2 : 0
	const sy = color === 'blue' ? size / 2 : color === 'red' ? size / 2 : color === 'green' ? 0 : 0
	return (
		<g>
			<rect x={sx} y={sy} width={size / 2} height={size / 2} fill={fill} opacity={0.15} />
		</g>
	)
}

