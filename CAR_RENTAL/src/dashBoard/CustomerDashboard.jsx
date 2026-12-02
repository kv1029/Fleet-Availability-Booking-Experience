import { useState } from 'react';
import CarVisual from '../components/CarVisual';
import GaugeDial from '../components/GaugeDial';
import TripEstimator from '../components/TripEstimator';
import History from '../components/customer/History';
import {
  BookCarModal,
  CompareModal,
  VerifiedCarModal,
  ConditionReportModal
} from '../components/CustomerModals';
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
  getLoyalty,
  saveLoyalty,
  isCarAvailableForDates,
  formatRupees,
  formatShortDate,
  addDaysToDate,
  getDefaultDate,
  generateId
} from '../utils/storage';

const TRACKER_STAGES = [
  { key: 'Approved', label: '1. Confirmed' },
  { key: 'Preparing', label: '2. Preparing' },
  { key: 'Ready', label: '3. Ready' },
  { key: 'Active', label: '4. Active' },
  { key: 'Completed', label: '5. Completed' }
];

export default function CustomerDashboard({ user }) {
  const [activeTab, setActiveTab] = useState('browse');
  const [allCars, setAllCars] = useState(getCars);
  const [allBookings, setAllBookings] = useState(getBookings);
  const [sosTickets, setSosTickets] = useState(getSosTickets);

  const [searchText, setSearchText] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [startDate, setStartDate] = useState(() => getDefaultDate(0));
  const [endDate, setEndDate] = useState(() => getDefaultDate(1));

  const [compareIds, setCompareIds] = useState([]);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [verifiedCar, setVerifiedCar] = useState(null);

  const [bookingCar, setBookingCar] = useState(null);
  const [pickupCity, setPickupCity] = useState('');

  const [reportModal, setReportModal] = useState(null);

  const [speedValue, setSpeedValue] = useState(52);
  const [batteryValue, setBatteryValue] = useState(94);

  const [sosBookingId, setSosBookingId] = useState('');
  const [sosType, setSosType] = useState('Towing Assistance');
  const [sosLocation, setSosLocation] = useState('');
  const [sosNotes, setSosNotes] = useState('');

  const myEmail = cleanEmail(user?.email);
  const [profile, setProfile] = useState(() =>
    getProfile(user?.email, user?.name, 'customer')
  );
  const [loyalty, setLoyalty] = useState(() =>
    getLoyalty(user?.email, user?.name)
  );
  const [referralInput, setReferralInput] = useState('');
  const [message, setMessage] = useState('');

  const myBookings = allBookings.filter(
    (b) => cleanEmail(b.customerEmail) === myEmail
  );
  const mySos = sosTickets.filter((s) => cleanEmail(s.customerEmail) === myEmail);
  const completedCount = myBookings.filter((b) => b.status === 'Completed').length;
  const tierName = completedCount >= 5 ? 'Platinum' : completedCount >= 2 ? 'Gold' : 'Silver';

  const availableNowCount = allCars.filter(
    (car) => isCarAvailableForDates(car, startDate, endDate, allBookings).available
  ).length;

  const filteredCars = allCars.filter((car) => {
    const matchSearch =
      car.name.toLowerCase().includes(searchText.toLowerCase()) ||
      car.brand.toLowerCase().includes(searchText.toLowerCase()) ||
      car.location.toLowerCase().includes(searchText.toLowerCase()) ||
      (car.ownerName || '').toLowerCase().includes(searchText.toLowerCase());
    const matchType = filterType === 'All' || car.type === filterType;
    return matchSearch && matchType;
  });

  const compareCars = allCars.filter((c) => compareIds.includes(c.id));

  function showNotice(text) {
    setMessage(text);
    setTimeout(() => setMessage(''), 4000);
  }

  function toggleCompare(carId) {
    if (compareIds.includes(carId)) {
      setCompareIds(compareIds.filter((id) => id !== carId));
    } else {
      if (compareIds.length >= 3) {
        showNotice('You can compare up to 3 cars at once.');
        return;
      }
      setCompareIds([...compareIds, carId]);
    }
  }

  function handleBookingConfirm(details) {
    if (!bookingCar) return;

    const check = isCarAvailableForDates(bookingCar, startDate, endDate, allBookings);
    if (!check.available) {
      alert('Sorry, this vehicle is not available: ' + check.reason);
      return;
    }

    const { breakdown, days, plan, hours, driveMode, deliveryMode } = details;

    const newBooking = {
      id: generateId('BK'),
      carId: bookingCar.id,
      carName: bookingCar.brand + ' ' + bookingCar.name,
      customerName: profile.name || user?.name || 'Customer',
      customerEmail: myEmail,
      retailerEmail: cleanEmail(bookingCar.ownerEmail),
      retailerName: bookingCar.ownerName || 'Partner Fleet',
      pickupCity: pickupCity,
      bookingDate: new Date().toISOString().split('T')[0],
      startDate: startDate,
      endDate: endDate,
      days: plan === 'hourly' ? hours + ' hrs' : days,
      plan,
      driveMode,
      deliveryMode,
      amount: breakdown.rentalTotal,
      depositAmount: breakdown.deposit,
      payableNow: breakdown.payableNow,
      breakdown,
      estimatedPickupTime: deliveryMode === 'doorstep' ? 'Within 90 mins' : '10:00 AM',
      depositStatus: 'Held',
      deductionAmount: 0,
      deductionReason: '',
      expectedRefundDate: addDaysToDate(endDate, 3),
      status: 'Pending',
      pickupReport: null,
      returnReport: null
    };

    const updatedBookings = [newBooking, ...allBookings];
    setAllBookings(updatedBookings);
    saveBookings(updatedBookings);

    if (breakdown.loyaltyDiscount > 0) {
      const updatedLoyalty = {
        ...loyalty,
        credits: Math.max(0, loyalty.credits - breakdown.loyaltyDiscount)
      };
      setLoyalty(updatedLoyalty);
      saveLoyalty(user?.email, updatedLoyalty);
    }

    setBookingCar(null);
    setActiveTab('status');
    showNotice('Booking request sent with full price transparency! Waiting for retailer approval.');
  }

  function handleCancelRequest(bookingId) {
    const updatedBookings = allBookings.filter((b) => b.id !== bookingId);
    setAllBookings(updatedBookings);
    saveBookings(updatedBookings);
    showNotice('Booking request cancelled.');
  }

  function handleSaveConditionReport(reportData) {
    if (!reportModal) return;
    const { booking, mode } = reportModal;

    const updatedBookings = allBookings.map((b) => {
      if (b.id !== booking.id) return b;
      if (mode === 'pickup') {
        return { ...b, pickupReport: reportData };
      }
      return {
        ...b,
        status: 'Completed',
        returnReport: reportData,
        depositStatus: 'Under Inspection',
        expectedRefundDate: addDaysToDate(new Date().toISOString().split('T')[0], 3)
      };
    });

    setAllBookings(updatedBookings);
    saveBookings(updatedBookings);

    if (mode === 'return') {
      const updatedCars = allCars.map((c) => {
        if (c.id === booking.carId) {
          return {
            ...c,
            availability: 'Available',
            fuelLevel: reportData.fuelLevel
          };
        }
        return c;
      });
      setAllCars(updatedCars);
      saveCars(updatedCars);

      const updatedLoyalty = {
        ...loyalty,
        credits: loyalty.credits + 250
      };
      setLoyalty(updatedLoyalty);
      saveLoyalty(user?.email, updatedLoyalty);
      showNotice('Return report submitted! +₹250 Loyalty Credits earned. Deposit is under inspection.');
    } else {
      showNotice('Before-pickup condition report saved for both you and the retailer.');
    }

    setReportModal(null);
  }

  function handleRefreshSignal() {
    setSpeedValue(Math.floor(35 + Math.random() * 55));
    setBatteryValue(Math.floor(84 + Math.random() * 14));
  }

  function handleSubmitSos(e) {
    e.preventDefault();
    const chosenBooking = myBookings.find((b) => b.id === sosBookingId);
    const ticket = {
      id: generateId('SOS'),
      bookingId: chosenBooking ? chosenBooking.id : 'General',
      carName: chosenBooking ? chosenBooking.carName : 'Active Rental',
      retailerEmail: chosenBooking ? chosenBooking.retailerEmail : '',
      customerName: profile.name || user?.name || 'Customer',
      customerEmail: myEmail,
      issueType: sosType,
      location: sosLocation,
      notes: sosNotes,
      status: 'Open',
      createdAt: new Date().toLocaleString('en-IN')
    };

    const updated = [ticket, ...sosTickets];
    setSosTickets(updated);
    saveSosTickets(updated);
    setSosLocation('');
    setSosNotes('');
    showNotice('Emergency SOS alert sent! Support & retailer notified.');
  }

  function handleClaimReferral(e) {
    e.preventDefault();
    if (loyalty.claimedReferral) {
      showNotice('You have already claimed a referral welcome bonus.');
      return;
    }
    if (!referralInput.trim() || referralInput.trim().toUpperCase() === loyalty.referralCode) {
      showNotice('Please enter a valid referral code from another user.');
      return;
    }
    const updated = {
      ...loyalty,
      credits: loyalty.credits + 300,
      claimedReferral: true
    };
    setLoyalty(updated);
    saveLoyalty(user?.email, updated);
    setReferralInput('');
    showNotice('Referral applied! +₹300 Loyalty Credits added.');
  }

  function handleCopyCode() {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(loyalty.referralCode);
    }
    showNotice('Referral code copied: ' + loyalty.referralCode);
  }

  function handleSaveProfile(e) {
    e.preventDefault();
    saveProfile(user?.email, profile);
    showNotice('Customer profile updated.');
  }

  function getStageIndex(status) {
    return TRACKER_STAGES.findIndex((s) => s.key === status);
  }

  const tabs = [
    { id: 'browse', label: 'Explore Fleet' },
    { id: 'status', label: 'Live Trips & Refunds (' + myBookings.length + ')' },
    { id: 'estimator', label: 'Trip Cost Estimator' },
    { id: 'sos', label: 'Roadside SOS' },
    { id: 'rewards', label: 'Rewards (' + formatRupees(loyalty.credits) + ')' },
    { id: 'history', label: 'Rental History' },
    { id: 'profile', label: 'My Profile' }
  ];

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <p className="sidebar-role">Customer Workspace</p>
        <h2 className="sidebar-user">{profile.name || user?.name || 'Customer'}</h2>
        <p className="sidebar-email">
          {tierName} Member · {formatRupees(loyalty.credits)} Credits
        </p>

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

        {activeTab === 'browse' && (
          <div>
            <h1 className="dashboard-heading">Explore Multi-Retailer Fleet</h1>
            <p className="dashboard-subtext">
              Compare vehicles, inspect verified RC & insurance docs, and book with 100% upfront pricing.
            </p>

            <div className="stat-grid">
              <div className="stat-card">
                <p className="stat-label">Available For Dates</p>
                <p className="stat-value" style={{ color: '#059669' }}>
                  {availableNowCount}
                </p>
              </div>
              <div className="stat-card">
                <p className="stat-label">Active Trips</p>
                <p className="stat-value" style={{ color: '#0284c7' }}>
                  {myBookings.filter((b) => b.status !== 'Completed' && b.status !== 'Rejected').length}
                </p>
              </div>
              <div className="stat-card">
                <p className="stat-label">Loyalty Balance</p>
                <p className="stat-value" style={{ color: '#d97706' }}>
                  {formatRupees(loyalty.credits)}
                </p>
              </div>
            </div>

            {compareIds.length > 0 && (
              <div className="compare-bar">
                <span>
                  Smart Comparison: <strong>{compareIds.length}/3</strong> car(s) selected
                </span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => setCompareIds([])}
                    className="btn btn-outline btn-sm"
                    style={{ color: '#ffffff', borderColor: 'rgba(255,255,255,0.4)' }}
                  >
                    Clear
                  </button>
                  <button
                    disabled={compareIds.length < 2}
                    onClick={() => setShowCompareModal(true)}
                    className="btn btn-blue btn-sm"
                  >
                    Compare Side-by-Side
                  </button>
                </div>
              </div>
            )}

            <div className="filter-bar">
              <div>
                <label className="field-label">Search City, Car or Retailer</label>
                <input
                  type="text"
                  className="input-box"
                  placeholder="e.g. Agra, Mercedes, Apex Motors..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">Pick-up Date</label>
                <input
                  type="date"
                  className="input-box"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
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
                />
              </div>
              <div>
                <label className="field-label">Category</label>
                <select
                  className="select-box"
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                >
                  <option value="All">All Types</option>
                  <option value="SUV">SUV</option>
                  <option value="Hatchback">Hatchback</option>
                  <option value="Sedan">Sedan</option>
                  <option value="Luxury">Luxury</option>
                </select>
              </div>
            </div>

            {allCars.length === 0 ? (
              <div className="empty-box">
                <h3 style={{ margin: '0 0 8px 0', fontSize: '20px' }}>
                  No Vehicles Listed Yet
                </h3>
                <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>
                  Waiting for retailers to upload vehicles with photos, prices, and availability schedules.
                </p>
              </div>
            ) : (
              <div className="car-grid">
                {filteredCars.map((car) => {
                  const check = isCarAvailableForDates(car, startDate, endDate, allBookings);
                  const isComparing = compareIds.includes(car.id);
                  return (
                    <div key={car.id} className="car-card">
                      <CarVisual car={car} />

                      <div className="car-card-body">
                        <div className="car-top-row">
                          <div>
                            <h3 className="car-title">
                              {car.brand} {car.name}
                            </h3>
                            <p className="car-meta">
                              {car.type} · {car.location}
                            </p>
                          </div>
                          <span
                            className={
                              check.available ? 'badge badge-available' : 'badge badge-unavailable'
                            }
                          >
                            {check.available ? 'Available' : 'Busy'}
                          </span>
                        </div>

                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                          <span className="retailer-tag">
                            {car.ownerName || 'Partner Fleet'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setVerifiedCar(car)}
                            className="verified-tag"
                          >
                            Verified Docs ↗
                          </button>
                        </div>

                        <div className="car-specs-row">
                          <span className="spec-chip">{car.seats}</span>
                          <span className="spec-chip">{car.fuel}</span>
                          <span className="spec-chip">{car.mileage || 16} km/l</span>
                          <span className="spec-chip">{car.includedKmPerDay || 250} km/day</span>
                        </div>

                        <div className="schedule-pill">
                          {car.scheduleType === 'custom'
                            ? 'Window: ' +
                              formatShortDate(car.availableFrom) +
                              ' – ' +
                              formatShortDate(car.availableTo)
                            : 'Available Anytime · Deposit ' + formatRupees(car.depositAmount || 3000)}
                        </div>

                        <div className="car-card-footer">
                          <div>
                            <span className="price-text">{formatRupees(car.price)}</span>
                            <span className="price-unit"> / day</span>
                          </div>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button
                              type="button"
                              onClick={() => toggleCompare(car.id)}
                              className={isComparing ? 'btn btn-blue btn-sm' : 'btn btn-outline btn-sm'}
                            >
                              {isComparing ? 'Added' : '+ Compare'}
                            </button>
                            <button
                              disabled={!check.available}
                              onClick={() => {
                                setBookingCar(car);
                                setPickupCity(car.location || 'Agra');
                              }}
                              className={
                                check.available ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm'
                              }
                            >
                              {check.available ? 'Book' : 'Busy'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'status' && (
          <div>
            <h1 className="dashboard-heading">Live Booking Tracker & Deposit Refunds</h1>
            <p className="dashboard-subtext">
              Follow every stage from confirmation to pickup, upload condition reports, and track security deposit refunds.
            </p>

            {myBookings.length === 0 ? (
              <div className="empty-box">
                <h3 style={{ margin: '0 0 8px 0' }}>No Bookings Yet</h3>
                <p style={{ margin: '0 0 18px 0', color: '#64748b', fontSize: '14px' }}>
                  Explore the fleet to send your first booking request.
                </p>
                <button onClick={() => setActiveTab('browse')} className="btn btn-primary">
                  Explore Fleet
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {myBookings.map((req) => {
                  const linkedCar = allCars.find((c) => c.id === req.carId);
                  const stageIdx = getStageIndex(req.status);
                  const refundNet = Math.max(
                    0,
                    Number(req.depositAmount || 3000) - Number(req.deductionAmount || 0)
                  );

                  return (
                    <div key={req.id} className="panel-box" style={{ marginBottom: 0 }}>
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
                              req.status === 'Completed'
                                ? 'badge badge-completed'
                                : req.status === 'Pending'
                                ? 'badge badge-pending'
                                : req.status === 'Rejected'
                                ? 'badge badge-rejected'
                                : 'badge badge-booked'
                            }
                          >
                            {req.status}
                          </span>
                          <h3 style={{ margin: '8px 0 4px 0' }}>
                            {req.carName} ({req.plan || 'daily'} · {req.driveMode === 'chauffeur' ? 'Chauffeur' : 'Self-Drive'})
                          </h3>
                          <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>
                            Ref: <strong>{req.id}</strong> · Retailer: {req.retailerName} · Est. Pickup:{' '}
                            <strong>{req.estimatedPickupTime || '10:00 AM'}</strong> · {formatShortDate(req.startDate)} – {formatShortDate(req.endDate)}
                          </p>
                        </div>

                        <div style={{ textAlign: 'right' }}>
                          <div className="price-text">{formatRupees(req.amount)}</div>
                          <div style={{ fontSize: '12px', color: '#64748b' }}>
                            + {formatRupees(req.depositAmount || 3000)} Refundable Deposit
                          </div>
                        </div>
                      </div>

                      {req.status !== 'Pending' && req.status !== 'Rejected' && (
                        <div className="tracker-steps">
                          {TRACKER_STAGES.map((step, idx) => (
                            <div
                              key={step.key}
                              className={
                                idx < stageIdx
                                  ? 'tracker-step done'
                                  : idx === stageIdx
                                  ? 'tracker-step current'
                                  : 'tracker-step'
                              }
                            >
                              {step.label}
                            </div>
                          ))}
                        </div>
                      )}

                      {req.status === 'Ready' && (
                        <div className="alert-success" style={{ marginTop: '14px', marginBottom: 0 }}>
                          Notification: Your vehicle is inspected, sanitized, and Ready for Pickup! Upload your Before-Pickup Condition Report below.
                        </div>
                      )}

                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '14px' }}>
                        {req.status === 'Pending' && (
                          <button
                            onClick={() => handleCancelRequest(req.id)}
                            className="btn btn-red btn-sm"
                          >
                            Cancel Request
                          </button>
                        )}
                        {(req.status === 'Ready' || req.status === 'Active') && !req.pickupReport && (
                          <button
                            onClick={() => setReportModal({ booking: req, mode: 'pickup' })}
                            className="btn btn-blue btn-sm"
                          >
                            Upload Before-Pickup Photos
                          </button>
                        )}
                        {req.status === 'Active' && (
                          <button
                            onClick={() => setReportModal({ booking: req, mode: 'return' })}
                            className="btn btn-green btn-sm"
                          >
                            Return Car & Capture Report
                          </button>
                        )}
                        {(req.pickupReport || req.returnReport) && (
                          <button
                            onClick={() => setReportModal({ booking: req, mode: 'view' })}
                            className="btn btn-outline btn-sm"
                          >
                            View Condition Reports
                          </button>
                        )}
                      </div>

                      {req.status === 'Active' && (
                        <div className="telematics-panel">
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              flexWrap: 'wrap',
                              gap: '8px'
                            }}
                          >
                            <strong style={{ fontSize: '14px' }}>
                              Live Telematics · {req.pickupCity}
                            </strong>
                            <button onClick={handleRefreshSignal} className="btn btn-outline btn-sm">
                              Refresh Telemetry
                            </button>
                          </div>

                          <div className="gauge-row">
                            <GaugeDial
                              value={speedValue}
                              max={140}
                              label="Speedometer"
                              unit="KM/H"
                              color="#0284c7"
                            />
                            <GaugeDial
                              value={linkedCar?.fuelLevel || 80}
                              max={100}
                              label={linkedCar?.fuel === 'Electric' ? 'Battery' : 'Fuel Level'}
                              unit="%"
                              color="#059669"
                            />
                            <GaugeDial
                              value={batteryValue}
                              max={100}
                              label="Aux Health"
                              unit="%"
                              color="#d97706"
                            />
                          </div>
                        </div>
                      )}

                      {req.status !== 'Rejected' && (
                        <div className="deposit-box">
                          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                            <strong style={{ fontSize: '13px' }}>
                              Deposit Refund Tracker: {formatRupees(req.depositAmount || 3000)}
                            </strong>
                            <span
                              className={
                                req.depositStatus === 'Refunded'
                                  ? 'badge badge-cleared'
                                  : req.deductionAmount > 0
                                  ? 'badge badge-deduction'
                                  : 'badge badge-processing'
                              }
                            >
                              {req.depositStatus || 'Held'}
                            </span>
                          </div>
                          <div style={{ fontSize: '13px', color: '#475569', marginTop: '6px' }}>
                            Deductions: <strong>{formatRupees(req.deductionAmount || 0)}</strong>
                            {req.deductionReason ? ' (' + req.deductionReason + ')' : ' (None)'} · Net Refundable:{' '}
                            <strong>{formatRupees(refundNet)}</strong> · Expected Refund:{' '}
                            <strong>{req.expectedRefundDate}</strong>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'estimator' && <TripEstimator cars={allCars} />}

        {activeTab === 'sos' && (
          <div>
            <h1 className="dashboard-heading">Emergency Roadside Assistance</h1>
            <p className="dashboard-subtext">
              24/7 breakdown help, towing dispatch, and replacement vehicle support.
            </p>

            <div className="minimal-grid-2">
              <div className="panel-box">
                <h3 style={{ margin: '0 0 12px 0' }}>Request Immediate Help</h3>
                <div className="alert-error" style={{ backgroundColor: '#fef2f2', marginBottom: '16px' }}>
                  24/7 Emergency Helpline: <strong>+91 1800-120-7788</strong> (Toll-Free)
                </div>

                <form onSubmit={handleSubmitSos}>
                  <div style={{ marginBottom: '12px' }}>
                    <label className="field-label">Select Trip</label>
                    <select
                      className="select-box"
                      value={sosBookingId}
                      onChange={(e) => setSosBookingId(e.target.value)}
                    >
                      <option value="">General Support / Any Trip</option>
                      {myBookings.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.carName} ({b.id})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div style={{ marginBottom: '12px' }}>
                    <label className="field-label">Assistance Required</label>
                    <select
                      className="select-box"
                      value={sosType}
                      onChange={(e) => setSosType(e.target.value)}
                    >
                      <option value="Towing Assistance">Towing Assistance</option>
                      <option value="Breakdown / Engine Issue">Breakdown / Engine Issue</option>
                      <option value="Flat Tyre / Battery Jumpstart">Flat Tyre / Battery Jumpstart</option>
                      <option value="Accident Support">Accident Support</option>
                      <option value="Request Replacement Car">Request Replacement Car</option>
                    </select>
                  </div>

                  <div style={{ marginBottom: '12px' }}>
                    <label className="field-label">Current Highway / City Location</label>
                    <input
                      type="text"
                      className="input-box"
                      placeholder="e.g. Yamuna Expressway KM 45"
                      value={sosLocation}
                      onChange={(e) => setSosLocation(e.target.value)}
                      required
                    />
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <label className="field-label">Issue Description</label>
                    <textarea
                      rows="2"
                      className="textarea-box"
                      placeholder="Describe the issue briefly..."
                      value={sosNotes}
                      onChange={(e) => setSosNotes(e.target.value)}
                    />
                  </div>

                  <button type="submit" className="btn btn-red" style={{ width: '100%' }}>
                    Send Emergency Request
                  </button>
                </form>
              </div>

              <div className="panel-box">
                <h3 style={{ margin: '0 0 14px 0' }}>My Emergency Tickets</h3>
                {mySos.length === 0 ? (
                  <p style={{ color: '#64748b', fontSize: '14px' }}>
                    No roadside requests submitted. Stay safe!
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {mySos.map((t) => (
                      <div key={t.id} className="deposit-box" style={{ marginTop: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong>{t.issueType}</strong>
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
                        </div>
                        <p style={{ margin: '6px 0 0 0', fontSize: '13px', color: '#475569' }}>
                          {t.carName} · Location: {t.location}
                        </p>
                        <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#64748b' }}>
                          {t.createdAt} {t.notes ? '· ' + t.notes : ''}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'rewards' && (
          <div>
            <h1 className="dashboard-heading">Loyalty & Referral Rewards</h1>
            <p className="dashboard-subtext">
              Earn ₹250 credits after every completed trip and share your code for bonus discounts.
            </p>

            <div className="loyalty-banner">
              <div>
                <span className="badge badge-available">{tierName} Tier Member</span>
                <h2 style={{ margin: '10px 0 4px 0', fontSize: '32px' }}>
                  {formatRupees(loyalty.credits)} Available Credits
                </h2>
                <p style={{ margin: 0, fontSize: '14px', color: '#475569' }}>
                  Redeem credits directly on your next booking checkout.
                </p>
              </div>

              <div>
                <span className="field-label">Your Referral Code</span>
                <div className="referral-code-box">
                  <span>{loyalty.referralCode}</span>
                  <button onClick={handleCopyCode} className="btn btn-blue btn-sm">
                    Copy
                  </button>
                </div>
              </div>
            </div>

            <div className="minimal-grid-2">
              <div className="panel-box">
                <h3 style={{ margin: '0 0 10px 0' }}>Claim a Friend&apos;s Referral Code</h3>
                <p style={{ margin: '0 0 14px 0', fontSize: '13px', color: '#64748b' }}>
                  Have a referral code from another CarSaathi member? Enter it below for +₹300 credits.
                </p>
                <form onSubmit={handleClaimReferral} style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    className="input-box"
                    placeholder="e.g. SAATHI-AMIT10"
                    value={referralInput}
                    onChange={(e) => setReferralInput(e.target.value)}
                  />
                  <button type="submit" className="btn btn-primary">
                    Claim
                  </button>
                </form>
              </div>

              <div className="panel-box">
                <h3 style={{ margin: '0 0 10px 0' }}>How Tier Benefits Work</h3>
                <ul className="clean-list" style={{ margin: 0 }}>
                  <li>Silver (0–1 trips): ₹200 welcome credit + standard support</li>
                  <li>Gold (2–4 trips): +₹250 per completed trip + priority pickup</li>
                  <li>Platinum (5+ trips): +₹250 per trip + free doorstep delivery</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <History bookings={myBookings} roleTitle="My Rental History" />
        )}

        {activeTab === 'profile' && (
          <div>
            <h1 className="dashboard-heading">My Profile</h1>
            <p className="dashboard-subtext">
              Keep your contact and driving license details updated.
            </p>

            <div className="panel-box" style={{ maxWidth: '640px' }}>
              <form onSubmit={handleSaveProfile} className="form-grid">
                <div>
                  <label className="field-label">Full Name</label>
                  <input
                    type="text"
                    className="input-box"
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="field-label">Email Address</label>
                  <input
                    type="email"
                    className="input-box"
                    value={profile.email}
                    disabled
                  />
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
                  <label className="field-label">Driving License Number</label>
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
                  <button type="submit" className="btn btn-primary">
                    Save Profile
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      {bookingCar && (
        <BookCarModal
          car={bookingCar}
          startDate={startDate}
          endDate={endDate}
          setStartDate={setStartDate}
          setEndDate={setEndDate}
          pickupCity={pickupCity}
          setPickupCity={setPickupCity}
          loyaltyCredits={loyalty.credits}
          onClose={() => setBookingCar(null)}
          onConfirm={handleBookingConfirm}
        />
      )}

      {showCompareModal && (
        <CompareModal
          cars={compareCars}
          onClose={() => setShowCompareModal(false)}
        />
      )}

      {verifiedCar && (
        <VerifiedCarModal
          car={verifiedCar}
          onClose={() => setVerifiedCar(null)}
        />
      )}

      {reportModal && (
        <ConditionReportModal
          booking={reportModal.booking}
          mode={reportModal.mode}
          onClose={() => setReportModal(null)}
          onSave={handleSaveConditionReport}
        />
      )}
    </div>
  );
}
