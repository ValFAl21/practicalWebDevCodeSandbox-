import "./Card.css";

export default function Card({ card, handleChoice, flipped }) {
  return (
    <div className="card">
      <div
        className={`card-inner ${flipped ? "flipped" : ""}`}
        onClick={() => handleChoice(card)}
      >
        <div className="card-front">
          {card.src}
        </div>

        <div className="card-back">
          ?
        </div>
      </div>
    </div>
  );
}
