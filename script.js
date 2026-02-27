// ============================================
//  CURSOR
// ============================================
const cursor = document.getElementById('cursor');
const trail = document.getElementById('cursorTrail');

document.addEventListener('mousemove', e => {
  cursor.style.left = e.clientX + 'px';
  cursor.style.top = e.clientY + 'px';
  setTimeout(() => {
    trail.style.left = e.clientX + 'px';
    trail.style.top = e.clientY + 'px';
  }, 80);
});

// ============================================
//  MOUNTAIN / LANDSCAPE CANVAS
// ============================================
(function () {
  const canvas = document.getElementById('mountainCanvas');
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    draw();
  }

  // Simplex-like noise using sin combinations
  function noise(x, seed = 0) {
    return (
      Math.sin(x * 0.3 + seed) * 0.4 +
      Math.sin(x * 0.7 + seed * 1.3) * 0.25 +
      Math.sin(x * 1.7 + seed * 0.7) * 0.15 +
      Math.sin(x * 4.3 + seed * 2.1) * 0.07 +
      Math.sin(x * 9.1 + seed * 3.7) * 0.04
    );
  }

  function drawMountainLayer(yBase, height, color, seed) {
    const w = canvas.width;
    const h = canvas.height;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x++) {
      const n = noise(x / w * 6, seed);
      const y = yBase - (n + 1) * 0.5 * height;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function draw() {
    const w = canvas.width;
    const h = canvas.height;

    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#080706');
    sky.addColorStop(0.4, '#0f0e0c');
    sky.addColorStop(0.7, '#1a1610');
    sky.addColorStop(1, '#2a2015');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Stars
    ctx.save();
    for (let i = 0; i < 180; i++) {
      const sx = Math.random() * w;
      const sy = Math.random() * h * 0.55;
      const r = Math.random() * 1.2;
      const a = Math.random() * 0.7 + 0.1;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(232, 220, 180, ${a})`;
      ctx.fill();
    }
    ctx.restore();

    // Moon
    const moonX = w * 0.82;
    const moonY = h * 0.18;
    const moonGlow = ctx.createRadialGradient(moonX, moonY, 0, moonX, moonY, 80);
    moonGlow.addColorStop(0, 'rgba(200,165,90,0.18)');
    moonGlow.addColorStop(1, 'transparent');
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 80, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(moonX, moonY, 18, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(240, 220, 160, 0.9)';
    ctx.fill();

    // Distant mountains
    drawMountainLayer(h * 0.78, h * 0.38, '#141210', 2.1);
    drawMountainLayer(h * 0.82, h * 0.32, '#181512', 5.7);
    drawMountainLayer(h * 0.87, h * 0.28, '#1d1a14', 9.3);

    // Foreground hills
    drawMountainLayer(h * 0.93, h * 0.2, '#111009', 14.6);

    // River-ish reflection at bottom
    const riverY = h * 0.9;
    const riverGrad = ctx.createLinearGradient(0, riverY, 0, h);
    riverGrad.addColorStop(0, 'rgba(200,165,90,0.05)');
    riverGrad.addColorStop(1, 'rgba(200,165,90,0)');
    ctx.fillStyle = riverGrad;
    ctx.fillRect(0, riverY, w, h - riverY);
  }

  // Animate stars slightly
  let starOffset = 0;
  function animate() {
    starOffset += 0.003;
    draw();
    requestAnimationFrame(animate);
  }

  window.addEventListener('resize', resize);
  resize();
  animate();
})();

// ============================================
//  SCROLL REVEAL
// ============================================
function revealOnScroll() {
  const els = document.querySelectorAll('[data-reveal]');
  const trigger = window.innerHeight * 0.88;
  els.forEach((el, i) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < trigger) {
      setTimeout(() => el.classList.add('revealed'), i * 120);
    }
  });
}

// Trigger hero reveals immediately with stagger
setTimeout(() => {
  document.querySelectorAll('.hero [data-reveal]').forEach((el, i) => {
    setTimeout(() => el.classList.add('revealed'), 300 + i * 180);
  });
}, 100);

window.addEventListener('scroll', revealOnScroll);
revealOnScroll();

// ============================================
//  CARD HOVER PARALLAX
// ============================================
document.querySelectorAll('.card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `translateY(-2px) rotateX(${-y * 4}deg) rotateY(${x * 4}deg)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

// ============================================
//  PLACE ROW HOVER EFFECT
// ============================================
document.querySelectorAll('.place').forEach(place => {
  place.addEventListener('mouseenter', () => {
    place.style.color = 'var(--accent)';
  });
  place.addEventListener('mouseleave', () => {
    place.style.color = '';
  });
});

// ============================================
//  YEAR IN FOOTER
// ============================================
document.getElementById('year').textContent = new Date().getFullYear();

// ============================================
//  WEATHER LABEL (fun local time greeting)
// ============================================
(function () {
  const hour = new Date().getHours();
  const weatherEl = document.getElementById('weatherText');
  let greeting;
  if (hour < 6) greeting = 'Dark and quiet in Harrison — prime thinking hours';
  else if (hour < 9) greeting = 'Morning in the Ozarks — coffee\'s on';
  else if (hour < 12) greeting = 'Harrison morning — hills are golden';
  else if (hour < 14) greeting = 'High noon over the ridge';
  else if (hour < 17) greeting = 'Afternoon light on the bluffs';
  else if (hour < 20) greeting = 'Golden hour in the Ozarks';
  else if (hour < 22) greeting = 'Evening in Harrison — sky\'s still showing off';
  else greeting = 'Late night under Arkansas stars';
  weatherEl.textContent = greeting;
})();

// ============================================
//  SECTION ENTRANCE ANIMATIONS FOR CARDS
// ============================================
const cardObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const cards = entry.target.querySelectorAll('.card, .place, .now-item');
      cards.forEach((card, i) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = `opacity 0.6s ease ${i * 0.08}s, transform 0.6s ease ${i * 0.08}s`;
        setTimeout(() => {
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        }, 50 + i * 80);
      });
      cardObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.interests, .explorer, .currently').forEach(section => {
  cardObserver.observe(section);
});

// ============================================
//  CONNECT SECTION — text scramble
// ============================================
function scramble(el, finalText) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let frame = 0;
  const interval = setInterval(() => {
    el.textContent = finalText.split('').map((c, i) => {
      if (i < frame) return c;
      return chars[Math.floor(Math.random() * chars.length)];
    }).join('');
    if (frame >= finalText.length) clearInterval(interval);
    frame += 2;
  }, 40);
}

const connectObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const h2 = entry.target.querySelector('h2');
      if (h2) scramble(h2, 'Say Hello');
      connectObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const connectSection = document.querySelector('.connect');
if (connectSection) connectObserver.observe(connectSection);
