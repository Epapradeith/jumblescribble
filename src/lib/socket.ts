import { io, Socket } from 'socket.io-client';

let socket: Socket;

export const initSocket = () => {
  socket = io('http://localhost:3000', {
    transports: ['websocket']
  });
  return socket;
};

export const getSocket = () => socket;

export function scrambleMovie(movie: string): string {
  const arr = movie.split('');
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.join('');
}