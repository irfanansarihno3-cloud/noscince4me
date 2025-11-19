// server.js - NoScience WBSSC Backend Server

// Step 1: Required libraries import karein
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// Step 2: Express app create karein
const app = express();

// Step 3: CORS enable karein - Frontend ko backend se baat karne dega
app.use(cors({
  origin: '*', // Sabhi websites ko allow karega
  credentials: true
}));

// Step 4: JSON data accept karne ke liye
app.use(express.json());

// Step 5: MongoDB Database se connect karein
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/noscience';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB Connected Successfully'))
.catch(err => console.log('❌ MongoDB Connection Error:', err));

// Step 6: Data Models - Database ke tables

// Student results store karne ka model
const Result = mongoose.model('Result', new mongoose.Schema({
  name: String,           // Student ka naam
  mobile: String,         // Mobile number
  district: String,       // District
  score: Number,          // Kitne marks
  total: Number,          // Total marks
  percentage: Number,     Percentage
  passed: Boolean,        // Pass/Fail
  testType: String,       // Test type
  testName: String,       // Test name
  timestamp: { type: Date, default: Date.now } // Auto time
}));

// Mock tests store karne ka model
const MockTest = mongoose.model('MockTest', new mongoose.Schema({
  name: String,
  description: String,
  questions: Array,
  timeLimit: Number,
  passingMarks: Number,
  accessCode: String,
  instructions: String,
  isActive: { type: Boolean, default: true }
}));

// Step 7: API Routes - Frontend in URLs ko use karega

// Health check - Backend running hai ki nahi check karne ke liye
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'NoScience WBSSC Backend is Running Perfectly',
    timestamp: new Date(),
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
  });
});

// Student registration ke liye API
app.post('/api/register', async (req, res) => {
  try {
    const { name, mobile, district, testType, testName } = req.body;
    
    console.log('📝 New Registration:', { name, mobile, district });
    
    res.json({ 
      success: true, 
      message: 'Student registration successful',
      data: { name, mobile, district, testType, testName }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Test result save karne ka API
app.post('/api/results', async (req, res) => {
  try {
    const result = new Result(req.body);
    await result.save();
    
    console.log('💾 Result Saved:', result.name, result.score);
    
    res.json({ 
      success: true, 
      message: 'Test result saved successfully',
      resultId: result._id 
    });
  } catch (error) {
    console.error('Result save error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Sab results get karne ka API (Admin ke liye)
app.get('/api/results', async (req, res) => {
  try {
    const results = await Result.find().sort({ timestamp: -1 });
    
    console.log('📊 Results fetched:', results.length);
    
    res.json(results);
  } catch (error) {
    console.error('Results fetch error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Naya mock test create karne ka API
app.post('/api/mock-tests', async (req, res) => {
  try {
    const test = new MockTest(req.body);
    await test.save();
    
    console.log('🆕 Mock Test Created:', test.name);
    
    res.json({ 
      success: true, 
      message: 'Mock test created successfully',
      test: test 
    });
  } catch (error) {
    console.error('Mock test error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Active mock tests get karne ka API
app.get('/api/mock-tests', async (req, res) => {
  try {
    const tests = await MockTest.find({ isActive: true });
    
    console.log('📋 Mock tests fetched:', tests.length);
    
    res.json(tests);
  } catch (error) {
    console.error('Mock tests error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Step 8: Server start karein
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log('🚀 NoScience Backend Server Started Successfully');
  console.log(`📍 Running on port: ${PORT}`);
  console.log(`🌐 Health Check: http://localhost:${PORT}/api/health`);
});