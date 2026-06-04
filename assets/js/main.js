/**
 * ═══════════════════════════════════════════════════════════════
 * Belle & Co — JavaScript Principal
 * Arquivo: assets/js/main.js
 * Versão:  1.0.0
 * ═══════════════════════════════════════════════════════════════
 */

/* ═════════════════════════════════════════
   NAVBAR — COMPORTAMENTO AO ROLAR
═════════════════════════════════════════ */
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;

  // Navbar: "scrolled" após 60px
  navbar.classList.toggle('scrolled', scrollY > 60);

  // Botão voltar ao topo
  document.getElementById('backToTop').classList.toggle('visible', scrollY > 400);
}, { passive: true });


/* ═════════════════════════════════════════
   MODAL — ESCOLHA DE UNIDADE (CTA GERAL)
   Chamado por todos os botões principais
═════════════════════════════════════════ */
function openUnitModal() {
  const modal = new bootstrap.Modal(document.getElementById('modalUnidade'));
  modal.show();

  // ══ META PIXEL EVENT — descomentar quando pixel ativo ══
  // if (typeof fbq !== 'undefined') fbq('track', 'Contact');

  // ══ GA4 EVENT — descomentar quando GA4 ativo ══
  // if (typeof gtag !== 'undefined') gtag('event', 'open_unit_modal', { event_category: 'CTA' });
}


/* ═════════════════════════════════════════
   MODAL — DETALHE DE CADA UNIDADE
   Parâmetro: 'araguaia' ou 'passeio'
═════════════════════════════════════════ */
function openUnitDetailModal(unit) {
  const modalId = unit === 'araguaia' ? 'modalAraguaia' : 'modalPasseio';
  const modal   = new bootstrap.Modal(document.getElementById(modalId));
  modal.show();

  // ══ META PIXEL EVENT ══
  // if (typeof fbq !== 'undefined') fbq('track', 'ViewContent', { content_name: unit });
}


/* ═════════════════════════════════════════
   SCROLL ANIMATIONS — IntersectionObserver
   Aplica classe .visible em .fade-up
═════════════════════════════════════════ */
(function initScrollAnimations() {
  const fadeEls = document.querySelectorAll('.fade-up');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // anima apenas uma vez
      }
    });
  }, { threshold: 0.12 });

  fadeEls.forEach(el => observer.observe(el));
})();


/* ═════════════════════════════════════════
   NAVBAR MOBILE — FECHA AO CLICAR NUM LINK
═════════════════════════════════════════ */
document.querySelectorAll('#navMenu .nav-link').forEach(link => {
  link.addEventListener('click', () => {
    const navMenu   = document.getElementById('navMenu');
    const collapse  = bootstrap.Collapse.getInstance(navMenu);
    if (collapse) collapse.hide();
  });
});


/* ═════════════════════════════════════════
   ACESSIBILIDADE — TECLADO NAS FOTOS DAS UNIDADES
   Enter ou Espaço disparam o clique
═════════════════════════════════════════ */
document.querySelectorAll('.unidade-img-wrap[tabindex]').forEach(el => {
  el.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      el.click();
    }
  });
});


/* ═════════════════════════════════════════
   VOLTAR AO TOPO
═════════════════════════════════════════ */
document.getElementById('backToTop').addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});


/* ═════════════════════════════════════════
   CONTADOR ANIMADO — SEÇÃO #NUMEROS
   Anima os valores quando entram na viewport
═════════════════════════════════════════ */
(function initCounters() {
  const counters = document.querySelectorAll('.numero-valor[data-target]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      const el       = entry.target;
      const target   = parseInt(el.dataset.target, 10);
      const suffix   = el.dataset.suffix || '';
      const duration = 1600;
      const fps      = 60;
      const totalFrames = Math.round(duration / (1000 / fps));
      let frame = 0;

      const tick = setInterval(() => {
        frame++;
        const progress = frame / totalFrames;
        const eased    = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        const current  = Math.round(eased * target);
        const formatted = target >= 1000
          ? current.toLocaleString('pt-BR')
          : current.toString();

        el.textContent = formatted + suffix;

        if (frame >= totalFrames) {
          el.textContent = (target >= 1000 ? target.toLocaleString('pt-BR') : target) + suffix;
          clearInterval(tick);
        }
      }, 1000 / fps);

      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
})();


/* ═════════════════════════════════════════
   CARROSSEL DE PRODUTOS — #produtos
═════════════════════════════════════════ */
(function initProdCarousel() {
  const track    = document.getElementById('prodTrack');
  if (!track) return;

  const viewport = track.parentElement;
  const cards    = Array.from(track.querySelectorAll('.prod-card'));
  const dotsWrap = document.getElementById('prodDots');
  const prevBtn  = document.getElementById('prodPrev');
  const nextBtn  = document.getElementById('prodNext');
  let current    = 0;

  function visibleCount() {
    if (window.innerWidth >= 992) return 3;
    if (window.innerWidth >= 576) return 2;
    return 1;
  }

  function maxIndex() {
    return Math.max(0, cards.length - visibleCount());
  }

  function buildDots() {
    dotsWrap.innerHTML = '';
    const total = maxIndex() + 1;
    for (let i = 0; i < total; i++) {
      const btn = document.createElement('button');
      btn.className = 'dot' + (i === current ? ' active' : '');
      btn.setAttribute('aria-label', 'Ir para produto ' + (i + 1));
      btn.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(btn);
    }
  }

  function goTo(index) {
    current = Math.max(0, Math.min(index, maxIndex()));
    const gap    = 24; // 1.5rem gap
    const cardW  = cards[0].offsetWidth + gap;
    track.style.transform = `translateX(-${current * cardW}px)`;
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current >= maxIndex();
    dotsWrap.querySelectorAll('.dot').forEach((d, i) =>
      d.classList.toggle('active', i === current)
    );
  }

  prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn.addEventListener('click', () => goTo(current + 1));

  buildDots();
  goTo(0);

  window.addEventListener('resize', () => {
    buildDots();
    goTo(Math.min(current, maxIndex()));
  });
})()
