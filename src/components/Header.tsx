/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GameMode } from '../types/game';
import { TranslationDictionary } from '../i18n/translations';
import { LANGUAGES, LanguageInfo } from '../i18n/languages';
import { Globe, Volume2, VolumeX, Trophy, ShieldAlert, BookOpen, User, Flame } from 'lucide-react';
import { soundEffects } from '../utils/soundEffects';

interface HeaderProps {
  currentMode: GameMode;
  onSelectMode: (mode: GameMode) => void;
  currentLang: string;
  onSelectLang: (code: string) => void;
  t: TranslationDictionary;
  onOpenProfile: () => void;
  onOpenHeritage: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentMode,
  onSelectMode,
  currentLang,
  onSelectLang,
  t,
  onOpenProfile,
  onOpenHeritage,
}) => {
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundEffects.enabled = next;
    if (next) soundEffects.playSeedDrop(2);
  };

  const currentLangObj = LANGUAGES.find((l) => l.code === currentLang) || LANGUAGES[0];

  return (
    <header className="relative w-full border-b border-amber-950/80 bg-stone-950/90 backdrop-blur-md z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark (Single text element in display face) */}
        <button
          onClick={() => onSelectMode('ai')}
          className="group flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus:outline-none"
        >
          <div className="w-8 h-8 rounded-lg bg-amber-600 flex items-center justify-center font-display font-black text-amber-950 text-xl shadow-md border border-amber-400">
            I
          </div>
          <div>
            <span className="font-display text-xl sm:text-2xl font-bold tracking-wider text-amber-100 group-hover:text-amber-300 transition-colors">
              IGISORO
            </span>
          </div>
        </button>

        {/* Zone 2: 4-5 Clean Nav Links (Single-line whitespace-nowrap) */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-stone-300">
          <button
            onClick={() => onSelectMode('ai')}
            className={`transition-colors whitespace-nowrap hover:text-amber-300 ${
              currentMode === 'ai' ? 'text-amber-400 font-bold border-b-2 border-amber-400 pb-0.5' : ''
            }`}
          >
            {t.navPlayAI}
          </button>
          <button
            onClick={() => onSelectMode('local2p')}
            className={`transition-colors whitespace-nowrap hover:text-amber-300 ${
              currentMode === 'local2p' ? 'text-amber-400 font-bold border-b-2 border-amber-400 pb-0.5' : ''
            }`}
          >
            {t.navLocal2P}
          </button>
          <button
            onClick={() => onSelectMode('multiplayer')}
            className={`transition-colors whitespace-nowrap hover:text-amber-300 ${
              currentMode === 'multiplayer' ? 'text-amber-400 font-bold border-b-2 border-amber-400 pb-0.5' : ''
            }`}
          >
            {t.navMultiplayer}
          </button>
          <button
            onClick={() => onSelectMode('tournament')}
            className={`transition-colors whitespace-nowrap hover:text-amber-300 ${
              currentMode === 'tournament' ? 'text-amber-400 font-bold border-b-2 border-amber-400 pb-0.5' : ''
            }`}
          >
            {t.navTournaments}
          </button>
          <button
            onClick={() => onSelectMode('tutorial')}
            className={`transition-colors whitespace-nowrap hover:text-amber-300 ${
              currentMode === 'tutorial' ? 'text-amber-400 font-bold border-b-2 border-amber-400 pb-0.5' : ''
            }`}
          >
            {t.navTutorial}
          </button>
          <button
            onClick={() => onSelectMode('challenges')}
            className={`transition-colors whitespace-nowrap hover:text-amber-300 ${
              currentMode === 'challenges' ? 'text-amber-400 font-bold border-b-2 border-amber-400 pb-0.5' : ''
            }`}
          >
            {t.navChallenges}
          </button>
          <button
            onClick={() => onSelectMode('leaderboard')}
            className={`transition-colors whitespace-nowrap hover:text-amber-300 ${
              currentMode === 'leaderboard' ? 'text-amber-400 font-bold border-b-2 border-amber-400 pb-0.5' : ''
            }`}
          >
            {t.navLeaderboard}
          </button>
        </nav>

        {/* Zone 3: Controls (Language Selector + Sound + Profile CTA) */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Sound Toggle */}
          <button
            onClick={toggleSound}
            aria-label="Toggle Sound"
            className="p-2 rounded-lg bg-stone-900 border border-stone-800 text-stone-300 hover:text-amber-300 hover:border-amber-700 transition-colors"
          >
            {soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>

          {/* Multilingual Selector (20 Languages Dropdown) */}
          <div className="relative">
            <button
              onClick={() => setLangMenuOpen(!langMenuOpen)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-stone-900 border border-stone-800 text-xs font-medium text-stone-200 hover:border-amber-600 transition-colors"
              aria-label="Language selector"
            >
              <span className="text-sm">{currentLangObj.flag}</span>
              <span className="hidden sm:inline font-mono uppercase">{currentLangObj.code}</span>
              <Globe size={13} className="text-stone-400" />
            </button>

            {langMenuOpen && (
              <div
                className="absolute right-0 mt-2 w-64 max-h-80 overflow-y-auto rounded-xl bg-stone-900 border border-amber-800/80 shadow-2xl p-1.5 grid grid-cols-1 gap-0.5 z-50"
                role="menu"
              >
                <div className="px-3 py-1.5 text-[11px] font-semibold text-amber-400 border-b border-stone-800">
                  {t.selectLanguage} (20 Languages)
                </div>
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      onSelectLang(lang.code);
                      setLangMenuOpen(false);
                      soundEffects.playSeedDrop(1);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs transition-colors ${
                      currentLang === lang.code
                        ? 'bg-amber-600/30 text-amber-200 font-bold'
                        : 'text-stone-300 hover:bg-stone-800 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>{lang.flag}</span>
                      <span>{lang.nativeName}</span>
                    </span>
                    <span className="text-[10px] text-stone-500 uppercase font-mono">
                      {lang.code}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Cultural Heritage Quick Button */}
          <button
            onClick={onOpenHeritage}
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-900 border border-amber-800/60 text-xs font-medium text-amber-200 hover:bg-amber-950/60 transition-colors whitespace-nowrap"
          >
            <BookOpen size={14} className="text-amber-400" />
            <span>{t.navHeritage}</span>
          </button>

          {/* Profile CTA */}
          <button
            onClick={onOpenProfile}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-600 to-amber-700 text-xs font-semibold text-white shadow-md hover:from-amber-500 hover:to-amber-600 transition-all whitespace-nowrap"
          >
            <User size={14} />
            <span className="hidden sm:inline">{t.navProfile}</span>
          </button>
        </div>
      </div>

      {/* Mobile Horizontal Navigation Strip */}
      <div className="lg:hidden flex items-center gap-2 overflow-x-auto px-4 py-2 bg-stone-900/60 border-t border-stone-800/80 scrollbar-none text-xs">
        <button
          onClick={() => onSelectMode('ai')}
          className={`px-3 py-1 rounded-md whitespace-nowrap ${
            currentMode === 'ai' ? 'bg-amber-600 text-white font-bold' : 'text-stone-300'
          }`}
        >
          {t.navPlayAI}
        </button>
        <button
          onClick={() => onSelectMode('local2p')}
          className={`px-3 py-1 rounded-md whitespace-nowrap ${
            currentMode === 'local2p' ? 'bg-amber-600 text-white font-bold' : 'text-stone-300'
          }`}
        >
          {t.navLocal2P}
        </button>
        <button
          onClick={() => onSelectMode('multiplayer')}
          className={`px-3 py-1 rounded-md whitespace-nowrap ${
            currentMode === 'multiplayer' ? 'bg-amber-600 text-white font-bold' : 'text-stone-300'
          }`}
        >
          {t.navMultiplayer}
        </button>
        <button
          onClick={() => onSelectMode('tournament')}
          className={`px-3 py-1 rounded-md whitespace-nowrap ${
            currentMode === 'tournament' ? 'bg-amber-600 text-white font-bold' : 'text-stone-300'
          }`}
        >
          {t.navTournaments}
        </button>
        <button
          onClick={() => onSelectMode('tutorial')}
          className={`px-3 py-1 rounded-md whitespace-nowrap ${
            currentMode === 'tutorial' ? 'bg-amber-600 text-white font-bold' : 'text-stone-300'
          }`}
        >
          {t.navTutorial}
        </button>
        <button
          onClick={() => onSelectMode('challenges')}
          className={`px-3 py-1 rounded-md whitespace-nowrap ${
            currentMode === 'challenges' ? 'bg-amber-600 text-white font-bold' : 'text-stone-300'
          }`}
        >
          {t.navChallenges}
        </button>
        <button
          onClick={() => onSelectMode('leaderboard')}
          className={`px-3 py-1 rounded-md whitespace-nowrap ${
            currentMode === 'leaderboard' ? 'bg-amber-600 text-white font-bold' : 'text-stone-300'
          }`}
        >
          {t.navLeaderboard}
        </button>
        <button
          onClick={onOpenHeritage}
          className="px-3 py-1 rounded-md whitespace-nowrap text-amber-300"
        >
          {t.navHeritage}
        </button>
      </div>
    </header>
  );
};
