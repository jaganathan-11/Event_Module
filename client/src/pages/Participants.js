import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import { fetchEventById, fetchParticipants, buildParticipantsExportUrl } from '../services/events';
import { formatDateTime } from '../utils/formatters';

function Participants() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    Promise.all([fetchEventById(id), fetchParticipants(id)])
      .then(([eventResponse, participantsResponse]) => {
        if (!isMounted) return;
        setEvent(eventResponse);
        setParticipants(participantsResponse);
        setError('');
      })
      .catch((requestError) => {
        if (!isMounted) return;
        setError(requestError.response?.data?.error || 'Unable to load participants right now.');
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [id]);

  return (
    <div className="section-grid">
      <PageHeader
        eyebrow="Participant Registry"
        title={event ? `${event.eventName} participants` : 'Participants'}
        subtitle="Registration data is available only for registration-required events."
        action={
          <div className="d-flex gap-2">
            <Link to={`/admin/events/${id}`} className="btn btn-outline-secondary">Back to Event</Link>
            <a href={buildParticipantsExportUrl(id)} target="_blank" rel="noreferrer" className="btn btn-success">
              Export CSV
            </a>
          </div>
        }
      />

      <div className="dashboard-card">
        <div className="dashboard-card__body">
          {loading && <div className="soft-alert">Loading participants...</div>}
          {error && <div className="alert alert-warning mb-0">{error}</div>}

          {!loading && !error && participants.length === 0 && (
            <div className="soft-alert">No participants have registered for this event yet.</div>
          )}

          {!loading && !error && participants.length > 0 && (
            <div className="table-responsive">
              <table className="table table-modern align-middle mb-0">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Mobile Number</th>
                    <th>Source</th>
                    <th>Registered At</th>
                  </tr>
                </thead>
                <tbody>
                  {participants.map((participant) => (
                    <tr key={participant._id}>
                      <td className="fw-semibold">{participant.name}</td>
                      <td>{participant.email}</td>
                      <td>{participant.mobileNumber}</td>
                      <td className="text-capitalize">{participant.source}</td>
                      <td>{formatDateTime(participant.registeredAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Participants;
