export function initSocket(io) {
  io.on('connection', (socket) => {
    // Client authentication and room joining
    socket.on('join', ({ userId, role }) => {
      if (userId) {
        socket.join(`user:${userId}`);
      }
      if (role) {
        socket.join(`role:${role}`);
      }
    });

    socket.on('disconnect', () => {
      // Clean disconnect
    });
  });

  return {
    notifyUser: (userId, event, payload) => {
      io.to(`user:${userId}`).emit(event, payload);
    },
    notifyRole: (role, event, payload) => {
      io.to(`role:${role}`).emit(event, payload);
    },
    broadcastAll: (event, payload) => {
      io.emit(event, payload);
    },
  };
}
