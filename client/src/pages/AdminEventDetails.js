import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import CopyButton from '../components/CopyButton';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import { fetchEventById } from '../services/events';
import { formatAccessMode, formatDate } from '../utils/formatters';

function DetailItem({ label, value }) {
  return (
    <div className="detail-item">
      <div className="detail-item__label">{label}</div>
      <div className="detail-item__value">{value || '-'}</div>
    </div>
  );
}

function AdminEventDetails() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    fetchEventById(id)
      .then((response) => {
        if (!isMounted) return;
        setEvent(response);
        setError('');
      })
      .catch((requestError) => {
        if (!isMounted) return;
        setError(requestError.response?.data?.error || 'Unable to load event details right now.');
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
        eyebrow="Event Overview"
        title={event?.eventName || 'Event Details'}
        subtitle="Review the generated links, QR code, scheduling information, and participation mode for this event."
        action={<Link to="/admin/events" className="btn btn-outline-secondary">Back to Event List</Link>}
      />

      {loading && <div className="soft-alert">Loading event details...</div>}
      {error && <div className="alert alert-warning mb-0">{error}</div>}

      {event && (
        <>
          <div className="dashboard-card">
            <div className="dashboard-card__body">
              <div className="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-4">
                <div>
                  <StatusBadge value={event.accessMode} label={formatAccessMode(event.accessMode)} />
                  <h2 className="mt-3 mb-2">{event.eventName}</h2>
                  <p className="text-muted mb-0">{event.description}</p>
                </div>
                <div className="d-flex flex-wrap gap-2">
                  <a href={event.preferredAccessUrl || event.publicAccessUrl} target="_blank" rel="noreferrer" className="btn btn-primary">
                    Open Public Page
                  </a>
                  <CopyButton text={event.preferredAccessUrl || event.registrationUrl || event.publicAccessUrl} />
                </div>
              </div>

              <div className="detail-grid">
                <DetailItem label="Host Role" value={event.hostRole} />
                <DetailItem label="Host Name" value={event.hostName} />
                <DetailItem label="Audience" value={event.audience} />
                <DetailItem label="Event Date" value={formatDate(event.eventDate)} />
                <DetailItem label="Start Time" value={event.startTime} />
                <DetailItem label="Duration" value={`${event.duration} minutes`} />
                <DetailItem label="Participant Count" value={String(event.participantCount)} />
                <DetailItem label="Meeting Link" value={event.meetingLink} />
              </div>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-xl-7">
              <div className="dashboard-card h-100">
                <div className="dashboard-card__header">
                  <div className="form-section__title">Access setup</div>
                  <div className="form-section__copy">
                    Dynamic public links are created per event and stay separate from the external meeting link.
                  </div>
                </div>
                <div className="dashboard-card__body">
                  <div className="mb-3">
                    <div className="detail-item__label mb-2">Public access page</div>
                    <div className="result-link">{event.publicAccessUrl || event.meetingLink}</div>
                  </div>

                  {event.accessMode === 'registration_required' ? (
                    <div className="mb-3">
                      <div className="detail-item__label mb-2">Registration link</div>
                      <div className="result-link">{event.registrationUrl}</div>
                    </div>
                  ) : (
                    <div className="soft-alert">
                      Direct join mode does not generate a registration page or QR code.
                    </div>
                  )}

                  <div>
                    <div className="detail-item__label mb-2">Meeting destination</div>
                    <div className="result-link">{event.meetingLink}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-xl-5">
              <div className="dashboard-card h-100">
                <div className="dashboard-card__header">
                  <div className="form-section__title">QR preview</div>
                  <div className="form-section__copy">
                    Only registration-required events generate QR codes that point to the registration page.
                  </div>
                </div>
                <div className="dashboard-card__body text-center">
                  {event.qrCodeData ? (
                    <img src={event.qrCodeData} alt="Registration QR Code" className="img-fluid" style={{ maxWidth: 260 }} />
                  ) : (
                    <div className="soft-alert">No QR code is generated for direct join events.</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default AdminEventDetails;
