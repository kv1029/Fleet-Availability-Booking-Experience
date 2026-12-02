import { useState } from 'react';
import { formatRupees } from '../utils/storage';

export default function TripEstimator({ cars }) {
  const [selectedCarId, setSelectedCarId] = useState(
    cars.length > 0 ? String(cars[0].id) : 'custom'
  );
  const [distanceKm, setDistanceKm] = useState(320);
  const [days, setDays] = useState(2);
  const [dailyRate, setDailyRate] = useState(cars.length > 0 ? Number(cars[0].price) : 2200);
  const [mileage, setMileage] = useState(cars.length > 0 ? Number(cars[0].mileage || 16) : 16);
  const [fuelPrice, setFuelPrice] = useState(96);
  const [tolls, setTolls] = useState(450);

  function handleCarSelect(id) {
    setSelectedCarId(id);
    const found = cars.find((c) => String(c.id) === id);
    if (found) {
      setDailyRate(Number(found.price || 2000));
      setMileage(Number(found.mileage || 16));
    }
  }

  const chosenCar = cars.find((c) => String(c.id) === selectedCarId);
  const includedKmPerDay = chosenCar ? Number(chosenCar.includedKmPerDay || 250) : 250;
  const extraKmRate = chosenCar ? Number(chosenCar.extraKmRate || 12) : 12;

  const totalIncludedKm = includedKmPerDay * Number(days || 1);
  const extraKm = Math.max(0, Number(distanceKm || 0) - totalIncludedKm);
  const extraKmCharge = extraKm * extraKmRate;
  const rentalCost = Number(dailyRate || 0) * Number(days || 1);
  const fuelNeeded = Number(mileage) > 0 ? Number(distanceKm || 0) / Number(mileage) : 0;
  const fuelExpense = Math.round(fuelNeeded * Number(fuelPrice || 0));
  const totalBudget = rentalCost + extraKmCharge + fuelExpense + Number(tolls || 0);

  return (
    <div>
      <h1 className="dashboard-heading">Trip Cost Estimator</h1>
      <p className="dashboard-subtext">
        Calculate your complete road-trip budget including rental, fuel, tolls, and extra-km charges before booking.
      </p>

      <div className="minimal-grid-2">
        <div className="panel-box">
          <h3 style={{ margin: '0 0 16px 0' }}>Enter Planned Trip Details</h3>
          <div className="form-grid">
            <div className="form-full">
              <label className="field-label">Select Vehicle (or Custom)</label>
              <select
                className="select-box"
                value={selectedCarId}
                onChange={(e) => handleCarSelect(e.target.value)}
              >
                {cars.map((c) => (
                  <option key={c.id} value={String(c.id)}>
                    {c.brand} {c.name} ({formatRupees(c.price)}/day · {c.mileage || 16} km/l)
                  </option>
                ))}
                <option value="custom">Custom Vehicle Estimate</option>
              </select>
            </div>

            <div>
              <label className="field-label">Planned Distance (km)</label>
              <input
                type="number"
                min="10"
                className="input-box"
                value={distanceKm}
                onChange={(e) => setDistanceKm(e.target.value)}
              />
            </div>

            <div>
              <label className="field-label">Duration (Days)</label>
              <input
                type="number"
                min="1"
                className="input-box"
                value={days}
                onChange={(e) => setDays(e.target.value)}
              />
            </div>

            <div>
              <label className="field-label">Daily Rate (₹)</label>
              <input
                type="number"
                min="100"
                className="input-box"
                value={dailyRate}
                onChange={(e) => setDailyRate(e.target.value)}
              />
            </div>

            <div>
              <label className="field-label">Mileage (km/l or km/kWh)</label>
              <input
                type="number"
                min="1"
                className="input-box"
                value={mileage}
                onChange={(e) => setMileage(e.target.value)}
              />
            </div>

            <div>
              <label className="field-label">Fuel / Energy Rate (₹/unit)</label>
              <input
                type="number"
                min="1"
                className="input-box"
                value={fuelPrice}
                onChange={(e) => setFuelPrice(e.target.value)}
              />
            </div>

            <div>
              <label className="field-label">Estimated Highway Tolls (₹)</label>
              <input
                type="number"
                min="0"
                className="input-box"
                value={tolls}
                onChange={(e) => setTolls(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="panel-box">
          <h3 style={{ margin: '0 0 16px 0' }}>Estimated Trip Budget</h3>
          <div className="summary-box" style={{ marginTop: 0 }}>
            <div className="summary-line">
              <span>Base Rental ({days} day(s))</span>
              <strong>{formatRupees(rentalCost)}</strong>
            </div>
            <div className="summary-line">
              <span>Included Kilometres</span>
              <strong>{totalIncludedKm} km</strong>
            </div>
            <div className="summary-line">
              <span>Extra KM Charge ({extraKm} km × ₹{extraKmRate})</span>
              <strong>{formatRupees(extraKmCharge)}</strong>
            </div>
            <div className="summary-line">
              <span>Estimated Fuel / Charging</span>
              <strong>{formatRupees(fuelExpense)}</strong>
            </div>
            <div className="summary-line">
              <span>Estimated Tolls</span>
              <strong>{formatRupees(tolls)}</strong>
            </div>
            <div className="summary-total">
              <span>Total Estimated Trip Budget</span>
              <span style={{ color: '#0284c7' }}>{formatRupees(totalBudget)}</span>
            </div>
          </div>

          <p style={{ fontSize: '13px', color: '#64748b', margin: '12px 0 0 0' }}>
            Cost per km: <strong>{formatRupees(Math.round(totalBudget / Math.max(1, Number(distanceKm))))} / km</strong>
          </p>
        </div>
      </div>
    </div>
  );
}
