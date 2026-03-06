import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { JournalEntry } from '../types';
import { LS_ENTRIES_KEY } from '../constants';

interface JournalState {
  entries: JournalEntry[];
  addEntry: (entry: JournalEntry) => void;
  setEntries: (entries: JournalEntry[]) => void;
}

export const useJournalStore = create<JournalState>()(
  persist(
    (set) => ({
      entries: [],
      addEntry: (entry) => set((state) => {
        const newTime = new Date(entry.createdAt).getTime();
        let left = 0;
        let right = state.entries.length - 1;

        while (left <= right) {
          const mid = Math.floor((left + right) / 2);
          const midTime = new Date(state.entries[mid].createdAt).getTime();

          if (midTime === newTime) {
            left = mid;
            break;
          } else if (midTime < newTime) {
            right = mid - 1;
          } else {
            left = mid + 1;
          }
        }

        const newEntries = [...state.entries];
        newEntries.splice(left, 0, entry);
        return { entries: newEntries };
      }),
      setEntries: (entries) => set({ entries }),
    }),
    {
      name: LS_ENTRIES_KEY,
      storage: createJSONStorage(() => localStorage),
    }
  )
);
