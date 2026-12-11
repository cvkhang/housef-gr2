import { create } from 'zustand';

const STORAGE_KEY = 'housef-theme';

const getInitialTheme = () => {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved === 'dark' ? 'dark' : 'light';
};

const applyTheme = (theme) => {
  document.documentElement.classList.toggle('dark', theme === 'dark');
};

const useThemeStore = create((set) => ({
  theme: getInitialTheme(),

  setTheme: (theme) => {
    localStorage.setItem(STORAGE_KEY, theme);
    applyTheme(theme);
    set({ theme });
  },

  toggleTheme: () => set((state) => {
    const next = state.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem(STORAGE_KEY, next);
    applyTheme(next);
    return { theme: next };
  }),

  initTheme: () => {
    const theme = getInitialTheme();
    applyTheme(theme);
    return set({ theme });
  },
}));

export default useThemeStore;
