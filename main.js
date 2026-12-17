(() => {
  const html = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const themeLabel = document.getElementById('theme-label');
  const metaTheme = document.querySelector('meta[name="theme-color"]');

  function syncThemeUI(theme) {
    html.setAttribute('data-theme', theme);
    if (themeBtn) themeBtn.setAttribute('aria-pressed', String(theme === 'light'));
    if (themeLabel) themeLabel.textContent = theme === 'light' ? 'Oscuro' : 'Claro';
    if (metaTheme) metaTheme.setAttribute('content', theme === 'light' ? '#F5F3EE' : '#0A0B0E');
  }

  syncThemeUI(html.getAttribute('data-theme') || 'dark');

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      syncThemeUI(next);
      try {
        localStorage.setItem('rp-theme', next);
      } catch {}
    });
  }

  // Menú móvil
  const menuBtn = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  if (menuBtn && drawer) {
    function setMenu(open) {
      menuBtn.setAttribute('aria-expanded', String(open));
      drawer.hidden = !open;
      drawer.classList.toggle('is-open', open);
    }

    menuBtn.addEventListener('click', () => {
      const open = menuBtn.getAttribute('aria-expanded') !== 'true';
      setMenu(open);
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menuBtn.focus();
      }
    });
  }

  // Cosa viva: selector de escenario corporativo / conferencia
  const scenarios = {
    'empresa-inicio': {
      format: 'Consultoría directiva · Estructuración inicial',
      summary: 'Sesiones estratégicas con propietarios y equipo directivo para definir plan de compensación, hoja de ruta de lanzamiento y sistema educativo base antes de abrir mercado.',
      serviceValue: 'Asesoría empresarial (empresa en inicio)',
      ctaText: 'Solicitar propuesta para empresa en inicio',
      bullets: [
        'Diseño y estructuración de planes de compensación sostenibles.',
        'Definición del sistema de arranque rápido (30 a 90 días) para primeros distribuidores.',
        'Alineación estratégica entre dirección corporativa y líderes fundadores.'
      ]
    },
    'empresa-activa': {
      format: 'Consultoría directiva · Diagnóstico y fortalecimiento',
      summary: 'Acompañamiento para compañías en operación que necesitan auditar su modelo comercial, reactivar la retención y profesionalizar la formación de su campo.',
      serviceValue: 'Asesoría empresarial (compañía en operación)',
      ctaText: 'Solicitar diagnóstico empresarial',
      bullets: [
        'Análisis de planes vigentes, cuellos de botella y cultura de duplicación.',
        'Estructuración de itinerarios de eventos regionales y convenciones.',
        'Sesiones privadas con cúpulas de liderazgo y directivos comerciales.'
      ]
    },
    'convencion': {
      format: 'Keynote o seminario presencial · 90 min a 2 días',
      summary: 'Intervención de alto impacto para convenciones corporativas o eventos genéricos de líderes, orientada a instalar destrezas medibles de prospección, cierre y duplicación.',
      serviceValue: 'Conferencia o convención',
      ctaText: 'Consultar disponibilidad para convención',
      bullets: [
        'Prospección irresistible en mercado caliente y frío y presentaciones en un minuto.',
        'Cómo crear la Escalera de la Duplicación y eventos con aprobación social.',
        '100 % genérico o adaptado al marco cultural de su compañía.'
      ]
    },
    'oratoria': {
      format: 'Taller intensivo de 2 días · Oratoria de tarima',
      summary: 'Entrenamiento especializado para líderes y capacitadores que desean dominar el escenario, estructurar presentaciones persuasivas y mover audiencias con autoridad.',
      serviceValue: 'Taller de oratoria para líderes',
      ctaText: 'Solicitar taller de oratoria',
      bullets: [
        'Dominio escénico, congruencia corporal y conexión emocional con el auditorio.',
        'Estructura de charlas que educan, confrontan con elegancia y llaman a la acción.',
        'Práctica guiada para futuros oradores de talla internacional.'
      ]
    }
  };

  const scenarioBtns = document.querySelectorAll('[data-scenario]');
  const formatEl = document.getElementById('planner-format');
  const summaryEl = document.getElementById('planner-summary');
  const bulletsEl = document.getElementById('planner-bullets');
  const plannerCta = document.getElementById('planner-cta');
  const serviceSelect = document.getElementById('f-service');

  scenarioBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-scenario');
      const data = scenarios[key];
      if (!data) return;

      scenarioBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      if (formatEl) formatEl.textContent = data.format;
      if (summaryEl) summaryEl.textContent = data.summary;
      if (bulletsEl) {
        bulletsEl.innerHTML = data.bullets.map((item) => `<li>${item}</li>`).join('');
      }
      if (plannerCta) {
        plannerCta.textContent = data.ctaText;
        plannerCta.dataset.targetService = data.serviceValue;
      }
    });
  });

  if (plannerCta && serviceSelect) {
    plannerCta.addEventListener('click', () => {
      const val = plannerCta.dataset.targetService || 'Asesoría empresarial (empresa en inicio)';
      serviceSelect.value = val;
    });
  }

  // Filtro por países confirmados (solo ciudades y países documentados)
  const countries = {
    todos: {
      title: 'Presencia documentada en 9 países',
      cities: 'Puerto Rico · Estados Unidos · México · Colombia · Perú · Bolivia · República Dominicana · Guatemala · España'
    },
    pr: {
      title: 'Puerto Rico · Sede y seminarios presenciales',
      cities: 'San Juan · Bayamón · Guaynabo · Condado · Isla Verde · Hatillo · Toa Alta'
    },
    us: {
      title: 'Estados Unidos · Convenciones y seminarios en español',
      cities: 'Los Ángeles · San Diego · Costa Mesa · Santa Ana · San José · Houston · Dallas · Austin · McAllen · Phoenix · Miami · Orlando · Atlanta · Chicago · Las Vegas · Seattle · Yakima · Des Moines · Salt Lake City'
    },
    mx: {
      title: 'México · Gira nacional y convenciones corporativas',
      cities: 'Ciudad de México · Guadalajara · Monterrey · Oaxaca · Puebla · Tijuana · Mexicali · Cancún · Mérida · Veracruz · Villahermosa · Tampico · Aguascalientes · Chihuahua · Toluca · León · Querétaro · San Luis Potosí · Puerto Vallarta · Acapulco · Ciudad Juárez · Ciudad Valles · La Paz · Cabo San Lucas'
    },
    co: {
      title: 'Colombia · Seminarios y congresos empresariales',
      cities: 'Bogotá · Medellín · Cali · Cartagena · Bucaramanga · Barrancabermeja · Santa Marta · Neiva · Palmira'
    },
    pe: {
      title: 'Perú · Eventos abiertos y capacitaciones privadas',
      cities: 'Lima'
    },
    bo: {
      title: 'Bolivia · Seminarios y eventos corporativos',
      cities: 'Santa Cruz de la Sierra'
    },
    do: {
      title: 'República Dominicana · Talleres y eventos privados',
      cities: 'Santo Domingo'
    },
    gt: {
      title: 'Guatemala · Convenciones y seminarios de duplicación',
      cities: 'Retalhuleu'
    },
    es: {
      title: 'España · Seminario privado internacional',
      cities: 'Madrid'
    }
  };

  const countryBtns = document.querySelectorAll('[data-country]');
  const countryTitle = document.getElementById('country-title');
  const countryCities = document.getElementById('country-cities');

  countryBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-country');
      const info = countries[key];
      if (!info) return;
      countryBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      if (countryTitle) countryTitle.textContent = info.title;
      if (countryCities) countryCities.textContent = info.cities;
    });
  });

  // Lector de testimonios verificados (archivo robertoperez.com)
  const quotes = [
    {
      text: '«Escogí a Roberto como mi mentor por su voluntad de servicio y profesionalismo. A través de su mentoría transmite su conocimiento y experiencia, lo cual es muy importante para quienes estamos enfocados en construir una red de mercadeo sólida, consistente y exitosa.»',
      author: 'Tula Alcocer',
      origin: 'Directora de MultinivelDesdeCasa.com · Testimonio de archivo (2011)'
    },
    {
      text: '«Lo que aprendí en este seminario desplazó todo lo que había aprendido en tres años en la industria. Tienes ese arte y paciencia para enseñar, sin importar la empresa multinivel a la que pertenezca la persona.»',
      author: 'Ada Limas',
      origin: 'Alumna de mentoría y seminario · Testimonio de archivo (2012)'
    },
    {
      text: '«Cuando inicié mi negocio lo hice sin tener un mentor y muchas veces tropecé. Se me presentó la oportunidad de conocer a Roberto Pérez y me está enseñando paso a paso sobre redes de mercadeo; el éxito ya lo estoy comenzando a ver.»',
      author: 'Emigdio Santos',
      origin: 'Puebla, México · Testimonio de archivo en mentoría'
    },
    {
      text: '«Con la mentoría de Roberto he aprendido a manejar profesionalmente las diferentes objeciones con mis prospectos y les he enseñado que la diferencia del éxito es la duplicación y no la venta directa.»',
      author: 'Osiris Francisco',
      origin: 'Veracruz, México · Testimonio de archivo en mentoría'
    },
    {
      text: '«Roberto me ha ayudado a crecer, a desarrollarme y sobre todo a poder formar y desarrollar equipos poderosos de trabajo.»',
      author: 'Ricardo Arrufat',
      origin: 'Puerto Rico · Testimonio de archivo en mentoría'
    }
  ];

  let activeQuote = 0;
  const quoteTextEl = document.getElementById('testimonial-quote');
  const quoteAuthorEl = document.getElementById('testimonial-author');
  const quoteOriginEl = document.getElementById('testimonial-origin');
  const quoteTabs = document.querySelectorAll('[data-quote]');

  function renderQuote(idx) {
    activeQuote = (idx + quotes.length) % quotes.length;
    const item = quotes[activeQuote];
    if (quoteTextEl) quoteTextEl.textContent = item.text;
    if (quoteAuthorEl) quoteAuthorEl.textContent = item.author;
    if (quoteOriginEl) quoteOriginEl.textContent = item.origin;
    quoteTabs.forEach((tab, i) => tab.setAttribute('aria-pressed', String(i === activeQuote)));
  }

  quoteTabs.forEach((tab) => {
    tab.addEventListener('click', () => renderQuote(Number(tab.getAttribute('data-quote'))));
  });

  const prevQuote = document.getElementById('quote-prev');
  const nextQuote = document.getElementById('quote-next');
  if (prevQuote) prevQuote.addEventListener('click', () => renderQuote(activeQuote - 1));
  if (nextQuote) nextQuote.addEventListener('click', () => renderQuote(activeQuote + 1));

  // Formulario funcional de contratación y contacto
  const form = document.getElementById('booking-form');
  if (form) {
    const submitBtn = document.getElementById('submit-btn');
    const statusBox = document.getElementById('form-status');
    const mailtoLink = document.getElementById('mailto-dispatch');
    const waLink = document.getElementById('whatsapp-dispatch');

    const validators = [
      { id: 'f-name', err: 'err-name', check: (v) => v.trim().length >= 2, msg: 'Ingrese su nombre completo.' },
      { id: 'f-org', err: 'err-org', check: (v) => v.trim().length >= 2, msg: 'Indique su empresa u organización.' },
      { id: 'f-country', err: 'err-country', check: (v) => v.trim().length >= 2, msg: 'Escriba el país y ciudad.' },
      { id: 'f-email', err: 'err-email', check: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()), msg: 'Ingrese un correo electrónico válido.' },
      { id: 'f-message', err: 'err-message', check: (v) => v.trim().length >= 10, msg: 'Describa brevemente su evento o consulta (mín. 10 caracteres).' }
    ];

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let firstInvalid = null;
      let valid = true;

      validators.forEach(({ id, err, check, msg }) => {
        const input = document.getElementById(id);
        const errEl = document.getElementById(err);
        if (!input || !errEl) return;
        const ok = check(input.value);
        errEl.textContent = ok ? '' : msg;
        if (!ok) {
          valid = false;
          if (!firstInvalid) firstInvalid = input;
        }
      });

      if (!valid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const name = document.getElementById('f-name').value.trim();
      const org = document.getElementById('f-org').value.trim();
      const country = document.getElementById('f-country').value.trim();
      const email = document.getElementById('f-email').value.trim();
      const service = document.getElementById('f-service').value;
      const phone = document.getElementById('f-phone').value.trim();
      const message = document.getElementById('f-message').value.trim();

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Enviando…';
      }

      const subject = encodeURIComponent(`[robertoperez.com] ${service} · ${org} (${country})`);
      const bodyPlain =
        `Nombre: ${name}\n` +
        `Empresa / Organización: ${org}\n` +
        `País y ciudad: ${country}\n` +
        `Correo: ${email}\n` +
        (phone ? `Teléfono / WhatsApp: ${phone}\n` : '') +
        `Servicio solicitado: ${service}\n\n` +
        `Detalles:\n${message}`;

      const mailtoHref = `mailto:servicio@robertoperez.com?subject=${subject}&body=${encodeURIComponent(bodyPlain)}`;
      const waHref = `https://wa.me/17872995374?text=${encodeURIComponent(bodyPlain)}`;

      if (mailtoLink) mailtoLink.href = mailtoHref;
      if (waLink) waLink.href = waHref;

      setTimeout(() => {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Solicitar información y disponibilidad';
        }
        if (statusBox) {
          statusBox.hidden = false;
          statusBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }, 260);
    });
  }

  // Animaciones editoriales sutiles con GSAP + ScrollTrigger (respetando prefers-reduced-motion)
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.addEventListener('DOMContentLoaded', () => {
    if (reduceMotion || !window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);

    // Entrada inmediata del Hero (sin ocultar por completo en SSR/no-JS)
    const heroEls = document.querySelectorAll('.hero [data-reveal]');
    gsap.from(heroEls, {
      y: 22,
      opacity: 0,
      duration: 0.75,
      stagger: 0.08,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });

    // Revelado discreto de secciones al desplazarse
    document.querySelectorAll('main section:not(.hero) [data-reveal]').forEach((el) => {
      gsap.from(el, {
        y: 20,
        opacity: 0,
        duration: 0.65,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true
        }
      });
    });
  });
})();
