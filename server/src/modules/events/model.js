const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    eventName: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    speakerRequired: { type: Boolean, default: false },
    speakerName: { type: String, trim: true, default: null },
    speakerOrganization: { type: String, trim: true, default: null },
    speakerDesignation: { type: String, trim: true, default: null },
    hostRole: { type: String, enum: ['ADO', 'ADMIN', 'MENTOR'], required: true },
    hostName: { type: String, trim: true, default: null },
    audience: { type: String, enum: ['Student', 'All', 'Mentor', 'Admin'], required: true },
    eventDate: { type: Date, required: true },
    startTime: { type: String, required: true },
    duration: { type: Number, required: true, min: 15 },
    imageUrl: { type: String, default: null },
    accessMode: { type: String, enum: ['direct_join', 'registration_required'], required: true },
    meetingLink: { type: String, required: true, trim: true },
    publicSlug: { type: String, required: true, unique: true, index: true },
    registrationSlug: { type: String, unique: true, sparse: true, default: null },
    qrCodeData: { type: String, default: null },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Event', eventSchema);
