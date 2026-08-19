import app from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';

const startServer = async () => {
  await connectDB();

  app.listen(env.PORT, () => {
    console.log(`🚀 CaféFlow Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
    console.log(`🔗 API Base Endpoint: http://localhost:${env.PORT}/api/v1`);
  });
};

startServer();
