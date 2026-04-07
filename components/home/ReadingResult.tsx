
import React, { useMemo } from 'react';
import type { DrawnCard, Interpretation, Spread } from '../../types';
import Spinner from '../Spinner';

interface ReadingResultProps {
  selectedSpread: Spread;
  drawnCards: DrawnCard[];
  interpretation: Interpretation | null;
  question?: string;
  impression: string;
  setImpression: (imp: string) => void;
  handleSaveEntry: () => void;
  handleNewReading: () => void;
  handleSaveImage: (imageUrl: string, cardName: string) => void;
}

const LoadingInterpretation: React.FC = () => (
  <div className="space-y-6">
    <div className="space-y-2">
      <h3 className="font-bold text-accent text-lg">Outer</h3>
      <div className="w-full h-20 bg-border/30 rounded-lg animate-pulse"></div>
    </div>
    <div className="space-y-2">
      <h3 className="font-bold text-accent text-lg">Inner</h3>
      <div className="w-full h-20 bg-border/30 rounded-lg animate-pulse"></div>
    </div>
    <div className="space-y-2">
      <h3 className="font-bold text-accent text-lg">Whispers</h3>
      <div className="w-full h-16 bg-border/30 rounded-lg animate-pulse"></div>
    </div>
  </div>
);


const ReadingResult: React.FC<ReadingResultProps> = ({
  selectedSpread,
  drawnCards,
  interpretation,
  question,
  impression,
  setImpression,
  handleSaveEntry,
  handleNewReading,
  handleSaveImage
}) => {
  const isLoading = interpretation === null;

    const memoizedDrawnCards = useMemo(() => (
    drawnCards.map((dc, i) => (
            <div key={i} className="text-center space-y-2 flex flex-col items-center opacity-0 animate-flip-in" style={{ animationDelay: `${i * 150}ms` }}>
              <h3 className="text-lg font-bold text-accent">{dc.position}</h3>
              {dc.imageUrl ? (
                <div className="relative group w-full">
                  <img src={dc.imageUrl} alt={`AI generated art for ${dc.card.name}`} className="rounded-card shadow-md w-full" />
                  <button 
                    onClick={() => handleSaveImage(dc.imageUrl!, dc.card.name)}
                    className="absolute bottom-2 right-2 bg-black/50 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    aria-label="Save Image"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                    </svg>
                  </button>
                </div>
              ) : (
                <div className="w-full aspect-[3/4] bg-border/30 rounded-card flex items-center justify-center animate-pulse">
                  <Spinner message="" />
                </div>
              )}
              <p className="font-semibold text-text">{dc.card.name}</p>
              <p className="text-sm text-sub">{dc.reversed ? '(Reversed)' : '(Upright)'}</p>
            </div>
          ))
  ), [drawnCards, handleSaveImage]);

  return (
    <section>
      <div className="bg-surface rounded-card shadow-main p-6 space-y-6 card-border animate-fade-in">
        <h2 className="text-3xl font-serif font-bold text-accent mb-2 text-center">{selectedSpread.name} Reading</h2>

        <div className="grid gap-6" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(180px, 1fr))` }}>
          {memoizedDrawnCards}
        </div>

        {question && (
          <div className="border-t border-border pt-4">
            <h3 className="font-bold text-accent text-lg">Your Question</h3>
            <p className="italic text-sub">"{question}"</p>
          </div>
        )}

        <div className="border-t border-border pt-4 font-serif">
          {isLoading ? <LoadingInterpretation /> : (
            <div className="space-y-6">
              <div>
                <h3 className="font-bold text-accent text-lg">Outer</h3>
                <p className="text-text/90 whitespace-pre-wrap">{interpretation?.outer}</p>
              </div>
              <div>
                <h3 className="font-bold text-accent text-lg">Inner</h3>
                <p className="text-text/90 whitespace-pre-wrap">{interpretation?.inner}</p>
              </div>
              <div>
                <h3 className="font-bold text-accent text-lg">Whispers for Reflection</h3>
                <ul className="list-disc list-inside space-y-1 text-text/90">
                  {interpretation?.whispers.map((w, i) => <li key={i}>{w}</li>)}
                </ul>
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-border pt-4">
          <label htmlFor="impression" className="font-bold text-accent text-lg block mb-2">
            Your Personal Impression
          </label>
          <textarea
            id="impression"
            value={impression}
            onChange={e => setImpression(e.target.value)}
            placeholder="How does this reading feel to you? What thoughts or feelings come up?"
            rows={4}
            className="w-full bg-bg/50 border border-border rounded-ui p-3 text-text placeholder-sub/70 focus:ring-2 focus:ring-accent focus:border-accent transition font-sans"
            disabled={isLoading}
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-4 pt-4">
          <button onClick={handleNewReading} className="flex-1 bg-border text-text font-bold py-3 px-4 rounded-ui hover:bg-border/70 transition-colors">
            New Reading
          </button>
          <button onClick={handleSaveEntry} disabled={isLoading} className="flex-1 bg-accent text-accent-dark font-bold py-3 px-4 rounded-ui hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed">
            {isLoading ? 'Interpreting...' : 'Save to Journal'}
          </button>
        </div>
      </div>
    </section>
  );
};

export default ReadingResult;
