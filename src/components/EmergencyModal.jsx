import { useEffect, useState } from 'react';
import { Check, HeartPulse, LoaderCircle, MapPin, PhoneCall, Radio, ShieldAlert, X } from 'lucide-react';

export default function EmergencyModal({ location, onClose }) {
  const [isBroadcasting, setIsBroadcasting] = useState(true);

  useEffect(() => {
    const broadcastTimer = window.setTimeout(() => setIsBroadcasting(false), 1800);
    return () => window.clearTimeout(broadcastTimer);
  }, []);

  return (
    <div
      className="feature-backdrop emergency-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="feature-dialog emergency-dialog dark:bg-gray-900/80 dark:text-gray-100 dark:border-gray-700 backdrop-blur-md" role="alertdialog" aria-modal="true" aria-labelledby="emergency-title">
        <div className="emergency-dialog-top">
          <span className="emergency-pulse-icon"><HeartPulse size={26} /></span>
          <button className="dialog-close" type="button" onClick={onClose} aria-label="Close emergency dialog" autoFocus>
            <X size={19} />
          </button>
        </div>

        <span className="emergency-kicker">MEDSHARE EMERGENCY SUPPORT</span>
        <h2 id="emergency-title">Emergency SOS</h2>
        <p className="emergency-broadcast-message" role="status">🚨 Emergency SOS: Broadcasting live location to nearest hospitals &amp; 3 contacts...</p>

        <div className={`emergency-broadcast-status${isBroadcasting ? ' emergency-broadcast-active' : ''}`} aria-live="polite">
          {isBroadcasting ? <LoaderCircle className="upload-spinner" size={17} /> : <Check size={17} />}
          <span>{isBroadcasting ? 'Sending demo alert...' : 'Demo alert sent'}</span>
        </div>

        <div className="emergency-route-list">
          <div><span className="emergency-route-icon"><MapPin size={16} /></span><span><strong>Live location</strong><small>{location}</small></span><span className="emergency-route-state">{isBroadcasting ? 'Sharing' : 'Shared'}</span></div>
          <div><span className="emergency-route-icon"><Radio size={16} /></span><span><strong>Nearest hospitals</strong><small>Nearby emergency services</small></span><span className="emergency-route-state">{isBroadcasting ? 'Alerting' : 'Alerted'}</span></div>
          <div><span className="emergency-route-icon"><ShieldAlert size={16} /></span><span><strong>Emergency contacts</strong><small>3 saved contacts</small></span><span className="emergency-route-state">{isBroadcasting ? 'Notifying' : 'Notified'}</span></div>
        </div>

        <a className="emergency-call-button" href="tel:108"><PhoneCall size={21} /> Call 108</a>
        <p className="emergency-disclaimer">Demo simulation only. For immediate help, call 108 directly. This button does not contact emergency services or contacts.</p>
      </section>
    </div>
  );
}
