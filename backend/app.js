import 'dotenv/config'; // Must be first
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';

// Import middlewares
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import { isDbConnected } from './config/db_mysql2.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import diseaseRoutes from './routes/diseaseRoutes.js';
import hospitalRoutes from './routes/hospitalRoutes.js';
import locationRoutes from './routes/locationRoutes.js';
import symptomRoutes from './routes/symptomRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import bmiRoutes from './routes/bmiRoutes.js';
import emailRoutes from './routes/emailRoutes.js';

// Swagger and Logger
import { setupSwagger } from './config/swagger.js';
import logger from './utils/logger.js';


const app = express();

// Security HTTP headers
app.use(helmet());

// Rate limiting (General)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api', limiter);



// CORS
app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    process.env.FRONTEND_URL
  ].filter(Boolean),
  credentials: true,
}));

// Request Logger
app.use((req, res, next) => {
  if (process.env.NODE_ENV === 'development') {
    const bodyClone = { ...req.body };
    if (bodyClone.password) bodyClone.password = '[HIDDEN]';
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`, Object.keys(bodyClone).length ? bodyClone : '');
  }
  next();
});

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cookie parser
app.use(cookieParser());

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } }));
}

// Setup Swagger
setupSwagger(app);

// Static folder for uploads
const __dirname = path.resolve();
app.use('/uploads', express.static(path.join(__dirname, '/uploads')));


app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/symptoms', symptomRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/disease', diseaseRoutes);
app.use('/api/hospitals', hospitalRoutes);
app.use('/api/location', locationRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/bmi', bmiRoutes);
app.use('/api/email', emailRoutes);

// Add a health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({ 
    status: 'success', 
    message: 'API is running',
    dbConnected: isDbConnected
  });
});

// Log registered routes in development
if (process.env.NODE_ENV === 'development') {
  const pathFromRegexp = (regexp) => {
    if (!regexp || !regexp.source) return '';
    return regexp.source
      .replace('^', '')
      .replace('\\/?', '/')
      .replace('(?=\\/|$)', '')
      .replace('(?:\\/)?', '/')
      .replace(/\$$/, '')
      .replace(/\\/g, '')
      .replace(/\(\?:\^\)\?/g, '');
  };

  const printRoutes = (layers, prefix = '') => {
    layers.forEach((layer) => {
      if (layer.route) {
        const methods = Object.keys(layer.route.methods).map((method) => method.toUpperCase()).join(', ');
        console.log(`${methods} ${prefix}${layer.route.path}`);
      } else if (layer.name === 'router' && layer.handle?.stack) {
        const layerPath = pathFromRegexp(layer.regexp);
        printRoutes(layer.handle.stack, `${prefix}${layerPath}`);
      }
    });
  };

  console.log('Registered Express routes:');
  printRoutes(app.router?.stack || []);
}

// Error Handling Middlewares
app.use(notFound);
app.use(errorHandler);

export default app;
