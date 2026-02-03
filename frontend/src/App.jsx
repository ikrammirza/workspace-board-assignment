import { useState } from "react";
import Board from "./pages/Board";
import Members from "./pages/Members";

export default function App() {
  const [tab, setTab] = useState("board");

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="logo">WB</div>
          <div>
            <div className="title">Workspace Board</div>
            <div className="subtitle">Tasks • Members • Activity Tracking</div>
          </div>
        </div>

        <nav className="tabs">
          <button
            className={`tab ${tab === "board" ? "active" : ""}`}
            onClick={() => setTab("board")}
          >
            Board
          </button>
          <button
            className={`tab ${tab === "members" ? "active" : ""}`}
            onClick={() => setTab("members")}
          >
            Members
          </button>
        </nav>
      </header>

      <main className="content">
        {tab === "board" ? <Board /> : <Members />}
      </main>

      <footer className="footer">
        Backend: <code>http://localhost:5000</code> • Frontend:{" "}
        <code>http://localhost:5173</code>
      </footer>
    </div>
  );
}
