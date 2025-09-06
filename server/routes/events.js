const express = require('express');
const multer = require('multer');
const path = require('path');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const User = require('../models/User');
const Payment = require('../models/Payment');
const { sendTicketEmail } = require('../utils/emailService');
const router = express.Router();

// Multer configuration for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  },
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Create event with image upload
router.post('/', upload.single('image'), async (req, res) => {
  try {
    const eventData = {
      ...req.body,
      image: req.file ? `/uploads/${req.file.filename}` : ''
    };
    const event = new Event(eventData);
    await event.save();
    res.status(201).json(event);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get all public events
router.get('/', async (req, res) => {
  try {
    const events = await Event.find({ visibility: 'public' }).populate('organizerId', 'name email');
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get events by user (all visibility)
router.get('/user/:userId', async (req, res) => {
  try {
    const events = await Event.find({ organizerId: req.params.userId }).populate('organizerId', 'name email');
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get event by ID
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('organizerId', 'name email');
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }
    res.json(event);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update event
router.put('/:id', async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate('organizerId', 'name email');
    
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    res.json(event);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Register for event
router.post('/:id/register', async (req, res) => {
  try {
    const { numPeople, userId } = req.body;
    const event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    if (event.registeredCount + numPeople > event.capacity) {
      return res.status(400).json({ error: 'Not enough spots available' });
    }
    
    // Create registration record
    const registration = new Registration({
      userId,
      eventId: req.params.id,
      numPeople
    });
    await registration.save();
    
    // Create payment record
    const payment = new Payment({
      userId,
      eventId: req.params.id,
      amount: numPeople * (event.price || 0),
      quantity: numPeople,
      paymentMethod: 'card',
      transactionId: `TXN-${Date.now()}-${userId.slice(-4)}`,
      status: 'completed'
    });
    await payment.save();
    
    // Update event registered count
    event.registeredCount += numPeople;
    await event.save();
    
    // Get user email and send ticket
    const user = await User.findById(userId);
    if (user && user.email) {
      const ticketInfo = {
        quantity: numPeople,
        amount: (numPeople * (event.price || 0)).toFixed(2),
        ticketId: `TKT-${Date.now()}-${userId.slice(-4)}`
      };
      
      await sendTicketEmail(user.email, event, ticketInfo);
    }
    
    res.json({ message: 'Registration successful', event });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get user registrations
router.get('/registrations/:userId', async (req, res) => {
  try {
    const registrations = await Registration.find({ userId: req.params.userId })
      .populate('eventId')
      .sort({ registrationDate: -1 });
    
    const events = registrations.map(reg => ({
      ...reg.eventId.toObject(),
      numPeople: reg.numPeople,
      registrationDate: reg.registrationDate
    }));
    
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Cancel registration
router.put('/:id/cancel', async (req, res) => {
  try {
    const { userId, numPeople } = req.body;
    
    // Remove registration record
    const registration = await Registration.findOneAndDelete({
      userId,
      eventId: req.params.id
    });
    
    if (!registration) {
      return res.status(404).json({ error: 'Registration not found' });
    }
    
    // Update event capacity
    const event = await Event.findById(req.params.id);
    if (event) {
      event.registeredCount -= numPeople;
      await event.save();
    }
    
    res.json({ message: 'Registration cancelled successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete event
router.delete('/:id', async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;