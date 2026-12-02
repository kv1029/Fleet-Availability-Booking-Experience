import { useState } from 'react';
import CarVisual from '../components/CarVisual';
import History from '../components/customer/History';
import { ConditionReportModal } from '../components/CustomerModals';
import {
  cleanEmail,
  getCars,
  saveCars,
  getBookings,
  saveBookings,
  getSosTickets,
  saveSosTickets,
  getProfile,
  saveProfile,
  resizeImageFile,
  getDefaultDate,
  formatRupees,
  formatShortDate
} from '../utils/storage';

export default function RetailerDashboard({ user }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [allCars, setAllCars] = useState(getCars);
  const [allBookings, setAllBookings] = useState(getBookings);
  const [allSos, setAllSos] = useState(getSosTickets);
  const [message, setMessage] = useState('');

  const [reportModal, setReportModal] = useState(null);
  const [deductModalBooking, setDeductModalBooking] = useState(null);
  const [deductAmount, setDeductAmount] = useState(0);
  const [deductReason, setDeductReason] = useState('');

  const myEmail = cleanEmail(user?.email);
  const myCars = allCars.filter((c) => cleanEmail(c.ownerEmail) === myEmail);
  const myBookings = allBookings.filter((b) => cleanEmail(b.retailerEmail) === myEmail);
  const mySos = allSos.filter((s) => !s.retailerEmail || cleanEmail(s.retailerEmail) === myEmail);

  const [newCar, setNewCar] = useState({
    name: '',
    brand: '',
    year: '2024',
    registration: '',
    type: 'SUV',
    fuel: 'Petrol',
    transmission: 'Automatic',
    seats: '5 Seater',
    price: '',
    location: 'Agra',
    mileage: '17',
    includedKmPerDay: '250',
    extraKmRate: '12',
    depositAmount: '3000',
    insurancePerDay: '350',
    deliveryFee: '299',
    driveModes: 'Self-Drive & Chauffeur',
    rcValidTill: '2029-12-31',
    insuranceValidTill: '2027-08-31',
    lastServiceDate: getDefaultDate(-20),
    cleanlinessStatus: 'A+ Sanitized & Inspected',
    description: '',
    scheduleType: 'anytime',
    availableFrom: getDefaultDate(0),
    availableTo: getDefaultDate(30),
    image: ''
  });

  const [profile, setProfile] = useState(() =>
    getProfile(user?.email, user?.name, 'retailer')
  );

  function showNotice(text) {
    setMessage(text);
    setTimeout(() => setMessage(''), 3500);
  }

  const pendingCount = myBookings.filter((b) => b.status === 'Pending').length;
  const completedCount = myBookings.filter((b) => b.status === 'Completed').length;
  const totalRevenue = myBookings
    .filter((b) => ['Approved', 'Preparing', 'Ready', 'Active', 'Completed'].includes(b.status))
    .reduce((sum, b) => sum + Number(b.amount || 0), 0);

  function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (JPG, PNG, WEBP).');
      return;
    }
    resizeImageFile(file, function (compressedUrl) {
      setNewCar((prev) => ({ ...prev, image: compressedUrl }));
    });
  }

  function handleAddCar(e) {
    e.preventDefault();
    if (!newCar.image) {
      alert('Please upload a car photo first.');
      return;
    }

    const reg = newCar.registration.trim().toUpperCase();
    const exists = allCars.some((c) => c.registration.toUpperCase() === reg);
    if (exists) {
      alert('A car with this registration number already exists.');
      return;
    }

    if (
      newCar.scheduleType === 'custom' &&
      newCar.availableTo < newCar.availableFrom
    ) {
      alert('Available To date must be after Available From date.');
      return;
    }

    const carToSave = {
      id: Date.now(),
      name: newCar.name.trim(),
      brand: newCar.brand.trim(),
      year: Number(newCar.year),
      registration: reg,
      type: newCar.type,
      fuel: newCar.fuel,
      transmission: newCar.transmission,
      seats: newCar.seats,
      price: Number(newCar.price),
      location: newCar.location.trim(),
      mileage: Number(newCar.mileage || 16),
      includedKmPerDay: Number(newCar.includedKmPerDay || 250),
      extraKmRate: Number(newCar.extraKmRate || 12),
      depositAmount: Number(newCar.depositAmount || 3000),
      insurancePerDay: Number(newCar.insurancePerDay || 350),
      deliveryFee: Number(newCar.deliveryFee || 299),
      driveModes: newCar.driveModes,
      rcValidTill: newCar.rcValidTill,
      insuranceValidTill: newCar.insuranceValidTill,
      lastServiceDate: newCar.lastServiceDate,
      cleanlinessStatus: newCar.cleanlinessStatus,
      description: newCar.description.trim() || 'Verified vehicle ready for rent.',
      availability: 'Available',
      scheduleType: newCar.scheduleType,
      availableFrom: newCar.scheduleType === 'custom' ? newCar.availableFrom : '',
      availableTo: newCar.scheduleType === 'custom' ? newCar.availableTo : '',
      fuelLevel: 92,
      batteryLevel: 96,
      ownerEmail: myEmail,
      ownerName: profile.name || user?.name || 'Retailer',
      image: newCar.image
    };

    const updatedAllCars = [carToSave, ...allCars];
    setAllCars(updatedAllCars);
    saveCars(updatedAllCars);

    setNewCar({
      ...newCar,
      name: '',
      brand: '',
      registration: '',
      price: '',
      description: '',
      image: ''
    });

    setActiveTab('my-cars');
    showNotice('Verified vehicle published to your fleet! Customers can now compare & book it.');
  }

  function toggleCarStatus(carId) {
    const updatedAllCars = allCars.map((c) => {
      if (c.id === carId && cleanEmail(c.ownerEmail) === myEmail) {
        const nextStatus = c.availability === 'Available' ? 'Unavailable' : 'Available';
        return { ...c, availability: nextStatus };
      }
      return c;
    });
    setAllCars(updatedAllCars);
    saveCars(updatedAllCars);
    showNotice('Vehicle availability updated.');
  }

  function handleDeleteCar(carId) {
    const updatedAllCars = allCars.filter(
      (c) => !(c.id === carId && cleanEmail(c.ownerEmail) === myEmail)
    );
    setAllCars(updatedAllCars);
    saveCars(updatedAllCars);
    showNotice('Vehicle removed from your fleet.');
  }

  function handleStageUpdate(booking, nextStatus) {
    const updatedAllBookings = allBookings.map((b) =>
      b.id === booking.id ? { ...b, status: nextStatus } : b
    );
    setAllBookings(updatedAllBookings);
    saveBookings(updatedAllBookings);

    if (nextStatus === 'Approved') {
      const updatedAllCars = allCars.map((c) =>
        c.id === booking.carId ? { ...c, availability: 'Booked' } : c
      );
      setAllCars(updatedAllCars);
      saveCars(updatedAllCars);
    } else if (nextStatus === 'Completed') {
      const updatedAllCars = allCars.map((c) =>
        c.id === booking.carId ? { ...c, availability: 'Available' } : c
      );
      setAllCars(updatedAllCars);
      saveCars(updatedAllCars);
    }
    showNotice('Booking updated to stage: ' + nextStatus);
  }

  function handleClearDeposit(booking) {
    const updated = allBookings.map((b) =>
      b.id === booking.id
        ? { ...b, depositStatus: 'Refunded', deductionAmount: 0, deductionReason: '' }
        : b
    );
    setAllBookings(updated);
    saveBookings(updated);
    showNotice('Full security deposit marked as Refunded.');
  }

  function handleApplyDeduction(e) {
    e.preventDefault();
    if (!deductModalBooking) return;
    const updated = allBookings.map((b) =>
      b.id === deductModalBooking.id
        ? {
            ...b,
            depositStatus: 'Refunded',
            deductionAmount: Number(deductAmount),
            deductionReason: deductReason.trim() || 'Inspection deduction'
          }
        : b
    );
    setAllBookings(updated);
    saveBookings(updated);
    setDeductModalBooking(null);
    setDeductAmount(0);
    setDeductReason('');
    showNotice('Deduction applied & remaining deposit marked Refunded.');
  }

  function handleSosUpdate(ticketId, nextStatus) {
    const updated = allSos.map((s) =>
      s.id === ticketId ? { ...s, status: nextStatus } : s
    );
    setAllSos(updated);
    saveSosTickets(updated);
    showNotice('Roadside alert updated to: ' + nextStatus);
  }

  function handleSaveProfile(e) {
    e.preventDefault();
    saveProfile(user?.email, profile);
    showNotice('Retailer profile updated.');
  }

  const tabs = [
    { id: 'overview', label: 'Fleet Overview' },
    { id: 'car-add', label: '+ Add Vehicle' },
    { id: 'my-cars', label: 'My Vehicles (' + myCars.length + ')' },
    { id: 'requests', label: 'Bookings & Tracker (' + pendingCount + ')' },
    { id: 'sos', label: 'Roadside Alerts (' + mySos.filter((s) => s.status !== 'Resolved').length + ')' },
    { id: 'history', label: 'Rental History' },
    { id: 'profile', label: 'Retailer Profile' }
  ];

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <p className="sidebar-role">Retailer Entity</p>
        <h2 className="sidebar-user">{profile.name || user?.name || 'Car Owner'}</h2>
        <p className="sidebar-email">{myEmail}</p>

        <div className="sidebar-menu">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={activeTab === tab.id ? 'sidebar-btn active' : 'sidebar-btn'}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </aside>

      <main className="dashboard-main">
        {message && <div className="alert-success">{message}</div>}

        {activeTab === 'overview' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '24px' }}>
              <div>
                <h1 className="dashboard-heading">Your Fleet Summary</h1>
                <p className="dashboard-subtext" style={{ marginBottom: 0 }}>
                  Strictly private to {profile.name || myEmail} — other retailers cannot view your cars.
                </p>
              </div>
              <button onClick={() => setActiveTab('car-add')} className="btn btn-primary">
                + Add Vehicle
              </button>
            </div>

            <div className="stat-grid">
              <div className="stat-card">
                <p className="stat-label">My Listed Cars</p>
                <p className="stat-value">{myCars.length}</p>
              </div>
              <div className="stat-card">
                <p className="stat-label">Available Now</p>
                <p className="stat-value" style={{ color: '#059669' }}>
                  {myCars.filter((c) => c.availability === 'Available').length}
                </p>
              </div>
              <div className="stat-card">
                <p className="stat-label">Pending Requests</p>
                <p className="stat-value" style={{ color: '#d97706' }}>
                  {pendingCount}
                </p>
              </div>
              <div className="stat-card">
                <p className="stat-label">Earnings ({completedCount} trips)</p>
                <p className="stat-value" style={{ color: '#0284c7' }}>
                  {formatRupees(totalRevenue)}
                </p>
              </div>
            </div>

            {myCars.length === 0 ? (
              <div className="empty-box">
                <h3 style={{ margin: '0 0 8px 0', fontSize: '20px' }}>
                  No Vehicles Added Yet
                </h3>
                <p style={{ margin: '0 auto 20px auto', maxWidth: '460px', color: '#64748b', fontSize: '14px' }}>
                  Upload your first vehicle with its photo, pricing transparency fields, RC/insurance validity, and availability schedule.
                </p>
                <button onClick={() => setActiveTab('car-add')} className="btn btn-blue">
                  + Add Your First Car
                </button>
              </div>
            ) : (
              <div className="panel-box">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <h3 style={{ margin: 0 }}>My Listed Fleet</h3>
                  <button onClick={() => setActiveTab('requests')} className="btn btn-outline btn-sm">
                    Manage Bookings ({pendingCount})
                  </button>
                </div>

                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Vehicle</th>
                        <th>Reg. No</th>
                        <th>Rate / Deposit</th>
                        <th>Included KM</th>
                        <th>Schedule</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {myCars.map((car) => (
                        <tr key={car.id}>
                          <td>
                            <strong>{car.brand} {car.name}</strong>
                            <div style={{ fontSize: '12px', color: '#64748b' }}>
                              {car.location} · {car.driveModes}
                            </div>
                          </td>
                          <td>{car.registration}</td>
                          <td>
                            <strong>{formatRupees(car.price)}/day</strong>
                            <div style={{ fontSize: '12px', color: '#64748b' }}>
                              Deposit: {formatRupees(car.depositAmount || 3000)}
                            </div>
                          </td>
                          <td>{car.includedKmPerDay || 250} km/day</td>
                          <td>
                            {car.scheduleType === 'custom'
                              ? formatShortDate(car.availableFrom) + ' – ' + formatShortDate(car.availableTo)
                              : 'Anytime (24/7)'}
                          </td>
                          <td>
                            <span
                              className={
                                car.availability === 'Available'
                                  ? 'badge badge-available'
                                  : car.availability === 'Booked'
                                  ? 'badge badge-booked'
                                  : 'badge badge-unavailable'
                              }
                            >
                              {car.availability}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'car-add' && (
          <div>
            <h1 className="dashboard-heading">Add Verified Vehicle</h1>
            <p className="dashboard-subtext">
              Include photo, transparent pricing, deposit, mileage, and verified document dates.
            </p>

            <div className="panel-box" style={{ maxWidth: '820px' }}>
              <form onSubmit={handleAddCar} className="form-grid">
                <div className="form-full">
                  <label className="field-label">Upload Car Photo (Required)</label>
                  <div className="upload-zone">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      style={{ fontSize: '14px' }}
                    />
                    {newCar.image && (
                      <img src={newCar.image} alt="Car Preview" className="upload-preview" />
                    )}
                  </div>
                </div>

                <div>
                  <label className="field-label">Car Brand</label>
                  <input
                    type="text"
                    className="input-box"
                    placeholder="e.g. Mercedes-Benz"
                    value={newCar.brand}
                    onChange={(e) => setNewCar({ ...newCar, brand: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label className="field-label">Car Model</label>
                  <input
                    type="text"
                    className="input-box"
                    placeholder="e.g. AMG GT"
                    value={newCar.name}
                    onChange={(e) => setNewCar({ ...newCar, name: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label className="field-label">Base Daily Rate (₹)</label>
                  <input
                    type="number"
                    min="100"
                    className="input-box"
                    placeholder="e.g. 2500"
                    value={newCar.price}
                    onChange={(e) => setNewCar({ ...newCar, price: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label className="field-label">Refundable Deposit (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="input-box"
                    value={newCar.depositAmount}
                    onChange={(e) => setNewCar({ ...newCar, depositAmount: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label className="field-label">Included KM / Day</label>
                  <input
                    type="number"
                    min="50"
                    className="input-box"
                    value={newCar.includedKmPerDay}
                    onChange={(e) => setNewCar({ ...newCar, includedKmPerDay: e.target.value })}
                  />
                </div>

                <div>
                  <label className="field-label">Extra KM Charge (₹/km)</label>
                  <input
                    type="number"
                    min="1"
                    className="input-box"
                    value={newCar.extraKmRate}
                    onChange={(e) => setNewCar({ ...newCar, extraKmRate: e.target.value })}
                  />
                </div>

                <div>
                  <label className="field-label">City / Hub</label>
                  <input
                    type="text"
                    className="input-box"
                    value={newCar.location}
                    onChange={(e) => setNewCar({ ...newCar, location: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label className="field-label">Registration Number</label>
                  <input
                    type="text"
                    className="input-box"
                    placeholder="UP80AB1234"
                    value={newCar.registration}
                    onChange={(e) => setNewCar({ ...newCar, registration: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label className="field-label">Drive Modes Allowed</label>
                  <select
                    className="select-box"
                    value={newCar.driveModes}
                    onChange={(e) => setNewCar({ ...newCar, driveModes: e.target.value })}
                  >
                    <option value="Self-Drive & Chauffeur">Self-Drive & Chauffeur</option>
                    <option value="Self-Drive Only">Self-Drive Only</option>
                    <option value="Chauffeur Only">Chauffeur Only</option>
                  </select>
                </div>

                <div>
                  <label className="field-label">Availability Schedule</label>
                  <select
                    className="select-box"
                    value={newCar.scheduleType}
                    onChange={(e) => setNewCar({ ...newCar, scheduleType: e.target.value })}
                  >
                    <option value="anytime">Available Anytime (24/7)</option>
                    <option value="custom">Specific Date Range</option>
                  </select>
                </div>

                {newCar.scheduleType === 'custom' && (
                  <>
                    <div>
                      <label className="field-label">Available From Date</label>
                      <input
                        type="date"
                        className="input-box"
                        value={newCar.availableFrom}
                        onChange={(e) => setNewCar({ ...newCar, availableFrom: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <label className="field-label">Available To Date</label>
                      <input
                        type="date"
                        className="input-box"
                        value={newCar.availableTo}
                        min={newCar.availableFrom}
                        onChange={(e) => setNewCar({ ...newCar, availableTo: e.target.value })}
                        required
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="field-label">Car Type</label>
                  <select
                    className="select-box"
                    value={newCar.type}
                    onChange={(e) => setNewCar({ ...newCar, type: e.target.value })}
                  >
                    <option value="SUV">SUV</option>
                    <option value="Sedan">Sedan</option>
                    <option value="Hatchback">Hatchback</option>
                    <option value="Luxury">Luxury</option>
                  </select>
                </div>

                <div>
                  <label className="field-label">Fuel & Mileage (km/l)</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <select
                      className="select-box"
                      value={newCar.fuel}
                      onChange={(e) => setNewCar({ ...newCar, fuel: e.target.value })}
                    >
                      <option value="Petrol">Petrol</option>
                      <option value="Diesel">Diesel</option>
                      <option value="Electric">Electric</option>
                      <option value="Hybrid">Hybrid</option>
                    </select>
                    <input
                      type="number"
                      className="input-box"
                      placeholder="17"
                      value={newCar.mileage}
                      onChange={(e) => setNewCar({ ...newCar, mileage: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="field-label">Transmission & Seats</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <select
                      className="select-box"
                      value={newCar.transmission}
                      onChange={(e) => setNewCar({ ...newCar, transmission: e.target.value })}
                    >
                      <option value="Automatic">Automatic</option>
                      <option value="Manual">Manual</option>
                    </select>
                    <select
                      className="select-box"
                      value={newCar.seats}
                      onChange={(e) => setNewCar({ ...newCar, seats: e.target.value })}
                    >
                      <option value="2 Seater">2 Seater</option>
                      <option value="4 Seater">4 Seater</option>
                      <option value="5 Seater">5 Seater</option>
                      <option value="7 Seater">7 Seater</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="field-label">RC Valid Till</label>
                  <input
                    type="date"
                    className="input-box"
                    value={newCar.rcValidTill}
                    onChange={(e) => setNewCar({ ...newCar, rcValidTill: e.target.value })}
                  />
                </div>

                <div>
                  <label className="field-label">Insurance Valid Till</label>
                  <input
                    type="date"
                    className="input-box"
                    value={newCar.insuranceValidTill}
                    onChange={(e) => setNewCar({ ...newCar, insuranceValidTill: e.target.value })}
                  />
                </div>

                <div>
                  <label className="field-label">Last Full Service Date</label>
                  <input
                    type="date"
                    className="input-box"
                    value={newCar.lastServiceDate}
                    onChange={(e) => setNewCar({ ...newCar, lastServiceDate: e.target.value })}
                  />
                </div>

                <div className="form-full">
                  <label className="field-label">Description</label>
                  <textarea
                    rows="2"
                    className="textarea-box"
                    placeholder="Key features, cleanliness & pickup instructions..."
                    value={newCar.description}
                    onChange={(e) => setNewCar({ ...newCar, description: e.target.value })}
                  />
                </div>

                <div className="form-full">
                  <button type="submit" className="btn btn-primary">
                    Publish Verified Vehicle
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {activeTab === 'my-cars' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '22px' }}>
              <div>
                <h1 className="dashboard-heading">My Vehicles</h1>
                <p className="dashboard-subtext" style={{ marginBottom: 0 }}>
                  Only your listed cars appear here.
                </p>
              </div>
              <button onClick={() => setActiveTab('car-add')} className="btn btn-primary">
                + Add Vehicle
              </button>
            </div>

            {myCars.length === 0 ? (
              <div className="empty-box">
                <p style={{ margin: '0 0 16px 0', color: '#64748b' }}>
                  You have not added any vehicles yet.
                </p>
                <button onClick={() => setActiveTab('car-add')} className="btn btn-blue">
                  + Add Your First Car
                </button>
              </div>
            ) : (
              <div className="car-grid">
                {myCars.map((car) => (
                  <div key={car.id} className="car-card">
                    <CarVisual car={car} />
                    <div className="car-card-body">
                      <div className="car-top-row">
                        <div>
                          <h3 className="car-title">
                            {car.brand} {car.name}
                          </h3>
                          <p className="car-meta">
                            {car.registration} · {car.location}
                          </p>
                        </div>
                        <span
                          className={
                            car.availability === 'Available'
                              ? 'badge badge-available'
                              : car.availability === 'Booked'
                              ? 'badge badge-booked'
                              : 'badge badge-unavailable'
                          }
                        >
                          {car.availability}
                        </span>
                      </div>

                      <div className="car-specs-row">
                        <span className="spec-chip">{car.type}</span>
                        <span className="spec-chip">{car.mileage || 16} km/l</span>
                        <span className="spec-chip">{formatRupees(car.price)}/day</span>
                      </div>

                      <div style={{ display: 'flex', gap: '8px', marginTop: 'auto', paddingTop: '10px' }}>
                        <button
                          onClick={() => toggleCarStatus(car.id)}
                          className="btn btn-outline btn-sm"
                          style={{ flex: 1 }}
                        >
                          {car.availability === 'Available' ? 'Set Unavailable' : 'Set Available'}
                        </button>
                        <button
                          onClick={() => handleDeleteCar(car.id)}
                          className="btn btn-red btn-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'requests' && (
          <div>
            <h1 className="dashboard-heading">Booking Requests, Tracker & Deposits</h1>
            <p className="dashboard-subtext">
              Advance bookings through all 5 live tracker stages, inspect condition reports, and settle security deposits.
            </p>

            {myBookings.length === 0 ? (
              <div className="empty-box">
                <p style={{ margin: 0, color: '#64748b' }}>
                  No booking requests for your fleet yet.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {myBookings.map((b) => (
                  <div key={b.id} className="panel-box" style={{ marginBottom: 0 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '12px'
                      }}
                    >
                      <div>
                        <span
                          className={
                            b.status === 'Completed'
                              ? 'badge badge-completed'
                              : b.status === 'Pending'
                              ? 'badge badge-pending'
                              : b.status === 'Rejected'
                              ? 'badge badge-rejected'
                              : 'badge badge-booked'
                          }
                        >
                          {b.status}
                        </span>
                        <h3 style={{ margin: '8px 0 4px 0' }}>
                          {b.carName} — {formatRupees(b.amount)}
                        </h3>
                        <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
                          Customer: <strong>{b.customerName}</strong> ({b.customerEmail}) ·{' '}
                          {formatShortDate(b.startDate)} – {formatShortDate(b.endDate)} · Deposit:{' '}
                          <strong>{formatRupees(b.depositAmount || 3000)}</strong> ({b.depositStatus || 'Held'})
                        </p>
                      </div>

                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        {b.status === 'Pending' && (
                          <>
                            <button onClick={() => handleStageUpdate(b, 'Approved')} className="btn btn-green btn-sm">
                              Approve & Confirm
                            </button>
                            <button onClick={() => handleStageUpdate(b, 'Rejected')} className="btn btn-red btn-sm">
                              Reject
                            </button>
                          </>
                        )}
                        {b.status === 'Approved' && (
                          <button onClick={() => handleStageUpdate(b, 'Preparing')} className="btn btn-blue btn-sm">
                            Start Preparation
                          </button>
                        )}
                        {b.status === 'Preparing' && (
                          <button onClick={() => handleStageUpdate(b, 'Ready')} className="btn btn-blue btn-sm">
                            Mark Ready for Pickup
                          </button>
                        )}
                        {b.status === 'Ready' && (
                          <button onClick={() => handleStageUpdate(b, 'Active')} className="btn btn-primary btn-sm">
                            Handover & Start Rental
                          </button>
                        )}
                        {b.status === 'Active' && (
                          <button onClick={() => handleStageUpdate(b, 'Completed')} className="btn btn-green btn-sm">
                            Mark Returned
                          </button>
                        )}
                        {(b.pickupReport || b.returnReport) && (
                          <button
                            onClick={() => setReportModal({ booking: b, mode: 'view' })}
                            className="btn btn-outline btn-sm"
                          >
                            View Condition Reports
                          </button>
                        )}
                        {b.status === 'Completed' && b.depositStatus !== 'Refunded' && (
                          <>
                            <button onClick={() => handleClearDeposit(b)} className="btn btn-green btn-sm">
                              Clear Full Deposit
                            </button>
                            <button onClick={() => setDeductModalBooking(b)} className="btn btn-red btn-sm">
                              Apply Deduction
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'sos' && (
          <div>
            <h1 className="dashboard-heading">Roadside Assistance Alerts</h1>
            <p className="dashboard-subtext">
              Respond to breakdown, towing, or replacement-car requests from customers using your vehicles.
            </p>

            {mySos.length === 0 ? (
              <div className="empty-box">
                <p style={{ margin: 0, color: '#64748b' }}>
                  No active roadside emergency alerts.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {mySos.map((t) => (
                  <div key={t.id} className="panel-box" style={{ marginBottom: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                      <div>
                        <span
                          className={
                            t.status === 'Resolved'
                              ? 'badge badge-resolved'
                              : t.status === 'Dispatched'
                              ? 'badge badge-dispatched'
                              : 'badge badge-pending'
                          }
                        >
                          {t.status}
                        </span>
                        <h3 style={{ margin: '8px 0 4px 0' }}>
                          {t.issueType} — {t.carName}
                        </h3>
                        <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
                          Customer: {t.customerName} · Location: <strong>{t.location}</strong> · {t.createdAt}
                        </p>
                      </div>

                      <div style={{ display: 'flex', gap: '8px' }}>
                        {t.status === 'Open' && (
                          <button
                            onClick={() => handleSosUpdate(t.id, 'Dispatched')}
                            className="btn btn-blue btn-sm"
                          >
                            Dispatch Towing / Support
                          </button>
                        )}
                        {t.status !== 'Resolved' && (
                          <button
                            onClick={() => handleSosUpdate(t.id, 'Resolved')}
                            className="btn btn-green btn-sm"
                          >
                            Mark Resolved
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <History bookings={myBookings} roleTitle="My Fleet Rental History" />
        )}

        {activeTab === 'profile' && (
          <div>
            <h1 className="dashboard-heading">Retailer Profile</h1>
            <p className="dashboard-subtext">Manage your business entity information.</p>

            <div className="panel-box" style={{ maxWidth: '640px' }}>
              <form onSubmit={handleSaveProfile} className="form-grid">
                <div>
                  <label className="field-label">Owner / Agency Name</label>
                  <input
                    type="text"
                    className="input-box"
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="field-label">Account Email</label>
                  <input type="email" className="input-box" value={profile.email} disabled />
                </div>
                <div>
                  <label className="field-label">Phone Number</label>
                  <input
                    type="text"
                    className="input-box"
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  />
                </div>
                <div>
                  <label className="field-label">City</label>
                  <input
                    type="text"
                    className="input-box"
                    value={profile.city}
                    onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                  />
                </div>
                <div className="form-full">
                  <label className="field-label">Business / Hub Name</label>
                  <input
                    type="text"
                    className="input-box"
                    value={profile.licenseOrBusiness}
                    onChange={(e) =>
                      setProfile({ ...profile, licenseOrBusiness: e.target.value })
                    }
                  />
                </div>
                <div className="form-full">
                  <button type="submit" className="btn btn-blue">
                    Save Profile
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      {reportModal && (
        <ConditionReportModal
          booking={reportModal.booking}
          mode={reportModal.mode}
          onClose={() => setReportModal(null)}
          onSave={() => setReportModal(null)}
        />
      )}

      {deductModalBooking && (
        <div className="modal-bg">
          <div className="modal-box">
            <div className="modal-head">
              <h3 style={{ margin: 0 }}>Deposit Deduction ({deductModalBooking.carName})</h3>
              <button onClick={() => setDeductModalBooking(null)} className="btn btn-outline btn-sm">
                Close
              </button>
            </div>

            <form onSubmit={handleApplyDeduction}>
              <div style={{ marginBottom: '12px' }}>
                <label className="field-label">
                  Deduction Amount (Max {formatRupees(deductModalBooking.depositAmount || 3000)})
                </label>
                <input
                  type="number"
                  min="0"
                  max={deductModalBooking.depositAmount || 3000}
                  className="input-box"
                  value={deductAmount}
                  onChange={(e) => setDeductAmount(e.target.value)}
                  required
                />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label className="field-label">Evidence / Reason for Deduction</label>
                <textarea
                  rows="2"
                  className="textarea-box"
                  placeholder="e.g. Fuel shortage or minor bumper scratch per return report"
                  value={deductReason}
                  onChange={(e) => setDeductReason(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                Confirm Deduction & Refund Balance
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
