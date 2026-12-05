/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { TranslationDictionary } from '../i18n/translations';
import { PlayerProfile } from '../types/game';
import { X, User, Award, Shield, Check, Trophy } from 'lucide-react';
import { soundEffects } from '../utils/soundEffects';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: PlayerProfile;
  onUpdateProfile: (updated: Partial<PlayerProfile>) => void;
  t: TranslationDictionary;
}

const AVATARS = [
  { id: 'intore', label: 'Intore Warrior', icon: '👑', desc: 'Courage & Precision' },
  { id: 'agaseke', label: 'Agaseke Basket', icon: '🧺', desc: 'Peace & Unity' },
  { id: 'shield', label: 'Ingabo Shield', icon: '🛡️', desc: 'Steadfast Defense' },
  { id: 'crown', label: 'Umwami Crown', icon: '🦁', desc: 'Royal Authority' },
  { id: 'hills', label: 'Thousand Hills', icon: '⛰️', desc: 'Serene Wisdom' },
];

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  profile,
  onUpdateProfile,
  t,
}) => {
  const [name, setName] = useState(profile.name);
  const [country, setCountry] = useState(profile.country);
  const [avatarId, setAvatarId] = useState(profile.avatarId);

  if (!isOpen) return null;

  const handleSave = () => {
    onUpdateProfile({
      name: name.trim() || 'Player',
      country,
      avatarId,
    });
    soundEffects.playSeedDrop(2);
    onClose();
  };

  const selectedAvatar = AVATARS.find((a) => a.id === avatarId) || AVATARS[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg bg-stone-950 border border-stone-800 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col gap-6 text-stone-200">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-400 hover:text-white"
          aria-label="Close"
        >
          <X size={20} />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 border-b border-stone-800 pb-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-600/20 border border-amber-500/40 flex items-center justify-center text-2xl">
            {selectedAvatar.icon}
          </div>
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-amber-100">
              {t.navProfile}
            </h2>
            <p className="text-xs text-stone-400">
              Customize Your Traditional Player Persona & Track Rating
            </p>
          </div>
        </div>

        {/* Profile Stats Cards */}
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 rounded-xl bg-stone-900 border border-stone-800 text-center">
            <span className="text-[10px] text-stone-400 uppercase font-semibold block">Elo Rating</span>
            <span className="text-lg font-bold font-mono text-amber-300 tabular-nums">{profile.rating}</span>
          </div>
          <div className="p-3 rounded-xl bg-stone-900 border border-stone-800 text-center">
            <span className="text-[10px] text-stone-400 uppercase font-semibold block">Matches</span>
            <span className="text-lg font-bold font-mono text-stone-200 tabular-nums">{profile.gamesPlayed}</span>
          </div>
          <div className="p-3 rounded-xl bg-stone-900 border border-stone-800 text-center">
            <span className="text-[10px] text-stone-400 uppercase font-semibold block">Wins</span>
            <span className="text-lg font-bold font-mono text-emerald-400 tabular-nums">{profile.wins}</span>
          </div>
        </div>

        {/* Form Fields */}
        <div className="flex flex-col gap-4 text-xs sm:text-sm">
          <div>
            <label className="text-stone-300 font-semibold mb-1 block">Player Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-900 border border-stone-800 text-stone-100 focus:outline-none focus:border-amber-500"
              placeholder="Your name or handle"
            />
          </div>

          <div>
            <label className="text-stone-300 font-semibold mb-1 block">Representing Country</label>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-stone-900 border border-stone-800 text-stone-100 focus:outline-none focus:border-amber-500"
            >
              <option value="Rwanda">🇷🇼 Rwanda</option>
              <option value="Burundi">🇧🇮 Burundi</option>
              <option value="DR Congo">🇨🇩 DR Congo</option>
              <option value="Kenya">🇰🇪 Kenya</option>
              <option value="Uganda">🇺🇬 Uganda</option>
              <option value="Tanzania">🇹🇿 Tanzania</option>
              <option value="France">🇫🇷 France</option>
              <option value="USA">🇺🇸 United States</option>
              <option value="Canada">🇨🇦 Canada</option>
              <option value="United Kingdom">🇬🇧 United Kingdom</option>
              <option value="Japan">🇯🇵 Japan</option>
              <option value="China">🇨🇳 China</option>
            </select>
          </div>

          {/* Cultural Avatar Picker */}
          <div>
            <label className="text-stone-300 font-semibold mb-2 block">Traditional Rwandan Avatar</label>
            <div className="grid grid-cols-5 gap-2">
              {AVATARS.map((av) => (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => setAvatarId(av.id)}
                  className={`p-2 rounded-xl flex flex-col items-center gap-1 border transition-all ${
                    avatarId === av.id
                      ? 'bg-amber-600/30 border-amber-500 text-amber-200 ring-2 ring-amber-500/50'
                      : 'bg-stone-900 border-stone-800 hover:border-stone-700 text-stone-300'
                  }`}
                >
                  <span className="text-2xl">{av.icon}</span>
                  <span className="text-[10px] truncate max-w-full">{av.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Unlocked Badges */}
        <div className="p-3 rounded-2xl bg-stone-900 border border-stone-800 flex flex-col gap-2">
          <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
            <Trophy size={14} /> Achievements & Badges
          </span>
          <div className="flex flex-wrap gap-1.5">
            <span className="px-2.5 py-1 rounded-lg bg-stone-950 border border-amber-800/60 text-amber-300 text-xs flex items-center gap-1">
              🎖️ Umunyeshuri (Graduate)
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-stone-950 border border-stone-800 text-stone-400 text-xs flex items-center gap-1">
              ⚡ Gusya Striker (5+ Captures)
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-stone-950 border border-stone-800 text-stone-400 text-xs flex items-center gap-1">
              👑 Kigali Cup Finalist
            </span>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2 border-t border-stone-800">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-stone-400 hover:text-white text-xs font-semibold"
          >
            {t.cancel}
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow-md"
          >
            {t.save}
          </button>
        </div>
      </div>
    </div>
  );
};
