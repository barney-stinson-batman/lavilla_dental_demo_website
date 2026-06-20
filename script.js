document.addEventListener('DOMContentLoaded', () => {

  const preloader = document.getElementById('preloader');
  if (preloader) {
    window.addEventListener('load', () => setTimeout(() => preloader.classList.add('done'), 1200));
    setTimeout(() => preloader.classList.add('done'), 2500);
  }

  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => { if (nav) nav.classList.toggle('scrolled', window.scrollY > 24); }, { passive: true });

  const burger = document.getElementById('navBurger');
  const menu   = document.getElementById('navMenu');
  let backdrop = null, menuOpen = false;
  let menuParent = menu ? menu.parentNode : null;

  const closeMenu = () => {
    menuOpen = false;
    burger && burger.classList.remove('open');
    if (menu) {
      menu.classList.remove('open');
      if (menu.parentNode === document.body && menuParent) menuParent.appendChild(menu);
    }
    document.body.style.overflow = '';
    if (backdrop && backdrop.parentNode) { backdrop.parentNode.removeChild(backdrop); backdrop = null; }
  };

  if (burger && menu) {
    burger.addEventListener('click', () => {
      if (!menuOpen) {
        menuOpen = true;
        burger.classList.add('open');
        document.body.appendChild(menu);
        menu.classList.add('open');
        document.body.style.overflow = 'hidden';
        backdrop = document.createElement('div');
        backdrop.className = 'nav-backdrop';
        backdrop.addEventListener('click', closeMenu);
        document.body.insertBefore(backdrop, menu);
      } else closeMenu();
    });
    menu.querySelectorAll('a[href]').forEach(l => {
      l.addEventListener('click', e => {
        const href = l.getAttribute('href');
        if (!href || href.startsWith('#') || href.startsWith('tel:') || href.startsWith('mailto:') || href.startsWith('http')) { closeMenu(); return; }
        e.preventDefault();
        closeMenu();
        document.body.style.opacity = '0';
        setTimeout(() => { window.location.href = href; }, 300);
      });
    });
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); } });
  }, { threshold: 0.08, rootMargin: '0px 0px -25px 0px' });
  document.querySelectorAll('.reveal-up, .reveal-right').forEach(el => observer.observe(el));

  const autoSelectors = ['.treat-card','.why-card','.testi-card','.stat-block','.proc-step','.dq-pill','.diag-leg-item'];
  document.querySelectorAll(autoSelectors.join(', ')).forEach((el,i) => {
    if (!el.classList.contains('reveal-up')) { el.classList.add('reveal-up'); el.style.transitionDelay = `${(i%5)*0.06}s`; observer.observe(el); }
  });

  const heroBg = document.querySelector('.hero-bg');
  if (heroBg) window.addEventListener('scroll', () => { heroBg.style.transform = `scale(1.05) translateY(${window.scrollY*0.16}px)`; }, { passive: true });

  document.querySelectorAll('.diag-point').forEach(p => {
    p.addEventListener('click', () => {
      const isShown = p.classList.contains('show');
      document.querySelectorAll('.diag-point').forEach(o => o.classList.remove('show'));
      if (!isShown) p.classList.add('show');
    });
  });

  const indicator = document.getElementById('openStatus');
  if (indicator) {
    const now = new Date(); const day = now.getDay(); const h = now.getHours() + now.getMinutes()/60;
    let html;
    if (day === 5) html = '<span class="open-badge closed">● Closed Today (Friday)</span>';
    else if (h >= 9 && h < 21) html = '<span class="open-badge open">● Open Now</span>';
    else if (h < 9) html = '<span class="open-badge closed">● Opens today at 9:00am</span>';
    else html = '<span class="open-badge closed">● Closed — Opens tomorrow 9am</span>';
    indicator.innerHTML = html;
  }

  const form = document.getElementById('contactForm');
  if (form) {
    const g = id => document.getElementById(id);
    const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    const err = (el,m) => { if (el) el.textContent = m; };
    const clr = el => { if (el) el.textContent = ''; };
    g('f-name') && g('f-name').addEventListener('blur', () => g('f-name').value.trim().length < 2 ? err(g('nameErr'),'Please enter your name') : clr(g('nameErr')));
    g('f-phone') && g('f-phone').addEventListener('blur', () => g('f-phone').value.trim().length < 6 ? err(g('phoneErr'),'Please enter a valid phone number') : clr(g('phoneErr')));
    form.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      if (!g('f-name')?.value.trim() || g('f-name').value.trim().length < 2) { err(g('nameErr'),'Please enter your name'); ok = false; } else clr(g('nameErr'));
      if (!g('f-phone')?.value.trim() || g('f-phone').value.trim().length < 6) { err(g('phoneErr'),'Please enter a valid phone number'); ok = false; } else clr(g('phoneErr'));
      if (!ok) return;
      if (g('btnTxt')) g('btnTxt').style.display = 'none';
      if (g('btnLoad')) g('btnLoad').style.display = 'inline';
      const btn = g('submitBtn'); if (btn) btn.disabled = true;
      setTimeout(() => {
        form.style.display = 'none';
        const s = g('formSuccess');
        if (s) { s.style.display = 'block'; s.scrollIntoView({ behavior:'smooth', block:'center' }); }
      }, 1300);
    });
  }

  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity .35s ease';
  requestAnimationFrame(() => requestAnimationFrame(() => { document.body.style.opacity = '1'; }));
  document.querySelectorAll('a[href]').forEach(link => {
    if (link.closest('#navMenu')) return;
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('tel:') || href.startsWith('mailto:') || href.startsWith('http')) return;
    link.addEventListener('click', e => { e.preventDefault(); document.body.style.opacity = '0'; setTimeout(() => { window.location.href = href; }, 300); });
  });

  document.querySelectorAll('[data-target]').forEach(el => {
    const co = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      const target = parseFloat(el.dataset.target); const isDecimal = target % 1 !== 0;
      let val = 0; const inc = target/70;
      const timer = setInterval(() => {
        val += inc;
        if (val >= target) { val = target; clearInterval(timer); }
        el.textContent = isDecimal ? val.toFixed(1) : Math.round(val).toLocaleString();
      }, 16);
      co.disconnect();
    }, { threshold: 0.5 });
    co.observe(el);
  });

  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nm-link').forEach(link => { if (link.getAttribute('href') === page) link.classList.add('active'); });

});
