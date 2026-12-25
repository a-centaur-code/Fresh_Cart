import { io } from 'socket.io-client';

let socket = null;

export const connectSocket = (token) => {
  // Reconnect cleanly when the user logs in again or changes accounts.
  disconnectSocket();

  const options = {
    auth: { token },
    transports: ['websocket', 'polling'],
  };
  const socketUrl = import.meta.env.VITE_SOCKET_URL;

  // In development, an empty URL uses the current origin and Vite's /socket.io proxy.
  socket = socketUrl ? io(socketUrl, options) : io(options);
  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
};
