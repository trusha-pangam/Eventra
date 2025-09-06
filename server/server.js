require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/users', require('./routes/users'));
app.use('/api/events', require('./routes/events'));

app.get('/', (req, res) => {
  res.json({ message: 'Event Management API is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});