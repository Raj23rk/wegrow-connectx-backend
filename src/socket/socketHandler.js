import { User } from '../models/User.js';

export const setupSocket = (io) => {
  // Store connected sockets: userId -> Set of socketIds
  const userSockets = new Map();

  io.on('connection', (socket) => {
    let currentUserId = null;

    // Authenticate / Register connection
    socket.on('auth:register', async ({ userId }) => {
      if (!userId) return;
      currentUserId = userId;
      socket.join(`user:${userId}`);

      if (!userSockets.has(userId)) {
        userSockets.set(userId, new Set());
      }
      userSockets.get(userId).add(socket.id);

      // Update user presence in DB
      try {
        await User.findByIdAndUpdate(userId, { status: 'available', lastActive: new Date() });
        io.emit('user:presence', { userId, status: 'available' });
      } catch (err) {
        console.error('Socket presence update error:', err.message);
      }
    });

    // Join channel room
    socket.on('channel:join', ({ channelId }) => {
      if (channelId) {
        socket.join(`channel:${channelId}`);
      }
    });

    // Leave channel room
    socket.on('channel:leave', ({ channelId }) => {
      if (channelId) {
        socket.leave(`channel:${channelId}`);
      }
    });

    // Join direct/group chat room
    socket.on('chat:join', ({ chatId }) => {
      if (chatId) {
        socket.join(`chat:${chatId}`);
      }
    });

    // Leave chat room
    socket.on('chat:leave', ({ chatId }) => {
      if (chatId) {
        socket.leave(`chat:${chatId}`);
      }
    });

    // Typing start
    socket.on('typing:start', ({ contextType, contextId, user }) => {
      const room = contextType === 'chat' ? `chat:${contextId}` : `channel:${contextId}`;
      socket.to(room).emit('typing:start', { contextType, contextId, user });
    });

    // Typing stop
    socket.on('typing:stop', ({ contextType, contextId, user }) => {
      const room = contextType === 'chat' ? `chat:${contextId}` : `channel:${contextId}`;
      socket.to(room).emit('typing:stop', { contextType, contextId, user });
    });

    // Custom status update
    socket.on('status:change', async ({ userId, status, statusMessage }) => {
      try {
        await User.findByIdAndUpdate(userId, { status, statusMessage, lastActive: new Date() });
        io.emit('user:presence', { userId, status, statusMessage });
      } catch (err) {
        console.error('Status change socket error:', err.message);
      }
    });

    // Disconnect
    socket.on('disconnect', async () => {
      if (currentUserId && userSockets.has(currentUserId)) {
        const sockets = userSockets.get(currentUserId);
        sockets.delete(socket.id);

        if (sockets.size === 0) {
          userSockets.delete(currentUserId);
          try {
            await User.findByIdAndUpdate(currentUserId, { status: 'offline', lastActive: new Date() });
            io.emit('user:presence', { userId: currentUserId, status: 'offline' });
          } catch (err) {
            console.error('Socket disconnect presence error:', err.message);
          }
        }
      }
    });
  });
};
