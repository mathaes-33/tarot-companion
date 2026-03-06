const { performance } = require('perf_hooks');

// Generate 10000 mock entries
const mockEntries = Array.from({ length: 10000 }).map((_, i) => ({
  id: `entry-${i}`,
  dateISO: `2024-05-${(i % 30 + 1).toString().padStart(2, '0')}`,
  question: `What should I focus on today? ${i}`,
  drawnCards: [
    { card: { name: 'The Fool' }, position: 'Past', reversed: false },
    { card: { name: 'The Magician' }, position: 'Present', reversed: true },
    { card: { name: 'The High Priestess' }, position: 'Future', reversed: false }
  ],
  impression: 'I feel like this is a good reading.',
  interpretation: {
    outer: 'The outer interpretation is a bit complex. The outer interpretation is a bit complex. The outer interpretation is a bit complex. The outer interpretation is a bit complex.',
    inner: 'The inner interpretation is deep. The inner interpretation is deep. The inner interpretation is deep. The inner interpretation is deep.',
    whispers: ['Whisper 1', 'Whisper 2', 'Whisper 3']
  },
  createdAt: new Date().toISOString()
}));

const searchTerm = 'magician';
const searchTerms = ['fool', 'complex', 'whisper', 'priestess', 'deep', 'magician', 'good', 'reading', '100', 'notfound'];

// Baseline function (what's currently in JournalView.tsx)
function baseline(entries, term) {
  if (!term) return entries;
  const lowercasedTerm = term.toLowerCase();
  return entries.filter(entry => {
    const cardNames = entry.drawnCards.map(dc => dc.card.name).join(' ');
    const content = `${entry.dateISO} ${entry.question || ''} ${cardNames} ${entry.impression} ${entry.interpretation.outer} ${entry.interpretation.inner} ${entry.interpretation.whispers.join(' ')}`;
    return content.toLowerCase().includes(lowercasedTerm);
  });
}

// Optimized function
function precompute(entries) {
  return entries.map(entry => {
    const cardNames = entry.drawnCards.map(dc => dc.card.name).join(' ');
    const content = `${entry.dateISO} ${entry.question || ''} ${cardNames} ${entry.impression} ${entry.interpretation.outer} ${entry.interpretation.inner} ${entry.interpretation.whispers.join(' ')}`;
    return {
      entry,
      searchContent: content.toLowerCase()
    };
  });
}

function optimized(precomputedEntries, term) {
  if (!term) return precomputedEntries.map(p => p.entry);
  const lowercasedTerm = term.toLowerCase();
  return precomputedEntries.filter(p => p.searchContent.includes(lowercasedTerm)).map(p => p.entry);
}

// Warmup
for (let i = 0; i < 100; i++) {
  baseline(mockEntries, searchTerms[i % searchTerms.length]);
  const p = precompute(mockEntries);
  optimized(p, searchTerms[i % searchTerms.length]);
}

// Benchmark Baseline
const baseTimes = [];
for (let i = 0; i < searchTerms.length; i++) {
  const start = performance.now();
  baseline(mockEntries, searchTerms[i]);
  baseTimes.push(performance.now() - start);
}
const avgBase = baseTimes.reduce((a, b) => a + b) / baseTimes.length;

// Benchmark Optimized
const optTimes = [];
const pEntries = precompute(mockEntries); // precompute happens once per entries update
for (let i = 0; i < searchTerms.length; i++) {
  const start = performance.now();
  optimized(pEntries, searchTerms[i]);
  optTimes.push(performance.now() - start);
}
const avgOpt = optTimes.reduce((a, b) => a + b) / optTimes.length;

console.log(`Average Baseline Time per Keystroke: ${avgBase.toFixed(2)} ms`);
console.log(`Average Optimized Time per Keystroke: ${avgOpt.toFixed(2)} ms`);
console.log(`Improvement: ${((avgBase - avgOpt) / avgBase * 100).toFixed(2)}% faster`);
