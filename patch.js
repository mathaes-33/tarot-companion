const fs = require('fs');
const file = 'components/views/JournalView.tsx';
let content = fs.readFileSync(file, 'utf8');

const oldStr = `  const filteredEntries = useMemo(() => {
    if (!searchTerm) return entries;
    const lowercasedTerm = searchTerm.toLowerCase();
    return entries.filter(entry => {
      const cardNames = entry.drawnCards.map(dc => dc.card.name).join(' ');
      const content = \`\${entry.dateISO} \${entry.question || ''} \${cardNames} \${entry.impression} \${entry.interpretation.outer} \${entry.interpretation.inner} \${entry.interpretation.whispers.join(' ')}\`;
      return content.toLowerCase().includes(lowercasedTerm);
    });
  }, [entries, searchTerm]);`;

const newStr = `  const searchableEntries = useMemo(() => {
    return entries.map(entry => {
      const cardNames = entry.drawnCards.map(dc => dc.card.name).join(' ');
      const content = \`\${entry.dateISO} \${entry.question || ''} \${cardNames} \${entry.impression} \${entry.interpretation.outer} \${entry.interpretation.inner} \${entry.interpretation.whispers.join(' ')}\`;
      return { entry, searchContent: content.toLowerCase() };
    });
  }, [entries]);

  const filteredEntries = useMemo(() => {
    if (!searchTerm) return entries;
    const lowercasedTerm = searchTerm.toLowerCase();
    return searchableEntries.filter(s => s.searchContent.includes(lowercasedTerm)).map(s => s.entry);
  }, [entries, searchableEntries, searchTerm]);`;

content = content.replace(oldStr, newStr);
fs.writeFileSync(file, content);
console.log('Done.');
