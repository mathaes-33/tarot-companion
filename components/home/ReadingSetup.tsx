import React from 'react';
import type { Spread } from '../../types';

interface ReadingSetupProps {
  selectedSpreadId: string;
  setSelectedSpreadId: (id: string) => void;
  availableSpreads: Spread[];
  selectedSpread: Spread;
  question: string;
  setQuestion: (q: string) => void;
}

const ReadingSetup: React.FC<ReadingSetupProps> = ({
  selectedSpreadId,
  setSelectedSpreadId,
  availableSpreads,
  selectedSpread,
  question,
  setQuestion
}) => {
  return (
    <fieldset className="border border-border/50 rounded-lg p-4 space-y-4">
      <legend className="px-2 font-serif text-accent font-bold text-lg">Step 1: Set Your Intention</legend>
      <div className="space-y-2">
        <label className="text-sub font-medium block">Choose your spread.</label>
        <div className="relative">
          <select value={selectedSpreadId} onChange={e => setSelectedSpreadId(e.target.value)} className="w-full appearance-none bg-bg/50 border border-border rounded-ui p-3 text-text focus:ring-2 focus:ring-accent focus:border-accent">
            {availableSpreads.map(s => <option key={s.id} value={s.id}>{s.name} ({s.cardCount} {s.cardCount > 1 ? 'cards' : 'card'})</option>)}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-sub">
            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
          </div>
        </div>
        <p className="text-sm text-sub mt-2 px-1">{selectedSpread.description}</p>
      </div>
      <div className="space-y-2">
        <label htmlFor="reading-question" className="text-sub font-medium block">
          What is your question or focus? (Optional)
        </label>
        <textarea
          id="reading-question"
          value={question}
          onChange={e => setQuestion(e.target.value)}
          placeholder="e.g., What should I focus on this week?"
          rows={2}
          className="w-full bg-bg/50 border border-border rounded-ui p-3 text-text placeholder-sub/70 focus:ring-2 focus:ring-accent focus:border-accent transition"
        />
      </div>
    </fieldset>
  );
};

export default ReadingSetup;
