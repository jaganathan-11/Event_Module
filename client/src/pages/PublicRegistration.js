import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useLocation, useParams } from 'react-router-dom';
import {
  fetchJoinLink,
  fetchPublicEvent,
  fetchRegistrationStatus,
  registerForEvent,
} from '../services/publicEvents';
import { formatDate, getImageUrl } from '../utils/formatters';

const registrationSchema = yup.object({
  name: yup.string().trim().required('Name is required'),
  email: yup.string().trim().email('Enter a valid email').required('Email is required'),
  mobileNumber: yup
    .string()
    .trim()
    .matches(/^[0-9+\-\s()]{8,20}$/, 'Enter a valid mobile number')
    .required('Mobile number is required'),
});

function PublicRegistration() {
  const { slug } = useParams();
  const location = useLocation();
  const [event, setEvent] = useState(null);
  const [pageState, setPageState] = useState('loading');
  const [status, setStatus] = useState('loading');
  const [notice, setNotice] = useState('');
  const [joinLoading, setJoinLoading] = useState(false);
  const [joinError, setJoinError] = useState('');
  const [statusChecking, setStatusChecking] = useState(false);
  const source = useMemo(() => new URLSearchParams(location.search).get('source') || 'link', [location.search]);

  const {
    register,
    handleSubmit,
    reset,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(registrationSchema),
    defaultValues: {
      name: '',
      email: '',
      mobileNumber: '',
    },
  });

  const storageKey = `event-registration:${slug}`;

  const persistParticipant = useCallback((payload) => {
    window.localStorage.setItem(storageKey, JSON.stringify(payload));
  }, [storageKey]);

  const getPersistedParticipant = useCallback(() => {
    try {
      const value = window.localStorage.getItem(storageKey);
      return value ? JSON.parse(value) : null;
    } catch (_error) {
      return null;
    }
  }, [storageKey]);

  const hydrateParticipant = useCallback((participant) => {
    if (!participant) return;

    reset({
      name: participant.name || '',
      email: participant.email || '',
      mobileNumber: participant.mobileNumber || '',
    });
  }, [reset]);

  const resolveStatus = useCallback(async (email, contextMessage) => {
    if (!email) return;

    setStatusChecking(true);
    setJoinError('');

    try {
      const response = await fetchRegistrationStatus(slug, email);

      if (response.status === 'already_registered') {
        hydrateParticipant(response.participant);
        persistParticipant(response.participant);
        setStatus('already_registered');
        setNotice(contextMessage || 'Already Registered');
      } else if (response.status === 'direct_join') {
        setStatus('direct_join');
        setNotice('');
      } else {
        setStatus('not_registered');
        setNotice('Please complete registration to unlock Join Meeting.');
      }
    } catch (error) {
      setJoinError(error.response?.data?.error || 'Unable to verify registration status right now.');
    } finally {
      setStatusChecking(false);
    }
  }, [hydrateParticipant, persistParticipant, slug]);

  useEffect(() => {
    let isMounted = true;

    fetchPublicEvent(slug)
      .then(async (response) => {
        if (!isMounted) return;

        setEvent(response);
        setPageState('ready');

        if (response.accessMode === 'direct_join') {
          setStatus('direct_join');
          setNotice('This event allows direct access without registration.');
          return;
        }

        const storedParticipant = getPersistedParticipant();

        if (storedParticipant?.email) {
          hydrateParticipant(storedParticipant);
          await resolveStatus(storedParticipant.email, 'Already Registered');
        } else {
          setStatus('not_registered');
          setNotice('Register to unlock the Join Meeting action.');
        }
      })
      .catch((error) => {
        if (!isMounted) return;
        setPageState('error');
        setJoinError(error.response?.data?.error || 'Unable to load event details.');
      });

    return () => {
      isMounted = false;
    };
  }, [getPersistedParticipant, hydrateParticipant, resolveStatus, slug]);

  const onRegister = async (formValues) => {
    try {
      const response = await registerForEvent(slug, {
        ...formValues,
        source,
      });

      persistParticipant(formValues);
      setStatus(response.status);
      setNotice(response.message || 'Registration completed successfully.');
      setJoinError('');
    } catch (error) {
      setJoinError(error.response?.data?.error || 'Unable to complete registration right now.');
    }
  };

  const joinEvent = async () => {
    setJoinLoading(true);
    setJoinError('');

    try {
      const response = await fetchJoinLink(slug, getValues('email'));
      window.location.href = response.eventLink;
    } catch (error) {
      setJoinError(error.response?.data?.error || 'Unable to fetch the join link right now.');
    } finally {
      setJoinLoading(false);
    }
  };

  if (pageState === 'loading') {
    return (
      <div className="public-page d-flex align-items-center justify-content-center">
        <div className="soft-alert">Loading event details...</div>
      </div>
    );
  }

  if (pageState === 'error' || !event) {
    return (
      <div className="public-page d-flex align-items-center justify-content-center">
        <div className="alert alert-warning mb-0">{joinError || 'Event not found.'}</div>
      </div>
    );
  }

  return (
    <div className="public-page">
      <div className="container">
        <div className="row g-4">
          <div className="col-xl-7">
            <div className="public-hero mb-4">
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                <div>
                  <div className="page-eyebrow text-white opacity-75">
                    {event.accessMode === 'registration_required' ? 'Registration Required' : 'Direct Join'}
                  </div>
                  <h1 className="mb-3">{event.eventName}</h1>
                  <p className="mb-0 text-white-50">{event.description}</p>
                </div>
                <div className="status-badge bg-white text-dark">
                  {event.accessMode === 'registration_required' ? 'Pre-join registration enabled' : 'Join immediately'}
                </div>
              </div>
            </div>

            <div className="public-card p-4">
              {event.imageUrl && (
                <div className="mb-4">
                  <img src={getImageUrl(event.imageUrl)} alt={event.eventName} className="public-image" />
                </div>
              )}

              <div className="detail-grid">
                <div className="detail-item">
                  <div className="detail-item__label">Host Role</div>
                  <div className="detail-item__value">{event.hostRole}</div>
                </div>
                <div className="detail-item">
                  <div className="detail-item__label">Host Name</div>
                  <div className="detail-item__value">{event.hostName || '-'}</div>
                </div>
                <div className="detail-item">
                  <div className="detail-item__label">Audience</div>
                  <div className="detail-item__value">{event.audience}</div>
                </div>
                <div className="detail-item">
                  <div className="detail-item__label">Event Date</div>
                  <div className="detail-item__value">{formatDate(event.eventDate)}</div>
                </div>
                <div className="detail-item">
                  <div className="detail-item__label">Start Time</div>
                  <div className="detail-item__value">{event.startTime}</div>
                </div>
                <div className="detail-item">
                  <div className="detail-item__label">Duration</div>
                  <div className="detail-item__value">{event.duration} minutes</div>
                </div>
              </div>

              {event.speakerRequired && (
                <div className="mt-4 soft-alert">
                  <div className="fw-semibold mb-2">Speaker information</div>
                  <div>{event.speakerName}</div>
                  <div className="text-muted">{event.speakerOrganization}</div>
                  <div className="text-muted">{event.speakerDesignation}</div>
                </div>
              )}
            </div>
          </div>

          <div className="col-xl-5">
            <div className="public-card p-4">
              <div className="page-eyebrow">Participant Access</div>
              <h2 className="mt-2">Join event flow</h2>
              <p className="text-muted">
                {event.accessMode === 'registration_required'
                  ? 'Registration must be completed before the Join Meeting action is enabled.'
                  : 'This event is configured for direct join access.'}
              </p>

              {notice && (
                <div className={`soft-alert mb-3 ${status === 'already_registered' || status === 'registered' ? 'border-success' : ''}`}>
                  {notice}
                </div>
              )}

              {joinError && <div className="alert alert-warning">{joinError}</div>}

              {event.accessMode === 'registration_required' && status !== 'already_registered' && status !== 'registered' && (
                <form onSubmit={handleSubmit(onRegister)}>
                  <div className="mb-3">
                    <label className="form-label">Name</label>
                    <input className="form-control" {...register('name')} />
                    {errors.name && <div className="text-danger small mt-1">{errors.name.message}</div>}
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Email</label>
                    <input className="form-control" {...register('email')} />
                    {errors.email && <div className="text-danger small mt-1">{errors.email.message}</div>}
                  </div>
                  <div className="mb-4">
                    <label className="form-label">Mobile Number</label>
                    <input className="form-control" {...register('mobileNumber')} />
                    {errors.mobileNumber && <div className="text-danger small mt-1">{errors.mobileNumber.message}</div>}
                  </div>

                  <div className="d-flex flex-wrap gap-2">
                    <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                      {isSubmitting ? 'Registering...' : 'Register & Unlock Join'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => resolveStatus(getValues('email'), 'Checking existing registration status...')}
                      disabled={statusChecking}
                    >
                      {statusChecking ? 'Checking...' : 'Check Existing Registration'}
                    </button>
                  </div>
                </form>
              )}

              <button
                type="button"
                className="btn btn-success btn-lg w-100 mt-3"
                disabled={joinLoading || !['registered', 'already_registered', 'direct_join'].includes(status)}
                onClick={joinEvent}
              >
                {joinLoading ? 'Opening event...' : 'Join Meeting'}
              </button>

              {event.accessMode === 'registration_required' && !['registered', 'already_registered'].includes(status) && (
                <div className="text-muted small mt-3">
                  Join Meeting stays disabled until the participant record is confirmed.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PublicRegistration;
