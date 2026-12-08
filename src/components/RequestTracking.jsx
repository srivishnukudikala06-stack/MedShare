import { ClipboardCheck, PackageCheck, Send, Truck, X } from 'lucide-react';

const trackingSteps = [
  { title: 'Request Sent', detail: 'Your request has been shared with the pharmacy.', Icon: Send, state: 'complete' },
  { title: 'Pharmacy Reviewing', detail: 'The pharmacy is checking your request and availability.', Icon: ClipboardCheck, state: 'current' },
  { title: 'Preparing Medicine', detail: 'Preparation starts after the pharmacy confirms.', Icon: PackageCheck, state: 'upcoming' },
  { title: 'Out for Delivery', detail: 'Estimated delivery: {deliveryTime}', Icon: Truck, state: 'upcoming' },
];

export default function RequestTracking({ pharmacy, medicine, onClose }) {
  return (
    <div
      className="feature-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="feature-dialog tracking-dialog dark:bg-gray-900/80 dark:text-gray-100 dark:border-gray-700 backdrop-blur-md" role="dialog" aria-modal="true" aria-labelledby="tracking-title">
        <div className="feature-dialog-heading">
          <div>
            <span className="dialog-kicker">REQUEST · MS-{pharmacy.id.replace(/[^a-z0-9]/gi, '').slice(-6).toUpperCase()}</span>
            <h2 id="tracking-title">Request tracking</h2>
          </div>
          <button className="dialog-close" type="button" onClick={onClose} aria-label="Close order tracking" autoFocus>
            <X size={19} />
          </button>
        </div>

        <div className="tracking-summary">
          <span className="tracking-summary-icon"><PackageCheck size={20} /></span>
          <div><span>Medicine request</span><strong>{medicine}</strong></div>
          <span className="tracking-summary-separator" />
          <div><span>Pharmacy</span><strong>{pharmacy.name}</strong></div>
        </div>

        <ol className="tracking-timeline" aria-label="Order progress">
          {trackingSteps.map(({ title, detail, Icon, state }) => (
            <li className={`tracking-step tracking-step-${state}`} key={title} aria-current={state === 'current' ? 'step' : undefined}>
              <span className="tracking-step-icon"><Icon size={18} aria-hidden="true" /></span>
              <div className="tracking-step-copy">
                <div className="tracking-step-title-row">
                  <h3>{title}</h3>
                  {state === 'current' && <span className="tracking-current-label">IN PROGRESS</span>}
                  {state === 'complete' && <span className="tracking-complete-label">COMPLETE</span>}
                </div>
                <p>{detail.replace('{deliveryTime}', pharmacy.deliveryTime)}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="tracking-footer">
          <span>We’ll update this timeline as the request progresses.</span>
          <button className="tracking-close-button" type="button" onClick={onClose}>Back to pharmacies</button>
        </div>
      </section>
    </div>
  );
}