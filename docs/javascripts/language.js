// The language selector goes to the same page in the other language. The theme
// does this too, but not when one of the languages is at the root of the site.
document.addEventListener('click', ({ target }) => {
  const link = target.closest('.md-select__link[hreflang]');
  if (!link) return;
  const page = location.pathname.replace(/^\/es(?=\/)/, '');
  link.href = (link.hreflang === 'es' ? '/es' : '') + page;
}, true);
