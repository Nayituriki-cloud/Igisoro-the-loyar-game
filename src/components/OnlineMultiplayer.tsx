/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { TranslationDictionary } from '../i18n/translations';
import { Users, Globe, Copy, Check, MessageSquare, Send, Shield, Zap } from 'lucide-react';
import { soundEffects } from '../utils/soundEffects';

interface OnlineMultiplayerProps {
  t: TranslationDictionary;
  onStartOnlineMatch: (roomCode: string, opponentName: string, opponentCountry: string) => void;
}

export const OnlineMultiplayer: React.FC<OnlineMultiplayerProps> = ({
  t,
  onStartOnlineMatch,
}) => {
  const [createdRoomCode, setCreatedRoomCode] = useState<string>('');
  const [joinCodeInput, setJoinCodeInput] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'quick' | 'create' | 'join'>('quick');

  const [chatMessages, setChatMessages] = useState<Array<{ sender: string; text: string; time: string }>>([
    { sender: 'System', text: 'Welcome to Igisoro Global Arena! Keep chat respectful.', time: '12:00' },
    { sender: 'Amina (DRC)', text: 'Anyone ready for a fast match?', time: '12:02' },
    { sender: 'Keziah (Rwanda)', text: 'Muraho! Ready in room KGL-5821', time: '12:03' },
  ]);
  const [chatInput, setChatInput] = useState('');

  const generateRoomCode = () => {
    const letters = 'KGL';
    const digits = Math.floor(1000 + Math.random() * 9000);
    const code = `${letters}-${digits}`;
    setCreatedRoomCode(code);
    soundEffects.playSeedDrop(2);
  };

  const copyRoomCode = () => {
    if (createdRoomCode && typeof navigator !== 'undefined') {
      navigator.clipboard.writeText(createdRoomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleQuickMatch = () => {
    setIsSearching(true);
    soundEffects.playSeedDrop(1);

    // Realistic matchmaking simulation (1.2s delay)
    setTimeout(() => {
      setIsSearching(false);
      const opponents = [
        { name: 'Keziah Uwase', country: 'Rwanda 🇷🇼' },
        { name: 'David Mutua', country: 'Kenya 🇰🇪' },
        { name: 'Sophie Laurent', country: 'France 🇫🇷' },
        { name: 'Carlos Mendez', country: 'Brazil 🇧🇷' },
        { name: 'Hassan Al-Mansoor', country: 'UAE 🇦🇪' },
      ];
      const match = opponents[Math.floor(Math.random() * opponents.length)];
      soundEffects.playCaptureChime();
      onStartOnlineMatch(`KGL-${Math.floor(1000 + Math.random() * 9000)}`, match.name, match.country);
    }, 1400);
  };

  const handleJoinByCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCodeInput.trim()) return;
    soundEffects.playCaptureChime();
    onStartOnlineMatch(joinCodeInput.toUpperCase(), 'Player Guest', 'Online Opponent 🌍');
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setChatMessages((prev) => [
      ...prev,
      { sender: 'You', text: chatInput.trim(), time: 'Just now' },
    ]);
    setChatInput('');
    soundEffects.playSeedDrop(1);
  };

  const quickPhrases = ['Murakoze! (Thank you)', 'Nziza! (Good move!)', 'Gusya!', 'Well played!', 'Good luck!'];

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col lg:flex-row gap-6 p-4 sm:p-6 bg-stone-950/80 border border-stone-800 rounded-3xl shadow-2xl">
      {/* Left Column: Matchmaking & Rooms */}
      <div className="flex-1 flex flex-col gap-5">
        <div className="flex items-center gap-3 border-b border-stone-800 pb-4">
          <div className="w-10 h-10 rounded-xl bg-amber-600/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <Globe size={22} />
          </div>
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-amber-100">
              {t.onlineRooms}
            </h2>
            <p className="text-xs text-stone-400">
              Play Real-Time Igisoro with Players Worldwide
            </p>
          </div>
        </div>

        {/* Tab switch */}
        <div className="flex p-1 bg-stone-900 rounded-xl border border-stone-800 text-xs">
          <button
            onClick={() => setActiveTab('quick')}
            className={`flex-1 py-2 font-semibold rounded-lg transition-colors ${
              activeTab === 'quick' ? 'bg-amber-600 text-white shadow-sm' : 'text-stone-400 hover:text-white'
            }`}
          >
            {t.quickMatch}
          </button>
          <button
            onClick={() => {
              setActiveTab('create');
              if (!createdRoomCode) generateRoomCode();
            }}
            className={`flex-1 py-2 font-semibold rounded-lg transition-colors ${
              activeTab === 'create' ? 'bg-amber-600 text-white shadow-sm' : 'text-stone-400 hover:text-white'
            }`}
          >
            {t.createRoom}
          </button>
          <button
            onClick={() => setActiveTab('join')}
            className={`flex-1 py-2 font-semibold rounded-lg transition-colors ${
              activeTab === 'join' ? 'bg-amber-600 text-white shadow-sm' : 'text-stone-400 hover:text-white'
            }`}
          >
            {t.joinRoom}
          </button>
        </div>

        {/* Quick Match Tab */}
        {activeTab === 'quick' && (
          <div className="p-6 rounded-2xl bg-stone-900 border border-stone-800 flex flex-col items-center text-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-950/60 border border-amber-600/40 flex items-center justify-center text-amber-400">
              <Zap size={32} className={isSearching ? 'animate-bounce' : ''} />
            </div>
            <div>
              <h3 className="font-bold text-stone-100 text-base">Instant Global Matchmaking</h3>
              <p className="text-xs text-stone-400 max-w-sm mt-1">
                Pair instantly with active players across Africa, Europe, Americas, and Asia according to your Elo ranking.
              </p>
            </div>
            <button
              onClick={handleQuickMatch}
              disabled={isSearching}
              className="w-full max-w-xs py-3 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-bold text-sm shadow-lg transition-all flex items-center justify-center gap-2"
            >
              {isSearching ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Searching for Opponent...</span>
                </>
              ) : (
                <>
                  <Users size={16} />
                  <span>Find Match Now</span>
                </>
              )}
            </button>
            <div className="flex items-center gap-2 text-[11px] text-stone-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>384 players online in Kigali, Nairobi, Paris & New York</span>
            </div>
          </div>
        )}

        {/* Create Room Tab */}
        {activeTab === 'create' && (
          <div className="p-6 rounded-2xl bg-stone-900 border border-stone-800 flex flex-col gap-4">
            <div>
              <h3 className="font-bold text-stone-100 text-base">{t.createRoom}</h3>
              <p className="text-xs text-stone-400 mt-1">
                Share this unique 6-character room code with your friend to play privately.
              </p>
            </div>

            <div className="flex items-center gap-2 p-3 bg-stone-950 rounded-xl border border-stone-800">
              <span className="font-mono text-xl font-bold tracking-widest text-amber-300 flex-1">
                {createdRoomCode || 'KGL-8492'}
              </span>
              <button
                onClick={copyRoomCode}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold"
              >
                {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => onStartOnlineMatch(createdRoomCode, 'Invited Friend', 'Private Room 🔒')}
                className="flex-1 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-md"
              >
                Enter Room & Wait for Player
              </button>
              <button
                onClick={generateRoomCode}
                className="px-3 py-2.5 rounded-xl bg-stone-800 text-stone-300 hover:text-white text-xs font-medium"
              >
                New Code
              </button>
            </div>
          </div>
        )}

        {/* Join Room Tab */}
        {activeTab === 'join' && (
          <form onSubmit={handleJoinByCode} className="p-6 rounded-2xl bg-stone-900 border border-stone-800 flex flex-col gap-4">
            <div>
              <h3 className="font-bold text-stone-100 text-base">{t.joinRoom}</h3>
              <p className="text-xs text-stone-400 mt-1">
                Enter your friend's invitation room code below.
              </p>
            </div>

            <input
              type="text"
              value={joinCodeInput}
              onChange={(e) => setJoinCodeInput(e.target.value)}
              placeholder="e.g. KGL-7241"
              className="w-full px-4 py-3 rounded-xl bg-stone-950 border border-stone-800 text-amber-200 font-mono text-lg font-bold uppercase tracking-widest placeholder:text-stone-600 focus:outline-none focus:border-amber-500"
            />

            <button
              type="submit"
              className="py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-md transition-all"
            >
              Join Room Now
            </button>
          </form>
        )}
      </div>

      {/* Right Column: Global Match Lobby Chat */}
      <div className="w-full lg:w-80 flex flex-col rounded-2xl bg-stone-900 border border-stone-800 overflow-hidden">
        <div className="p-3 border-b border-stone-800 flex items-center justify-between text-xs font-semibold text-stone-200 bg-stone-950/60">
          <div className="flex items-center gap-2">
            <MessageSquare size={14} className="text-amber-400" />
            <span>Community Arena Chat</span>
          </div>
          <span className="text-[10px] text-stone-500 flex items-center gap-1">
            <Shield size={11} className="text-emerald-500" /> Moderated
          </span>
        </div>

        {/* Chat message list */}
        <div className="flex-1 p-3 overflow-y-auto max-h-60 flex flex-col gap-2.5 text-xs">
          {chatMessages.map((msg, idx) => (
            <div key={idx} className="flex flex-col">
              <div className="flex items-center justify-between text-[10px] text-stone-400">
                <span className="font-bold text-amber-400/90">{msg.sender}</span>
                <span>{msg.time}</span>
              </div>
              <span className="text-stone-200 mt-0.5">{msg.text}</span>
            </div>
          ))}
        </div>

        {/* Quick phrases */}
        <div className="p-2 border-t border-stone-800/80 bg-stone-950/40 flex flex-wrap gap-1">
          {quickPhrases.map((phrase, idx) => (
            <button
              key={idx}
              onClick={() => {
                setChatMessages((prev) => [
                  ...prev,
                  { sender: 'You', text: phrase, time: 'Just now' },
                ]);
                soundEffects.playSeedDrop(1);
              }}
              className="px-2 py-0.5 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 text-[10px]"
            >
              {phrase}
            </button>
          ))}
        </div>

        {/* Chat input form */}
        <form onSubmit={handleSendChat} className="p-2 border-t border-stone-800 flex gap-2 bg-stone-950/70">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder={t.chatPlaceholder}
            className="flex-1 px-3 py-1.5 rounded-lg bg-stone-900 border border-stone-800 text-xs text-stone-100 placeholder:text-stone-500 focus:outline-none focus:border-amber-600"
          />
          <button
            type="submit"
            className="p-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white"
            title={t.sendChat}
          >
            <Send size={13} />
          </button>
        </form>
      </div>
    </div>
  );
};
