import cors from 'cors';
import express, { Application } from 'express';
import morgan from 'morgan';
import path from 'path';
import rootRouter from './routes';
import notFound from './middlewares/notFound';
import globalErrorHandler from './middlewares/globalErrorhandler';

const app: Application = express();

app.use(express.json());
app.use(morgan('dev'));

const allowedOrigins = (process.env.CLIENT_ORIGINS || 'http://localhost:5173,https://inventory-navy.vercel.app,http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins }));

// application routes
app.use('/api/v1', rootRouter);

if (process.env.NODE_ENV === 'production') {
  const webBuildPath = path.resolve(__dirname, '../../client/dist');
  app.use(express.static(webBuildPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(webBuildPath, 'index.html'));
  });
}

app.use(globalErrorHandler);

app.use(notFound);

export default app;
