'use client';

import { useState, useEffect } from 'react';
import { getSocket, scrambleMovie } from '@/lib/socket';
import { getRandomMovie } from '@/lib/firebase';
import { Room, Message } from '@/types/game';

interface GamePlayProps {
  room: Room;
  userName: string;
  roomCode: string;
}

export default function GamePlay({ room: initialRoom, userName, roomCode }: GamePlayProps) {
  const [room, setRoom] = useState<Room>(initialRoom);
  const [scrambledMovie, setScrambledMovie] = useState('');
  const [guess, setGuess] = useState('');
  const [timer, setTimer] = useState(60);
  const [hint, setHint] = useState('');
  const [notification, setNotification] = useState('');
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);

  const isMovieMaster = room.players[room.currentMovieMaster]?.name === userName;

  useEffect(() => {
    const socket = getSocket();

    socket.on('room-update', (updatedRoom: Room) => {
      setRoom(updatedRoom);
    });

    socket.on('new-movie', ({ scrambled, timer }) => {
      setScrambledMovie(scrambled);
      setTimer(timer);
      setHint('');
      setNotification('');
      setGuess('');
    });

    socket.on('timer-update', (newTimer: number) => {
      setTimer(newTimer);
    });

    socket.on('time-up', ({ movie }) => {
      setNotification(`⏰ Time's up! The movie was: ${movie}`);
    });

    socket.on('correct-guess', ({ player, movie, points }) => {
      setNotification(`🎉 ${player} guessed correctly! "${movie}" (+${points} points)`);
    });

    socket.on('next-turn', () => {
      setScrambledMovie('');
      setHint('');
      setNotification('');
    });

    socket.on('hint-revealed', (newHint: string) => {
      setHint(newHint);
    });

    socket.on('new-message', (msg: Message) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      socket.off('room-update');
      socket.off('new-movie');
      socket.off('timer-update');
      socket.off('time-up');
      socket.off('correct-guess');
      socket.off('next-turn');
      socket.off('hint-revealed');
      socket.off('new-message');
    };
  }, []);

  const selectMovie = async () => {
    const movie = await getRandomMovie(room.category);
    const scrambled = scrambleMovie(movie);
    getSocket().emit('select-movie', { roomCode, movie, scrambled });
  };

  const submitGuess = () => {
    if (guess.trim()) {
      getSocket().emit('guess-movie', { roomCode, guess });
    }
  };

  const useHint = () => {
    getSocket().emit('use-hint', { roomCode });
  };

  const sendMessage = () => {
    if (message.trim()) {
      getSocket().emit('send-message', { roomCode, userName, message });
      setMessage('');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-2xl p-6 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">🎬 Movie Guessing Game</h1>
              <p className="text-gray-600 mt-1">
                Current Movie Master: <span className="font-bold text-purple-600">
                  {room.players[room.currentMovieMaster]?.name}
                </span>
              </p>
            </div>
            <div className="text-center">
              <div className={`text-5xl font-bold ${timer <= 10 ? 'text-red-500 animate-pulse' : 'text-purple-600'}`}>
                {timer}s
              </div>
              <p className="text-sm text-gray-600">Time Left</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {/* Main Game Area */}
          <div className="col-span-2 space-y-4">
            {/* Movie Display */}
            {scrambledMovie && (
              <div className="bg-white rounded-2xl shadow-2xl p-8">
                <h2 className="text-xl font-bold text-gray-800 mb-4 text-center">
                  Guess the Movie:
                </h2>
                <div className="text-center">
                  <p className="text-4xl font-bold text-purple-600 tracking-widest mb-6">
                    {scrambledMovie}
                  </p>
                  {hint && (
                    <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-4 mb-4">
                      <p className="text-yellow-800 font-medium">💡 Hint: {hint}</p>
                    </div>
                  )}
                  {!isMovieMaster && (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={guess}
                        onChange={(e) => setGuess(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && submitGuess()}
                        placeholder="Type your guess..."
                        className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-lg"
                      />
                      <button
                        onClick={submitGuess}
                        className="px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg font-bold hover:from-purple-600 hover:to-blue-600 transition-all"
                      >
                        Guess
                      </button>
                      <button
                        onClick={useHint}
                        className="px-6 py-3 bg-yellow-500 text-white rounded-lg font-bold hover:bg-yellow-600 transition-all"
                      >
                        💡 Hint
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Movie Master Controls */}
            {isMovieMaster && !scrambledMovie && (
              <div className="bg-white rounded-2xl shadow-2xl p-8 text-center">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">
                  You are the Movie Master!
                </h2>
                <p className="text-gray-600 mb-6">Select a random movie from the database</p>
                <button
                  onClick={selectMovie}
                  className="px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg font-bold text-lg hover:from-green-600 hover:to-emerald-600 transition-all"
                >
                  🎲 Select Random Movie
                </button>
              </div>
            )}

            {/* Notification */}
            {notification && (
              <div className="bg-white rounded-2xl shadow-2xl p-6">
                <p className="text-center text-xl font-bold text-gray-800">{notification}</p>
              </div>
            )}

            {/* Leaderboard */}
            <div className="bg-white rounded-2xl shadow-2xl p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4">🏆 Leaderboard</h2>
              <div className="space-y-2">
                {[...room.players]
                  .sort((a, b) => b.score - a.score)
                  .map((player, idx) => (
                    <div
                      key={player.id}
                      className="flex items-center justify-between p-3 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl font-bold text-gray-400">#{idx + 1}</span>
                        <span className="font-semibold text-gray-800">{player.name}</span>
                      </div>
                      <span className="text-2xl font-bold text-purple-600">{player.score}</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {/* Chat */}
          <div className="bg-white rounded-2xl shadow-2xl p-6 flex flex-col h-[600px]">
            <h2 className="text-xl font-bold text-gray-800 mb-4">💬 Chat</h2>
            <div className="flex-1 overflow-y-auto mb-4 space-y-2">
              {messages.map((msg, idx) => (
                <div key={idx} className="p-2 bg-gray-50 rounded-lg">
                  <p className="text-xs font-semibold text-purple-600">{msg.userName}</p>
                  <p className="text-sm text-gray-800">{msg.message}</p>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Type a message..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-sm"
              />
              <button
                onClick={sendMessage}
                className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}