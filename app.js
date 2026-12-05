/* Demo salon website ("Your Salon") for pitching Selvaxa to salons.
 * Booking runs on Selvaxa (book.selvaxa.com). If the demo salon below exists there, its live
 * booking appears in the page; otherwise "Book" scrolls to a booking preview.
 */
(() => {
  const CONFIG = {
    salon: 'demo',                       // the demo salon's Selvaxa subdomain
    platforms: [
      'https://book.selvaxa.com',
    ],
    timeZone: 'Asia/Riyadh',
    opens: 10, closes: 22,               // 10 AM – 10 PM, every day
  };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const salonOrigin = (platform) => {
    const u = new URL(platform);
    return `${u.protocol}//${CONFIG.salon}.${u.host}`;
  };

  // ---------- Language (Arabic first, English on request) ----------
  const TEXT = {
    ar: {
      title: 'صالونكِ · Your Salon',
      langBtn: 'EN', langLabel: 'Switch to English', langAttr: 'en',
      openNow: 'مفتوح الآن', until: 'حتى ١٠ مساءً',
      opensToday: 'نفتح اليوم', at: 'الساعة ١٠ صباحًا',
      closed: 'مغلق الآن', tomorrow: 'نفتح غدًا ١٠ صباحًا',
    },
    en: {
      title: 'Your Salon · Book online',
      langBtn: 'عربي', langLabel: 'التبديل إلى العربية', langAttr: 'ar',
      openNow: 'Open now', until: 'Until 10 PM',
      opensToday: 'Opening today', at: 'At 10 AM',
      closed: 'Closed now', tomorrow: 'Opens tomorrow at 10 AM',
    },
  };

  const params = new URLSearchParams(location.search);
  const saved = (() => { try { return localStorage.getItem('site-lang'); } catch { return null; } })();
  let lang = ['ar', 'en'].includes(params.get('lang')) ? params.get('lang') : saved === 'en' ? 'en' : 'ar';
  let live = false;

  function applyLang() {
    const t = TEXT[lang];
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = t.title;

    $$('[data-en]').forEach((el) => {
      if (!el.hasAttribute('data-ar')) el.setAttribute('data-ar', el.textContent);
      el.textContent = lang === 'en' ? el.getAttribute('data-en') : el.getAttribute('data-ar');
    });
    $$('[data-en-aria]').forEach((el) => {
      if (!el.hasAttribute('data-ar-aria')) el.setAttribute('data-ar-aria', el.getAttribute('aria-label') || '');
      el.setAttribute('aria-label', lang === 'en' ? el.getAttribute('data-en-aria') : el.getAttribute('data-ar-aria'));
    });
    $$('[data-en-alt]').forEach((el) => {
      if (!el.hasAttribute('data-ar-alt')) el.setAttribute('data-ar-alt', el.alt);
      el.alt = lang === 'en' ? el.getAttribute('data-en-alt') : el.getAttribute('data-ar-alt');
    });

    const btn = $('#langBtn');
    btn.textContent = t.langBtn;
    btn.lang = t.langAttr;
    btn.setAttribute('aria-label', t.langLabel);

    updateOpenChip();
  }

  $('#langBtn').addEventListener('click', () => {
    lang = lang === 'ar' ? 'en' : 'ar';
    try { localStorage.setItem('site-lang', lang); } catch { /* private mode */ }
    // The booking widget picks its language when it loads, so reload to switch it too.
    if (live) { location.search = lang === 'en' ? '?lang=en' : ''; return; }
    applyLang();
  });

  // ---------- Open / closed, in Saudi time ----------
  function updateOpenChip() {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: CONFIG.timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date());
    const h = Number(parts.find((p) => p.type === 'hour').value);
    const t = TEXT[lang];
    let title, sub, open = false;
    if (h >= CONFIG.opens && h < CONFIG.closes) { title = t.openNow; sub = t.until; open = true; }
    else if (h < CONFIG.opens) { title = t.opensToday; sub = t.at; }
    else { title = t.closed; sub = t.tomorrow; }
    $('#openTitle').textContent = title;
    $('#openSub').textContent = sub;
    $('#openChip .dot').classList.toggle('closed', !open);
  }
  setInterval(updateOpenChip, 60_000);

  // ---------- Booking ----------
  // Before the demo salon is live: every "Book" button scrolls to the booking preview.
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-book]');
    if (!b || live) return;
    e.preventDefault();
    $('#book').scrollIntoView({ behavior: 'smooth' });
  });

  function goLive(platform) {
    live = true;
    $('#bookFrame').classList.add('is-live');
    $$('[data-book]').forEach((b) => b.setAttribute('data-saloon-book', CONFIG.salon));
    const section = document.createElement('div');
    section.setAttribute('data-saloon-booking', CONFIG.salon);
    $('#liveBooking').appendChild(section);
    const s = document.createElement('script');
    s.src = `${platform}/embed.js`;           // embed.js builds the salon address from its own host
    s.async = true;
    s.setAttribute('data-salon', CONFIG.salon);
    s.setAttribute('data-button', 'none');   // our own buttons open the pop-up
    s.setAttribute('data-lang', lang);
    document.body.appendChild(s);
  }

  // Use the first platform address where the salon exists and is active.
  (async () => {
    for (const platform of CONFIG.platforms) {
      try {
        const r = await fetch(`${salonOrigin(platform)}/api/embed/info`);
        const info = r.ok ? await r.json() : null;
        if (info && info.active !== false) { goLive(platform); return; }
      } catch { /* unreachable: try the next address */ }
    }
    // None answered: keep the booking preview.
  })();

  // ---------- Gallery lightbox ----------
  const box = $('#lightbox');
  const boxImg = $('img', box);
  let lastFocus = null;
  const closeBox = () => { box.classList.remove('open'); if (lastFocus) lastFocus.focus(); };
  $$('.g').forEach((g) => g.addEventListener('click', () => {
    const img = $('img', g);
    lastFocus = g;
    boxImg.src = img.dataset.full || img.src;
    boxImg.alt = img.alt;
    box.classList.add('open');
    $('button', box).focus();
  }));
  box.addEventListener('click', (e) => { if (e.target !== boxImg) closeBox(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && box.classList.contains('open')) closeBox(); });

  // ---------- Reveal on scroll ----------
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal').forEach((el) => io.observe(el));
  } else {
    $$('.reveal').forEach((el) => el.classList.add('in'));
  }

  applyLang();
})();
