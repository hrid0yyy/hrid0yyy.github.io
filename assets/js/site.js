// Site behaviour. Everything here is an enhancement: the pages read fine without it.
(function () {
  'use strict';
  const root = document.documentElement;

  /* ---------- Theme: system, light, dark ---------- */
  const dark = window.matchMedia('(prefers-color-scheme: dark)');
  let setting = root.getAttribute('data-theme-setting') || 'system';

  function applyTheme() {
    const theme = setting === 'system' ? (dark.matches ? 'dark' : 'light') : setting;
    root.setAttribute('data-theme-setting', setting);
    root.setAttribute('data-theme', theme);
    document.querySelectorAll('table').forEach(t => t.classList.toggle('table-dark', theme === 'dark'));
    const button = document.getElementById('light-toggle');
    if (button) button.setAttribute('aria-label', 'Change theme, now ' + setting);
    if (zoom) zoom.update({ background: getComputedStyle(root).getPropertyValue('--global-bg-color') });
  }

  const zoom = typeof mediumZoom === 'function' ? mediumZoom('[data-zoomable]') : null;
  applyTheme();
  dark.addEventListener('change', applyTheme);

  document.getElementById('light-toggle').addEventListener('click', function () {
    setting = { system: 'light', light: 'dark', dark: 'system' }[setting];
    try { localStorage.setItem('theme', setting); } catch (e) { /* storage blocked */ }
    applyTheme();
  });

  /* ---------- Reading progress ---------- */
  const progress = document.getElementById('progress');
  function updateProgress() {
    progress.max = Math.max(1, root.scrollHeight - window.innerHeight);
    progress.value = window.scrollY;
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  /* ---------- Abs and Bib panels ---------- */
  document.querySelectorAll('[data-panel]').forEach(button => {
    button.addEventListener('click', function (event) {
      event.preventDefault();
      const entry = button.closest('li');
      const open = button.getAttribute('aria-expanded') !== 'true';
      entry.querySelectorAll('[data-panel]').forEach(b => {
        const on = open && b === button;
        b.setAttribute('aria-expanded', on);
        document.getElementById(b.dataset.panel).classList.toggle('open', on);
      });
    });
  });

  // They act as buttons, so the space bar must work as well as Enter.
  document.querySelectorAll('a[role="button"]').forEach(link => {
    link.addEventListener('keydown', function (event) {
      if (event.key !== ' ') return;
      event.preventDefault();
      link.click();
    });
  });

  /* ---------- Copy BibTeX ---------- */
  document.querySelectorAll('.copy-bib').forEach(button => {
    button.addEventListener('click', async function () {
      const pre = button.parentElement.querySelector('pre');
      try {
        await navigator.clipboard.writeText(pre.textContent);
        button.textContent = 'Copied';
      } catch (e) {
        getSelection().selectAllChildren(pre);
        button.textContent = 'Press Ctrl+C';
      }
      setTimeout(() => { button.textContent = 'Copy'; }, 1800);
    });
  });

  /* ---------- Publication filter ---------- */
  const search = document.getElementById('bibsearch');
  if (search) {
    const year = document.getElementById('publication-year');
    const status = document.getElementById('publication-filter-status');
    const groups = Array.from(document.querySelectorAll('.pub-year'));
    groups.forEach(g => year.add(new Option(g.dataset.year, g.dataset.year)));

    const filter = function () {
      const term = search.value.trim().toLowerCase();
      let shown = 0, total = 0;
      groups.forEach(group => {
        let inGroup = 0;
        group.querySelectorAll('ol.bibliography > li').forEach(item => {
          const match = (!year.value || year.value === group.dataset.year) &&
            item.textContent.toLowerCase().includes(term);
          item.hidden = !match;
          total++;
          if (match) inGroup++;
        });
        group.hidden = !inGroup;
        shown += inGroup;
      });
      status.textContent = shown
        ? 'Showing ' + shown + ' of ' + total + ' publications.'
        : 'No publications match these filters.';
    };
    search.addEventListener('input', filter);
    year.addEventListener('change', filter);
    filter();
  }

  /* ---------- Contact form ---------- */
  const form = document.querySelector('.contact-form');
  if (form) {
    const status = form.querySelector('.form-status');
    const submit = form.querySelector('button[type="submit"]');

    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      const data = new FormData(form);
      const value = key => (data.get(key) || '').toString().trim();
      const name = value('name'), email = value('email'), message = value('message');

      if (!name || !email || !message) {
        status.textContent = 'Add your name, email and a message.';
        form.elements[!name ? 'name' : !email ? 'email' : 'message'].focus();
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        status.textContent = 'That email address looks incomplete.';
        form.elements.email.focus();
        return;
      }

      submit.disabled = true;
      status.textContent = 'Sending your message.';
      try {
        const response = await fetch(form.action, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name: name, email: email, message: message, _replyto: email })
        });
        if (!response.ok) throw new Error('Request failed: ' + response.status);
        form.reset();
        status.textContent = 'Sent. I will reply to the address you gave.';
      } catch (error) {
        console.error(error);
        status.textContent = 'That did not send. Email sm.mahbub068@gmail.com instead.';
      } finally {
        submit.disabled = false;
      }
    });
  }
})();
