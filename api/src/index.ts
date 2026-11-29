import cors from 'cors';
import express from 'express';
import bookingsRouter from './routes/bookings';
import calendarRouter from './routes/calendar';
import healthRouter from './routes/health';
import venuesRouter from './routes/venues';

const app = express();

app.use(cors({ origin: process.env.WEB_ORIGIN ?? 'http://localhost:5173' }));
app.use(express.json());

app.use('/health', healthRouter);
app.use('/venues', venuesRouter);
app.use('/bookings', bookingsRouter);
app.use('/calendar', calendarRouter);

const port = Number(process.env.PORT ?? 4000);

app.listen(port, () => {
  console.log(`Hallbook API listening on port ${port}`);
});
