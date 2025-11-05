'use client';

import { useState, useEffect } from 'react';
import { initSocket, getSocket } from '@/lib/socket';
import { nanoid } from 'nanoid';
import GameLobby from '@/components/GameLobby';
import GameRoom from '@/components/GameRoom';

export default function Home() {
  const [connected, setConnected] = useState(false);
  const [userName, setUserName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [inRoom, setInRoom] = useState(false);
  const [isHost, setIsHost] = useState(false);

  useEffect(() => {
    const socket = initSocket();
    
    socket.on('connect', () => {
      setConnected(true);
      console.log('Connected to server');
    });

    socket.on('room-update', () => {
      setInRoom(true);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const generateRandomName = () => {
    const adjectives = ['Swift', 'Brave', 'Clever', 'Mighty', 'Silent', 'Golden', 'Silver', 'Thunder'];
    const nouns = ['Tiger', 'Eagle', 'Dragon', 'Phoenix', 'Wolf', 'Lion', 'Falcon', 'Panther'];
    return `${adjectives[Math.floor(Math.random() * adjectives.length)]}${nouns[Math.floor(Math.random() * nouns.length)]}`;
  };

  const createRoom = (category: string) => {
    if (!userName) return;
    const code = nanoid(6).toUpperCase();
    setRoomCode(code);
    setIsHost(true);
    getSocket().emit('create-room', { roomCode: code, userName, category });
  };

  const joinRoom = (code: string) => {
    if (!userName) return;
    setRoomCode(code);
    setIsHost(false);
    getSocket().emit('join-room', { roomCode: code, userName });
  };

  if (!connected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
        <div className="text-white text-2xl">Connecting...</div>
      </div>
    );
  }

  if (inRoom) {
    return <GameRoom roomCode={roomCode} userName={userName} isHost={isHost} />;
  }

  return <GameLobby 
    userName={userName} 
    setUserName={setUserName}
    generateRandomName={generateRandomName}
    createRoom={createRoom}
    joinRoom={joinRoom}
  />;
}