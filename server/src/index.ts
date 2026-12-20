import http from 'http';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { initSocket } from './sockets/socket.js';

async function start() {
  try {
    await connectDB();
    const app = createApp();
    const server = http.createServer(app);
    initSocket(server);

    server.listen(env.PORT, () => {
      console.log(`FRUITORA API running on http://localhost:${env.PORT}`);
      console.log(`Swagger docs available at http://localhost:${env.PORT}/api-docs`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
