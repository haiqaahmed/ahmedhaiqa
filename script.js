// Case studies keep Playground marked (data-nav). Shows the section named in the address (#work, #playground, #notes, #lore) and marks its link.
const links = [...document.querySelectorAll('.side-nav a')];
const sections = [...document.querySelectorAll('main section')];

function show() {
  const id = location.hash.slice(1);
  const current = sections.find((s) => s.id === id) || sections[0];
  sections.forEach((s) => { s.hidden = s !== current; });
  links.forEach((a) => {
    if (a.hash === `#${current.dataset.nav || current.id}`) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  window.scrollTo(0, 0);
}

addEventListener('hashchange', show);
show();
