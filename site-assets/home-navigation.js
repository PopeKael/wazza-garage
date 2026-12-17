const brand = document.querySelector('.brand');

brand?.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (location.pathname !== '/' && location.pathname !== '/index.html') return;
  event.preventDefault();
  history.replaceState(history.state, '', '/');
  window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
});
