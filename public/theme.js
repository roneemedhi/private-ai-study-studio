// Pre-paint theme: saved choice wins, else prefers-color-scheme. External
// file only, so it runs under script-src 'self' with no unsafe-inline.
(function () {
  var key = 'private-ai-study-studio:theme';
  var theme = null;
  try { theme = window.localStorage.getItem(key); } catch (e) { theme = null; }
  if (theme !== 'light' && theme !== 'dark') {
    theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
})();
