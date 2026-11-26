require('dotenv').config();
const express = require('express');
const http = require('http');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const { Server } = require('socket.io');

const db = require('./config/db');
const { setupSocketIO } = require('./sockets/socketHandler');
const errorHandler = require('./middleware/errorHandler');

// Route imports
const authRoutes = require('./routes/auth');
const projectsRoutes = require('./routes/projects');
const freelancersRoutes = require('./routes/freelancers');
const clientsRoutes = require('./routes/clients');
const applicationsRoutes = require('./routes/applications');
const contractsRoutes = require('./routes/contracts');
const submissionsRoutes = require('./routes/submissions');
const paymentsRoutes = require('./routes/payments');
const messagesRoutes = require('./routes/messages');
const reviewsRoutes = require('./routes/reviews');
const notificationsRoutes = require('./routes/notifications');
const portfolioRoutes = require('./routes/portfolio');
const categoriesSkillsRoutes = require('./routes/categoriesSkills');
const adminRoutes = require('./routes/admin');
const aiRoutes = require('./routes/ai');

const app = express();
const server = http.createServer(app);

// Socket.io initialization with CORS
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Setup socket event listeners
setupSocketIO(io);

// Security & Middleware
app.use(helmet({
  crossOriginResourcePolicy: false // Allows serving static uploads across origins
}));
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static uploads directory
app.use('/uploads', express.static(path.resolve(__dirname, '../../uploads')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    appName: 'UniGigs API',
    version: '1.0.0',
    database: db.isUsingPg() ? 'PostgreSQL' : 'Embedded Relational Engine',
    timestamp: new Date().toISOString()
  });
});

// Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/freelancers', freelancersRoutes);
app.use('/api/clients', clientsRoutes);
app.use('/api/applications', applicationsRoutes);
app.use('/api/contracts', contractsRoutes);
app.use('/api/submissions', submissionsRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api', messagesRoutes); // Also mounts /api/conversations
app.use('/api/reviews', reviewsRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api', categoriesSkillsRoutes); // /api/categories & /api/skills
app.use('/api/admin', adminRoutes);
app.use('/api/ai', aiRoutes);

// Centralized error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function startServer() {
  await db.initDb();
  server.listen(PORT, () => {
    console.log(`=========================================`);
    console.log(`🚀 UniGigs Server running on port ${PORT}`);
    console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
    console.log(`=========================================`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = { app, server };
