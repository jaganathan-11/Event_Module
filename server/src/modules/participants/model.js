const mongoose = require('mongoose');

const participantSchema = new mongoose.Schema(
  {
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    mobileNumber: { type: String, required: true, trim: true },
    normalizedEmail: { type: String, required: true, trim: true },
    normalizedMobile: { type: String, required: true, trim: true },
    registeredAt: { type: Date, default: Date.now },
    source: { type: String, enum: ['link', 'qr'], default: 'link' },
  },
  {
    timestamps: true,
  }
);

participantSchema.index({ eventId: 1, normalizedEmail: 1 }, { unique: true });
participantSchema.index({ eventId: 1, normalizedMobile: 1 }, { unique: true });

module.exports = mongoose.model('Participant', participantSchema);
