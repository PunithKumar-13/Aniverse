import {
  showToast,
  renderPieChart,
  renderBarChart,
  rerenderChartsWithCurrentData,
  updateStatsUI
} from "./utils.js";

const animeGrid = document.getElementById("animeCarousel");
const searchBtn = document.getElementById("searchBtn");
const animeSearch = document.getElementById("animeSearch");
let loggedInUser = localStorage.getItem("loggedInUser");

// Suggestion box
const suggestionsBox = document.createElement("div");
suggestionsBox.className = "suggestions";
suggestionsBox.id = "suggestions";
animeSearch.parentNode.appendChild(suggestionsBox);

// Fetch from Kitsu
export async function fetchKitsuAnime(query = "") {
  const url = query
    ? `https://kitsu.io/api/edge/anime?filter[text]=${query}&page[limit]=10&include=categories`
    : `https://kitsu.io/api/edge/anime?page[limit]=12&sort=-averageRating&include=categories`;

  const res = await fetch(url);
  const data = await res.json();
  return { data: data.data, included: data.included || [] };
}

// Render cards
export function renderAnimeCards(response, enableInfinite = true) {
  const { data: animeList, included } = response;
  animeGrid.innerHTML = "";
  const seen = new Set();
  let visibleCount = 0;

  animeList.forEach((a) => {
    const attr = a.attributes;
    const title = attr.titles.en || attr.titles.en_jp || attr.titles.ja_jp || "No title";

    if (seen.has(title)) return;

    const isMovieOrExtra = /movie|special|ova|shippuden|part/i.test(title.toLowerCase());
    if (isMovieOrExtra) return;

    seen.add(title);
    visibleCount++;

    const poster = attr.posterImage?.small || "default.png";
    const rating = attr.averageRating
      ? `${(parseFloat(attr.averageRating) / 10).toFixed(1)}/10`
      : "Rating Unknown";
    const episodes = attr.episodeCount || "N/A";

    // ✅ Real genre logic using included categories
    let genre = "Unknown Genre";
    const categoryLinks = a.relationships.categories?.data;
    if (categoryLinks && categoryLinks.length > 0) {
      const matched = categoryLinks
        .map(link => included.find(i => i.type === "categories" && i.id === link.id))
        .filter(Boolean)
        .map(cat => cat.attributes.title);
      if (matched.length > 0) {
        genre = matched.slice(0, 2).join(", "); // just top 2 genres
      }
    }

    const card = document.createElement("div");
    card.className = "anime-card";
    card.innerHTML = `
  <img src="${poster}" alt="${title}">
  <h3 class="title">${title}</h3>
  <p>${genre}</p>
`;

    card.dataset.poster = poster;
    card.dataset.title = title;
    card.dataset.genre = genre;
    card.dataset.rating = rating;
    card.dataset.episodes = episodes;

    animeGrid.appendChild(card);
  });
    const isMobile = window.innerWidth < 767;

  if (!isMobile && enableInfinite && visibleCount >= 4) {
    animeGrid.innerHTML += animeGrid.innerHTML;
    animeGrid.classList.add("scrolling");
  } else {
    animeGrid.classList.remove("scrolling");
  }

}

// Initial Load
window.onload = async () => {
  const resp = await fetchKitsuAnime();
  renderAnimeCards(resp, true);
    updateStatsUI(); // 👈 Call here
};

 
animeSearch.addEventListener("keydown", async (e) => {
  if (e.key === "Enter") {
    const q = animeSearch.value.trim();
    if (q) {
      const resp = await fetchKitsuAnime(q);
      renderAnimeCards(resp, false);
      suggestionsBox.innerHTML = "";

      setTimeout(() => {
        document.getElementById("explore").scrollIntoView({ behavior: "smooth" });
      }, 50);
    }
  }
});

searchBtn.addEventListener("click", async () => {
  const q = animeSearch.value.trim();
  if (q) {
    const resp = await fetchKitsuAnime(q);
    renderAnimeCards(resp, false);
    suggestionsBox.innerHTML = "";

    setTimeout(() => {
      document.getElementById("explore").scrollIntoView({ behavior: "smooth" });
    }, 50);
  }
});

// Suggestions
animeSearch.addEventListener("input", async () => {
  const q = animeSearch.value.trim();
  if (!q) return (suggestionsBox.innerHTML = "");

  const { data: results } = await fetchKitsuAnime(q);
  suggestionsBox.innerHTML = results
    .map((a) => {
      const titles = a.attributes.titles;
      const title = titles.en || titles.en_jp || titles.ja_jp || "Untitled";
      return `<div class="suggestion-item">${title}</div>`;
    })
    .join("");

  document.querySelectorAll(".suggestion-item").forEach((item) =>
    item.addEventListener("click", async () => {
      animeSearch.value = item.textContent;
      suggestionsBox.innerHTML = "";
      const list = await fetchKitsuAnime(item.textContent);
      renderAnimeCards(list, false);
      setTimeout(() => {
        document.getElementById("explore").scrollIntoView({ behavior: "smooth" });
      }, 100);
    })
  );
});


// Close suggestions on outside click
document.addEventListener("click", (e) => {
  if (!e.target.closest(".search-container-nav")) {
    suggestionsBox.innerHTML = "";
  }
});

// Modal references
const modal = document.getElementById("animeModal");
const modalPoster = document.getElementById("modalPoster");
const modalTitle = document.getElementById("modalTitle");
const modalGenre = document.getElementById("modalGenre");
const modalRating = document.getElementById("modalRating");
const modalEpisodes = document.getElementById("modalEpisodes");
const modalButtons = document.getElementById("modalButtons");
const closeModal = document.getElementById("closeModal");

// Favorite and Watchlist state
const watchlist = [];

// Open Modal on Click
animeGrid.addEventListener("click", (e) => {
  const card = e.target.closest(".anime-card");
  if (!card) return;

  // Always get the latest login state
  let loggedInUser = localStorage.getItem("loggedInUser");
  if (!loggedInUser) {
    e.stopPropagation();
    showAuthModal("signup");
    return;
  }

  // Populate modal with anime data
  modalPoster.src = card.dataset.poster;
  modalTitle.textContent = card.dataset.title;
  modalGenre.textContent = `Genres: ${card.dataset.genre}`;
  modalRating.textContent = `Rating: ${card.dataset.rating}`;
  modalEpisodes.textContent = `Episodes: ${card.dataset.episodes}`;
  modalButtons.innerHTML = `
    <div class="modal-actions">
      <button class="watched-btn">Watched</button>
      <button class="watchlist-btn">Watchlist</button>
      <span class="fav-icon" title="Add to Favorites">
        <i class="fa-regular fa-heart" style="font-size: 20px;"></i>
      </span>
    </div>
  `;

  // ❤️ Favorite Button Logic
  modalButtons.querySelector(".fav-icon").addEventListener("click", () => {
    const title = modalTitle.textContent;
    const icon = modalButtons.querySelector(".fav-icon i");

    const stats = JSON.parse(localStorage.getItem("animeStats")) || {
      liked: [],
    };

    if (!stats.liked) stats.liked = [];

    const index = stats.liked.indexOf(title);

    if (index === -1) {
      stats.liked.push(title);
      icon.className = "fa-solid fa-heart";
      icon.style.color = "#eb0000";
      showToast("💖 Added to Liked Animes");
    } else {
      stats.liked.splice(index, 1);
      icon.className = "fa-regular fa-heart";
      icon.style.color = "";
      showToast("💔 Removed from Liked Animes");
    }

    localStorage.setItem("animeStats", JSON.stringify(stats));
    updateStatsUI();
  });

  // 📺 Watchlist Button Logic
  modalButtons.querySelector(".watchlist-btn").addEventListener("click", () => {
    const title = modalTitle.textContent;

    const stats = JSON.parse(localStorage.getItem("animeStats")) || {
      watchlist: [],
    };
    if (!stats.watchlist) stats.watchlist = [];

    if (!stats.watchlist.includes(title)) {
      stats.watchlist.push(title);
      localStorage.setItem("animeStats", JSON.stringify(stats));
      updateStatsUI();
      showToast("📺 Added to Watchlist");
    } else {
      showToast("⚠️ Already in Watchlist");
    }

    if (!watchlist.find((a) => a.title === title)) {
      watchlist.push({ poster: modalPoster.src, title });
      updateWatchlistUI();
    }
  });

  // ✅ Watched Button Logic
  modalButtons.querySelector(".watched-btn").addEventListener("click", () => {
  const title = modalTitle.textContent;
  let genreList = [];
const genreMatch = modalGenre.textContent.match(/Genres:\s*(.+)/);
if (genreMatch && genreMatch[1]) {
  genreList = genreMatch[1].split(",").map(g => g.trim()).filter(Boolean);
}

  const episodes = parseInt(modalEpisodes.textContent.split(":")[1]?.trim()) || 0;

  const stats = JSON.parse(localStorage.getItem("animeStats")) || {
    watched: [],
    episodes: 0,
    liked: [],
    watchlist: [],
    genres: [],
    genreMap: {},
    weekdayMap: {}
  };

  if (!stats.watched.includes(title)) {
    stats.watched.push(title);
    stats.episodes += episodes;

    // ✅ Update genre map
   if (!stats.genreMap) stats.genreMap = {};
if (!stats.genres) stats.genres = [];

genreList.forEach(g => {
  if (!g) return; // skip empty
  if (!stats.genreMap[g]) stats.genreMap[g] = 0;
  stats.genreMap[g]++;
  if (!stats.genres.includes(g)) stats.genres.push(g);
});


    // ✅ Update weekday map
   const today = new Date();
const day = today.toLocaleString("en-US", { weekday: "short" }); // e.g., "Wed"
if (!stats.weekdayMap) stats.weekdayMap = {};
stats.weekdayMap[day] = (stats.weekdayMap[day] || 0) + episodes;


    // After updating animeStats:
localStorage.setItem("animeStats", JSON.stringify(stats));

// 🟢 Also update user stats if logged in
const loggedInUser = localStorage.getItem("loggedInUser");
if (loggedInUser) {
  localStorage.setItem(`${loggedInUser}_stats`, JSON.stringify(stats));
}


    updateStatsUI();  // ✅ Will auto call updated charts
    showToast("✅ Anime marked as watched");
  } else {
    showToast("⚠️ Already marked as watched");
  }
});


  // ✅ Finally show the modal
  modal.style.display = "flex";
});

// ❌ Close Modal
closeModal.addEventListener("click", () => {
  modal.style.display = "none";
});


//----------------------------------------------------------------------------------------------

// Watchlist Panel-----------------------------------------------------------------------------
const watchlistPanel = document.getElementById("watchlistPanel");
const toggleWatchlistBtn = document.getElementById("toggleWatchlist");
const watchlistContent = document.getElementById("watchlistContent");
const closeWatchlistBtn = document.getElementById("closeWatchlist");

function updateWatchlistUI() {
  watchlistContent.innerHTML = "";

  watchlist.forEach((anime, index) => {
    const item = document.createElement("div");
    item.className = "watchlist-item";
    item.innerHTML = `
      <img src="${anime.poster}" alt="${anime.title}">
      <span>${anime.title}</span>
      <button class="remove-btn" data-index="${index}">Remove</button>
    `;
    watchlistContent.appendChild(item);
  });


document.querySelectorAll(".remove-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const i = parseInt(btn.dataset.index);
    const removedAnime = watchlist[i];

    // Update frontend array
    watchlist.splice(i, 1);
    updateWatchlistUI();

    // Update localStorage stats
    const stats = JSON.parse(localStorage.getItem("animeStats")) || {
      watchlist: [],
    };

    stats.watchlist = stats.watchlist?.filter((title) => title !== removedAnime.title);
    localStorage.setItem("animeStats", JSON.stringify(stats));
    updateStatsUI();

    showToast("🗑️ Removed from Watchlist");
  });
});

}

// Toggle Watchlist Panel
toggleWatchlistBtn.addEventListener("click", () => {
  watchlistPanel.classList.toggle("open");
});
watchlistPanel.addEventListener("mouseleave", () => {
  watchlistPanel.classList.remove("open");
});
closeWatchlistBtn.addEventListener("click", () => {
  watchlistPanel.classList.remove("open");
});

// Auto Close Modal
modal.addEventListener("mouseleave", () => {
  modal.style.display = "none";
});
//------------------------------------------------------------------------------------------------


// Load theme from localStorage on startup
const savedTheme = localStorage.getItem("theme") || "light";
document.documentElement.setAttribute("data-theme", savedTheme);

document.getElementById("themeToggle").addEventListener("click", () => {
  const currentTheme = document.documentElement.getAttribute("data-theme");
  const newTheme = currentTheme === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", newTheme);
  localStorage.setItem("theme", newTheme); // Store theme

  // Delay re-render to ensure charts read the new theme
 setTimeout(() => {
  rerenderChartsWithCurrentData(); // ✅ uses current stats + correct theme colors
}, 50);

});

const pieCtx = document.getElementById("animePieChart").getContext("2d");
const barCtx = document.getElementById("animeBarGraph").getContext("2d");

let pieChart, barChart;

function getThemeColors() {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  return {
    pieColors: isDark
      ? ["#94a3b8", "#677286", "#3d4553", "#2a313d"]
      : ["#4B8CC8", "#73AEE3", "#A9D1F2", "#36699A"],
    labelColor: isDark ? "#f1f5f9" : "#1e293b",
    barColor: isDark ? "#94a3b8" : "#4B8CC8",
    gridColor: isDark ? "#475569" : "#cbd5e1"
  };
}


// Initial render based on theme
// Initial render using real stats or dummy fallback
rerenderChartsWithCurrentData();


//reload on clicking home 
document.getElementById("homeIcon").addEventListener("click", async () => {
  animeSearch.value = "";
  suggestionsBox.innerHTML = "";
  const resp = await fetchKitsuAnime(); // Load popular anime
  renderAnimeCards(resp, true);         // Re-enable infinite scroll
});

