/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { TranslationDictionary } from '../i18n/translations';
import { BookOpen, CheckCircle, ArrowRight, ArrowLeft, Lightbulb, Play } from 'lucide-react';
import { BoardState, BoardCoordinate } from '../types/game';
import { Board } from './Board';
import { executeMove } from '../game/igisoroEngine';
import { soundEffects } from '../utils/soundEffects';

interface InteractiveTutorialProps {
  t: TranslationDictionary;
  onFinishTutorial: () => void;
}

interface TutorialLesson {
  id: number;
  title: string;
  concept: string;
  explanation: string;
  instruction: string;
  targetPit: BoardCoordinate;
  customBoard: BoardState;
}

export const InteractiveTutorial: React.FC<InteractiveTutorialProps> = ({
  t,
  onFinishTutorial,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [board, setBoard] = useState<BoardState>(() => getLessonBoard(0));
  const [completedSteps, setCompletedSteps] = useState<boolean[]>([false, false, false, false, false]);
  const [feedback, setFeedback] = useState<string>('');

  function getLessonBoard(step: number): BoardState {
    const b: BoardState = Array(4).fill(0).map(() => Array(8).fill(0));
    if (step === 0) {
      // Lesson 1: Classic board introduction
      for (let c = 0; c < 8; c++) {
        b[1][c] = 4;
        b[2][c] = 4;
      }
    } else if (step === 1) {
      // Lesson 2: Single sowing move
      b[2][2] = 3; // South inner row pit with 3 seeds
    } else if (step === 2) {
      // Lesson 3: Relay sowing (Kutambuka)
      b[2][0] = 2;
      b[2][2] = 2; // landing pit will trigger pickup and relay!
    } else if (step === 3) {
      // Lesson 4: Frontline Capture (Gusya)
      b[2][1] = 2; // South inner pit
      b[1][3] = 4; // Opponent inner pit (in direct firing line!)
      b[0][3] = 2; // Opponent outer pit (double capture!)
      b[2][3] = 1; // South landing pit will have 1 + 1 = 2 seeds -> GUSYA!
    } else if (step === 4) {
      // Lesson 5: Victory squeeze
      b[2][4] = 4;
      b[1][7] = 1; // Opponent only has 1 seed left, one clean move wins!
    }
    return b;
  }

  const lessons: TutorialLesson[] = [
    {
      id: 1,
      title: '01. The Board & 64 Seeds',
      concept: 'Four Rows, 32 Pits',
      explanation: 'Igisoro is played on a handcrafted 4×8 board with 64 smooth seeds. You control the bottom two rows (South): your frontline Inner row and backline Outer row.',
      instruction: 'Observe the 4 seeds in each frontline pit. Click pit (Row 3, Col 1) to test a basic opening move.',
      targetPit: { row: 2, col: 0 },
      customBoard: getLessonBoard(0),
    },
    {
      id: 2,
      title: '02. Sowing Seeds (Gusora)',
      concept: 'Counter-Clockwise Circuit',
      explanation: 'You can only sow from pits with at least 2 seeds. Picking up from pit (2, 2) with 3 seeds drops 1 seed each into pit (2, 3), (2, 4), and (2, 5).',
      instruction: 'Click the highlighted pit with 3 seeds to sow along your track.',
      targetPit: { row: 2, col: 2 },
      customBoard: getLessonBoard(1),
    },
    {
      id: 3,
      title: '03. Relay Sowing (Kutambuka)',
      concept: 'Continuous Lap Action',
      explanation: 'When your last seed lands in a pit that ALREADY had seeds, you pick up all seeds in that pit and continue sowing! This is Kutambuka (relay).',
      instruction: 'Click the highlighted pit (Row 3, Col 1). Watch your seeds land and immediately relay onwards!',
      targetPit: { row: 2, col: 0 },
      customBoard: getLessonBoard(2),
    },
    {
      id: 4,
      title: '04. The Frontline Capture (Gusya)',
      concept: 'The Legendary Gusya Strike',
      explanation: 'When your last seed lands in your INNER row (frontline) and the opposing pit has opponent seeds, you CAPTURE all opponent seeds from both inner and outer pits, and sow them immediately!',
      instruction: 'Click the highlighted pit to trigger a magnificent GUSYA capture on the opponent frontline!',
      targetPit: { row: 2, col: 1 },
      customBoard: getLessonBoard(3),
    },
    {
      id: 5,
      title: '05. Winning & Victory Conditions',
      concept: 'Immobilization and Elimination',
      explanation: 'In Igisoro, you win when your opponent has NO legal moves left (all their pits have 0 or 1 seed, or no seeds left).',
      instruction: 'Click the highlighted pit to perform the final sweep and declare checkmate!',
      targetPit: { row: 2, col: 4 },
      customBoard: getLessonBoard(4),
    },
  ];

  const currentLesson = lessons[currentStep];

  const handleLessonMove = (coord: BoardCoordinate) => {
    soundEffects.playSeedDrop(1);
    const result = executeMove(board, 2, coord.row, coord.col, 'CCW');
    if (result.valid) {
      setBoard(result.finalBoard);
      const newCompleted = [...completedSteps];
      newCompleted[currentStep] = true;
      setCompletedSteps(newCompleted);

      if (result.capturedTotal > 0) {
        soundEffects.playCaptureChime();
        setFeedback(`GUSYA! Captured ${result.capturedTotal} seeds! Lesson goal achieved!`);
      } else {
        setFeedback('Great move! Notice how the seeds flowed smoothly along your 16-hole track.');
      }
    }
  };

  const handleNext = () => {
    if (currentStep < lessons.length - 1) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      setBoard(getLessonBoard(nextStep));
      setFeedback('');
    } else {
      soundEffects.playVictoryFanfare();
      onFinishTutorial();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      const prevStep = currentStep - 1;
      setCurrentStep(prevStep);
      setBoard(getLessonBoard(prevStep));
      setFeedback('');
    }
  };

  const handleResetStep = () => {
    setBoard(getLessonBoard(currentStep));
    setFeedback('');
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-5 p-4 sm:p-6 bg-stone-950/80 border border-stone-800 rounded-3xl shadow-2xl">
      {/* Academy Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-stone-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-600/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <BookOpen size={22} />
          </div>
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-amber-100">
              {t.tutorialTitle}
            </h2>
            <p className="text-xs text-stone-400">
              Interactive Guided Lessons · Master the Authentic Rwandan Rules
            </p>
          </div>
        </div>

        {/* Step dots */}
        <div className="flex items-center gap-2">
          {lessons.map((l, idx) => (
            <button
              key={l.id}
              onClick={() => {
                setCurrentStep(idx);
                setBoard(getLessonBoard(idx));
                setFeedback('');
              }}
              className={`w-7 h-7 rounded-lg text-xs font-bold transition-all ${
                currentStep === idx
                  ? 'bg-amber-600 text-white shadow-md'
                  : completedSteps[idx]
                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-600/50'
                  : 'bg-stone-900 text-stone-500 border border-stone-800'
              }`}
            >
              {l.id}
            </button>
          ))}
        </div>
      </div>

      {/* Lesson Explanation Box */}
      <div className="p-4 rounded-2xl bg-stone-900 border border-amber-900/40 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
            {currentLesson.title} · {currentLesson.concept}
          </span>
          {completedSteps[currentStep] && (
            <span className="flex items-center gap-1 text-xs text-emerald-400 font-bold">
              <CheckCircle size={14} /> Step Completed
            </span>
          )}
        </div>
        <p className="text-sm text-stone-200">{currentLesson.explanation}</p>
        <div className="mt-1 flex items-center gap-2 text-xs text-amber-300 bg-amber-950/40 p-2.5 rounded-xl border border-amber-800/40">
          <Lightbulb size={16} className="text-amber-400 shrink-0" />
          <span>{currentLesson.instruction}</span>
        </div>
        {feedback && (
          <div className="text-xs font-semibold text-emerald-300 bg-emerald-950/60 p-2 rounded-lg border border-emerald-800/60">
            {feedback}
          </div>
        )}
      </div>

      {/* Interactive Practice Board */}
      <div className="w-full">
        <Board
          board={board}
          activePlayer={2}
          selectedPit={null}
          sowingCoord={null}
          capturedCoords={[]}
          hintCoord={currentLesson.targetPit}
          isAnimating={false}
          onPitSelect={handleLessonMove}
          player1Name="Opponent Target"
          player2Name="Your Position (Click Glowing Pit)"
          player1Seeds={board[0].reduce((a, b) => a + b, 0) + board[1].reduce((a, b) => a + b, 0)}
          player2Seeds={board[2].reduce((a, b) => a + b, 0) + board[3].reduce((a, b) => a + b, 0)}
        />
      </div>

      {/* Bottom Nav Buttons */}
      <div className="flex items-center justify-between pt-2">
        <button
          onClick={handlePrev}
          disabled={currentStep === 0}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 border border-stone-800 text-stone-300 hover:text-white text-xs font-semibold disabled:opacity-40"
        >
          <ArrowLeft size={14} />
          <span>{t.prevStep}</span>
        </button>

        <button
          onClick={handleResetStep}
          className="px-3 py-2 rounded-xl text-stone-400 hover:text-stone-200 text-xs"
        >
          Reset Setup
        </button>

        <button
          onClick={handleNext}
          className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow-md transition-all"
        >
          <span>{currentStep === lessons.length - 1 ? t.tutorialComplete : t.nextStep}</span>
          <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
};
