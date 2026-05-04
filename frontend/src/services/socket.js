import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

let socket = null;

export const initSocket = () => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      autoConnect: true,
    });

    socket.on('connect', () => {
      console.log('🔌 Socket connected:', socket.id);
    });

    socket.on('disconnect', () => {
      console.log('🔌 Socket disconnected');
    });

    socket.on('connect_error', (err) => {
      console.error('Socket connection error:', err);
    });
  }
  return socket;
};

export const getSocket = () => {
  if (!socket) return initSocket();
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const joinAuction = (auctionId) => {
  const s = getSocket();
  s.emit('join_auction', auctionId);
};

export const leaveAuction = (auctionId) => {
  const s = getSocket();
  s.emit('leave_auction', auctionId);
};

export const joinUserRoom = (userId) => {
  const s = getSocket();
  s.emit('join_user', userId);
};

export const placeBidSocket = (data) => {
  const s = getSocket();
  s.emit('place_bid', data);
};

export default { initSocket, getSocket, disconnectSocket, joinAuction, leaveAuction, joinUserRoom, placeBidSocket };
