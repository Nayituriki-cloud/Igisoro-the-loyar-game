/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { TranslationDictionary } from '../i18n/translations';
import { X, BookOpen, Sparkles, Heart } from 'lucide-react';

interface CulturalHeritageModalProps {
  isOpen: boolean;
  onClose: () => void;
  t: TranslationDictionary;
}

export const CulturalHeritageModal: React.FC<CulturalHeritageModalProps> = ({
  isOpen,
  onClose,
  t,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-stone-950 border border-amber-800/80 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col gap-6 text-stone-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-400 hover:text-white transition-colors"
          aria-label="Close"
        >
          <X size={20} />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 border-b border-stone-800 pb-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-600/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <BookOpen size={24} />
          </div>
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-amber-100">
              {t.heritageStoryTitle}
            </h2>
            <p className="text-xs sm:text-sm text-stone-400">
              Preserving Rwandan Cultural Heritage & Royal Traditions
            </p>
          </div>
        </div>

        {/* Hero Photo Section */}
        <div className="w-full h-56 sm:h-72 rounded-2xl overflow-hidden border border-amber-900/60 shadow-lg relative">
          <img
            src="/src/assets/images/igisoro_cultural_heritage_1794376151635.jpg"
            alt="Rwandan Elders Playing Igisoro in Kigali"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-4">
            <span className="text-xs text-amber-200 font-medium">
              Elders and community members playing traditional Igisoro in the hills of Rwanda
            </span>
          </div>
        </div>

        {/* Article Section 1: The Royal Game */}
        <div className="flex flex-col gap-2">
          <h3 className="font-display text-base sm:text-lg font-bold text-amber-300 flex items-center gap-2">
            <Sparkles size={16} className="text-amber-400" />
            The Game of Kings (Kubuguza i Bwami)
          </h3>
          <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
            In pre-colonial Rwanda, Igisoro (historically referred to as <em>Kubuguza</em>) was revered as the royal game of the <strong>Mwami</strong> (King). Unlike games of pure chance, Igisoro was a mental training crucible for royal counselors, military generals (<em>Abagaba</em>), and youth. It taught patience, tactical flexibility, frontline anticipation, and diplomatic equilibrium.
          </p>
        </div>

        {/* Photo Section 2: Authentic Carved Board */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          <div className="h-44 rounded-xl overflow-hidden border border-stone-800 shadow-md">
            <img
              src="/src/assets/images/hero_igisoro_board_1794376151477.jpg"
              alt="Authentic Carved Mahogany Igisoro Board"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-col gap-2 text-xs sm:text-sm text-stone-300">
            <h4 className="font-bold text-amber-200">The 4 Rows & 64 Seeds</h4>
            <p className="leading-relaxed">
              Carved from solid dark mahogany or iroko wood, an authentic board features 32 hollowed pits. The 64 smooth river seeds (<em>amasoro</em> or <em>inyeza</em>) are shared equally. Each player commands 16 pits forming a continuous loop.
            </p>
          </div>
        </div>

        {/* Article Section 3: Imigongo Art */}
        <div className="p-4 rounded-2xl bg-stone-900 border border-stone-800 flex flex-col gap-2">
          <h3 className="font-display text-sm sm:text-base font-bold text-amber-300">
            {t.imigongoTitle}
          </h3>
          <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
            {t.imigongoBody} The iconic black, white, and red-ochre chevron patterns symbolize Rwanda&apos;s rolling Thousand Hills (<em>Igihugu cy&apos;Imisozi Igihumbi</em>) and the rhythm of life.
          </p>
        </div>

        {/* Footer */}
        <div className="pt-2 flex items-center justify-between border-t border-stone-800 text-xs text-stone-400">
          <span className="flex items-center gap-1.5 text-amber-400">
            <Heart size={14} className="fill-amber-400" /> Made for the Global Rwandan Diaspora & Game Lovers
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};
