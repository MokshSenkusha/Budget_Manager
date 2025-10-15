// Main server file for Expense Tracker backend
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import Expense from './models/Expense.js';

// Load environment variables from .env file
dotenv.config();

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors()); // Enable CORS for frontend communication
app.use(express.json()); // Parse JSON request bodies

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch((err) => console.error('❌ MongoDB connection error:', err));

// ===== API ROUTES =====

// GET /expenses - Retrieve all expenses
app.get('/expenses', async (req, res) => {
  try {
    // Find all expenses and sort by creation date (newest first)
    const expenses = await Expense.find().sort({ createdAt: -1 });
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching expenses', error: error.message });
  }
});

// POST /expenses - Create a new expense
app.post('/expenses', async (req, res) => {
  try {
    const { amount, category, description } = req.body;

    // Validate required fields
    if (!amount || !category || !description) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Create new expense document
    const newExpense = new Expense({
      amount,
      category,
      description
    });

    // Save to database
    const savedExpense = await newExpense.save();
    res.status(201).json(savedExpense);
  } catch (error) {
    res.status(500).json({ message: 'Error creating expense', error: error.message });
  }
});

// PUT /expenses/:id - Update an existing expense
app.put('/expenses/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, category, description } = req.body;

    // Find expense by ID and update with new data
    const updatedExpense = await Expense.findByIdAndUpdate(
      id,
      { amount, category, description },
      { new: true, runValidators: true } // Return updated document and run validation
    );

    if (!updatedExpense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    res.json(updatedExpense);
  } catch (error) {
    res.status(500).json({ message: 'Error updating expense', error: error.message });
  }
});

// DELETE /expenses/:id - Delete an expense
app.delete('/expenses/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Find and delete expense by ID
    const deletedExpense = await Expense.findByIdAndDelete(id);

    if (!deletedExpense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    res.json({ message: 'Expense deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting expense', error: error.message });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
