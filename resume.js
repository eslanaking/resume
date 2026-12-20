// Standard links and native <details> are usable without scripting.
(() => {
  const header = document.querySelector('.topbar');
  const nav = document.querySelector('#navigation');
  const menu = header.querySelector('.menu-toggle');
  const mobile = matchMedia('(max-width: 47rem)');
  const links = [...nav.querySelectorAll('a'), header.querySelector('.contact-button')];
  const sections = links.map(link => document.querySelector(link.hash));

  function setMenu(open) {
    nav.classList.toggle('visible', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  }
  header.classList.add('enhanced');
  menu.hidden = false;
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('visible')));
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('visible')) {
      setMenu(false);
      menu.focus();
    }
  });
  header.addEventListener('focusout', e => {
    if (!header.contains(e.relatedTarget)) setMenu(false);
  });
  mobile.addEventListener('change', () => setMenu(false));

  function highlight() {
    let current = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= header.offsetHeight + 42) current = i;
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      current = sections.length - 1;
    }
    links.forEach((link, i) => {
      if (i === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', highlight, {passive:true});
  window.addEventListener('resize', highlight);
  window.addEventListener('pageshow', highlight);
  highlight();

  const roles = [...document.querySelectorAll('.career details')];
  const all = document.getElementById('toggle-all');
  const allOpen = () => roles.every(role => role.open);
  const label = () => { all.textContent = allOpen() ? 'Collapse all roles' : 'Expand all roles'; };
  all.hidden = false;
  all.addEventListener('click', () => {
    const expand = !allOpen();
    roles.forEach(role => { role.open = expand; });
    label();
  });
  roles.forEach(role => role.addEventListener('toggle', label));
  label();
  let openBeforePrint = [];
  window.addEventListener('beforeprint', () => {
    openBeforePrint = roles.map(role => role.open);
    roles.forEach(role => { role.open = true; });
  });
  window.addEventListener('afterprint', () => {
    roles.forEach((role, i) => { role.open = openBeforePrint[i]; });
  });

  const copyButton = document.querySelector('.copy');
  const email = document.querySelector('.email');
  const message = document.querySelector('#copy-message');
  let timeout;
  if (navigator.clipboard?.writeText) {
    copyButton.hidden = false;
    copyButton.addEventListener('click', async () => {
      clearTimeout(timeout);
      try {
        await navigator.clipboard.writeText(email.textContent);
        copyButton.querySelector('use').setAttribute('href', '#check');
        message.textContent = 'Email address copied';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(email);
        window.getSelection().removeAllRanges();
        window.getSelection().addRange(range);
        message.textContent = 'Address selected. Use Copy to save it.';
      }
      timeout = setTimeout(() => {
        message.textContent = '';
        copyButton.querySelector('use').setAttribute('href', '#copy');
      }, 3000);
    });
  }
})();
