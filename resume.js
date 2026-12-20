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
    header.classList.toggle('menu-open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  }
  header.classList.add('enhanced');
  menu.hidden = false;
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('visible')));
  document.addEventListener('click', e => {
    if (nav.classList.contains('visible') && !menu.contains(e.target)) setMenu(false);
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

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const light = document.querySelector('.light');
  const bloom = document.querySelector('.bloom');
  const portrait = document.querySelector('.portrait');
  const education = document.querySelector('#education');
  const wash = document.querySelector('.wash');
  const contact = document.querySelector('#contact');
  const dusk = document.querySelector('.dusk');
  const planes = [light, bloom, portrait, wash, dusk];
  let active = -1;
  let frame = null;

  function move(layer, x, y) {
    const position = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0)';
    if (layer.style.transform !== position) layer.style.transform = position;
  }

  function render() {
    frame = null;
    const top = Math.max(0, window.scrollY);
    const height = window.innerHeight;
    const threshold = header.offsetHeight + 42;
    const bounds = sections.map(section => section.getBoundingClientRect());
    let current = 0;
    bounds.forEach((rect,i) => { if (rect.top <= threshold) current = i; });
    if (height + top >= document.documentElement.scrollHeight - 4) current = sections.length - 1;

    header.classList.toggle('raised', top > 16);
    if (current !== active) {
      links.forEach((link,i) => {
        if (i === current) link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      });
      active = current;
    }
    if (motion.matches) return;

    // Stay inside the space reserved for each layer, even at high zoom.
    if (bounds[0].bottom > 0) {
      move(light, -top * .075, top * .29);
      move(bloom, top * .07, -top * .065);
      move(portrait, 0, mobile.matches ? Math.min(14,top * .06) : Math.min(60,top * .115));
    }
    function shiftBackground(section, layer, speed) {
      const rect = bounds[sections.indexOf(section)];
      if (rect.bottom <= 0 || rect.top >= height) return;
      const distance = height / 2 - (rect.top + rect.height / 2);
      const limit = rect.height * .2;
      move(layer, 0, Math.max(-limit, Math.min(limit, distance * speed)));
    }
    shiftBackground(education, wash, .19);
    shiftBackground(contact, dusk, .22);
  }
  function schedule() {
    if (frame === null) frame = requestAnimationFrame(render);
  }
  window.addEventListener('scroll', schedule, {passive: true});
  window.addEventListener('resize', schedule);
  window.addEventListener('pageshow', schedule);
  motion.addEventListener('change', () => {
    planes.forEach(layer => layer.style.removeProperty('transform'));
    schedule();
  });
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(schedule);
    sections.forEach(section => observer.observe(section));
  }
  render();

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
