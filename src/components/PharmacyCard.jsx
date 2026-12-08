import { BadgeCheck, Clock3, MapPin, Star } from 'lucide-react';
import { formatINR } from '../utils/formatINR.js';

export default function PharmacyCard({ pharmacy, isSelected, onRequest }) {
  const stockClass = pharmacy.stockStatus === 'Low stock' ? 'stock-low' : 'stock-ready';
  const openClass = pharmacy.isOpen ? 'open-now' : 'closed-now';

  return (
    <article className="pharmacy-card backdrop-blur-xl border border-white/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:bg-gray-800/70 dark:text-gray-100 dark:border-gray-700/50">
      <div className="pharmacy-card-top">
        <div className="pharmacy-top-left">
          <div className="pharmacy-monogram" aria-hidden="true">
            {pharmacy.name.split(' ').slice(0, 2).map((word) => word[0]).join('')}
          </div>
          {pharmacy.verified && (
            <span className="verified-badge"><BadgeCheck size={15} aria-hidden="true" /> Verified</span>
          )}
        </div>
        <div className="pharmacy-distance"><MapPin size={14} aria-hidden="true" /> {pharmacy.distance.toFixed(1)} km</div>
      </div>

      <div className="pharmacy-heading">
        <h3>{pharmacy.name}</h3>
        <p>{pharmacy.address}</p>
      </div>

      <div className="pharmacy-meta">
        <span className={`stock-pill ${stockClass}`}>
          <span className="stock-dot" />{pharmacy.stockStatus}
        </span>
        <span className={`open-status ${openClass}`}>
          <span className="open-dot" />{pharmacy.isOpen ? 'Open now' : 'Closed now'}
        </span>
        <span className="rating"><Star size={14} fill="currentColor" /> {pharmacy.rating} <span>({pharmacy.reviews})</span></span>
      </div>

      <div className="pharmacy-facts">
        <div className="price-block">
          <span className="eyebrow">Medicine price</span>
          <strong>{formatINR(pharmacy.price)}</strong>
        </div>
        <div className="delivery-block">
          <span className="eyebrow">Delivery ETA</span>
          <span className="delivery-value"><Clock3 size={15} aria-hidden="true" />{pharmacy.deliveryTime}</span>
        </div>
      </div>

      <button
        className={`request-button${isSelected ? ' request-selected' : ''}`}
        type="button"
        aria-pressed={isSelected}
        onClick={() => onRequest(pharmacy)}
      >
        {isSelected ? 'Selected' : 'Request Medicine'}
      </button>
    </article>
  );
}
