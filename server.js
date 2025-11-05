const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { Server } = require('socket.io');

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = 3000;

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error occurred handling', req.url, err);
      res.statusCode = 500;
      res.end('internal server error');
    }
  });

  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  const rooms = new Map();

  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('create-room', ({ roomCode, userName, category }) => {
      const room = {
        code: roomCode,
        host: socket.id,
        players: [{ id: socket.id, name: userName, score: 0 }],
        category,
        gameState: 'waiting',
        currentMovieMaster: 0,
        currentMovie: null,
        timer: 60,
        messages: []
      };
      rooms.set(roomCode, room);
      socket.join(roomCode);
      io.to(roomCode).emit('room-update', room);
      console.log('Room created:', roomCode);
    });

    socket.on('join-room', ({ roomCode, userName }) => {
      const room = rooms.get(roomCode);
      if (room && room.gameState === 'waiting') {
        const player = { id: socket.id, name: userName, score: 0 };
        room.players.push(player);
        socket.join(roomCode);
        io.to(roomCode).emit('room-update', room);
        console.log(`${userName} joined room:`, roomCode);
      } else {
        socket.emit('error', { message: 'Room not found or game already started' });
      }
    });

    socket.on('start-game', ({ roomCode }) => {
      const room = rooms.get(roomCode);
      if (room && room.host === socket.id) {
        room.gameState = 'playing';
        io.to(roomCode).emit('room-update', room);
        io.to(roomCode).emit('game-started');
      }
    });

    socket.on('select-movie', ({ roomCode, movie, scrambled }) => {
      const room = rooms.get(roomCode);
      if (room) {
        room.currentMovie = { original: movie, scrambled, hints: 0 };
        room.timer = 60;
        io.to(roomCode).emit('new-movie', { scrambled, timer: 60 });
        
        const interval = setInterval(() => {
          room.timer--;
          io.to(roomCode).emit('timer-update', room.timer);
          
          if (room.timer <= 0) {
            clearInterval(interval);
            io.to(roomCode).emit('time-up', { movie: room.currentMovie.original });
            setTimeout(() => {
              room.currentMovieMaster = (room.currentMovieMaster + 1) % room.players.length;
              io.to(roomCode).emit('room-update', room);
              io.to(roomCode).emit('next-turn');
            }, 3000);
          }
        }, 1000);
        
        room.timerInterval = interval;
      }
    });

    socket.on('guess-movie', ({ roomCode, guess }) => {
      const room = rooms.get(roomCode);
      if (room && room.currentMovie) {
        const isCorrect = guess.toLowerCase().trim() === room.currentMovie.original.toLowerCase().trim();
        
        if (isCorrect) {
          clearInterval(room.timerInterval);
          const player = room.players.find(p => p.id === socket.id);
          const points = room.currentMovie.hints > 0 ? 5 : 10;
          if (player) player.score += points;
          
          io.to(roomCode).emit('correct-guess', { 
            player: player.name, 
            movie: room.currentMovie.original,
            points 
          });
          
          setTimeout(() => {
            room.currentMovieMaster = (room.currentMovieMaster + 1) % room.players.length;
            room.currentMovie = null;
            io.to(roomCode).emit('room-update', room);
            io.to(roomCode).emit('next-turn');
          }, 3000);
        }
      }
    });

    socket.on('use-hint', ({ roomCode }) => {
      const room = rooms.get(roomCode);
      if (room && room.currentMovie) {
        room.currentMovie.hints++;
        const hint = generateHint(room.currentMovie.original, room.currentMovie.hints);
        io.to(roomCode).emit('hint-revealed', hint);
      }
    });

    socket.on('send-message', ({ roomCode, userName, message }) => {
      const room = rooms.get(roomCode);
      if (room) {
        const msg = { userName, message, timestamp: Date.now() };
        room.messages.push(msg);
        io.to(roomCode).emit('new-message', msg);
      }
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
      rooms.forEach((room, code) => {
        const playerIndex = room.players.findIndex(p => p.id === socket.id);
        if (playerIndex !== -1) {
          room.players.splice(playerIndex, 1);
          if (room.players.length === 0) {
            rooms.delete(code);
          } else {
            if (room.host === socket.id) {
              room.host = room.players[0].id;
            }
            io.to(code).emit('room-update', room);
          }
        }
      });
    });
  });

  function generateHint(movie, hintNumber) {
    if (hintNumber === 1) {
      return `First letter: ${movie[0]}`;
    } else if (hintNumber === 2) {
      return `Length: ${movie.length} characters`;
    } else {
      const revealed = Math.floor(movie.length * 0.3);
      return `Partial: ${movie.substring(0, revealed)}...`;
    }
  }

  httpServer
    .once('error', (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, () => {
      console.log(`> Ready on http://${hostname}:${port}`);
    });
});