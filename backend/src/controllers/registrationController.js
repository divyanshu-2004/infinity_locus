const Registration = require('../models/Registration');
const Event = require('../models/Event');

exports.registerForEvent = async (req, res) => {
  try {
    const { eventId } = req.params;

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const existingRegistration = await Registration.findOne({
      event: eventId,
      user: req.user._id,
    });

    if (existingRegistration) {
      return res.status(400).json({ message: 'Already registered for this event' });
    }

    const approvedCount = await Registration.countDocuments({
      event: eventId,
      status: 'approved',
    });

    if (approvedCount >= event.maxAttendees) {
      return res.status(400).json({ message: 'Event is full' });
    }

    const registration = await Registration.create({
      event: eventId,
      user: req.user._id,
    });

    await registration.populate('user', 'name email');
    await registration.populate('event', 'title');

    global.wss.clients.forEach((client) => {
      if (client.readyState === 1) {
        client.send(JSON.stringify({
          type: 'NEW_REGISTRATION',
          eventId: eventId,
          registration: registration,
        }));
      }
    });

    res.status(201).json({
      status: 'success',
      registration,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getEventRegistrations = async (req, res) => {
  try {
    const { eventId } = req.params;

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (event.organizer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view registrations' });
    }

    const registrations = await Registration.find({ event: eventId })
      .populate('user', 'name email role')
      .sort('-registeredAt');

    res.status(200).json({
      status: 'success',
      results: registrations.length,
      registrations,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updateRegistrationStatus = async (req, res) => {
  try {
    const { registrationId } = req.params;
    const { status } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const registration = await Registration.findById(registrationId).populate('event');
    
    if (!registration) {
      return res.status(404).json({ message: 'Registration not found' });
    }

    if (registration.event.organizer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this registration' });
    }

    if (status === 'approved') {
      const approvedCount = await Registration.countDocuments({
        event: registration.event._id,
        status: 'approved',
      });

      if (approvedCount >= registration.event.maxAttendees) {
        return res.status(400).json({ message: 'Event is full' });
      }
    }

    registration.status = status;
    registration.updatedAt = Date.now();
    await registration.save();

    await registration.populate('user', 'name email');

    global.wss.clients.forEach((client) => {
      if (client.readyState === 1) {
        client.send(JSON.stringify({
          type: 'REGISTRATION_UPDATE',
          eventId: registration.event._id,
          registration: registration,
        }));
      }
    });

    res.status(200).json({
      status: 'success',
      registration,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getMyRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find({ user: req.user._id })
      .populate('event')
      .sort('-registeredAt');

    res.status(200).json({
      status: 'success',
      results: registrations.length,
      registrations,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
