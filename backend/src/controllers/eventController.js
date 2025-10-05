const Event = require('../models/Event');
const Registration = require('../models/Registration');

exports.getAllEvents = async (req, res) => {
  try {
    const events = await Event.find().populate('organizer', 'name email').sort('-createdAt');
    
    const eventsWithCount = await Promise.all(events.map(async (event) => {
      const approvedCount = await Registration.countDocuments({ 
        event: event._id, 
        status: 'approved' 
      });
      return {
        ...event.toObject(),
        approvedAttendees: approvedCount,
      };
    }));

    res.status(200).json({
      status: 'success',
      results: eventsWithCount.length,
      events: eventsWithCount,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('organizer', 'name email');
    
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const approvedCount = await Registration.countDocuments({ 
      event: event._id, 
      status: 'approved' 
    });

    const userRegistration = req.user ? await Registration.findOne({
      event: event._id,
      user: req.user._id,
    }) : null;

    res.status(200).json({
      status: 'success',
      event: {
        ...event.toObject(),
        approvedAttendees: approvedCount,
        userRegistration: userRegistration,
      },
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.createEvent = async (req, res) => {
  try {
    const eventData = {
      ...req.body,
      organizer: req.user._id,
    };

    const event = await Event.create(eventData);
    await event.populate('organizer', 'name email');

    res.status(201).json({
      status: 'success',
      event,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (event.organizer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this event' });
    }

    const updatedEvent = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('organizer', 'name email');

    res.status(200).json({
      status: 'success',
      event: updatedEvent,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (event.organizer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this event' });
    }

    await Registration.deleteMany({ event: req.params.id });
    await Event.findByIdAndDelete(req.params.id);

    res.status(204).json({
      status: 'success',
      data: null,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
