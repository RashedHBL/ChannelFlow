import { useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'channelflow-staysync-data';

const initialData = {
  properties: [
    { id: 'prop-1', name: 'Harbor View Suites', city: 'Lisbon', manager: 'Ana Silva' },
    { id: 'prop-2', name: 'River House Inn', city: 'Porto', manager: 'Miguel Costa' },
  ],
  rooms: [
    { id: 'room-1', propertyId: 'prop-1', name: '101', type: 'Deluxe', rate: 180, status: 'Occupied' },
    { id: 'room-2', propertyId: 'prop-1', name: '205', type: 'Suite', rate: 280, status: 'Clean' },
    { id: 'room-3', propertyId: 'prop-2', name: 'A2', type: 'Standard', rate: 120, status: 'Dirty' },
  ],
  reservations: [
    {
      id: 'res-1',
      propertyId: 'prop-1',
      roomId: 'room-1',
      guestName: 'Nadia Rahman',
      checkIn: '2026-07-02',
      checkOut: '2026-07-05',
      bookingSource: 'Booking.com',
      paymentStatus: 'Paid',
      reservationStatus: 'Confirmed',
      notes: 'Late arrival requested.',
    },
    {
      id: 'res-2',
      propertyId: 'prop-2',
      roomId: 'room-3',
      guestName: 'Ben Carter',
      checkIn: '2026-07-04',
      checkOut: '2026-07-06',
      bookingSource: 'Direct',
      paymentStatus: 'Pending',
      reservationStatus: 'Pending',
      notes: 'Needs breakfast plan.',
    },
  ],
};

const createId = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 9)}`;

const emptyPropertyForm = { name: '', city: '', manager: '' };
const emptyRoomForm = { propertyId: '', name: '', type: '', rate: '', status: 'Clean' };
const emptyReservationForm = {
  propertyId: '',
  roomId: '',
  guestName: '',
  checkIn: '',
  checkOut: '',
  bookingSource: 'Direct',
  paymentStatus: 'Pending',
  reservationStatus: 'Pending',
  notes: '',
};

function App() {
  const [data, setData] = useState(() => {
    if (typeof window === 'undefined') return initialData;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : initialData;
    } catch {
      return initialData;
    }
  });

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const [propertyForm, setPropertyForm] = useState(emptyPropertyForm);
  const [editingPropertyId, setEditingPropertyId] = useState(null);

  const [roomForm, setRoomForm] = useState(emptyRoomForm);
  const [editingRoomId, setEditingRoomId] = useState(null);

  const [reservationForm, setReservationForm] = useState(emptyReservationForm);
  const [editingReservationId, setEditingReservationId] = useState(null);

  const stats = useMemo(() => {
    const checkedIn = data.reservations.filter((res) => res.reservationStatus === 'Checked In').length;
    const pendingPayments = data.reservations.filter((res) => res.paymentStatus === 'Pending').length;
    return {
      properties: data.properties.length,
      rooms: data.rooms.length,
      reservations: data.reservations.length,
      checkedIn,
      pendingPayments,
    };
  }, [data]);

  const roomOptions = useMemo(() => {
    if (!reservationForm.propertyId) return [];
    return data.rooms.filter((room) => room.propertyId === reservationForm.propertyId);
  }, [data.rooms, reservationForm.propertyId]);

  const handlePropertySubmit = (event) => {
    event.preventDefault();
    if (!propertyForm.name.trim()) return;

    if (editingPropertyId) {
      setData((prev) => ({
        ...prev,
        properties: prev.properties.map((property) =>
          property.id === editingPropertyId ? { ...property, ...propertyForm } : property,
        ),
      }));
    } else {
      setData((prev) => ({
        ...prev,
        properties: [{ id: createId('prop'), ...propertyForm }, ...prev.properties],
      }));
    }

    resetPropertyForm();
  };

  const resetPropertyForm = () => {
    setPropertyForm(emptyPropertyForm);
    setEditingPropertyId(null);
  };

  const startPropertyEdit = (property) => {
    setPropertyForm({ name: property.name, city: property.city, manager: property.manager });
    setEditingPropertyId(property.id);
  };

  const deleteProperty = (propertyId) => {
    setData((prev) => ({
      ...prev,
      properties: prev.properties.filter((property) => property.id !== propertyId),
      rooms: prev.rooms.filter((room) => room.propertyId !== propertyId),
      reservations: prev.reservations.filter((reservation) => reservation.propertyId !== propertyId),
    }));
  };

  const handleRoomSubmit = (event) => {
    event.preventDefault();
    if (!roomForm.propertyId || !roomForm.name.trim()) return;

    if (editingRoomId) {
      setData((prev) => ({
        ...prev,
        rooms: prev.rooms.map((room) => (room.id === editingRoomId ? { ...room, ...roomForm, rate: Number(roomForm.rate) } : room)),
      }));
    } else {
      setData((prev) => ({
        ...prev,
        rooms: [{ id: createId('room'), ...roomForm, rate: Number(roomForm.rate) }, ...prev.rooms],
      }));
    }

    resetRoomForm();
  };

  const resetRoomForm = () => {
    setRoomForm(emptyRoomForm);
    setEditingRoomId(null);
  };

  const startRoomEdit = (room) => {
    setRoomForm({ propertyId: room.propertyId, name: room.name, type: room.type, rate: room.rate, status: room.status });
    setEditingRoomId(room.id);
  };

  const deleteRoom = (roomId) => {
    setData((prev) => ({
      ...prev,
      rooms: prev.rooms.filter((room) => room.id !== roomId),
      reservations: prev.reservations.filter((reservation) => reservation.roomId !== roomId),
    }));
  };

  const handleReservationSubmit = (event) => {
    event.preventDefault();
    if (!reservationForm.propertyId || !reservationForm.roomId || !reservationForm.guestName.trim()) return;

    if (editingReservationId) {
      setData((prev) => ({
        ...prev,
        reservations: prev.reservations.map((reservation) =>
          reservation.id === editingReservationId ? { ...reservation, ...reservationForm } : reservation,
        ),
      }));
    } else {
      setData((prev) => ({
        ...prev,
        reservations: [{ id: createId('res'), ...reservationForm }, ...prev.reservations],
      }));
    }

    resetReservationForm();
  };

  const resetReservationForm = () => {
    setReservationForm(emptyReservationForm);
    setEditingReservationId(null);
  };

  const startReservationEdit = (reservation) => {
    setReservationForm({ ...reservation });
    setEditingReservationId(reservation.id);
  };

  const deleteReservation = (reservationId) => {
    setData((prev) => ({
      ...prev,
      reservations: prev.reservations.filter((reservation) => reservation.id !== reservationId),
    }));
  };

  const propertyNameMap = useMemo(() => Object.fromEntries(data.properties.map((property) => [property.id, property.name])), [data.properties]);
  const roomNameMap = useMemo(() => Object.fromEntries(data.rooms.map((room) => [room.id, room.name])), [data.rooms]);

  return (
    <div className="app-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">Mini Channel Manager</p>
          <h1>ChannelFlow</h1>
          <p className="hero-copy">A simple hospitality workspace for managing properties, rooms, and reservations in one place.</p>
        </div>
        <div className="hero-badge">Local storage only</div>
      </header>

      <section className="stats-grid">
        <article className="stat-card">
          <strong>{stats.properties}</strong>
          <span>Properties</span>
        </article>
        <article className="stat-card">
          <strong>{stats.rooms}</strong>
          <span>Rooms</span>
        </article>
        <article className="stat-card">
          <strong>{stats.reservations}</strong>
          <span>Reservations</span>
        </article>
        <article className="stat-card">
          <strong>{stats.checkedIn}</strong>
          <span>Checked in</span>
        </article>
        <article className="stat-card">
          <strong>{stats.pendingPayments}</strong>
          <span>Pending payments</span>
        </article>
      </section>

      <main className="content-grid">
        <section className="panel">
          <div className="panel-header">
            <h2>Properties</h2>
            <p>Add and manage your properties.</p>
          </div>

          <form onSubmit={handlePropertySubmit} className="form-card">
            <label>
              Property name
              <input value={propertyForm.name} onChange={(event) => setPropertyForm({ ...propertyForm, name: event.target.value })} placeholder="Oceanview Retreat" />
            </label>
            <label>
              City
              <input value={propertyForm.city} onChange={(event) => setPropertyForm({ ...propertyForm, city: event.target.value })} placeholder="Barcelona" />
            </label>
            <label>
              Manager
              <input value={propertyForm.manager} onChange={(event) => setPropertyForm({ ...propertyForm, manager: event.target.value })} placeholder="Lina Lopez" />
            </label>
            <div className="button-row">
              <button type="submit">{editingPropertyId ? 'Save property' : 'Add property'}</button>
              {editingPropertyId ? <button type="button" className="secondary" onClick={resetPropertyForm}>Cancel</button> : null}
            </div>
          </form>

          <div className="list-stack">
            {data.properties.map((property) => (
              <article key={property.id} className="list-card">
                <div>
                  <h3>{property.name}</h3>
                  <p>{property.city}</p>
                  <p>Manager: {property.manager}</p>
                </div>
                <div className="card-actions">
                  <button type="button" className="secondary" onClick={() => startPropertyEdit(property)}>Edit</button>
                  <button type="button" className="danger" onClick={() => deleteProperty(property.id)}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2>Rooms</h2>
            <p>Track room inventory and availability.</p>
          </div>

          <form onSubmit={handleRoomSubmit} className="form-card">
            <label>
              Property
              <select value={roomForm.propertyId} onChange={(event) => setRoomForm({ ...roomForm, propertyId: event.target.value })}>
                <option value="">Select a property</option>
                {data.properties.map((property) => (
                  <option key={property.id} value={property.id}>{property.name}</option>
                ))}
              </select>
            </label>
            <label>
              Room name
              <input value={roomForm.name} onChange={(event) => setRoomForm({ ...roomForm, name: event.target.value })} placeholder="101" />
            </label>
            <label>
              Room type
              <input value={roomForm.type} onChange={(event) => setRoomForm({ ...roomForm, type: event.target.value })} placeholder="Deluxe" />
            </label>
            <label>
              Rate
              <input type="number" value={roomForm.rate} onChange={(event) => setRoomForm({ ...roomForm, rate: event.target.value })} placeholder="180" />
            </label>
            <label>
              Status
              <select value={roomForm.status} onChange={(event) => setRoomForm({ ...roomForm, status: event.target.value })}>
                <option value="Clean">Clean</option>
                <option value="Dirty">Dirty</option>
                <option value="Occupied">Occupied</option>
                <option value="Out of Order">Out of Order</option>
              </select>
            </label>
            <div className="button-row">
              <button type="submit">{editingRoomId ? 'Save room' : 'Add room'}</button>
              {editingRoomId ? <button type="button" className="secondary" onClick={resetRoomForm}>Cancel</button> : null}
            </div>
          </form>

          <div className="list-stack">
            {data.rooms.map((room) => (
              <article key={room.id} className="list-card">
                <div>
                  <h3>{room.name} · {propertyNameMap[room.propertyId] || 'Unknown property'}</h3>
                  <p>{room.type} · {room.status}</p>
                  <p>Rate: ${room.rate}</p>
                </div>
                <div className="card-actions">
                  <button type="button" className="secondary" onClick={() => startRoomEdit(room)}>Edit</button>
                  <button type="button" className="danger" onClick={() => deleteRoom(room.id)}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="panel panel-wide">
          <div className="panel-header">
            <h2>Reservations</h2>
            <p>Track bookings, channels, payments, and notes.</p>
          </div>

          <form onSubmit={handleReservationSubmit} className="form-card wide-form">
            <label>
              Property
              <select value={reservationForm.propertyId} onChange={(event) => setReservationForm({ ...reservationForm, propertyId: event.target.value, roomId: '' })}>
                <option value="">Select a property</option>
                {data.properties.map((property) => (
                  <option key={property.id} value={property.id}>{property.name}</option>
                ))}
              </select>
            </label>
            <label>
              Room
              <select value={reservationForm.roomId} onChange={(event) => setReservationForm({ ...reservationForm, roomId: event.target.value })}>
                <option value="">Select a room</option>
                {roomOptions.map((room) => (
                  <option key={room.id} value={room.id}>{room.name}</option>
                ))}
              </select>
            </label>
            <label>
              Guest name
              <input value={reservationForm.guestName} onChange={(event) => setReservationForm({ ...reservationForm, guestName: event.target.value })} placeholder="Guest name" />
            </label>
            <label>
              Check-in
              <input type="date" value={reservationForm.checkIn} onChange={(event) => setReservationForm({ ...reservationForm, checkIn: event.target.value })} />
            </label>
            <label>
              Check-out
              <input type="date" value={reservationForm.checkOut} onChange={(event) => setReservationForm({ ...reservationForm, checkOut: event.target.value })} />
            </label>
            <label>
              Booking source
              <select value={reservationForm.bookingSource} onChange={(event) => setReservationForm({ ...reservationForm, bookingSource: event.target.value })}>
                <option value="Direct">Direct</option>
                <option value="Booking.com">Booking.com</option>
                <option value="Airbnb">Airbnb</option>
                <option value="Expedia">Expedia</option>
                <option value="Walk-in">Walk-in</option>
              </select>
            </label>
            <label>
              Payment status
              <select value={reservationForm.paymentStatus} onChange={(event) => setReservationForm({ ...reservationForm, paymentStatus: event.target.value })}>
                <option value="Pending">Pending</option>
                <option value="Partially Paid">Partially Paid</option>
                <option value="Paid">Paid</option>
                <option value="Refunded">Refunded</option>
              </select>
            </label>
            <label>
              Reservation status
              <select value={reservationForm.reservationStatus} onChange={(event) => setReservationForm({ ...reservationForm, reservationStatus: event.target.value })}>
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Checked In">Checked In</option>
                <option value="Checked Out">Checked Out</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </label>
            <label className="full-span">
              Internal notes
              <textarea value={reservationForm.notes} onChange={(event) => setReservationForm({ ...reservationForm, notes: event.target.value })} rows="3" placeholder="Add notes for the team" />
            </label>
            <div className="button-row full-span">
              <button type="submit">{editingReservationId ? 'Save reservation' : 'Add reservation'}</button>
              {editingReservationId ? <button type="button" className="secondary" onClick={resetReservationForm}>Cancel</button> : null}
            </div>
          </form>

          <div className="list-stack">
            {data.reservations.map((reservation) => (
              <article key={reservation.id} className="list-card reservation-card">
                <div>
                  <h3>{reservation.guestName}</h3>
                  <p>{propertyNameMap[reservation.propertyId] || 'Unknown property'} · {roomNameMap[reservation.roomId] || 'Unknown room'}</p>
                  <p>{reservation.checkIn} → {reservation.checkOut}</p>
                  <p>Channel: {reservation.bookingSource} · Payment: {reservation.paymentStatus}</p>
                  <p>Status: {reservation.reservationStatus}</p>
                  <p className="notes">{reservation.notes || 'No notes added yet.'}</p>
                </div>
                <div className="card-actions">
                  <button type="button" className="secondary" onClick={() => startReservationEdit(reservation)}>Edit</button>
                  <button type="button" className="danger" onClick={() => deleteReservation(reservation.id)}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
