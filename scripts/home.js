document.addEventListener('DOMContentLoaded', () => {

  /* =====================================================
     ROUTES
     ===================================================== */
  const routes = new Set([
    'novoDeing.html',
    'fluxograma.html',
    'sobre.html',
    'exercicios.html',
    'index.html'
  ]);

  function navigateTo(route) {
    if (!routes.has(route) && !route.startsWith('#')) return;
    window.location.href = route;
  }

  document.querySelectorAll('[data-route]').forEach(btn => {
    btn.addEventListener('click', () => navigateTo(btn.getAttribute('data-route')));
  });

  /* =====================================================
     HEADER SCROLL SHADOW
     ===================================================== */
  const topbar = document.querySelector('.topbar');
  window.addEventListener('scroll', () => {
    topbar.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });

  /* =====================================================
     SEARCH MODAL
     ===================================================== */
  const overlay      = document.getElementById('searchOverlay');
  const modal        = document.getElementById('searchModal');
  const trigger      = document.getElementById('searchTrigger');
  const closeBtn     = document.getElementById('searchClose');
  const searchInput  = document.getElementById('searchInput');
  const resultItems  = Array.from(document.querySelectorAll('.search-result'));
  let selectedIndex  = -1;

  // ---- helpers ----
  function openSearch() {
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    trigger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    // wait for transition frame then focus
    requestAnimationFrame(() => {
      requestAnimationFrame(() => searchInput.focus());
    });
    resetSelection();
    renderResults('');
  }

  function closeSearch() {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    trigger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    searchInput.value = '';
    selectedIndex = -1;
  }

  function resetSelection() {
    selectedIndex = -1;
    resultItems.forEach(el => el.classList.remove('is-selected'));
  }

  function setSelected(index) {
    resultItems.forEach(el => el.classList.remove('is-selected'));
    if (index >= 0 && index < resultItems.length) {
      selectedIndex = index;
      resultItems[index].classList.add('is-selected');
      resultItems[index].scrollIntoView({ block: 'nearest' });
    } else {
      selectedIndex = -1;
    }
  }

  // ---- live filtering ----
  function renderResults(query) {
    const q = query.trim().toLowerCase();
    resultItems.forEach(item => {
      const label = item.querySelector('.search-result__label').textContent.toLowerCase();
      const hint  = item.querySelector('.search-result__hint').textContent.toLowerCase();
      const match = !q || label.includes(q) || hint.includes(q);
      item.style.display = match ? '' : 'none';
    });
    resetSelection();
  }

  // ---- event wiring ----
  trigger.addEventListener('click', openSearch);

  closeBtn.addEventListener('click', closeSearch);

  // Click outside modal card
  overlay.addEventListener('click', e => {
    if (!modal.contains(e.target)) closeSearch();
  });

  // Keyboard: Ctrl+K / Cmd+K
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      overlay.classList.contains('is-open') ? closeSearch() : openSearch();
    }
  });

  // Keyboard inside modal
  searchInput.addEventListener('keydown', e => {
    const visible = resultItems.filter(el => el.style.display !== 'none');
    if (e.key === 'Escape') {
      closeSearch();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = visible.indexOf(resultItems[selectedIndex]) + 1;
      const visIdx = Math.min(next, visible.length - 1);
      setSelected(resultItems.indexOf(visible[visIdx]));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const cur = visible.indexOf(resultItems[selectedIndex]);
      const visIdx = Math.max(cur - 1, 0);
      setSelected(resultItems.indexOf(visible[visIdx]));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0) {
        const route = resultItems[selectedIndex].getAttribute('data-route');
        closeSearch();
        navigateTo(route);
      }
    }
  });

  // Live filter on input
  searchInput.addEventListener('input', () => renderResults(searchInput.value));

  // Click on result
  resultItems.forEach(item => {
    item.addEventListener('click', () => {
      const route = item.getAttribute('data-route');
      closeSearch();
      navigateTo(route);
    });

    // Keyboard: Enter on focused result
    item.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        const route = item.getAttribute('data-route');
        closeSearch();
        navigateTo(route);
      }
    });
  });

  /* =====================================================
     INTERSECTION OBSERVER (benefits)
     ===================================================== */
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.animationPlayState = 'running';
        obs.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px', threshold: 0.15 });

  document.querySelectorAll('.benefits').forEach(el => {
    el.style.animationPlayState = 'paused';
    observer.observe(el);
  });

});
