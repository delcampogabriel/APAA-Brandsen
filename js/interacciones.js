/* ============================================================
   APAA BRANDSEN — INTERACCIONES
   Menú hamburguesa + Carruseles (flechas y swipe táctil)
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  initMenuMovil();
  initCarruseles();
  initFormularioContacto();
});

/* ===================== MENÚ HAMBURGUESA ===================== */
function initMenuMovil() {
  const boton = document.querySelector('.header__menu-movil');
  const navegacion = document.querySelector('.header__navegacion');

  if (!boton || !navegacion) return;

  boton.addEventListener('click', () => {
    const estaAbierto = navegacion.classList.toggle('header__navegacion--abierta');
    boton.setAttribute('aria-expanded', String(estaAbierto));
    boton.classList.toggle('header__menu-movil--activo', estaAbierto);
  });

  // Cierra el menú al hacer click en un enlace (mobile)
  navegacion.querySelectorAll('.header__enlace').forEach((enlace) => {
    enlace.addEventListener('click', () => {
      navegacion.classList.remove('header__navegacion--abierta');
      boton.setAttribute('aria-expanded', 'false');
      boton.classList.remove('header__menu-movil--activo');
    });
  });

  // Cierra el menú si se agranda la ventana a desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 1200) {
      navegacion.classList.remove('header__navegacion--abierta');
      boton.setAttribute('aria-expanded', 'false');
      boton.classList.remove('header__menu-movil--activo');
    }
  });
}

/* ===================== CARRUSELES ===================== */
function initCarruseles() {
  // Busca cualquier carrusel de testimonios o adopciones en la página
  const carruseles = document.querySelectorAll('[data-carrusel]');
  carruseles.forEach((carrusel) => new Carrusel(carrusel));
}

/* ===================== FORMULARIO DE CONTACTO ===================== */
function initFormularioContacto() {
  const formulario = document.getElementById('form-contacto');
  const confirmacion = document.getElementById('confirmacion-envio');

  if (!formulario || !confirmacion) return;

  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();

    // Validación nativa del navegador (campos "required", tipo email, etc.)
    if (!formulario.checkValidity()) {
      formulario.reportValidity();
      return;
    }

    // Acá iría el envío real (fetch a un backend, Formspree, etc.)
    // Por ahora simulamos el envío mostrando la confirmación.

    confirmacion.hidden = false;
    formulario.reset();

    confirmacion.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
}

class Carrusel {
  constructor(raiz) {
    this.raiz = raiz;
    this.pista = raiz.querySelector('[data-carrusel-pista]');
    this.btnAnterior = raiz.querySelector('[data-carrusel-anterior]');
    this.btnSiguiente = raiz.querySelector('[data-carrusel-siguiente]');

    if (!this.pista) return;

    this.inicioX = 0;
    this.desplazandose = false;

    this.bindBotones();
    this.bindSwipe();
    this.bindTeclado();
  }

  // Calcula cuánto se desplaza la pista: el ancho de una card + el gap
  obtenerPaso() {
    const primeraCard = this.pista.firstElementChild;
    if (!primeraCard) return this.pista.clientWidth;

    const estilos = getComputedStyle(this.pista);
    const gap = parseFloat(estilos.columnGap || estilos.gap) || 0;
    return primeraCard.getBoundingClientRect().width + gap;
  }

  ir(direccion) {
    const paso = this.obtenerPaso();
    this.pista.scrollBy({ left: paso * direccion, behavior: 'smooth' });
  }

  bindBotones() {
    if (this.btnAnterior) {
      this.btnAnterior.addEventListener('click', () => this.ir(-1));
    }
    if (this.btnSiguiente) {
      this.btnSiguiente.addEventListener('click', () => this.ir(1));
    }
  }

  bindTeclado() {
    this.pista.setAttribute('tabindex', '0');
    this.pista.addEventListener('keydown', (evento) => {
      if (evento.key === 'ArrowRight') this.ir(1);
      if (evento.key === 'ArrowLeft') this.ir(-1);
    });
  }

  // Swipe táctil para mobile (además del scroll-snap nativo por CSS)
  bindSwipe() {
    this.pista.addEventListener(
      'touchstart',
      (evento) => {
        this.inicioX = evento.touches[0].clientX;
        this.desplazandose = true;
      },
      { passive: true }
    );

    this.pista.addEventListener(
      'touchend',
      (evento) => {
        if (!this.desplazandose) return;
        this.desplazandose = false;

        const finX = evento.changedTouches[0].clientX;
        const diferencia = this.inicioX - finX;
        const umbralMinimo = 40; // px mínimos para considerar un swipe

        if (Math.abs(diferencia) < umbralMinimo) return;

        if (diferencia > 0) {
          this.ir(1); // swipe hacia la izquierda -> siguiente
        } else {
          this.ir(-1); // swipe hacia la derecha -> anterior
        }
      },
      { passive: true }
    );
  }
}