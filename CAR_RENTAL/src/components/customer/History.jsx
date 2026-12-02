import { useState } from 'react';
import { formatRupees, formatShortDate } from '../../utils/storage';

export default function History({ bookings, roleTitle }) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const list = bookings || [];

  const filteredBookings = list.filter((booking) => {
    const matchSearch =
      booking.carName.toLowerCase().includes(search.toLowerCase()) ||
      booking.id.toLowerCase().includes(search.toLowerCase()) ||
      (booking.customerName || '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = status === 'All' || booking.status === status;
    const matchFrom = !fromDate || booking.bookingDate >= fromDate;
    const matchTo = !toDate || booking.bookingDate <= toDate;
    return matchSearch && matchStatus && matchFrom && matchTo;
  });

  function getBadgeClass(itemStatus) {
    if (itemStatus === 'Completed') return 'badge badge-completed';
    if (itemStatus === 'Approved') return 'badge badge-approved';
    if (itemStatus === 'Pending') return 'badge badge-pending';
    return 'badge badge-rejected';
  }

  return (
    <div>
      <h1 className="dashboard-heading">{roleTitle || 'Rental History'}</h1>
      <p className="dashboard-subtext">
        Filter bookings by car name, reference ID, status, or date.
      </p>

      <div className="stat-grid">
        <div className="stat-card">
          <p className="stat-label">Total Records</p>
          <p className="stat-value">{list.length}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Completed Trips</p>
          <p className="stat-value" style={{ color: '#059669' }}>
            {list.filter((b) => b.status === 'Completed').length}
          </p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Pending / Active</p>
          <p className="stat-value" style={{ color: '#d97706' }}>
            {list.filter((b) => b.status === 'Pending' || b.status === 'Approved').length}
          </p>
        </div>
      </div>

      <div className="panel-box">
        <div className="filter-bar" style={{ marginBottom: '18px', boxShadow: 'none', padding: '0', border: 'none' }}>
          <div>
            <label className="field-label">Search Car or ID</label>
            <input
              type="text"
              className="input-box"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="e.g. Mercedes or BK-1001"
            />
          </div>

          <div>
            <label className="field-label">Status</label>
            <select
              className="select-box"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="All">All</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Completed">Completed</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          <div>
            <label className="field-label">From Date</label>
            <input
              type="date"
              className="input-box"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>

          <div>
            <label className="field-label">To Date</label>
            <input
              type="date"
              className="input-box"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Booking ID / Car</th>
                <th>Customer</th>
                <th>Booked On</th>
                <th>Rental Period</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.map((booking) => (
                <tr key={booking.id}>
                  <td>
                    <strong>{booking.carName}</strong>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>{booking.id}</div>
                  </td>
                  <td>{booking.customerName || 'Customer'}</td>
                  <td>{formatShortDate(booking.bookingDate)}</td>
                  <td>
                    {formatShortDate(booking.startDate)} – {formatShortDate(booking.endDate)}
                  </td>
                  <td>
                    <strong>{formatRupees(booking.amount)}</strong>
                  </td>
                  <td>
                    <span className={getBadgeClass(booking.status)}>{booking.status}</span>
                  </td>
                </tr>
              ))}
              {filteredBookings.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '28px', color: '#64748b' }}>
                    No bookings found yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
