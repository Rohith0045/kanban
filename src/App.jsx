import React from 'react';
import { BoardProvider } from './context/BoardContext';
import Board from './components/Board';

function App() {
  return (
    <BoardProvider>
      <div className="app-container">
        <header className="app-header">
          <h1>Kanban Board</h1>
        </header>
        <main>
          <Board />
        </main>
      </div>
    </BoardProvider>
  );
}

export default App;
