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

    // Direct Calling Events (Teams format)
    // 1. Call Initiate (Caller -> Recipient)
    socket.on('call:initiate', ({ callId, recipientId, caller, callType, chatId }) => {
      if (!recipientId) return;
      console.log(`[Call] Initiating ${callType} call ${callId} from ${caller?.name} (${currentUserId}) to user:${recipientId}`);
      io.to(`user:${recipientId}`).emit('call:incoming', {
        callId,
        caller,
        callType: callType || 'video',
        chatId
      });
    });

    // 2. Call Accept (Recipient -> Caller)
    socket.on('call:accept', ({ callId, to, recipient, acceptType }) => {
      if (!to) return;
      console.log(`[Call] Call ${callId} accepted by ${recipient?.name} for user:${to}`);
      io.to(`user:${to}`).emit('call:accepted', {
        callId,
        recipient,
        acceptType: acceptType || 'video'
      });
    });

    // 3. Call Reject / Decline (Recipient -> Caller)
    socket.on('call:reject', ({ callId, to, reason }) => {
      if (!to) return;
      console.log(`[Call] Call ${callId} rejected for user:${to}`);
      io.to(`user:${to}`).emit('call:rejected', {
        callId,
        reason: reason || 'declined'
      });
    });

    // 4. Call End / Cancel (Either party)
    socket.on('call:end', ({ callId, to, reason, duration }) => {
      if (!to) return;
      console.log(`[Call] Call ${callId} ended for user:${to}`);
      io.to(`user:${to}`).emit('call:ended', {
        callId,
        reason: reason || 'completed',
        duration
      });
    });

    // 5. WebRTC Signaling (Offer, Answer, ICE Candidates)
    socket.on('call:signal', ({ callId, to, signal }) => {
      if (!to) return;
      io.to(`user:${to}`).emit('call:signal', {
        callId,
        from: currentUserId,
        signal
      });
    });

    // 6. User Busy
    socket.on('call:busy', ({ callId, to }) => {
      if (!to) return;
      io.to(`user:${to}`).emit('call:busy', {
        callId
      });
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
