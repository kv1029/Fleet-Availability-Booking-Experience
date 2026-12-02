export default function CarVisual({ car }) {
  if (car.image) {
    return (
      <div className="car-visual-box">
        <img src={car.image} alt={car.name} className="car-visual-img" />
      </div>
    );
  }

  return (
    <div className="car-visual-box">
      <svg viewBox="0 0 260 120" className="car-svg">
        <ellipse cx="130" cy="102" rx="92" ry="6" fill="#cbd5e1" />
        <path
          d="M35 80 L48 56 Q56 42 78 40 L155 40 Q176 40 192 56 L220 62 Q232 65 232 78 L232 88 L28 88 L28 82 Z"
          fill="#0284c7"
        />
        <path d="M74 44 L152 44 Q168 44 180 58 L62 58 Z" fill="#f8fafc" />
        <circle cx="72" cy="88" r="15" fill="#0f172a" />
        <circle cx="72" cy="88" r="7" fill="#cbd5e1" />
        <circle cx="190" cy="88" r="15" fill="#0f172a" />
        <circle cx="190" cy="88" r="7" fill="#cbd5e1" />
      </svg>
    </div>
  );
}
