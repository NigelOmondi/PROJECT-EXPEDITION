import Signal from '../models/signalModel.js';

const createSignal = async (req, res) => {
  try {
    const { entryPrice, stopLoss, takeProfits, schedulePost, scheduledDateTime, timeframe } = req.body;

    const newSignal = new Signal({
      entryPrice,
      stopLoss,
      takeProfits,
      schedulePost,
      scheduledDateTime: schedulePost ? scheduledDateTime : null,
      timeframe
    });

    const savedSignal = await newSignal.save();

    res.status(201).json(savedSignal);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export default { createSignal };