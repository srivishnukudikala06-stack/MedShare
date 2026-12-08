import { useState } from 'react';
import { AlertTriangle, ArrowUpRight, Check, Clock3, ClipboardList, Package, PackagePlus, Pill, Sparkles, TrendingDown, TrendingUp, Truck, X } from 'lucide-react';
import { formatINR } from '../utils/formatINR.js';

const initialRequests = [
  { id: '10482', patient: 'Ramesh Kumar', medicine: 'Azithromycin 500 mg tablets', quantity: '6 tablets', orderType: 'Delivery', totalPrice: 142.5, eta: '25 min', status: 'Pending' },
  { id: '10481', patient: 'Priya Reddy', medicine: 'Paracetamol 650 mg tablets', quantity: '1 strip (15 tablets)', orderType: 'Pickup', totalPrice: 65, eta: '30 min', status: 'Pending' },
  { id: '10480', patient: 'Kavya Sharma', medicine: 'Cetirizine 10 mg tablets', quantity: '1 strip (10 tablets)', orderType: 'Delivery', totalPrice: 72.5, eta: '40 min', status: 'Pending' },
  { id: '10479', patient: 'Arjun Rao', medicine: 'Omeprazole 20 mg delayed-release capsules', quantity: '1 strip (10 capsules)', orderType: 'Pickup', totalPrice: 84, eta: '35 min', status: 'Pending' },
];

const initialInventory = [
  { id: 'amox-500', name: 'Amoxicillin', strength: '500 mg capsules', quantity: 28, price: 124, available: true },
  { id: 'azith-500', name: 'Azithromycin', strength: '500 mg tablets', quantity: 4, price: 142.5, available: true },
  { id: 'para-500', name: 'Paracetamol', strength: '500 mg tablets', quantity: 0, price: 58, available: false },
  { id: 'cet-10', name: 'Cetirizine', strength: '10 mg tablets', quantity: 16, price: 72.5, available: true },
];

const patientInitials = (patient) => patient.split(' ').map((part) => part[0]).join('');
const aiInsights = [
  {
    id: 'paracetamol-surge',
    category: 'DEMAND SURGE',
    metric: '+40%',
    title: 'Paracetamol 500 mg',
    description: 'Expected demand increase next week',
    Icon: TrendingUp,
    tone: 'surge',
  },
  {
    id: 'vitamin-c-movement',
    category: 'SLOW MOVEMENT',
    metric: '-18%',
    title: 'Vitamin C supplements',
    description: 'Lower sell-through than the previous 7 days',
    Icon: TrendingDown,
    tone: 'slow',
  },
  {
    id: 'azithromycin-cover',
    category: 'INVENTORY WATCH',
    metric: '4 units',
    title: 'Azithromycin 500 mg',
    description: 'Current stock may run low within 3 days',
    Icon: AlertTriangle,
    tone: 'watch',
  },
];

export default function PharmacyDashboard({ location }) {
  const [requests, setRequests] = useState(initialRequests);
  const [inventory, setInventory] = useState(initialInventory);
  const [notice, setNotice] = useState('');
  const [autoRestockQueued, setAutoRestockQueued] = useState(false);

  const preparingRequests = requests.filter((request) => request.status === 'Preparing');
  const incomingRequests = requests.filter((request) => request.status === 'Pending');
  const acceptedRequests = preparingRequests.length;
  const lowStockCount = inventory.filter((item) => !item.available || item.quantity <= 5).length;
  const locationName = location.split(',')[0].trim();
  const stats = [
    { label: "Today's Orders", value: 24 + acceptedRequests, detail: `${acceptedRequests} accepted in this demo`, Icon: ClipboardList, tone: 'green' },
    { label: 'Active Deliveries', value: 12, detail: 'Across your delivery area', Icon: Truck, tone: 'teal' },
    { label: 'Low Stock Alerts', value: lowStockCount, detail: 'Items to review today', Icon: AlertTriangle, tone: 'amber' },
  ];

  function updateRequest(requestId, status) {
    const request = requests.find((item) => item.id === requestId);
    if (!request || request.status !== 'Pending') return;

    setRequests((currentRequests) => currentRequests.map((item) => (
      item.id === requestId ? { ...item, status } : item
    )));
    setNotice(status === 'Preparing'
      ? `Request #${requestId} accepted and moved to Active Orders / Preparing.`
      : `Request #${requestId} rejected.`);
  }

  function updateStock(itemId) {
    const item = inventory.find((entry) => entry.id === itemId);
    if (!item) return;

    const enteredQuantity = window.prompt(`Enter the new stock quantity for ${item.name}:`, String(item.quantity));
    if (enteredQuantity === null) return;

    const trimmedQuantity = enteredQuantity.trim();
    const nextQuantity = Number(trimmedQuantity);
    if (!trimmedQuantity || !Number.isInteger(nextQuantity) || nextQuantity < 0) {
      setNotice('Enter a whole number of zero or more for the stock quantity.');
      return;
    }

    setInventory((currentInventory) => currentInventory.map((entry) => (
      entry.id === itemId
        ? { ...entry, available: nextQuantity > 0, quantity: nextQuantity }
        : entry
    )));
    setNotice(`${item.name} stock updated to ${nextQuantity} ${nextQuantity === 1 ? 'unit' : 'units'}.`);
  }

  function queueAutoRestock() {
    if (autoRestockQueued) return;

    setInventory((currentInventory) => currentInventory.map((item) => (
      item.id === 'para-500'
        ? { ...item, quantity: item.quantity + 24, available: true }
        : item
    )));
    setAutoRestockQueued(true);
    setNotice('AI demo action: 24 units of Paracetamol 500 mg added to the restock queue.');
  }

  return (
    <main className="portal-main dark:bg-gray-900 dark:text-gray-100">
      <div className="portal-content">
        <section className="portal-heading" aria-labelledby="portal-title">
          <div>
            <div className="portal-eyebrow"><span className="portal-live-dot" /> PHARMACY OPERATIONS</div>
            <h1 id="portal-title">Good morning, Palvancha<span>.</span></h1>
            <p>Manage incoming medicine requests and keep your inventory up to date.</p>
          </div>
          <div className="portal-date"><span>PHARMACY</span><strong>Sri Sai Pharma</strong><small>{location}</small></div>
        </section>

        <section className="portal-stats" aria-label="Pharmacy overview">
          {stats.map(({ label, value, detail, Icon, tone }) => (
            <article className="portal-stat dark:bg-gray-800 dark:border-gray-700" key={label}>
              <div className={`portal-stat-icon portal-stat-${tone}`}><Icon size={19} aria-hidden="true" /></div>
              <div className="portal-stat-copy"><span>{label}</span><strong>{value.toString().padStart(2, '0')}</strong><small>{detail}</small></div>
            </article>
          ))}
        </section>

        <section className="ai-insights-section" aria-labelledby="ai-insights-title">
          <div className="ai-insights-inner">
            <div className="ai-insights-heading">
              <div className="ai-title-group">
                <span className="ai-title-icon"><Sparkles size={20} aria-hidden="true" /></span>
                <div>
                  <span className="ai-eyebrow">AI INSIGHTS &amp; DEMAND PREDICTION</span>
                  <h2 id="ai-insights-title">AI Stock Predictions</h2>
                </div>
              </div>
              <span className="ai-window-label">7-DAY OUTLOOK <ArrowUpRight size={13} aria-hidden="true" /></span>
            </div>

            <div className="ai-insights-layout">
              <div className="ai-insight-list">
                {aiInsights.map(({ id, category, metric, title, description, Icon, tone }) => (
                  <article className={`ai-insight-card ai-insight-${tone}`} key={id}>
                    <span className="ai-insight-icon"><Icon size={17} aria-hidden="true" /></span>
                    <div className="ai-insight-copy">
                      <div className="ai-insight-meta"><span>{category}</span><strong>{metric}</strong></div>
                      <h3>{title}</h3>
                      <p>{id === 'paracetamol-surge' ? `AI predicts a 40% demand surge near ${locationName} next week.` : description}</p>
                    </div>
                  </article>
                ))}
              </div>

              <aside className="ai-restock-panel">
                <span className="ai-restock-kicker"><PackagePlus size={15} /> RECOMMENDED ACTION</span>
                <h3>Get ahead of the surge</h3>
                <p>Queue a 24-unit Paracetamol restock based on the local demand forecast.</p>
                <button className="ai-restock-button" type="button" onClick={queueAutoRestock} disabled={autoRestockQueued} aria-pressed={autoRestockQueued}>
                  {autoRestockQueued ? <><Check size={16} /> Restock Queued</> : <><Sparkles size={16} /> Auto-Restock via AI</>}
                </button>
              </aside>
            </div>
            <p className="ai-disclaimer">AI-generated estimate based on sample demand data. Verify stock and supplier availability before purchasing.</p>
          </div>
        </section>

        {notice && <p className="portal-notice" role="status">{notice}</p>}

        <section className="portal-section" aria-labelledby="requests-title">
          <div className="portal-section-heading">
            <div>
              <span className="portal-section-kicker">ACTION REQUIRED</span>
              <h2 id="requests-title">Incoming Requests</h2>
            </div>
            <span className="portal-section-count"><span>{incomingRequests.length}</span> awaiting review</span>
          </div>
          {incomingRequests.length > 0 ? (
            <div className="portal-table-wrap dark:bg-gray-800 dark:border-gray-700">
              <table className="portal-table request-table">
                <thead>
                  <tr><th scope="col">Patient</th><th scope="col">Medicine &amp; Dosage</th><th scope="col">Quantity</th><th scope="col">Order Type</th><th scope="col">Total Price</th><th scope="col">ETA</th><th scope="col">Decision</th></tr>
                </thead>
                <tbody>
                  {incomingRequests.map((request) => (
                    <tr key={request.id}>
                      <td data-label="Patient">
                        <div className="portal-patient"><span className="patient-avatar">{patientInitials(request.patient)}</span><span><strong>{request.patient}</strong><small>Request #{request.id}</small></span></div>
                      </td>
                      <td data-label="Medicine & Dosage"><div className="portal-medicine"><Pill size={16} /><span>{request.medicine}</span></div></td>
                      <td data-label="Quantity">{request.quantity}</td>
                      <td data-label="Order Type"><span className="order-type-label">{request.orderType}</span></td>
                      <td data-label="Total Price"><strong className="inventory-price">{formatINR(request.totalPrice)}</strong></td>
                      <td data-label="ETA"><span className="portal-eta"><Clock3 size={14} />{request.eta}</span></td>
                      <td data-label="Decision">
                        <div className="portal-actions">
                          <button className="portal-action-accept" type="button" onClick={() => updateRequest(request.id, 'Preparing')}><Check size={14} /> Accept</button>
                          <button className="portal-action-reject" type="button" onClick={() => updateRequest(request.id, 'Rejected')}><X size={14} /> Reject</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="portal-table-empty">All incoming requests have been reviewed.</p>
          )}
        </section>

        {preparingRequests.length > 0 && (
          <section className="portal-section active-orders-section" aria-labelledby="active-orders-title">
            <div className="portal-section-heading">
              <div>
                <span className="portal-section-kicker">IN PROGRESS</span>
                <h2 id="active-orders-title">Active Orders / Preparing</h2>
              </div>
              <span className="portal-section-count"><span>{preparingRequests.length}</span> being prepared</span>
            </div>
            <div className="portal-table-wrap dark:bg-gray-800 dark:border-gray-700">
              <table className="portal-table active-orders-table">
                <thead>
                  <tr><th scope="col">Patient</th><th scope="col">Medicine &amp; Dosage</th><th scope="col">Quantity</th><th scope="col">Order Type</th><th scope="col">Total Price</th><th scope="col">ETA</th><th scope="col">Status</th></tr>
                </thead>
                <tbody>
                  {preparingRequests.map((request) => (
                    <tr key={request.id}>
                      <td data-label="Patient"><div className="portal-patient"><span className="patient-avatar">{patientInitials(request.patient)}</span><span><strong>{request.patient}</strong><small>Order #{request.id}</small></span></div></td>
                      <td data-label="Medicine & Dosage"><div className="portal-medicine"><Pill size={16} /><span>{request.medicine}</span></div></td>
                      <td data-label="Quantity">{request.quantity}</td>
                      <td data-label="Order Type"><span className="order-type-label">{request.orderType}</span></td>
                      <td data-label="Total Price"><strong className="inventory-price">{formatINR(request.totalPrice)}</strong></td>
                      <td data-label="ETA"><span className="portal-eta"><Clock3 size={14} />{request.eta}</span></td>
                      <td data-label="Status"><span className="request-decision decision-accepted">Preparing</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        <section className="portal-section inventory-section" aria-labelledby="inventory-title">
          <div className="portal-section-heading">
            <div>
              <span className="portal-section-kicker">STOCK OVERVIEW</span>
              <h2 id="inventory-title">Inventory Management</h2>
            </div>
            <span className="portal-section-count"><span>{inventory.length}</span> medicines listed</span>
          </div>
          <div className="portal-table-wrap dark:bg-gray-800 dark:border-gray-700">
            <table className="portal-table inventory-table">
              <thead>
                <tr><th scope="col">Medicine</th><th scope="col">In Stock</th><th scope="col">Price</th><th scope="col">Status</th><th scope="col">Action</th></tr>
              </thead>
              <tbody>
                {inventory.map((item) => (
                  <tr key={item.id}>
                    <td data-label="Medicine"><div className="inventory-medicine"><span className="inventory-icon"><Package size={17} /></span><span><strong>{item.name}</strong><small>{item.strength}</small></span></div></td>
                    <td data-label="In Stock">{item.quantity} units</td>
                    <td data-label="Price"><strong className="inventory-price">{formatINR(item.price)}</strong></td>
                    <td data-label="Status"><span className={`inventory-status${item.available ? '' : ' inventory-status-out'}`}><span />{item.available ? 'Available' : 'Out of Stock'}</span></td>
                    <td data-label="Action"><button className="inventory-update-button" type="button" onClick={() => updateStock(item.id)}>Update Stock</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="inventory-footnote">Sample inventory for demo purposes. Stock changes are not saved to a pharmacy system.</p>
        </section>

        <footer className="portal-footer"><span><ShieldCheckIcon /> Secure pharmacy workspace</span><span>MedShare Pharmacy Portal · Demo data</span></footer>
      </div>
    </main>
  );
}

function ShieldCheckIcon() {
  return <span className="portal-footer-check" aria-hidden="true"><Check size={13} /></span>;
}
