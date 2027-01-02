// This site's own additions to al-folio: keyboard access to the Abs and Bib
// buttons, the year filter on the publications page, search/sort/pagination on
// the open source page, and the contact form.
(function () {
  'use strict';

  /* ---------- Abs and Bib act as buttons, so the keyboard must reach them ---------- */
  document.querySelectorAll('.links a.abstract, .links a.bibtex').forEach(link => {
    link.tabIndex = 0;
    link.addEventListener('keydown', function (event) {
      if (event.key !== ' ' && event.key !== 'Enter') return;
      event.preventDefault();
      link.click();
    });
  });

  /* ---------- Publication year filter, next to al-folio's own text filter ---------- */
  const search = document.getElementById('bibsearch');
  const year = document.getElementById('publication-year');
  if (search && year) {
    const status = document.getElementById('publication-filter-status');
    const headings = Array.from(document.querySelectorAll('.publications h2.bibliography'));
    headings.forEach(h => year.add(new Option(h.textContent.trim(), h.textContent.trim())));
    search.setAttribute('aria-label', 'Filter publications');
    year.parentElement.hidden = false;

    const update = function () {
      let shown = 0, total = 0;
      headings.forEach(heading => {
        const list = heading.nextElementSibling;
        const hide = year.value !== '' && year.value !== heading.textContent.trim();
        heading.hidden = hide;
        list.hidden = hide;
        const items = Array.from(list.children);
        total += items.length;
        if (!hide) shown += items.filter(li => !li.classList.contains('unloaded')).length;
      });
      status.textContent = shown
        ? 'Showing ' + shown + ' of ' + total + ' publications.'
        : 'No publications match these filters.';
    };
    // Wait a tick, so al-folio's filter has marked the entries first.
    const later = () => setTimeout(update, 0);
    search.addEventListener('input', later);
    year.addEventListener('change', update);
    window.addEventListener('hashchange', later);
    window.addEventListener('load', later);
    update();
  }

  /* ---------- Contributions search, sort and pagination ---------- */
  const contribList = document.getElementById('contributions-list');
  const contribControls = document.getElementById('contributions-controls');
  if (contribList && contribControls) {
    const contribSearchWrap = document.getElementById('contributions-search-wrap');
    const contribSearch = document.getElementById('contributions-search');
    const contribSort = document.getElementById('contributions-sort');
    const contribStatus = document.getElementById('contributions-status');
    const contribPagination = document.getElementById('contributions-pagination');
    const contribPaginationList = contribPagination.querySelector('.pagination');
    const allItems = Array.from(contribList.children);
    const pageSize = 5;
    let currentPage = 1;

    if (contribSearchWrap) contribSearchWrap.hidden = false;
    contribControls.hidden = false;

    const compareItems = function (a, b, mode) {
      const dateA = a.dataset.merged || '';
      const dateB = b.dataset.merged || '';
      const starsA = parseInt(a.dataset.stars || '0', 10);
      const starsB = parseInt(b.dataset.stars || '0', 10);
      const projA = a.dataset.project || '';
      const projB = b.dataset.project || '';

      if (mode === 'stars') {
        return (starsB - starsA) || dateB.localeCompare(dateA) || projA.localeCompare(projB);
      }
      if (mode === 'oldest') {
        return dateA.localeCompare(dateB) || (starsB - starsA) || projA.localeCompare(projB);
      }
      if (mode === 'project') {
        return projA.localeCompare(projB) || dateB.localeCompare(dateA);
      }
      return dateB.localeCompare(dateA) || (starsB - starsA) || projA.localeCompare(projB);
    };

    const makePageItem = function (label, page, disabled, isCurrent, ariaLabel) {
      const li = document.createElement('li');
      li.className = 'page-item' + (isCurrent ? ' active' : '') + (disabled ? ' disabled' : '');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'page-link';
      btn.textContent = label;
      btn.disabled = disabled;
      if (ariaLabel) btn.setAttribute('aria-label', ariaLabel);
      if (isCurrent) btn.setAttribute('aria-current', 'page');
      if (!disabled && !isCurrent) {
        btn.addEventListener('click', function () {
          currentPage = page;
          render();
          const anchor = contribSearchWrap || contribControls;
          const rect = anchor.getBoundingClientRect();
          if (rect.top < 0) {
            const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            anchor.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
          }
        });
      }
      li.appendChild(btn);
      return li;
    };

    const render = function () {
      const query = (contribSearch.value || '').trim().toLowerCase();
      const terms = query ? query.split(/\s+/) : [];
      const mode = contribSort.value || 'newest';

      const sorted = allItems.slice().sort((a, b) => compareItems(a, b, mode));
      sorted.forEach(item => contribList.appendChild(item));

      const matched = sorted.filter(item => {
        if (!terms.length) return true;
        const haystack = item.dataset.search || '';
        return terms.every(term => haystack.includes(term));
      });

      const totalPages = Math.max(1, Math.ceil(matched.length / pageSize));
      if (currentPage > totalPages) currentPage = totalPages;

      const startIdx = (currentPage - 1) * pageSize;
      const endIdx = Math.min(startIdx + pageSize, matched.length);
      const visibleSet = new Set(matched.slice(startIdx, endIdx));

      sorted.forEach(item => {
        item.hidden = !visibleSet.has(item);
      });

      if (matched.length === 0) {
        contribStatus.textContent = 'No contributions match these filters.';
      } else if (terms.length > 0) {
        contribStatus.textContent =
          'Showing ' + (startIdx + 1) + '-' + endIdx + ' of ' + matched.length +
          ' matching contributions (' + allItems.length + ' total).';
      } else {
        contribStatus.textContent =
          'Showing ' + (startIdx + 1) + '-' + endIdx + ' of ' + allItems.length + ' contributions.';
      }

      contribPaginationList.textContent = '';
      if (totalPages > 1) {
        contribPagination.hidden = false;
        contribPaginationList.appendChild(makePageItem('Previous', currentPage - 1, currentPage === 1, false, 'Previous page'));
        for (let p = 1; p <= totalPages; p++) {
          contribPaginationList.appendChild(makePageItem(String(p), p, false, p === currentPage, 'Page ' + p));
        }
        contribPaginationList.appendChild(makePageItem('Next', currentPage + 1, currentPage === totalPages, false, 'Next page'));
      } else {
        contribPagination.hidden = true;
      }
    };

    const resetAndRender = function () {
      currentPage = 1;
      render();
    };

    contribSearch.addEventListener('input', resetAndRender);
    contribSort.addEventListener('change', resetAndRender);
    render();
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
        status.textContent = 'That did not send. Email ' + form.dataset.email + ' instead.';
      } finally {
        submit.disabled = false;
      }
    });
  }
})();
