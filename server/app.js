const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env'), override: true });
const express = require('express');
const compression = require('compression');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

// Init passport config
require('./config/passport');
const passport = require('passport');

const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const adminRoutes = require('./routes/adminRoutes');
const projectRoutes = require('./routes/projectRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

const app = express();
const isProd = process.env.NODE_ENV === 'production';

// Trust first proxy (Render, Vercel, Nginx, etc.) for express-rate-limit and secure cookies
app.set('trust proxy', 1);

app.use(compression());

// Security: Hide X-Powered-By
app.disable('x-powered-by');

// CORS trước Helmet — FE Vercel (*.vercel.app) gọi thẳng BE Render
const { isOriginAllowed } = require('./config/corsOrigins');
app.use(cors({
  origin(origin, callback) {
    if (!origin || isOriginAllowed(origin)) {
      return callback(null, origin || true);
    }
    console.warn('⚠️ CORS blocked origin:', origin);
    return callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'X-Requested-With'],
  exposedHeaders: ['Content-Type'],
  optionsSuccessStatus: 204,
  preflightContinue: false,
}));

// Security Headers with Helmet
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  crossOriginOpenerPolicy: false,
  contentSecurityPolicy: false,
  hidePoweredBy: true,
  xssFilter: true,
  noSniff: true,
  frameguard: { action: 'deny' },
}));

// General Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10000,
  skip: (req) => req.ip === '127.0.0.1' || req.ip === '::1' || req.ip === '::ffff:127.0.0.1',
  message: { success: false, message: 'Quá nhiều yêu cầu, vui lòng thử lại sau ít phút' },
});
app.use('/api/', limiter);

// Dedicated Strict Rate Limiter for Authentication (Anti Brute-Force)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // max 20 attempts
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.ip === '127.0.0.1' || req.ip === '::1' || req.ip === '::ffff:127.0.0.1',
  message: { success: false, message: 'Bạn đã thực hiện quá nhiều thao tác xác thực. Vui lòng thử lại sau 15 phút.' },
});
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/auth/admin-login', authLimiter);
app.use('/api/auth/change-password', authLimiter);
app.use('/api/auth/forgot-password', authLimiter);
app.use('/api/auth/reset-password', authLimiter);

// Google Firebase OAuth Rate Limiter (Google tự bảo vệ chống brute force nên giới hạn rộng rãi)
const oauthLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 150,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.ip === '127.0.0.1' || req.ip === '::1' || req.ip === '::ffff:127.0.0.1',
  message: { success: false, message: 'Thao tác đăng nhập Google quá thường xuyên. Vui lòng thử lại sau ít phút.' },
});
app.use('/api/auth/google-firebase', oauthLimiter);

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(passport.initialize());

// Secure Static Uploads - prevent MIME sniffing and script execution
app.use('/uploads', (req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', "default-src 'none'");
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  next();
}, express.static(path.join(__dirname, 'uploads'), {
  dotfiles: 'ignore',
  index: false,
  maxAge: '7d',
  etag: true,
}));

// Swagger — chỉ bật khi dev để giảm thời gian khởi động production
if (!isProd) {
  const swaggerOptions = {
    definition: {
      openapi: '3.0.0',
      info: { title: 'Task Manager API', version: '1.0.0', description: 'API tài liệu cho ứng dụng Quản lý Nhiệm vụ' },
      servers: [{ url: `http://localhost:${process.env.PORT || 3000}` }],
      components: {
        securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
      },
      security: [{ bearerAuth: [] }],
    },
    apis: ['./routes/*.js'],
  };
  const swaggerSpec = swaggerJsdoc(swaggerOptions);
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, { customSiteTitle: 'Task Manager API Docs' }));
}

// Routes
const adminCtrl = require('./controllers/adminController');
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/notifications', notificationRoutes);

// External Cron Job endpoint (cron-job.org gọi định kỳ để đánh thức Render và gửi nhắc việc)
app.all('/api/cron/scan-reminders', adminCtrl.cronScanReminders);
app.all('/api/cron/reminders', adminCtrl.cronScanReminders);

// Robots.txt
app.get('/robots.txt', (req, res) => {
  res.type('text/plain');
  res.send('User-agent: *\nDisallow: /api/\nDisallow: /uploads/\n');
});

// Health check
app.get('/api/health', (req, res) => res.json({ success: true, message: 'Server đang hoạt động', timestamp: new Date().toISOString() }));

// 404
app.use((req, res) => res.status(404).json({ success: false, message: 'Endpoint không tồn tại' }));

// Safe Global Error Handler (Prevents CWE-209 Information Leakage)
app.use((err, req, res, next) => {
  // Xử lý lỗi client gửi JSON sai cú pháp (400 Bad Request) - không ghi nhầm thành Internal Server Error
  if (err instanceof SyntaxError && (err.status === 400 || err.statusCode === 400) && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Dữ liệu gửi lên không đúng định dạng JSON hợp lệ.',
    });
  }

  const status = err.status || err.statusCode || (err.name === 'UnauthorizedError' ? 401 : 500);
  if (status >= 500) {
    console.error('❌ Internal Server Error:', err);
  } else {
    console.warn(`⚠️ Client Request Error [${status}]:`, err.message);
  }
  const message = status < 500 ? (err.message || 'Yêu cầu không hợp lệ') : 'Đã có lỗi xảy ra trên hệ thống. Vui lòng thử lại sau.';
  res.status(status).json({ success: false, message });
});

module.exports = app;
