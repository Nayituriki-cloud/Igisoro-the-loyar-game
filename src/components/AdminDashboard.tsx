/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { TranslationDictionary } from '../i18n/translations';
import { ShieldAlert, BarChart3, Users, Globe2, Sliders, Flag, CheckCircle } from 'lucide-react';
import { soundEffects } from '../utils/soundEffects';

interface AdminDashboardProps {
  t: TranslationDictionary;
  onUpdateVariant: (variant: 'classic' | 'traditional' | 'fast') => void;
  currentVariant: 'classic' | 'traditional' | 'fast';
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  t,
  onUpdateVariant,
  currentVariant,
}) => {
  const [selectedVariant, setSelectedVariant] = useState(currentVariant);
  const [saveToast, setSaveToast] = useState(false);

  const handleApply = () => {
    onUpdateVariant(selectedVariant);
    soundEffects.playCaptureChime();
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2500);
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-6 p-4 sm:p-6 bg-stone-950/80 border border-stone-800 rounded-3xl shadow-2xl">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-stone-800 pb-4">
        <div className="w-10 h-10 rounded-xl bg-amber-600/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
          <ShieldAlert size={22} />
        </div>
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-amber-100">
            {t.navAdmin} · Platform Oversight & Global Operations
          </h2>
          <p className="text-xs text-stone-400">
            Monitor Real-Time Platform Analytics, Matchmaking Servers, and Tournament Rules
          </p>
        </div>
      </div>

      {saveToast && (
        <div className="p-3 rounded-xl bg-emerald-950 border border-emerald-500 text-emerald-300 text-xs font-bold flex items-center gap-2">
          <CheckCircle size={16} />
          <span>Rules configuration updated successfully and applied to new matches!</span>
        </div>
      )}

      {/* KPI Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-stone-900 border border-stone-800 flex flex-col gap-1">
          <div className="flex items-center justify-between text-stone-400 text-xs">
            <span>Global Players</span>
            <Users size={16} className="text-amber-400" />
          </div>
          <span className="text-2xl font-bold font-mono text-stone-100 tabular-nums">14,892</span>
          <span className="text-[11px] text-emerald-400">+18% this month</span>
        </div>

        <div className="p-4 rounded-2xl bg-stone-900 border border-stone-800 flex flex-col gap-1">
          <div className="flex items-center justify-between text-stone-400 text-xs">
            <span>Matches Completed</span>
            <BarChart3 size={16} className="text-amber-400" />
          </div>
          <span className="text-2xl font-bold font-mono text-stone-100 tabular-nums">98,420</span>
          <span className="text-[11px] text-stone-400">Avg 4.8 min/match</span>
        </div>

        <div className="p-4 rounded-2xl bg-stone-900 border border-stone-800 flex flex-col gap-1">
          <div className="flex items-center justify-between text-stone-400 text-xs">
            <span>Active Online Rooms</span>
            <Globe2 size={16} className="text-amber-400" />
          </div>
          <span className="text-2xl font-bold font-mono text-stone-100 tabular-nums">142</span>
          <span className="text-[11px] text-emerald-400">Latency: 28ms</span>
        </div>

        <div className="p-4 rounded-2xl bg-stone-900 border border-stone-800 flex flex-col gap-1">
          <div className="flex items-center justify-between text-stone-400 text-xs">
            <span>Languages Active</span>
            <Flag size={16} className="text-amber-400" />
          </div>
          <span className="text-2xl font-bold font-mono text-stone-100 tabular-nums">20 / 20</span>
          <span className="text-[11px] text-emerald-400">100% Translated</span>
        </div>
      </div>

      {/* Rules Configurator */}
      <div className="p-5 rounded-2xl bg-stone-900 border border-stone-800 flex flex-col gap-4">
        <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
          <Sliders size={18} />
          <span>Regional Tournament Rules Configuration</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setSelectedVariant('classic')}
            className={`p-3.5 rounded-xl border text-left flex flex-col gap-1 transition-all ${
              selectedVariant === 'classic'
                ? 'bg-amber-950/40 border-amber-500 ring-2 ring-amber-500/50 text-amber-200'
                : 'bg-stone-950 border-stone-800 text-stone-300 hover:border-stone-700'
            }`}
          >
            <span className="font-bold text-xs">Kigali Classic (FERWAS)</span>
            <span className="text-[11px] text-stone-400">
              4 seeds in each of the 8 frontline inner pits (32 seeds per player, 64 total). Official tournament rule.
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedVariant('traditional')}
            className={`p-3.5 rounded-xl border text-left flex flex-col gap-1 transition-all ${
              selectedVariant === 'traditional'
                ? 'bg-amber-950/40 border-amber-500 ring-2 ring-amber-500/50 text-amber-200'
                : 'bg-stone-950 border-stone-800 text-stone-300 hover:border-stone-700'
            }`}
          >
            <span className="font-bold text-xs">Traditional Kubuguza</span>
            <span className="text-[11px] text-stone-400">
              4 seeds in rightmost 4 inner and outer pits. Deep strategic counter-play.
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedVariant('fast')}
            className={`p-3.5 rounded-xl border text-left flex flex-col gap-1 transition-all ${
              selectedVariant === 'fast'
                ? 'bg-amber-950/40 border-amber-500 ring-2 ring-amber-500/50 text-amber-200'
                : 'bg-stone-950 border-stone-800 text-stone-300 hover:border-stone-700'
            }`}
          >
            <span className="font-bold text-xs">Blitz / Fast Action</span>
            <span className="text-[11px] text-stone-400">
              3 seeds in inner row pits. Swift rapid games suitable for quick mobile matches.
            </span>
          </button>
        </div>

        <div className="flex justify-end">
          <button
            onClick={handleApply}
            className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow-md transition-all"
          >
            Apply Rules to Engine
          </button>
        </div>
      </div>
    </div>
  );
};
