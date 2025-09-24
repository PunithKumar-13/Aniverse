// ===== ABOUT SECTION ANIMATION =====
const aboutHeader = document.querySelector('.about-header');
const aboutCards = document.querySelectorAll('.about-card');

function animateAboutSection() {
  aboutHeader?.classList.remove('animate');
  aboutCards.forEach(card => card.classList.remove('animate'));

  setTimeout(() => {
    aboutHeader?.classList.add('animate');
    aboutCards.forEach((card, index) => {
      setTimeout(() => card.classList.add('animate'), index * 250);
    });
  }, 100);
}

// Animate once on scroll
const aboutObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateAboutSection();
      aboutObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.4 });

if (aboutHeader) aboutObserver.observe(aboutHeader);

// Animate on nav click
document.querySelectorAll('a[href="#about"]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const about = document.querySelector('#about');
    if (!about) return;
    about.scrollIntoView({ behavior: 'smooth' });

    setTimeout(() => animateAboutSection(), 400);
  });
});

// Animate on load
window.addEventListener('load', animateAboutSection);


// ===== STATS SECTION ANIMATION =====
const statsSection = document.querySelector('.stats-section');
const statCards = document.querySelectorAll('.stat-card');
const chartBoxes = document.querySelectorAll('.chart-box');

function animateStatsSection() {
  statCards.forEach(card => card.classList.remove('animate'));
  chartBoxes.forEach(box => box.classList.remove('animate'));

  setTimeout(() => {
    statCards.forEach((card, index) => {
      setTimeout(() => card.classList.add('animate'), index * 150);
    });
    chartBoxes.forEach((box, index) => {
      setTimeout(() => box.classList.add('animate'), index * 300);
    });
  }, 100);
}

const statsObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateStatsSection();
      statsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.4 });

if (statsSection) statsObserver.observe(statsSection);

document.querySelectorAll('a[href="#stats"]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const stats = document.querySelector('#stats');
    if (!stats) return;
    stats.scrollIntoView({ behavior: 'smooth' });

    setTimeout(() => animateStatsSection(), 400);
  });
});

window.addEventListener('load', animateStatsSection);


// ===== TESTIMONIALS SECTION ANIMATION =====
const testimonialCards = document.querySelectorAll('.testimonial-card');

const testimonialObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      testimonialCards.forEach((card, i) => {
        setTimeout(() => {
          card.classList.add('animate');
          createEmojiBubble(card);
        }, i * 300);
      });
    }
  });
}, { threshold: 0.4 });

testimonialCards.forEach(card => testimonialObserver.observe(card));


// ===== EMOJI BUBBLES =====
const emojis = ['✨', '💬', '🎈', '🌸', '🌟'];

testimonialCards.forEach(card => {
  card.addEventListener("mouseenter", () => {
    for (let i = 0; i < 3; i++) {
      setTimeout(() => createEmojiBubble(card), i * 150);
    }
  });
});

function createEmojiBubble(card) {
  const bubble = document.createElement("div");
  bubble.className = "emoji-bubble";
  bubble.textContent = emojis[Math.floor(Math.random() * emojis.length)];
  bubble.style.left = Math.random() * 80 + 10 + "px";
  bubble.style.bottom = "10px";
  card.appendChild(bubble);
  setTimeout(() => bubble.remove(), 1000);
}


// ===== SCROLL TO TOP BUTTON =====
const scrollBtn = document.getElementById("scrollToTop");

window.addEventListener("scroll", () => {
  scrollBtn.style.display = window.scrollY > 400 ? "block" : "none";
});

scrollBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});
