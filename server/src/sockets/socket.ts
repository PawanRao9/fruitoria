import { Server as HttpServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { env } from '../config/env.js';

let io: SocketIOServer | null = null;

export function initSocket(httpServer: HttpServer): SocketIOServer {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: [env.CLIENT_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'],
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    socket.on('join:order', (orderId: string) => {
      if (orderId) socket.join(`order:${orderId}`);
    });

    socket.on('join:user', (userId: string) => {
      if (userId) socket.join(`user:${userId}`);
    });
  });

  return io;
}

export function getIO(): SocketIOServer | null {
  return io;
}

export function emitOrderUpdate(orderId: string, userId: string, payload: unknown): void {
  if (!io) return;
  io.to(`order:${orderId}`).emit('order:updated', payload);
  io.to(`user:${userId}`).emit('order:updated', payload);
}
