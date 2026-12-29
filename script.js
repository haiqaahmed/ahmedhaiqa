// Shows the section named in the address (#work, #lore, #notes, #mark) and marks its link.
const links = [...document.querySelectorAll('.side-nav a')];
const sections = [...document.querySelectorAll('main section')];

function show() {
  const id = location.hash.slice(1);
  const current = sections.find((s) => s.id === id) || sections[0];
  sections.forEach((s) => { s.hidden = s !== current; });
  links.forEach((a) => {
    if (a.hash === `#${current.id}`) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  window.scrollTo(0, 0);
}

addEventListener('hashchange', show);
show();

// The pen marks in the intro draw in order when the page opens.
// Any that are further down draw when you scroll to them.
const pen = new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target }) => {
  if (!isIntersecting) return;
  target.classList.add('seen');
  if (performance.now() > 3000) target.classList.add('late');
  pen.unobserve(target);
}), { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.drawn').forEach((mark) => pen.observe(mark));
