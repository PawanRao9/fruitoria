import http from 'http';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { initSocket } from './sockets/socket.js';
import { seedIfEmpty } from './seed/seed.js';

async function start() {
  try {
    await connectDB();
    await seedIfEmpty();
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
