// server/models/Balance.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const balanceSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  cash: {
    total: { type: Number, default: 0 },
    subcategories: [
      {
        name: { type: String, required: true },
        amount: { type: Number, required: true, default: 0 },
        currency: { type: String, default: 'USD' },
      },
    ],
  },
  creditCards: {
    total: { type: Number, default: 0 },
    subcategories: [
      {
        name: { type: String, required: true },
        amount: { type: Number, required: true, default: 0 },
        currency: { type: String, default: 'USD' },
      },
    ],
  },
  otherAssets: {
    total: { type: Number, default: 0 },
    subcategories: [
      {
        name: { type: String, required: true },
        amount: { type: Number, required: true, default: 0 },
        currency: { type: String, default: 'USD' },
      },
    ],
  },
});

module.exports = mongoose.model('Balance', balanceSchema);