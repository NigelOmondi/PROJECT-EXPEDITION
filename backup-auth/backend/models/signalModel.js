import mongoose from 'mongoose';
import connectDBs from '../db.js';

const { signalDB } = await connectDBs();

const signalSchema = new mongoose.Schema({
  entryPrice: {
    type: Number,
    required: true
  },
  stopLoss: {
    type: [Number],
    required: true
  },
  takeProfits: {
    type: [Number],
    required: true
  },
  schedulePost: {
    type: Boolean,
    required: true
  },
  scheduledDateTime: {
    type: Date,
    required: function() { return this.schedulePost; }
  },
  timeframe: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
},
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
    timestamps: true
});

const Signal = signalDB.model('Signal', signalSchema);

export default Signal;