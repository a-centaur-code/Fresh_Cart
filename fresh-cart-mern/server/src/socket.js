import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import User from './models/User.js';

let io = null;

export const initSocket = (httpServer) => {
  const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';

  io = new Server(httpServer, {
    cors: {
      origin: allowedOrigin,
      methods: ['GET', 'POST'],
    },
  });

  // Never trust a user ID sent by the browser. Verify the same JWT used by the API.
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Authentication required'));
      if (!process.env.JWT_SECRET) {
        return next(new Error('Server authentication is not configured'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      if (!decoded?.id) return next(new Error('Invalid socket token'));

      const userExists = await User.exists({ _id: decoded.id });
      if (!userExists) return next(new Error('User account not found'));

      socket.userId = String(decoded.id);
      next();
    } catch {
      next(new Error('Invalid or expired socket token'));
    }
  });

  io.on('connection', (socket) => {
    // Each authenticated user joins their private room and the catalog feed room.
    socket.join(`user:${socket.userId}`);
    socket.join('catalog');
  });

  return io;
};

export const emitToUser = (userId, event, payload) => {
  io?.to(`user:${userId}`).emit(event, payload);
};

export const emitCatalog = (event, payload) => {
  io?.to('catalog').emit(event, payload);
};
