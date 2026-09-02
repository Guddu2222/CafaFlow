import { Server as HttpServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { JWTPayload, UserRole } from '../types/index.js';
import { ServerToClientEvents, ClientToServerEvents } from './socket.types.js';
import { Order } from '../models/Order.js';

let io: SocketIOServer<ClientToServerEvents, ServerToClientEvents> | null = null;

export const initSocketServer = (httpServer: HttpServer) => {
  io = new SocketIOServer<ClientToServerEvents, ServerToClientEvents>(httpServer, {
    cors: {
      origin: env.CLIENT_URL,
      credentials: true,
      methods: ['GET', 'POST'],
    },
    transports: ['websocket', 'polling'],
  });

  // JWT Authentication Middleware
  io.use((socket: Socket, next) => {
    try {
      let token: string | undefined = socket.handshake.auth?.token;

      if (!token && socket.handshake.headers?.authorization) {
        const authHeader = socket.handshake.headers.authorization;
        if (authHeader.startsWith('Bearer ')) {
          token = authHeader.split(' ')[1];
        }
      }

      if (!token && socket.handshake.headers?.cookie) {
        const cookies = socket.handshake.headers.cookie.split('; ');
        const tokenCookie = cookies.find((c) => c.startsWith('token=') || c.startsWith('cafeflow_token='));
        if (tokenCookie) {
          token = tokenCookie.split('=')[1];
        }
      }

      if (token) {
        const decoded = jwt.verify(token, env.JWT_SECRET) as JWTPayload;
        socket.data.user = {
          id: decoded.userId,
          email: decoded.email,
          role: decoded.role,
        };
      }
      next();
    } catch (_err) {
      // Allow unauthenticated connection for public table views if needed, but flag socket.data.user as undefined
      next();
    }
  });

  io.on('connection', (socket: Socket) => {
    const user = socket.data.user;

    if (user?.id) {
      // Auto-join personal user room for targeted notifications
      socket.join(`user:${user.id}`);
      
      // Staff/Manager/Admin automatically join operational rooms
      if (['STAFF', 'MANAGER', 'ADMIN'].includes(user.role)) {
        socket.join('kitchen');
      }
      if (['MANAGER', 'ADMIN'].includes(user.role)) {
        socket.join('admin:orders');
      }
    }

    // Explicit room subscription with RBAC checks
    socket.on('join:room', async (room: string) => {
      if (room === 'kitchen') {
        if (user && ['STAFF', 'MANAGER', 'ADMIN'].includes(user.role)) {
          socket.join('kitchen');
        }
        return;
      }

      if (room === 'admin:orders') {
        if (user && ['MANAGER', 'ADMIN'].includes(user.role)) {
          socket.join('admin:orders');
        }
        return;
      }

      if (room.startsWith('order:')) {
        const orderId = room.split(':')[1];
        if (user && ['STAFF', 'MANAGER', 'ADMIN'].includes(user.role)) {
          socket.join(room);
          return;
        }

        if (user && orderId) {
          try {
            const order = await Order.findById(orderId).select('customerId');
            if (order && order.customerId.toString() === user.id) {
              socket.join(room);
            }
          } catch (_e) {
            // Ignore error
          }
        }
        return;
      }

      if (room.startsWith('table:')) {
        socket.join(room);
      }
    });

    socket.on('leave:room', (room: string) => {
      socket.leave(room);
    });
  });

  return io;
};

export const getIO = () => {
  return io;
};
