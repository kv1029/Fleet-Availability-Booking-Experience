import { useState } from 'react';
import {
  calculateDays,
  calculatePriceBreakdown,
  formatRupees,
  formatShortDate,
  resizeImageFile
} from '../utils/storage';

export function BookCarModal({
  car,
  startDate,
  endDate,
  setStartDate,
  setEndDate,
  pickupCity,
  setPickupCity,
  loyaltyCredits,
  onClose,
  onConfirm
}) {
  const [plan, setPlan] = useState('daily');
  const [hours, setHours] = useState(4);
  const [driveMode, setDriveMode] = useState(
    car.driveModes === 'Chauffeur Only' ? 'chauffeur' : 'self'
  );
  const [deliveryMode, setDeliveryMode] = useState('hub');
  const [includeInsurance, setIncludeInsurance] = useState(true);
  const [useCredits, setUseCredits] = useState(false);

  const days = calculateDays(startDate, endDate);
  const breakdown = calculatePriceBreakdown(car, {
    plan,
    hours,
    days,
    driveMode,
    deliveryMode,
    includeInsurance,
    loyaltyCreditUsed: useCredits ? loyaltyCredits : 0
  });

  function handleSubmit(e) {
    e.preventDefault();
    onConfirm({
      plan,
      hours,
      days,
      driveMode,
      deliveryMode,
      includeInsurance,
      breakdown
    });
  }

  return (
    <div className="modal-bg">
      <div className="modal-box">
        <div className="modal-head">
          <h3 style={{ margin: 0 }}>
            Book {car.brand} {car.name}
          </h3>
          <button onClick={onClose} className="btn btn-outline btn-sm">
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div>
              <label className="field-label">Rental Plan</label>
              <select
                className="select-box"
                value={plan}
                onChange={(e) => setPlan(e.target.value)}
              >
                <option value="hourly">Hourly Plan</option>
                <option value="daily">Daily Plan</option>
                <option value="weekly">Weekly Plan (10% Off)</option>
                <option value="monthly">Monthly Plan (20% Off)</option>
              </select>
            </div>

            <div>
              <label className="field-label">Drive Mode</label>
              <select
                className="select-box"
                value={driveMode}
                onChange={(e) => setDriveMode(e.target.value)}
                disabled={car.driveModes === 'Self-Drive Only' || car.driveModes === 'Chauffeur Only'}
              >
                {car.driveModes !== 'Chauffeur Only' && (
                  <option value="self">Self-Drive</option>
                )}
                {car.driveModes !== 'Self-Drive Only' && (
                  <option value="chauffeur">Chauffeur-Driven (+₹600/day)</option>
                )}
              </select>
            </div>

            {plan === 'hourly' ? (
              <div className="form-full">
                <label className="field-label">Select Hours (4 to 12 hrs)</label>
                <input
                  type="number"
                  min="2"
                  max="12"
                  className="input-box"
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                />
              </div>
            ) : (
              <>
                <div>
                  <label className="field-label">Pick-up Date</label>
                  <input
                    type="date"
                    className="input-box"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="field-label">Return Date</label>
                  <input
                    type="date"
                    className="input-box"
                    value={endDate}
                    min={startDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    required
                  />
                </div>
              </>
            )}

            <div>
              <label className="field-label">Pickup Type</label>
              <select
                className="select-box"
                value={deliveryMode}
                onChange={(e) => setDeliveryMode(e.target.value)}
              >
                <option value="hub">Self Pickup at Hub (Free)</option>
                <option value="doorstep">
                  Doorstep Delivery (+{formatRupees(car.deliveryFee || 299)})
                </option>
              </select>
            </div>

            <div>
              <label className="field-label">City / Delivery Address</label>
              <input
                type="text"
                className="input-box"
                value={pickupCity}
                onChange={(e) => setPickupCity(e.target.value)}
                required
              />
            </div>
          </div>

          <div style={{ marginTop: '12px' }}>
            <label className="check-item">
              <input
                type="checkbox"
                checked={includeInsurance}
                onChange={(e) => setIncludeInsurance(e.target.checked)}
              />
              Add Zero-Liability Trip Insurance (+{formatRupees(car.insurancePerDay || 350)}/day)
            </label>

            {loyaltyCredits > 0 && (
              <label className="check-item">
                <input
                  type="checkbox"
                  checked={useCredits}
                  onChange={(e) => setUseCredits(e.target.checked)}
                />
                Apply Loyalty Credits ({formatRupees(loyaltyCredits)} available)
              </label>
            )}
          </div>

          <div className="summary-box">
            <p style={{ margin: '0 0 8px 0', fontSize: '12px', fontWeight: 700, color: '#0284c7', textTransform: 'uppercase' }}>
              True Price Transparency — No Hidden Fees
            </p>
            <div className="summary-line">
              <span>Base Rental ({plan})</span>
              <span>{formatRupees(breakdown.baseRental)}</span>
            </div>
            {breakdown.planDiscount > 0 && (
              <div className="summary-line" style={{ color: '#059669' }}>
                <span>Plan Discount</span>
                <span>-{formatRupees(breakdown.planDiscount)}</span>
              </div>
            )}
            {breakdown.chauffeurFee > 0 && (
              <div className="summary-line">
                <span>Chauffeur Allowance</span>
                <span>{formatRupees(breakdown.chauffeurFee)}</span>
              </div>
            )}
            {breakdown.insuranceFee > 0 && (
              <div className="summary-line">
                <span>Trip Insurance</span>
                <span>{formatRupees(breakdown.insuranceFee)}</span>
              </div>
            )}
            {breakdown.deliveryFee > 0 && (
              <div className="summary-line">
                <span>Doorstep Delivery</span>
                <span>{formatRupees(breakdown.deliveryFee)}</span>
              </div>
            )}
            <div className="summary-line">
              <span>GST Tax (18%)</span>
              <span>{formatRupees(breakdown.tax)}</span>
            </div>
            {breakdown.loyaltyDiscount > 0 && (
              <div className="summary-line" style={{ color: '#059669' }}>
                <span>Loyalty Credit Applied</span>
                <span>-{formatRupees(breakdown.loyaltyDiscount)}</span>
              </div>
            )}
            <div className="summary-line">
              <span>Included KM / Extra KM Rate</span>
              <span>{breakdown.includedKm} km / ₹{breakdown.extraKmRate}/km</span>
            </div>
            <div className="summary-line">
              <span>Refundable Security Deposit</span>
              <span>{formatRupees(breakdown.deposit)}</span>
            </div>
            <div className="summary-total">
              <span>Total Payable Now (incl. Deposit)</span>
              <span style={{ color: '#0284c7' }}>{formatRupees(breakdown.payableNow)}</span>
            </div>
          </div>

          <button type="submit" className="btn btn-blue" style={{ width: '100%' }}>
            Confirm & Send Booking Request
          </button>
        </form>
      </div>
    </div>
  );
}

export function CompareModal({ cars, onClose }) {
  if (!cars || cars.length < 2) return null;

  let bestCarId = cars[0].id;
  let lowestPrice = Number(cars[0].price);
  cars.forEach((c) => {
    if (Number(c.price) < lowestPrice) {
      lowestPrice = Number(c.price);
      bestCarId = c.id;
    }
  });

  return (
    <div className="modal-bg">
      <div className="modal-box modal-box-wide">
        <div className="modal-head">
          <h3 style={{ margin: 0 }}>Smart Side-by-Side Car Comparison</h3>
          <button onClick={onClose} className="btn btn-outline btn-sm">
            Close
          </button>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Specification</th>
                {cars.map((c) => (
                  <th key={c.id}>
                    {c.brand} {c.name}{' '}
                    {c.id === bestCarId && (
                      <span className="badge badge-available" style={{ marginLeft: '4px' }}>
                        Best Value
                      </span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Retailer</strong></td>
                {cars.map((c) => <td key={c.id}>{c.ownerName || 'Partner Fleet'}</td>)}
              </tr>
              <tr>
                <td><strong>Daily Rental</strong></td>
                {cars.map((c) => <td key={c.id}><strong>{formatRupees(c.price)}/day</strong></td>)}
              </tr>
              <tr>
                <td><strong>Refundable Deposit</strong></td>
                {cars.map((c) => <td key={c.id}>{formatRupees(c.depositAmount || 3000)}</td>)}
              </tr>
              <tr>
                <td><strong>Included Kilometres</strong></td>
                {cars.map((c) => <td key={c.id}>{c.includedKmPerDay || 250} km/day</td>)}
              </tr>
              <tr>
                <td><strong>Mileage</strong></td>
                {cars.map((c) => <td key={c.id}>{c.mileage || 16} km/l</td>)}
              </tr>
              <tr>
                <td><strong>Seating Capacity</strong></td>
                {cars.map((c) => <td key={c.id}>{c.seats}</td>)}
              </tr>
              <tr>
                <td><strong>Fuel & Transmission</strong></td>
                {cars.map((c) => <td key={c.id}>{c.fuel} · {c.transmission}</td>)}
              </tr>
              <tr>
                <td><strong>Drive Mode</strong></td>
                {cars.map((c) => <td key={c.id}>{c.driveModes || 'Self-Drive & Chauffeur'}</td>)}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function VerifiedCarModal({ car, onClose }) {
  if (!car) return null;

  return (
    <div className="modal-bg">
      <div className="modal-box">
        <div className="modal-head">
          <h3 style={{ margin: 0 }}>Verified Vehicle Profile</h3>
          <button onClick={onClose} className="btn btn-outline btn-sm">
            Close
          </button>
        </div>

        <p style={{ margin: '0 0 14px 0', fontSize: '14px', color: '#475569' }}>
          <strong>{car.brand} {car.name}</strong> ({car.registration}) · Managed by {car.ownerName || 'Partner Fleet'}
        </p>

        <div className="summary-box" style={{ marginTop: 0 }}>
          <div className="summary-line">
            <span>RC Document Status</span>
            <span className="badge badge-available">
              Valid till {formatShortDate(car.rcValidTill || '2028-12-31')}
            </span>
          </div>
          <div className="summary-line">
            <span>Comprehensive Insurance</span>
            <span className="badge badge-available">
              Active till {formatShortDate(car.insuranceValidTill || '2027-08-15')}
            </span>
          </div>
          <div className="summary-line">
            <span>PUC Emission Certificate</span>
            <span className="badge badge-available">Verified Valid</span>
          </div>
          <div className="summary-line">
            <span>Last Full Service</span>
            <strong>{formatShortDate(car.lastServiceDate || '2026-10-15')}</strong>
          </div>
          <div className="summary-line">
            <span>Cleanliness & Sanitization</span>
            <strong>{car.cleanlinessStatus || 'A+ Sanitized & Inspected'}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ConditionReportModal({ booking, mode, onClose, onSave }) {
  const [fuel, setFuel] = useState(mode === 'pickup' ? 85 : 80);
  const [odometer, setOdometer] = useState(mode === 'pickup' ? 14200 : 14450);
  const [notes, setNotes] = useState('');
  const [frontImg, setFrontImg] = useState('');
  const [tyreImg, setTyreImg] = useState('');
  const [dashImg, setDashImg] = useState('');
  const [checkExt, setCheckExt] = useState(false);
  const [checkInt, setCheckInt] = useState(false);
  const [checkDocs, setCheckDocs] = useState(false);

  function uploadAngle(file, setter) {
    if (!file) return;
    resizeImageFile(file, function (url) {
      setter(url);
    });
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (mode === 'return' && (!checkExt || !checkInt || !checkDocs)) {
      alert('Please confirm all 3 return inspection checkboxes.');
      return;
    }
    const photos = [frontImg, tyreImg, dashImg].filter(Boolean);
    onSave({
      fuelLevel: Number(fuel),
      odometer: Number(odometer),
      notes: notes.trim() || (mode === 'pickup' ? 'No major scratches noted.' : 'Returned clean.'),
      photos,
      capturedAt: new Date().toLocaleString('en-IN')
    });
  }

  if (mode === 'view') {
    const pRep = booking.pickupReport;
    const rRep = booking.returnReport;

    return (
      <div className="modal-bg">
        <div className="modal-box modal-box-wide">
          <div className="modal-head">
            <h3 style={{ margin: 0 }}>Smart Car Condition Reports ({booking.carName})</h3>
            <button onClick={onClose} className="btn btn-outline btn-sm">
              Close
            </button>
          </div>

          <div className="minimal-grid-2">
            <div className="panel-box" style={{ marginBottom: 0 }}>
              <span className="badge badge-booked">Before Pickup Report</span>
              {pRep ? (
                <div style={{ marginTop: '10px', fontSize: '13px' }}>
                  <p>Fuel: <strong>{pRep.fuelLevel}%</strong> · Odometer: <strong>{pRep.odometer} km</strong></p>
                  <p>Notes: {pRep.notes}</p>
                  <p style={{ color: '#64748b' }}>Captured: {pRep.capturedAt}</p>
                  {pRep.photos && pRep.photos.length > 0 && (
                    <div className="photo-thumb-grid">
                      {pRep.photos.map((src, idx) => (
                        <img key={idx} src={src} alt="Pickup" className="photo-thumb" />
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <p style={{ fontSize: '13px', color: '#64748b', marginTop: '10px' }}>
                  Not uploaded yet.
                </p>
              )}
            </div>

            <div className="panel-box" style={{ marginBottom: 0 }}>
              <span className="badge badge-completed">Return Inspection Report</span>
              {rRep ? (
                <div style={{ marginTop: '10px', fontSize: '13px' }}>
                  <p>Fuel: <strong>{rRep.fuelLevel}%</strong> · Odometer: <strong>{rRep.odometer} km</strong></p>
                  <p>Notes: {rRep.notes}</p>
                  <p style={{ color: '#64748b' }}>Captured: {rRep.capturedAt}</p>
                  {rRep.photos && rRep.photos.length > 0 && (
                    <div className="photo-thumb-grid">
                      {rRep.photos.map((src, idx) => (
                        <img key={idx} src={src} alt="Return" className="photo-thumb" />
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <p style={{ fontSize: '13px', color: '#64748b', marginTop: '10px' }}>
                  Awaiting vehicle return.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-bg">
      <div className="modal-box">
        <div className="modal-head">
          <h3 style={{ margin: 0 }}>
            {mode === 'pickup' ? 'Before-Pickup Condition Report' : 'Return Condition & Inspection'}
          </h3>
          <button onClick={onClose} className="btn btn-outline btn-sm">
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid" style={{ marginBottom: '12px' }}>
            <div>
              <label className="field-label">Fuel / Battery (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                className="input-box"
                value={fuel}
                onChange={(e) => setFuel(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="field-label">Odometer Reading (km)</label>
              <input
                type="number"
                className="input-box"
                value={odometer}
                onChange={(e) => setOdometer(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-grid" style={{ marginBottom: '12px' }}>
            <div>
              <label className="field-label">Front / Exterior Angle Photo</label>
              <input
                type="file"
                accept="image/*"
                className="input-box"
                onChange={(e) => uploadAngle(e.target.files[0], setFrontImg)}
              />
            </div>
            <div>
              <label className="field-label">Tyres / Side Angle Photo</label>
              <input
                type="file"
                accept="image/*"
                className="input-box"
                onChange={(e) => uploadAngle(e.target.files[0], setTyreImg)}
              />
            </div>
            <div className="form-full">
              <label className="field-label">Dashboard / Fuel & Odometer Photo</label>
              <input
                type="file"
                accept="image/*"
                className="input-box"
                onChange={(e) => uploadAngle(e.target.files[0], setDashImg)}
              />
            </div>
          </div>

          {mode === 'return' && (
            <div style={{ marginBottom: '12px' }}>
              <label className="check-item">
                <input type="checkbox" checked={checkExt} onChange={(e) => setCheckExt(e.target.checked)} />
                Exterior body inspected and matches pickup condition
              </label>
              <label className="check-item">
                <input type="checkbox" checked={checkInt} onChange={(e) => setCheckInt(e.target.checked)} />
                Interior seats and dashboard clean
              </label>
              <label className="check-item">
                <input type="checkbox" checked={checkDocs} onChange={(e) => setCheckDocs(e.target.checked)} />
                RC, Insurance documents and keys handed over
              </label>
            </div>
          )}

          <div style={{ marginBottom: '16px' }}>
            <label className="field-label">Scratches / Condition Notes</label>
            <textarea
              rows="2"
              className="textarea-box"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Note existing scratches, tyre wear, or condition details..."
            />
          </div>

          <button type="submit" className="btn btn-green" style={{ width: '100%' }}>
            {mode === 'pickup' ? 'Save Before-Pickup Report' : 'Submit Return Report & Complete'}
          </button>
        </form>
      </div>
    </div>
  );
}
