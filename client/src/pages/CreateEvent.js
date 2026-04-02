import React, { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Link } from 'react-router-dom';
import CopyButton from '../components/CopyButton';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import { createEvent } from '../services/events';
import { fetchHosts } from '../services/meta';
import {
  ACCESS_MODE_OPTIONS,
  AUDIENCE_OPTIONS,
  DEFAULT_MEETING_LINK,
  DURATION_OPTIONS,
  HOST_ROLES,
  START_TIME_OPTIONS,
} from '../utils/options';

const schema = yup.object({
  eventName: yup.string().trim().required('Event name is required'),
  description: yup.string().trim().required('Description is required'),
  speakerRequired: yup.boolean().default(false),
  speakerName: yup.string().when('speakerRequired', {
    is: true,
    then: (fieldSchema) => fieldSchema.trim().required('Speaker name is required'),
  }),
  speakerOrganization: yup.string().when('speakerRequired', {
    is: true,
    then: (fieldSchema) => fieldSchema.trim().required('Speaker organization is required'),
  }),
  speakerDesignation: yup.string().when('speakerRequired', {
    is: true,
    then: (fieldSchema) => fieldSchema.trim().required('Speaker designation is required'),
  }),
  hostRole: yup.string().required('Host role is required'),
  hostName: yup.string().when('hostRole', {
    is: (value) => value === 'ADMIN' || value === 'MENTOR',
    then: (fieldSchema) => fieldSchema.required('Host name is required'),
  }),
  audience: yup.string().required('Audience is required'),
  eventDate: yup.string().required('Event date is required'),
  startTime: yup.string().required('Start time is required'),
  duration: yup.string().required('Duration is required'),
  accessMode: yup.string().required('Access mode is required'),
  meetingLink: yup.string().url('Meeting link must be valid').required('Meeting link is required'),
});

function CreateEvent() {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    resetField,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      eventName: '',
      description: '',
      speakerRequired: false,
      speakerName: '',
      speakerOrganization: '',
      speakerDesignation: '',
      hostRole: 'ADO',
      hostName: '',
      audience: 'Student',
      eventDate: '',
      startTime: '10:00',
      duration: '60',
      accessMode: 'registration_required',
      meetingLink: DEFAULT_MEETING_LINK,
    },
  });

  const speakerRequired = watch('speakerRequired');
  const hostRole = watch('hostRole');
  const accessMode = watch('accessMode');
  const [hosts, setHosts] = useState([]);
  const [hostLoading, setHostLoading] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [createdEvent, setCreatedEvent] = useState(null);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    let isMounted = true;

    if (hostRole !== 'ADMIN' && hostRole !== 'MENTOR') {
      setHosts([]);
      setHostLoading(false);
      setValue('hostName', '');
      return undefined;
    }

    setHostLoading(true);

    fetchHosts(hostRole)
      .then((response) => {
        if (!isMounted) return;
        setHosts(response);
      })
      .catch(() => {
        if (!isMounted) return;
        setHosts([]);
      })
      .finally(() => {
        if (isMounted) {
          setHostLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [hostRole, setValue]);

  const accessModeCards = useMemo(
    () =>
      ACCESS_MODE_OPTIONS.map((option) => (
        <div className="col-md-6" key={option.value}>
          <label className={`mode-option d-block ${accessMode === option.value ? 'active' : ''}`}>
            <input
              type="radio"
              value={option.value}
              {...register('accessMode')}
              className="form-check-input me-2"
            />
            <div className="mode-option__title d-inline">{option.label}</div>
            <p className="mode-option__desc">{option.description}</p>
          </label>
        </div>
      )),
    [accessMode, register]
  );

  const handleImageChange = (event) => {
    const file = event.target.files?.[0] || null;
    setImageFile(file);

    if (!file) {
      setImagePreview('');
      return;
    }

    setImagePreview(URL.createObjectURL(file));
  };

  const onSubmit = async (formValues) => {
    const payload = new FormData();

    Object.entries(formValues).forEach(([key, value]) => {
      payload.append(key, value);
    });

    if (!formValues.speakerRequired) {
      payload.set('speakerName', '');
      payload.set('speakerOrganization', '');
      payload.set('speakerDesignation', '');
    }

    if (hostRole !== 'ADMIN' && hostRole !== 'MENTOR') {
      payload.set('hostName', '');
    }

    if (imageFile) {
      payload.append('image', imageFile);
    }

    try {
      const response = await createEvent(payload);
      setCreatedEvent(response);
      setSubmitError('');
    } catch (error) {
      setSubmitError(error.response?.data?.error || 'Unable to create event right now.');
    }
  };

  return (
    <div className="section-grid">
      <PageHeader
        eyebrow="Create Event"
        title="Design event access around the right join flow"
        subtitle="Choose whether attendees join directly or must register first, then generate the correct public links automatically."
      />

      <div className="dashboard-card">
        <div className="dashboard-card__body">
          <form onSubmit={handleSubmit(onSubmit)} className="section-grid">
            <div className="form-section">
              <div className="form-section__title">Access mode</div>
              <div className="form-section__copy">
                Registration-required events generate a registration link and QR code. Direct-join events generate only a public access page and join button.
              </div>
              <div className="row g-3">{accessModeCards}</div>
            </div>

            <div className="row g-4">
              <div className="col-xl-8">
                <div className="section-grid">
                  <div className="form-section">
                    <div className="form-section__title">Event basics</div>
                    <div className="form-section__copy">Keep this payload clean and integration-friendly for the main system later.</div>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label">Event Name</label>
                        <input className="form-control" placeholder="Leadership Q&A Session" {...register('eventName')} />
                        {errors.eventName && <div className="text-danger small mt-1">{errors.eventName.message}</div>}
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Audience</label>
                        <select className="form-select" {...register('audience')}>
                          {AUDIENCE_OPTIONS.map((option) => (
                            <option value={option.value} key={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                        {errors.audience && <div className="text-danger small mt-1">{errors.audience.message}</div>}
                      </div>
                      <div className="col-12">
                        <label className="form-label">Description</label>
                        <textarea className="form-control" rows="4" placeholder="What is this event about?" {...register('description')} />
                        {errors.description && <div className="text-danger small mt-1">{errors.description.message}</div>}
                      </div>
                    </div>
                  </div>

                  <div className="form-section">
                    <div className="form-section__title">Speaker and host setup</div>
                    <div className="form-section__copy">Conditional fields mirror the later production rules.</div>

                    <div className="form-check form-switch mb-4">
                      <input className="form-check-input" type="checkbox" id="speakerRequired" {...register('speakerRequired')} />
                      <label className="form-check-label" htmlFor="speakerRequired">
                        Speaker details required
                      </label>
                    </div>

                    {speakerRequired && (
                      <div className="row g-3 mb-4">
                        <div className="col-md-4">
                          <label className="form-label">Speaker Name</label>
                          <input className="form-control" {...register('speakerName')} />
                          {errors.speakerName && <div className="text-danger small mt-1">{errors.speakerName.message}</div>}
                        </div>
                        <div className="col-md-4">
                          <label className="form-label">Organization</label>
                          <input className="form-control" {...register('speakerOrganization')} />
                          {errors.speakerOrganization && (
                            <div className="text-danger small mt-1">{errors.speakerOrganization.message}</div>
                          )}
                        </div>
                        <div className="col-md-4">
                          <label className="form-label">Designation / Role</label>
                          <input className="form-control" {...register('speakerDesignation')} />
                          {errors.speakerDesignation && (
                            <div className="text-danger small mt-1">{errors.speakerDesignation.message}</div>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label">Host Role</label>
                        <select
                          className="form-select"
                          {...register('hostRole', {
                            onChange: () => resetField('hostName'),
                          })}
                        >
                          {HOST_ROLES.map((option) => (
                            <option value={option.value} key={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                        {errors.hostRole && <div className="text-danger small mt-1">{errors.hostRole.message}</div>}
                      </div>

                      {(hostRole === 'ADMIN' || hostRole === 'MENTOR') && (
                        <div className="col-md-6">
                          <label className="form-label">Host Name</label>
                          <select className="form-select" {...register('hostName')} disabled={hostLoading}>
                            <option value="">{hostLoading ? 'Loading hosts...' : 'Select host name'}</option>
                            {hosts.map((host) => (
                              <option value={host.name} key={host.id}>
                                {host.name}
                              </option>
                            ))}
                          </select>
                          {errors.hostName && <div className="text-danger small mt-1">{errors.hostName.message}</div>}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-xl-4">
                <div className="section-grid">
                  <div className="form-section">
                    <div className="form-section__title">Schedule</div>
                    <div className="form-section__copy">Start time and duration are selectable for clean admin data entry.</div>
                    <div className="row g-3">
                      <div className="col-12">
                        <label className="form-label">Event Date</label>
                        <input type="date" className="form-control" {...register('eventDate')} />
                        {errors.eventDate && <div className="text-danger small mt-1">{errors.eventDate.message}</div>}
                      </div>
                      <div className="col-12">
                        <label className="form-label">Start Time</label>
                        <select className="form-select" {...register('startTime')}>
                          {START_TIME_OPTIONS.map((option) => (
                            <option value={option.value} key={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                        {errors.startTime && <div className="text-danger small mt-1">{errors.startTime.message}</div>}
                      </div>
                      <div className="col-12">
                        <label className="form-label">Duration</label>
                        <select className="form-select" {...register('duration')}>
                          {DURATION_OPTIONS.map((option) => (
                            <option value={option.value} key={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                        {errors.duration && <div className="text-danger small mt-1">{errors.duration.message}</div>}
                      </div>
                    </div>
                  </div>

                  <div className="form-section">
                    <div className="form-section__title">Banner and meeting destination</div>
                    <div className="form-section__copy">
                      The meeting link is required in both modes. The default demo link is prefilled and can be swapped later by the main system.
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Image Upload</label>
                      <input type="file" className="form-control" accept="image/*" onChange={handleImageChange} />
                    </div>
                    {imagePreview && (
                      <div className="mb-3">
                        <img src={imagePreview} alt="Event preview" className="img-fluid rounded-4 border" />
                      </div>
                    )}
                    <div>
                      <label className="form-label">External Meeting Link</label>
                      <input className="form-control" {...register('meetingLink')} />
                      {errors.meetingLink && <div className="text-danger small mt-1">{errors.meetingLink.message}</div>}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {submitError && <div className="alert alert-warning mb-0">{submitError}</div>}

            <div className="d-flex flex-wrap gap-3">
              <button type="submit" className="btn btn-primary px-4" disabled={isSubmitting}>
                {isSubmitting ? 'Creating Event...' : 'Create Event'}
              </button>
              <span className="text-muted align-self-center">
                Dynamic public links and QR codes will be generated after save.
              </span>
            </div>
          </form>
        </div>
      </div>

      {createdEvent && (
        <div className="section-grid">
          <div className="alert alert-success mb-0">
            Event created successfully. Your access links and QR code are ready below.
          </div>

          <div className="dashboard-card result-panel">
            <div className="dashboard-card__body">
              <div className="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-4">
                <div>
                  <StatusBadge value={createdEvent.accessMode} label={createdEvent.accessMode === 'registration_required' ? 'Registration Required' : 'Direct Join'} />
                  <h2 className="mt-3 mb-2">Event created successfully</h2>
                  <p className="text-muted mb-0">
                    The event links below were generated dynamically for this specific event.
                  </p>
                </div>
                <Link to={`/admin/events/${createdEvent._id}`} className="btn btn-outline-dark">
                  View Event Summary
                </Link>
              </div>

              <div className="row g-4">
                <div className="col-xl-7">
                  <div className="section-grid">
                    <div>
                      <div className="detail-item__label mb-2">Public access page</div>
                      <div className="result-link mb-2">{createdEvent.publicAccessUrl}</div>
                      <CopyButton text={createdEvent.publicAccessUrl} />
                    </div>

                    <div>
                      {createdEvent.accessMode === 'registration_required' && (
                        <>
                          <div className="detail-item__label mb-2">Registration link</div>
                          <div className="result-link mb-2">{createdEvent.registrationUrl}</div>
                          <CopyButton text={createdEvent.registrationUrl} />
                        </>
                      )}
                    </div>

                    <div>
                      <div className="detail-item__label mb-2">Meeting link</div>
                      <div className="result-link mb-2">{createdEvent.meetingLink}</div>
                      <CopyButton text={createdEvent.meetingLink} label="Copy Meeting Link" />
                    </div>
                  </div>
                </div>

                <div className="col-xl-5">
                  {createdEvent.qrCodeData ? (
                    <div className="text-center">
                      <div className="detail-item__label mb-2">QR code for registration page</div>
                      <img src={createdEvent.qrCodeData} alt="Registration QR" className="img-fluid" style={{ maxWidth: 260 }} />
                    </div>
                  ) : (
                    <div className="soft-alert h-100">
                      No QR code was created because this event is set to direct join mode.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CreateEvent;
