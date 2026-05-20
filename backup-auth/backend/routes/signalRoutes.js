import express from 'express';
import signalController from '../controllers/signalController.js';

const { createSignal } = signalController;

const router = express.Router();

router.post('/create-signal', createSignal);

export default router;