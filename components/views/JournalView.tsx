import React, { useState, useMemo } from 'react';
import { useJournalStore } from '../../store/journalStore';
import { JournalIcon } from '../icons/NavIcons';
import { useUiStore } from '../../store/uiStore';

const JournalView: React.FC = () => {
  const { entries } = useJournalStore();
  const { setActiveView } = useUiStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedEntryId, setExpandedEntryId] = useState<string | null>(entries[0]?.id || null);

  const searchableEntries = useMemo(() => {
    return entries.map(entry => {
      const cardNames = entry.drawnCards.map(dc => dc.card.name).join(' ');
      const content = `${entry.dateISO} ${entry.question || ''} ${cardNames} ${entry.impression} ${entry.interpretation.outer} ${entry.interpretation.inner} ${entry.interpretation.whispers.join(' ')}`;
      return { entry, searchContent: content.toLowerCase() };
    });
  }, [entries]);

  const filteredEntries = useMemo(() => {
    if (!searchTerm) return entries;
    const lowercasedTerm = searchTerm.toLowerCase();
    return searchableEntries.filter(s => s.searchContent.includes(lowercasedTerm)).map(s => s.entry);
  }, [entries, searchableEntries, searchTerm]);

  const toggleEntry = (id: string) => {
    setExpandedEntryId(expandedEntryId === id ? null : id);
  };
  
  return (
    <div className="space-y-6 font-serif">
      <h2 className="text-3xl font-bold text-accent text-center">Your Journal</h2>
      
      {entries.length > 0 && (
        <div className="sticky top-[73px] z-[5] bg-bg/80 backdrop-blur-sm py-2 -mx-2 px-2">
          <input
            type="search"
            placeholder="Search by card, date, or text..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-surface border border-border rounded-ui p-3 text-text placeholder-sub/70 focus:ring-2 focus:ring-accent focus:border-accent transition-colors font-sans"
          />
        </div>
      )}

      {filteredEntries.length > 0 ? (
        <ul className="space-y-4">
          {filteredEntries.map(entry => {
            const isExpanded = expandedEntryId === entry.id;
            return (
              <li key={entry.id} className="bg-surface rounded-card shadow-main overflow-hidden card-border">
                <button 
                  onClick={() => toggleEntry(entry.id)} 
                  className="w-full text-left p-4 hover:bg-border/30 transition-colors rounded-t-card focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                  aria-expanded={isExpanded}
                  aria-controls={`entry-content-${entry.id}`}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <strong className="text-lg text-text">{entry.drawnCards.map(dc => dc.card.name).join(', ')}</strong>
                      <p className="text-sm text-sub">{new Date(entry.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className={`transform transition-transform text-sub ${isExpanded ? 'rotate-180' : 'rotate-0'}`}>▼</span>
                  </div>
                  {!isExpanded && <p className="text-sub mt-2 truncate">{entry.question ? `"${entry.question}"` : (entry.impression || entry.interpretation.outer)}</p>}
                </button>
                
                <div 
                  id={`entry-content-${entry.id}`}
                  className={`transition-all duration-500 ease-soft overflow-hidden ${isExpanded ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}`}
                >
                  <div className="p-4 border-t border-border space-y-4">
                     <div>
                        <h4 className="font-bold text-accent">Date</h4>
                        <p>{new Date(entry.createdAt).toLocaleString()}</p>
                     </div>
                     {entry.question && (
                      <div>
                        <h4 className="font-bold text-accent">Your Question</h4>
                        <p className="whitespace-pre-wrap italic">"{entry.question}"</p>
                      </div>
                     )}
                     <div>
                        <h4 className="font-bold text-accent">Card(s) Drawn</h4>
                        <div className="grid gap-4 mt-2" style={{gridTemplateColumns: `repeat(auto-fit, minmax(150px, 1fr))`}}>
                        {entry.drawnCards.map((dc, i) => (
                          <div key={i} className="space-y-2">
                            {dc.imageUrl && (
                                <img src={dc.imageUrl} alt={`Art for ${dc.card.name}`} className="rounded-lg shadow-md w-full" />
                            )}
                            <p>
                              <strong>{dc.position}:</strong> {dc.card.name} {dc.reversed ? '(Reversed)' : ''}
                            </p>
                          </div>
                        ))}
                        </div>
                     </div>
                     <div>
                        <h4 className="font-bold text-accent">Impression</h4>
                        <p className="whitespace-pre-wrap">{entry.impression || 'No impression recorded.'}</p>
                     </div>
                      <div>
                        <h4 className="font-bold text-accent">Outer</h4>
                        <p>{entry.interpretation.outer}</p>
                     </div>
                     <div>
                        <h4 className="font-bold text-accent">Inner</h4>
                        <p>{entry.interpretation.inner}</p>
                     </div>
                     <div>
                        <h4 className="font-bold text-accent">Whispers</h4>
                        <ul className="list-disc list-inside">
                           {entry.interpretation.whispers.map((w,i)=><li key={i}>{w}</li>)}
                        </ul>
                     </div>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      ) : (
        <div className="text-center text-sub py-10">
          {entries.length === 0 ? (
             <div className="text-center text-sub py-16 px-6 bg-surface rounded-card card-border">
              <JournalIcon className="w-16 h-16 mx-auto text-sub/50 mb-4" />
              <h3 className="text-xl font-serif text-text mb-2">Your Journal Awaits</h3>
              <p>The story of your journey will be written here.</p>
              <button onClick={() => setActiveView('home')} className="mt-4 font-sans bg-accent text-accent-dark font-bold py-2 px-6 rounded-ui hover:opacity-90 transition-opacity">
                Draw Your First Card
              </button>
            </div>
          ) : (
            <p>No entries match your search.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default JournalView;