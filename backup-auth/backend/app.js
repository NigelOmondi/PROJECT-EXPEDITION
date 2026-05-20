import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import globalErrorHandler from './controllers/errorController.js';
import userRouter from './routes/userRoutes.js';
import signalRouter from './routes/signalRoutes.js';
import AppError from './utils/appError.js';

const app = express();

app.use(cors({
    origin: ['http://localhost:5000', 'http://localhost:3000'],
    credentials: true
}));

app.use(cookieParser());

app.use(express.json({ limit: '20mb' }));

app.use(express.urlencoded({ extended: true }));

app.use('/api/v1/users', userRouter);
app.use('/api/v1/signals', signalRouter);

app.all('*', (req, res, next) => {
    next(new AppError(`Can't find ${req.originalUrl} on this server`, 404));
});

app.use(globalErrorHandler);

export default app;