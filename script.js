const loader = document.getElementById('loader');
const cursorDot = document.getElementById('cursorDot');
const cursorTrail = document.getElementById('cursorTrail');
const soundToggle = document.getElementById('soundToggle');
const particleArea = document.getElementById('particleArea');
const showcasePanel = document.getElementById('showcasePanel');
const sneakerStage = document.getElementById('sneakerStage');
const newsletterForm = document.getElementById('newsletterForm');

let soundEnabled = true;
let cursor = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
let trail = { x: cursor.x, y: cursor.y };

const audioContext = new (window.AudioContext || window.webkitAudioContext)();

const hoverTone = () => {
  if (!soundEnabled) return;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = 'triangle';
  oscillator.frequency.setValueAtTime(410, audioContext.currentTime);
  gain.gain.setValueAtTime(0.04, audioContext.currentTime);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + 0.08);
};

const createParticles = () => {
  const count = 60;
  for (let i = 0; i < count; i += 1) {
    const particle = document.createElement('div');
    particle.className = 'scene-particle';
    const size = Math.random() * 4 + 2;
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.top = `${Math.random() * 100}%`;
    particle.style.opacity = String(Math.random() * 0.7 + 0.15);
    particleArea.appendChild(particle);
  }
};

const updateCursor = (event) => {
  cursor.x = event.clientX;
  cursor.y = event.clientY;
  cursorDot.style.transform = `translate(${cursor.x}px, ${cursor.y}px)`;
};

const animateTrail = () => {
  trail.x += (cursor.x - trail.x) * 0.16;
  trail.y += (cursor.y - trail.y) * 0.16;
  cursorTrail.style.transform = `translate(${trail.x}px, ${trail.y}px)`;
  requestAnimationFrame(animateTrail);
};

const setHoverState = (active) => {
  document.body.classList.toggle('cursor-hover', active);
};

const revealOnScroll = () => {
  const reveals = document.querySelectorAll('[data-reveal]');
  const threshold = window.innerHeight * 0.85;
  reveals.forEach((element) => {
    const top = element.getBoundingClientRect().top;
    if (top < threshold) {
      element.classList.add('revealed');
    }
  });
};

const animateNumbers = () => {
  const stats = document.querySelectorAll('.stat-card span');
  stats.forEach((stat) => {
    if (stat.dataset.animated) return;
    const parent = stat.closest('.stat-card');
    const rect = parent.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.9) {
      stat.dataset.animated = 'true';
      const target = Number(stat.textContent.replace('+', ''));
      let current = 0;
      const duration = 1200;
      const startTime = performance.now();
      const step = (timestamp) => {
        const progress = Math.min((timestamp - startTime) / duration, 1);
        stat.textContent = `${Math.round(current + target * progress)}${stat.textContent.includes('+') ? '+' : ''}`;
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  });
};

const activateTilt = (card, event) => {
  const bounds = card.getBoundingClientRect();
  const x = event.clientX - bounds.left;
  const y = event.clientY - bounds.top;
  const midX = bounds.width / 2;
  const midY = bounds.height / 2;
  const rotateY = ((x - midX) / midX) * 10;
  const rotateX = ((midY - y) / midY) * 10;
  card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-10px)`;
};

const resetTilt = (card) => {
  card.style.transform = '';
};

const setupTiltCards = () => {
  const cards = document.querySelectorAll('.sneaker-card');
  cards.forEach((card) => {
    card.addEventListener('mousemove', (event) => activateTilt(card, event));
    card.addEventListener('mouseleave', () => resetTilt(card));
    card.addEventListener('mouseenter', () => {
      setHoverState(true);
      hoverTone();
    });
    card.addEventListener('mouseout', () => setHoverState(false));
  });
};

const setupInteractiveShowcase = () => {
  if (!showcasePanel) return;
  showcasePanel.addEventListener('mousemove', (event) => {
    const bounds = showcasePanel.getBoundingClientRect();
    const xRatio = (event.clientX - bounds.left) / bounds.width - 0.5;
    const yRatio = (event.clientY - bounds.top) / bounds.height - 0.5;
    const panel = showcasePanel.querySelector('.panel-sneaker');
    const lights = showcasePanel.querySelector('.panel-lights');
    if (panel) panel.style.transform = `perspective(900px) rotateX(${yRatio * 18}deg) rotateY(${xRatio * 26}deg) translateZ(4px)`;
    if (lights) lights.style.backgroundPosition = `${50 + xRatio * 40}% ${40 + yRatio * 40}%`;
  });
  showcasePanel.addEventListener('mouseleave', () => {
    const panel = showcasePanel.querySelector('.panel-sneaker');
    if (panel) panel.style.transform = 'perspective(900px) rotateX(12deg) rotateY(-18deg)';
  });
};

const parallaxEffect = (event) => {
  const x = (event.clientX / window.innerWidth - 0.5) * 1;
  const y = (event.clientY / window.innerHeight - 0.5) * 1;
  const lines = document.querySelectorAll('.glow-line');
  lines.forEach((line, index) => {
    const offset = index * 4;
    line.style.transform = `translate(${x * offset}px, ${y * offset}px)`;
  });
  if (sneakerStage) {
    sneakerStage.style.transform = `translateZ(0) rotateY(${x * 10}deg) rotateX(${y * 12}deg)`;
  }
};

const handleHoverElements = () => {
  const hoverTargets = document.querySelectorAll('button, a, .btn, .nav-link, .sound-toggle');
  hoverTargets.forEach((target) => {
    target.addEventListener('mouseenter', () => setHoverState(true));
    target.addEventListener('mouseleave', () => setHoverState(false));
  });
};

const toggleSound = () => {
  soundEnabled = !soundEnabled;
  soundToggle.textContent = `Sound: ${soundEnabled ? 'ON' : 'OFF'}`;
};

const hideLoader = () => {
  loader.classList.add('hidden');
  setTimeout(() => loader.remove(), 700);
};

if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.body.classList.add('reduce-motion');
}

window.addEventListener('load', () => {
  hideLoader();
  revealOnScroll();
  animateNumbers();
  createParticles();
});

window.addEventListener('mousemove', (event) => {
  updateCursor(event);
  parallaxEffect(event);
});

window.addEventListener('scroll', () => {
  revealOnScroll();
  animateNumbers();
});

soundToggle.addEventListener('click', toggleSound);
newsletterForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const email = newsletterForm.querySelector('input').value;
  if (!email) return;
  newsletterForm.reset();
  alert(`Thanks for subscribing, ${email}! Welcome to the future of Veltrix.`);
});

handleHoverElements();
animateTrail();
setupTiltCards();
setupInteractiveShowcase();
