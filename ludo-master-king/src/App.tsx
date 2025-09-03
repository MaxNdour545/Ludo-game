import { useMemo, useReducer } from 'react'
import './App.css'
import { Board } from './ui'
import { createInitialState, getLegalMoves } from './game'
import { gameReducer } from './game/reducer'

function App() {
  const initial = useMemo(() => createInitialState('blue'), [])
  const [state, dispatch] = useReducer(gameReducer, initial)
  const legal = state.rolledValue ? getLegalMoves(state, state.currentTurn, state.rolledValue) : []

  return (
    <div style={{ display: 'grid', justifyItems: 'center', padding: 16 }}>
      <h1 style={{ margin: 0 }}>Ludo Master King</h1>
      <p style={{ marginTop: 4, opacity: 0.8 }}>Une version moderne, fidèle et immersive du Ludo</p>
      <Board
        state={state}
        legalMoves={legal}
        onPieceClick={(id) => dispatch({ type: 'MOVE', pieceId: id })}
        onRoll={() => dispatch({ type: 'ROLL' })}
      />
    </div>
  )
}

export default App
