'use client';

import { useState } from 'react';

interface GameLobbyProps {
  userName: string;
  setUserName: (name: string) => void;
  generateRandomName: () => string;
  createRoom: (category: string) => void;
  joinRoom: (code: string) => void;
}

export default function GameLobby({ 
  userName, 
  setUserName, 
  generateRandomName, 
  createRoom, 
  joinRoom 
}: GameLobbyProps) {
  const [joinCode, setJoinCode] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showCreateOptions, setShowCreateOptions] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
        <h1 className="text-4xl font-bold text-center mb-8 text-gray-800">
          🎬 Movie Guessing Game
        </h1>

        {/* Username Section */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Your Name
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Enter your name"
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
            />
            <button
              onClick={() => setUserName(generateRandomName())}
              className="px-4 py-3 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors font-medium"
            >
              🎲 Random
            </button>
          </div>
        </div>

        {/* Create Room Section */}
        {!showCreateOptions ? (
          <button
            onClick={() => setShowCreateOptions(true)}
            disabled={!userName}
            className="w-full py-4 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg font-semibold text-lg hover:from-purple-600 hover:to-blue-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed mb-4"
          >
            Create Room
          </button>
        ) : (
          <div className="mb-4 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm font-medium text-gray-700 mb-3">Select Category:</p>
            <div className="grid grid-cols-3 gap-2 mb-4">
              {['bollywood', 'hollywood', 'tollywood'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`py-2 px-3 rounded-lg font-medium capitalize transition-all ${
                    selectedCategory === cat
                      ? 'bg-purple-500 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowCreateOptions(false)}
                className="flex-1 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => selectedCategory && createRoom(selectedCategory)}
                disabled={!selectedCategory}
                className="flex-1 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors disabled:opacity-50"
              >
                Create
              </button>
            </div>
          </div>
        )}

        {/* Divider */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">OR</span>
          </div>
        </div>

        {/* Join Room Section */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Join Room
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="Enter room code"
              maxLength={6}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none uppercase"
            />
            <button
              onClick={() => joinRoom(joinCode)}
              disabled={!userName || joinCode.length !== 6}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg font-semibold hover:from-blue-600 hover:to-indigo-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Join
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>How to play:</strong> Create a room and share the code with friends, 
            or join an existing room. Take turns as the Movie Master and guess scrambled movie titles!
          </p>
        </div>
      </div>
    </div>
  );
}
