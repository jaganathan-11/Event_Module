import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CopyButton from '../components/CopyButton';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import { buildParticipantsExportUrl, fetchEvents } from '../services/events';
import { formatAccessMode, formatDate } from '../utils/formatters';

function AdminEventList() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    fetchEvents()
      .then((response) => {
        if (!isMounted) return;
        setEvents(response);
        setError('');
      })
      .catch((requestError) => {
        if (!isMounted) return;
        setError(requestError.response?.data?.error || 'Unable to load events right now.');
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const stats = useMemo(() => {
    const registrationRequired = events.filter((event) => event.accessMode === 'registration_required').length;
    const directJoin = events.length - registrationRequired;
    const participants = events.reduce((total, event) => total + (event.participantCount || 0), 0);

    return { total: events.length, registrationRequired, directJoin, participants };
  }, [events]);

  return (
    <div className="section-grid">
      <PageHeader
        eyebrow="Event Operations"
        title="Event list and generated access links"
        subtitle="Track both direct-join and registration-required events from a single admin workspace."
        action={<Link to="/admin/create-event" className="btn btn-primary">Create New Event</Link>}
      />

      <div className="row g-4">
        <div className="col-md-6 col-xl-3">
          <div className="dashboard-stat">
            <div className="dashboard-stat__label">Total events</div>
            <div className="dashboard-stat__value">{stats.total}</div>
          </div>
        </div>
        <div className="col-md-6 col-xl-3">
          <div className="dashboard-stat">
            <div className="dashboard-stat__label">Registration required</div>
            <div className="dashboard-stat__value">{stats.registrationRequired}</div>
          </div>
        </div>
        <div className="col-md-6 col-xl-3">
          <div className="dashboard-stat">
            <div className="dashboard-stat__label">Direct join events</div>
            <div className="dashboard-stat__value">{stats.directJoin}</div>
          </div>
        </div>
        <div className="col-md-6 col-xl-3">
          <div className="dashboard-stat">
            <div className="dashboard-stat__label">Participants captured</div>
            <div className="dashboard-stat__value">{stats.participants}</div>
          </div>
        </div>
      </div>

      <div className="dashboard-card">
        <div className="dashboard-card__body">
          {loading && <div className="soft-alert mb-3">Loading events...</div>}
          {error && <div className="alert alert-warning">{error}</div>}

          {!loading && !error && events.length === 0 && (
            <div className="soft-alert">
              No events yet. Start by creating a direct-join or registration-required event.
            </div>
          )}

          {!loading && !error && events.length > 0 && (
            <div className="table-responsive">
              <table className="table table-modern align-middle mb-0">
                <thead>
                  <tr>
                    <th>Event</th>
                    <th>Mode</th>
                    <th>Date</th>
                    <th>Audience</th>
                    <th>Participants</th>
                    <th>Access Link</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((event) => {
                    const accessLink = event.preferredAccessUrl || event.registrationUrl || event.publicAccessUrl;

                    return (
                      <tr key={event._id}>
                        <td>
                          <div className="fw-semibold">{event.eventName}</div>
                          <div className="text-muted small">{event.description}</div>
                        </td>
                        <td>
                          <StatusBadge value={event.accessMode} label={formatAccessMode(event.accessMode)} />
                        </td>
                        <td>
                          <div className="fw-semibold">{formatDate(event.eventDate)}</div>
                          <div className="text-muted small">{event.startTime}</div>
                        </td>
                        <td>{event.audience}</td>
                        <td>{event.participantCount || 0}</td>
                        <td style={{ minWidth: 220 }}>
                          <div className="small text-break">{accessLink}</div>
                        </td>
                        <td>
                          <div className="d-flex flex-wrap gap-2">
                            <Link to={`/admin/events/${event._id}`} className="btn btn-sm btn-outline-secondary">
                              View
                            </Link>
                            <a href={accessLink} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-primary">
                              Open
                            </a>
                            <CopyButton text={accessLink} />
                            {event.accessMode === 'registration_required' && (
                              <>
                                <Link
                                  to={`/admin/events/${event._id}/participants`}
                                  className="btn btn-sm btn-outline-dark"
                                >
                                  Participants
                                </Link>
                                <a
                                  href={buildParticipantsExportUrl(event._id)}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="btn btn-sm btn-outline-success"
                                >
                                  Export CSV
                                </a>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminEventList;
