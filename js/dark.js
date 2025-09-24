const themeToggle = document.getElementById("themeToggle");
const sun = document.querySelector(".sun-logo");
const moon = document.querySelector(".moon-logo");

// ✅ Function to fix anime card text in dark mode
function updateAnimeCardTextColors() {
  const titles = document.querySelectorAll(".anime-card .title");
  if (document.body.classList.contains("dark")) {
    titles.forEach(title => {
      title.style.color = "#e2e8f0"; // Light color for dark mode
    });
  } else {
    titles.forEach(title => {
      title.style.color = "#0f172a"; // Dark color for light mode
    });
  }
}


themeToggle.addEventListener("click", () => {
  sun.classList.toggle("animate-sun");
  moon.classList.toggle("animate-moon");
  document.body.classList.toggle("dark");

  document.querySelectorAll(".stat-card, .chart-box, .testimonial-card, .navbar, #watchlistPanel, .genre-badge, .active-day, button, .watchlist-item span")
    .forEach(el => el.classList.toggle("dark"));

  updateAnimeCardTextColors(); // ✅ Fix card text colors on theme change

  const mode = document.body.classList.contains("dark") ? "dark" : "light";
  localStorage.setItem("theme", mode);
});

window.addEventListener("DOMContentLoaded", () => {
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") {
    document.body.classList.add("dark");
    sun.classList.add("animate-sun");
    moon.classList.add("animate-moon");

    document.querySelectorAll(".stat-card, .chart-box, .testimonial-card, .navbar, #watchlistPanel, .genre-badge, .active-day, button, .watchlist-item span")
      .forEach(el => el.classList.add("dark"));

    updateAnimeCardTextColors(); // ✅ Also call on page load
  }

  // ✅ MutationObserver for dynamically added anime cards
  const observer = new MutationObserver(() => {
    if (document.body.classList.contains("dark")) {
      document.querySelectorAll(".anime-card .title").forEach(title => {
        title.style.color = "#e2e8f0";
      });
    }
  });

  const carousel = document.querySelector(".anime-carousel");
  if (carousel) {
    observer.observe(carousel, {
      childList: true,
      subtree: true,
    });
  }
});


