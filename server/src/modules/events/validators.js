const { body } = require('express-validator');

const eventValidators = [
  body('eventName').trim().notEmpty().withMessage('Event name is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('speakerRequired')
    .optional()
    .isBoolean()
    .withMessage('Speaker required must be true or false'),
  body('speakerName')
    .if(body('speakerRequired').equals('true'))
    .trim()
    .notEmpty()
    .withMessage('Speaker name is required when speaker details are enabled'),
  body('speakerOrganization')
    .if(body('speakerRequired').equals('true'))
    .trim()
    .notEmpty()
    .withMessage('Speaker organization is required when speaker details are enabled'),
  body('speakerDesignation')
    .if(body('speakerRequired').equals('true'))
    .trim()
    .notEmpty()
    .withMessage('Speaker designation is required when speaker details are enabled'),
  body('hostRole')
    .trim()
    .isIn(['ADO', 'ADMIN', 'MENTOR'])
    .withMessage('Host role must be ADO, ADMIN, or MENTOR'),
  body('hostName')
    .if(body('hostRole').isIn(['ADMIN', 'MENTOR']))
    .trim()
    .notEmpty()
    .withMessage('Host name is required when host role is ADMIN or MENTOR'),
  body('audience')
    .trim()
    .isIn(['Student', 'All', 'Mentor', 'Admin'])
    .withMessage('Audience is invalid'),
  body('eventDate').trim().isISO8601().withMessage('Event date must be a valid date'),
  body('startTime')
    .trim()
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage('Start time must use HH:mm format'),
  body('duration')
    .trim()
    .isInt({ min: 15, max: 720 })
    .withMessage('Duration must be between 15 and 720 minutes'),
  body('accessMode')
    .trim()
    .isIn(['direct_join', 'registration_required'])
    .withMessage('Access mode must be direct_join or registration_required'),
  body('meetingLink')
    .optional({ values: 'falsy' })
    .isURL({ require_protocol: true })
    .withMessage('Meeting link must be a valid URL'),
  body('eventLink')
    .optional({ values: 'falsy' })
    .isURL({ require_protocol: true })
    .withMessage('Event link must be a valid URL'),
];

module.exports = { eventValidators };
