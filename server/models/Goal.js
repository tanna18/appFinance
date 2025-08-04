// server/models/Goal.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const goalSchema = new Schema({
  goalName: { type: String, required: true },
  remainingAmount: { type: Number, required: true },
  collectedAmount: { type: Number, required: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true }
});

module.exports = mongoose.model('Goal', goalSchema);