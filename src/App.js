import "./App.css";
import Card from "./components/Card";
import { useState, useRef, useEffect, useMemo } from "react";

const cardImages = [
  { src: "A", matched: false },
  { src: "B", matched: false },
  { src: "C", matched: false },
  { src: "D", matched: false },
  { src: "E", matched: false },
];

const CONFETTI_COLORS = ["#f2c14e", "#2b3a8c", "#4caf6a", "#e86a5e", "#6fb8e8"];

function Confetti() {
  // Generated once per mount, so pieces don't reshuffle on re-render.
  const pieces = useMemo(
    () =>
      Array.from({ length: 50 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 1.2,
        duration: 2.5 + Math.random() * 2,
        size: 8 + Math.random() * 8,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        spin: Math.random() > 0.5 ? 1 : -1,
      })),
    []
  );

  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 0.6,
            background: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            "--spin": `${p.spin * 720}deg`,
          }}
        />
      ))}
    </div>
  );
}

function App() {
  const [cards, setCards] = useState([]);
  const [choiceOne, setChoiceOne] = useState(null);
  const [choiceTwo, setChoiceTwo] = useState(null);
  const [disabled, setDisabled] = useState(false);
  const [turns, setTurns] = useState(0);
  const [showWin, setShowWin] = useState(false);

  // Store the timeout so a new game can cancel it.
  const mismatchTimeout = useRef(null);

  const resetTurn = () => {
    setChoiceOne(null);
    setChoiceTwo(null);
    setDisabled(false);
  };

  const shuffleCards = () => {
    // Cancel any pending mismatch timeout.
    if (mismatchTimeout.current) {
      clearTimeout(mismatchTimeout.current);
      mismatchTimeout.current = null;
    }

    const shuffledCards = [...cardImages, ...cardImages]
      .sort(() => Math.random() - 0.5)
      .map((card, index) => ({
        ...card,
        id: index,
      }));

    setCards(shuffledCards);
    setTurns(0);
    setShowWin(false);
    resetTurn();
  };

  // The game is won once every card is matched.
  const gameWon = cards.length > 0 && cards.every((card) => card.matched);

  // Short delay so the last pair is seen flipping before the overlay appears.
  useEffect(() => {
    if (!gameWon) {
      setShowWin(false);
      return;
    }
    const timer = setTimeout(() => setShowWin(true), 700);
    return () => clearTimeout(timer);
  }, [gameWon]);

  const handleChoice = (card) => {
    // Ignore clicks while resolving a pair.
    if (disabled || card.matched) {
      return;
    }

    // First card selected.
    if (!choiceOne) {
      setChoiceOne(card);
      return;
    }

    // Don't allow the same card to be selected twice.
    if (choiceOne.id === card.id) {
      return;
    }

    // Second card selected.
    setChoiceTwo(card); //only informs UI
    setDisabled(true);
    setTurns((prev) => prev + 1);

    if (choiceOne.src === card.src) {
      // The cards match.
      setCards((prevCards) =>
        prevCards.map((currentCard) => {
          if (currentCard.src === card.src) {
            return { ...currentCard, matched: true };
          }

          return currentCard;
        })
      );
      // Matched cards stay visible because they are marked matched.

      resetTurn();
    } else {
      // The cards don't match. Give the player time to see them.
      mismatchTimeout.current = setTimeout(() => {
        resetTurn();
        mismatchTimeout.current = null;
      }, 1000);
    }
  };

  return (
    <div className="App">
      <h1>Memory Game</h1>

      <button onClick={shuffleCards}>New Game</button>
      {cards.length > 0 && <p className="turns">Turns: {turns}</p>}

      <div className="card-grid">
        {cards.map((card) => (
          <Card
            key={card.id}
            card={card}
            handleChoice={handleChoice}
            flipped={card === choiceOne || card === choiceTwo || card.matched}
          />
        ))}
      </div>

      {showWin && (
        <div className="win-overlay" role="dialog" aria-live="polite">
          <Confetti />
          <div className="win-message">
            <h2>You won!</h2>
            <p>
              You matched every pair in {turns} {turns === 1 ? "turn" : "turns"}.
            </p>
            <button onClick={shuffleCards}>Play again</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
