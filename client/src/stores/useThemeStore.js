import { create } from 'zustand';

const getInitialTheme = () => {
  const saved = localStorage.getItem('housef-theme');
  if (saved) return saved;
  return 'light';
};

const useThemeStore = create((set) => ({
  theme: getInitialTheme(),

  toggleTheme: () => set((state) => {
    const next = state.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('housef-theme', next);

    document.documentElement.classList.add('theme-transitioning');
    document.documentElement.classList.toggle('light', next === 'light');

    setTimeout(() => {
      document.documentElement.classList.remove('theme-transitioning');
    }, 350);

    return { theme: next };
  }),

  initTheme: () => {
    const theme = getInitialTheme();
    document.documentElement.classList.toggle('light', theme === 'light');
    return set({ theme });
  },
}));

export default useThemeStore;
