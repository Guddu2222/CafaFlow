import http from 'http';
import app from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { initSocketServer } from './socket/socket.server.js';

const startServer = async () => {
  await connectDB();

  const server = http.createServer(app);
  initSocketServer(server);

  server.listen(env.PORT, () => {
    console.log(`🚀 CaféFlow Server & Socket.IO running in ${env.NODE_ENV} mode on port ${env.PORT}`);
    console.log(`🔗 API Base Endpoint: http://localhost:${env.PORT}/api/v1`);
  });
};

startServer();
