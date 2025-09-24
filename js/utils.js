// Toast utility
export function showToast(message, duration = 2000) {
  let toast = document.createElement("div");
  toast.className = "toast";
  toast.innerText = message;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.classList.add("show");
  }, 10);
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => document.body.removeChild(toast), 300);
  }, duration);
}

// Theme utility
export function updateTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);
  updateAnimeCardTextColors(theme);
}

// Update anime card text colors
export function updateAnimeCardTextColors(theme) {
  const cards = document.querySelectorAll(".anime-card");
  cards.forEach((card) => {
    card.style.color = theme === "dark" ? "#fff" : "#222";
  });
}

// Chart re-render utility (assumes you have a global function)
export function rerenderChartsWithCurrentData() {
  const rawStats = JSON.parse(localStorage.getItem("animeStats")) || {};
  const genreMap = rawStats.genreMap || {};
  const weekdayMap = rawStats.weekdayMap || {};

  const genres = Object.keys(genreMap);
  const genreCounts = Object.values(genreMap);

  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const dayCounts = weekdays.map(d => weekdayMap[d] || 0);

  renderPieChart(genres, genreCounts);
  renderBarChart(dayCounts);
}

// Wait for element utility
export function waitForElement(selector, callback) {
  const el = document.querySelector(selector);
  if (el) {
    callback(el);
  } else {
    const observer = new MutationObserver(() => {
      const el = document.querySelector(selector);
      if (el) {
        observer.disconnect();
        callback(el);
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
}

export function updateStatsUI() {
  const rawStats = JSON.parse(localStorage.getItem("animeStats")) || {};
  const stats = {
    watched: rawStats.watched || [],
    episodes: rawStats.episodes || 0,
    liked: rawStats.liked || [],
    watchlist: rawStats.watchlist || [],
    genres: rawStats.genres || [],
    genreMap: rawStats.genreMap || {},
    weekdayMap: rawStats.weekdayMap || {}
  };

  document.getElementById("watchedCount").textContent = stats.watched.length;
  document.getElementById("episodecount").textContent = stats.episodes;
  document.getElementById("likedCount").textContent = stats.liked.length;
  document.getElementById("watchlistCount").textContent = stats.watchlist.length;
  document.getElementById("genreCount").textContent = stats.genres.length;
  document.getElementById("timecount").textContent = stats.episodes * 24 + " mins";

  // ✅ Update Pie Chart
  const genres = Object.keys(stats.genreMap);
  const counts = Object.values(stats.genreMap);
  if (genres.length > 0) {
    renderPieChart(genres, counts);
  } else {
    renderPieChart(); // Dummy data
  }

  // ✅ Update Bar Chart
  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const dayCounts = weekdays.map(day => stats.weekdayMap[day] || 0);
  renderBarChart(dayCounts);

  // ✅ Update Genre Badge
  const genreBadge = document.getElementById("genreBadge");
  const topGenre = Object.entries(stats.genreMap)
    .sort((a, b) => b[1] - a[1])[0]?.[0] || "Action";
  if (genreBadge) genreBadge.textContent = topGenre;

  // ✅ Update Most Active Day Badge
  const activeDay = document.getElementById("activeDay");
  const topDay = Object.entries(stats.weekdayMap)
    .sort((a, b) => b[1] - a[1])[0]?.[0] || "Sunday";
  if (activeDay) activeDay.textContent = topDay;
}

export function renderPieChart(labelsArg = [], dataArg = []) {
  const pieCtx = document.getElementById("animePieChart")?.getContext("2d");
  if (!pieCtx) return;
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const pieColors = isDark
    ? ["#94a3b8", "#677286", "#3d4553", "#2a313d"]
    : ["#4B8CC8", "#73AEE3", "#A9D1F2", "#36699A"];
  const labelColor = isDark ? "#f1f5f9" : "#1e293b";
  if (window.pieChart) window.pieChart.destroy();

  const hasValidData = Array.isArray(labelsArg) && Array.isArray(dataArg) &&
    labelsArg.length > 0 && dataArg.length > 0 && dataArg.every(n => typeof n === "number");

  const labels = hasValidData ? labelsArg : ["Action", "Romance", "Comedy", "Adventure"];
  const data = hasValidData ? dataArg : [25, 20, 15, 40];

  window.pieChart = new Chart(pieCtx, {
    type: "pie",
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: pieColors
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            boxWidth: 10,
            font: { size: 12 },
            color: labelColor
          }
        }
      },
      layout: {
        padding: { top: 10, bottom: 10 }
      }
    }
  });
}

export function renderBarChart(data = [3, 5, 2, 6, 1, 8, 4]) {
  const barCtx = document.getElementById("animeBarGraph")?.getContext("2d");
  if (!barCtx) return;
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const barColor = isDark ? "#94a3b8" : "#4B8CC8";
  const labelColor = isDark ? "#f1f5f9" : "#1e293b";
  const gridColor = isDark ? "#475569" : "#cbd5e1";
  if (window.barChart) window.barChart.destroy();

  window.barChart = new Chart(barCtx, {
    type: "bar",
    data: {
      labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      datasets: [{
        label: "Episodes Watched",
        data,
        backgroundColor: barColor
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          ticks: { font: { size: 12 }, color: labelColor },
          grid: { color: gridColor }
        },
        y: {
          beginAtZero: true,
          ticks: { font: { size: 12 }, color: labelColor },
          grid: { color: gridColor }
        }
      },
      plugins: {
        legend: {
          display: false,
          labels: { color: labelColor }
        }
      },
      layout: {
        padding: { top: 10, bottom: 10 }
      }
    }
  });
}