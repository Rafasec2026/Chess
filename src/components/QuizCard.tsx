import { useState } from 'react';
import Board from './Board';
import type { ArrowSpec } from '../data/types';
import { sound } from '../lib/sound';

export default function QuizCard({ q, onAnswered }: {
  q: { question: string; fen?: string; arrows?: ArrowSpec[]; options: string[]; answer: number; explanation: string };
  onAnswered: (correct: boolean) => void;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const pick = (k: number) => {
    if (picked !== null && picked === q.answer) return;
    setPicked(k);
    if (k === q.answer) {
      sound.success();
      onAnswered(true);
    } else sound.fail();
  };
  return (
    <div className="quiz">
      {q.fen && (
        <div className="quiz-board">
          <Board id="quiz" fen={q.fen} arrows={q.arrows} orientation={q.fen.split(' ')[1] === 'b' ? 'black' : 'white'} />
        </div>
      )}
      <div className="quiz-body">
        <div className="quiz-q">❓ {q.question}</div>
        <div className="quiz-options">
          {q.options.map((o, k) => (
            <button
              key={k}
              className={`quiz-opt ${picked === k ? (k === q.answer ? 'right' : 'wrong') : ''} ${picked !== null && picked === q.answer && k === q.answer ? 'right' : ''}`}
              onClick={() => pick(k)}
            >
              {o}
            </button>
          ))}
        </div>
        {picked !== null && (
          <div className={`quiz-fb ${picked === q.answer ? 'pos' : 'neg'}`}>
            {picked === q.answer ? '✓ Correto! ' : '✗ Ainda não. Tente outra opção. '}
            {picked === q.answer && q.explanation}
          </div>
        )}
      </div>
    </div>
  );
}
