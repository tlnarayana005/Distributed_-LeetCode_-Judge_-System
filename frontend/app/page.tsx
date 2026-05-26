'use client';

import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const socket = io('http://localhost:5000', { path: '/ws' });

export default function HomePage() {
  const [message, setMessage] = useState('Connecting...');

  useEffect(() => {
    socket.on('connect', () => setMessage('Connected to real-time gateway'));
    socket.on('disconnect', () => setMessage('Disconnected'));
    return () => {
      socket.off('connect');
      socket.off('disconnect');
    };
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="mx-auto max-w-5xl rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-xl shadow-slate-950/20">
        <h1 className="text-4xl font-semibold">Distributed Online Judge</h1>
        <p className="mt-4 text-slate-300">Production-ready platform architecture with live verdicts, contest management, and secure sandboxing.</p>
        <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-950 p-6 text-slate-200">
          <p>Status: {message}</p>
        </div>
      </div>
    </main>
  );
}
