import "./Card.css";

export default function Card({ card, handleChoice, flipped }) {
  return (
    <div className="card">
      <div
        className={`card-inner ${flipped ? "flipped" : ""} ${
          card.matched ? "matched" : ""
        }`}
        onClick={() => handleChoice(card)}
      >
        {/* Visible while the card is face-down */}
        <div className="card-back" aria-hidden="true" />

        {/* Revealed when the card flips */}
        <div className="card-front">{card.src}</div>
      </div>
    </div>
  );
}
