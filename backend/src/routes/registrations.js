const express = require('express');
const {
  registerForEvent,
  getEventRegistrations,
  updateRegistrationStatus,
  getMyRegistrations,
} = require('../controllers/registrationController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/my-registrations', protect, getMyRegistrations);
router.post('/events/:eventId/register', protect, registerForEvent);
router.get('/events/:eventId', protect, authorize('organizer', 'admin'), getEventRegistrations);
router.patch('/:registrationId/status', protect, authorize('organizer', 'admin'), updateRegistrationStatus);

module.exports = router;
