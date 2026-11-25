import { create } from 'zustand';

const INITIAL_RECENT_SEARCHES = [
  'Banarasi Silk Saree',
  'Noise Cancelling Headphones',
  '750W Mixer Grinder',
  'Kumkumadi Tailam',
  'Kashmir Willow Bat',
];

export const useSearchStore = create((set, get) => ({
  recentSearches: INITIAL_RECENT_SEARCHES,

  addRecentSearch: (query) => {
    if (!query || !query.trim()) return;
    const trimmed = query.trim();
    const current = get().recentSearches;
    const filtered = current.filter((q) => q.toLowerCase() !== trimmed.toLowerCase());
    set({ recentSearches: [trimmed, ...filtered].slice(0, 10) });
  },

  removeRecentSearch: (query) => {
    set((state) => ({
      recentSearches: state.recentSearches.filter((q) => q !== query),
    }));
  },

  clearRecentSearches: () => {
    set({ recentSearches: [] });
  },
}));
