/* =============================================
   kalibxd — Media Kit
   main.js
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {

  // ─── Menu Hambúrguer ───
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = navMenu.querySelectorAll('a');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('show');
  });

  // Fecha menu ao clicar em um link
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navMenu.classList.remove('show');
    });
  });

  // ─── Animação das barras de audiência ao entrar na viewport ───
  const bars = document.querySelectorAll('.bar-fill');

  const barObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        const target = bar.dataset.width;
        bar.style.width = target + '%';
        barObserver.unobserve(bar);
      }
    });
  }, { threshold: 0.2 });

  bars.forEach(bar => barObserver.observe(bar));


  // ─── Fade-in das seções ao entrar na viewport ───
  const fadeEls = document.querySelectorAll(
    '.metric-card, .parceria-card, .diff-card, .sponsor-card, .platform-card, .age-block'
  );

  fadeEls.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  });

  const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }, (entry.target.dataset.delay || 0));
        fadeObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  // Stagger delay por grupo
  document.querySelectorAll('.metrics-grid').forEach(grid => {
    grid.querySelectorAll('.metric-card').forEach((card, i) => {
      card.dataset.delay = i * 80;
    });
  });

  document.querySelectorAll('.parceria-grid').forEach(grid => {
    grid.querySelectorAll('.parceria-card').forEach((card, i) => {
      card.dataset.delay = i * 60;
    });
  });

  document.querySelectorAll('.diff-grid').forEach(grid => {
    grid.querySelectorAll('.diff-card').forEach((card, i) => {
      card.dataset.delay = i * 70;
    });
  });

  document.querySelectorAll('.sponsors-row').forEach(row => {
    row.querySelectorAll('.sponsor-card').forEach((card, i) => {
      card.dataset.delay = i * 60;
    });
  });

  fadeEls.forEach(el => fadeObserver.observe(el));


  // ─── Nav: destaque do link ativo no scroll ───
  const sections = document.querySelectorAll('section[id]');
  const navActiveLinks = document.querySelectorAll('nav a[href^="#"]');

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navActiveLinks.forEach(link => link.classList.remove('active'));
        const active = document.querySelector(`nav a[href="#${entry.target.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(sec => navObserver.observe(sec));


  // ─── Nav: estilo 'active' inline via JS ───
  const style = document.createElement('style');
  style.textContent = `nav a.active { color: var(--purple-neon); }`;
  document.head.appendChild(style);


  // ─── Contadores animados nas métricas ───
  const counters = document.querySelectorAll('.metric-value');

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const rawText = el.textContent;

        // Extrai número e sufixo (ex: "12K" → num=12, suffix="K")
        const match = rawText.match(/^(\d+\.?\d*)(.*)$/);
        if (!match) return;

        const targetNum = parseFloat(match[1]);
        const suffix = el.innerHTML.replace(match[1], ''); // mantém <span> do sufixo
        const duration = 1200;
        const start = performance.now();

        const tick = (now) => {
          const elapsed = now - start;
          const progress = Math.min(elapsed / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
          const current = Math.round(eased * targetNum * 10) / 10;

          // Reconstrói innerHTML preservando o <span> do sufixo
          el.innerHTML = (Number.isInteger(targetNum) ? Math.round(current) : current) + suffix;

          if (progress < 1) requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);
        counterObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => counterObserver.observe(el));

  // ─── Decorative cursor follower (keeps system cursor) ───
  (function() {
    if ('ontouchstart' in window) return; // skip on touch devices

    const follower = document.createElement('div');
    follower.className = 'cursor-follower hidden';
    document.body.appendChild(follower);

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let posX = mouseX;
    let posY = mouseY;
    const speed = 0.28; // faster follow => closer to pointer

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      follower.classList.remove('hidden');
    });

    window.addEventListener('mouseleave', () => follower.classList.add('hidden'));

    const animate = () => {
      posX += (mouseX - posX) * speed;
      posY += (mouseY - posY) * speed;
      const scale = follower.classList.contains('grow') ? 1.9 : 1;
      follower.style.transform = `translate(${posX}px, ${posY}px) translate(-50%, -50%) scale(${scale})`;
      requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);

    // enlarge follower when hovering interactive elements
    const interactiveSelector = 'a, button, input, textarea, .btn-primary, .btn-outline, .hamburger';
    document.querySelectorAll(interactiveSelector).forEach(el => {
      el.addEventListener('mouseenter', () => follower.classList.add('grow'));
      el.addEventListener('mouseleave', () => follower.classList.remove('grow'));
    });

    // hide on touchstart just in case
    window.addEventListener('touchstart', () => {
      follower.style.display = 'none';
    }, { passive: true });
  })();

});