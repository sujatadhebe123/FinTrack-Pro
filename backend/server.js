require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

if (!process.env.MONGO_URI) {
  console.error('MONGO_URI is missing. Create backend/.env using .env.example.');
  process.exit(1);
}
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET is missing or too short. Set a random secret of at least 32 characters in backend/.env.');
  process.exit(1);
}

const app = express();
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:3000').split(',').map(x => x.trim());
app.use(cors({ origin: (origin, callback) => !origin || allowedOrigins.includes(origin) ? callback(null, true) : callback(new Error('Origin not allowed by CORS')), credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => res.json({ message: 'FinTrack API is running.' }));
app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'FinTrack API' }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/home', require('./routes/home'));
app.use('/api/expenses', require('./routes/expense'));
app.use('/api/budgets', require('./routes/budget'));
app.use('/api/goals', require('./routes/goals'));
app.use('/api/recurring', require('./routes/recurring'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/reports', require('./routes/reports'));
app.use((req, res) => res.status(404).json({ message: 'API endpoint not found.' }));
app.use((err, req, res, next) => { console.error(err); res.status(500).json({ message: 'Unexpected server error.' }); });

const PORT = process.env.PORT || 5000;
connectDB().then(() => app.listen(PORT, () => console.log(`FinTrack API running on port ${PORT}`))).catch(error => { console.error('Database startup failed:', error.message); process.exit(1); });
