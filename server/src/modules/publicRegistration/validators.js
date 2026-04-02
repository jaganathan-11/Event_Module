const { body, query } = require('express-validator');

const registerParticipantValidators = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').trim().isEmail().withMessage('A valid email is required'),
  body('mobileNumber')
    .trim()
    .matches(/^[0-9+\-\s()]{8,20}$/)
    .withMessage('A valid mobile number is required'),
  body('source').optional().isIn(['link', 'qr']).withMessage('Source must be link or qr'),
];

const registrationStatusValidators = [
  query('email').optional({ values: 'falsy' }).isEmail().withMessage('Email must be valid'),
];

const joinValidators = [
  query('email').optional({ values: 'falsy' }).isEmail().withMessage('Email must be valid'),
];

module.exports = {
  registerParticipantValidators,
  registrationStatusValidators,
  joinValidators,
};
