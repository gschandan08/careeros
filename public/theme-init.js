(() => {
  try {
    const saved = localStorage.getItem('careeros_theme_v1');
    const prefersDark =
      !saved &&
      window.matchMedia?.('(prefers-color-scheme: dark)').matches;
    const useDarkTheme = saved === 'dark' || prefersDark;

    document.documentElement.classList.toggle('dark', useDarkTheme);
    document.documentElement.style.colorScheme = useDarkTheme ? 'dark' : 'light';
  } catch {
    // Theme initialization must never prevent the application from loading.
  }
})();
