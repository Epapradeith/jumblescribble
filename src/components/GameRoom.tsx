'use client';

import { useState, useEffect } from 'react';
import { getSocket } from '@/lib/socket';
import { Room, Message } from '@/types/game';
import GamePlay from './GamePlay';

interface GameRoomProps {
  roomCode: string;
  userName: string;
  isHost: boolean;
}

export default function GameRoom({ roomCode, userName, isHost }: GameRoomProps) {
  const [room, setRoom] = useState<Room | null>(null);
  const [gameStarted, setGameStarted] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    const socket = getSocket();

    socket.on('room-update', (updatedRoom: Room) => {
      setRoom(updatedRoom);
    });

    socket.on('game-started', () => {
      setGameStarted(true);
    });

    socket.on('new-message', (msg: Message) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      socket.off('room-update');
      socket.off('game-started');
      socket.off('new-message');
    };
  }, []);

  const startGame = () => {
    getSocket().emit('start-game', { roomCode });
  };

  const sendMessage = () => {
    if (message.trim()) {
      getSocket().emit('send-message', { roomCode, userName, message });
      setMessage('');
    }
  };

  const copyRoomCode = () => {
    navigator.clipboard.writeText(roomCode);
    alert('Room code copied to clipboard!');
  };

  if (gameStarted && room) {
    return <GamePlay room={room} userName={userName} roomCode={roomCode} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-2xl p-6 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Game Lobby</h1>
              <p className="text-gray-600 mt-1">Category: <span className="capitalize font-medium">{room?.category}</span></p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-1">Room Code</p>
              <div className="flex items-center gap-2">
                <code className="text-3xl font-bold text-purple-600 bg-purple-50 px-4 py-2 rounded-lg">
                  {roomCode}
                </code>
                <button
                  onClick={copyRoomCode}
                  className="p-2 bg-purple-100 text-purple-600 rounded-lg hover:bg-purple-200 transition-colors"
                  title="Copy room code"
                >
                  📋
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {/* Players List */}
          <div className="col-span-2 bg-white rounded-2xl shadow-2xl p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">
              Players ({room?.players.length || 0})
            </h2>
            <div className="space-y-3">
              {room?.players.map((player, idx) => (
                <div
                  key={player.id}
                  className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-blue-400 rounded-full flex items-center justify-center text-white font-bold">
                      {player.name[0]}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">{player.name}</p>
                      {room.host === player.id && (
                        <span className="text-xs text-purple-600 font-medium">👑 Host</span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-gray-800">{player.score}</p>
                    <p className="text-xs text-gray-500">points</p>
                  </div>
                </div>
              ))}
            </div>

            {isHost && (
              <button
                onClick={startGame}
                disabled={!room || room.players.length < 2}
                className="w-full mt-6 py-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg font-bold text-lg hover:from-green-600 hover:to-emerald-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {room && room.players.length < 2 ? 'Waiting for players...' : 'Start Game'}
              </button>
            )}

            {!isHost && (
              <div className="mt-6 p-4 bg-yellow-50 rounded-lg text-center">
                <p className="text-yellow-800 font-medium">Waiting for host to start the game...</p>
              </div>
            )}
          </div>

          {/* Chat */}
          <div className="bg-white rounded-2xl shadow-2xl p-6 flex flex-col">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Chat</h2>
            <div className="flex-1 overflow-y-auto mb-4 space-y-2 max-h-80">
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