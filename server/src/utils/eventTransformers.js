const { frontendUrl } = require('../config/env');

function buildEventLinks({ publicSlug, registrationSlug, accessMode, frontendUrl: appUrl = frontendUrl }) {
  const publicAccessUrl = publicSlug ? `${appUrl}/event/${publicSlug}` : null;

  return {
    publicAccessUrl,
    registrationUrl:
      accessMode === 'registration_required' && registrationSlug
        ? `${appUrl}/register/${registrationSlug}`
        : null,
  };
}

function buildAdminEventDto(event, extras = {}) {
  const meetingLink = event.meetingLink || event.eventLink || null;
  const qrCodeData = event.qrCodeData || event.qrCodeUrl || null;
  const links = buildEventLinks(event);
  const fallbackAccessUrl =
    event.accessMode === 'registration_required' ? links.registrationUrl : links.publicAccessUrl || meetingLink;

  return {
    _id: event._id,
    eventName: event.eventName,
    description: event.description,
    speakerRequired: event.speakerRequired,
    speakerName: event.speakerName,
    speakerOrganization: event.speakerOrganization,
    speakerDesignation: event.speakerDesignation,
    hostRole: event.hostRole,
    hostName: event.hostName,
    audience: event.audience,
    eventDate: event.eventDate,
    startTime: event.startTime,
    duration: event.duration,
    imageUrl: event.imageUrl,
    accessMode: event.accessMode,
    meetingLink,
    publicSlug: event.publicSlug,
    registrationSlug: event.registrationSlug,
    qrCodeData,
    publicAccessUrl: links.publicAccessUrl || meetingLink,
    registrationUrl: links.registrationUrl,
    preferredAccessUrl: fallbackAccessUrl,
    participantCount: extras.participantCount ?? 0,
    createdAt: event.createdAt,
    updatedAt: event.updatedAt,
  };
}

function buildPublicEventDto(event) {
  const links = buildEventLinks(event);
  const meetingLink = event.meetingLink || event.eventLink || null;

  return {
    _id: event._id,
    eventName: event.eventName,
    description: event.description,
    speakerRequired: event.speakerRequired,
    speakerName: event.speakerName,
    speakerOrganization: event.speakerOrganization,
    speakerDesignation: event.speakerDesignation,
    hostRole: event.hostRole,
    hostName: event.hostName,
    audience: event.audience,
    eventDate: event.eventDate,
    startTime: event.startTime,
    duration: event.duration,
    imageUrl: event.imageUrl,
    accessMode: event.accessMode,
    publicAccessUrl: links.publicAccessUrl || meetingLink,
    registrationUrl: links.registrationUrl,
  };
}

module.exports = {
  buildEventLinks,
  buildAdminEventDto,
  buildPublicEventDto,
};
