import {
  showToast,
  updateTheme,
  updateAnimeCardTextColors,
  rerenderChartsWithCurrentData,
  waitForElement,
  updateStatsUI
} from "./utils.js";

let loggedInUser = localStorage.getItem("loggedInUser") || null; // Global scope

// Global functions
function updateAuthMode(authTitle, authActionBtn, switchToSignup, isLogin) {
  authTitle.textContent = isLogin ? "Login" : "Sign Up";
  authActionBtn.textContent = isLogin ? "Login" : "Sign Up";
  switchToSignup.innerHTML = isLogin
    ? `Don't have an account? <b>Sign up</b>`
    : `Already have an account? <b>Login</b>`;
}

function showAuthModal(authModal, authTitle, authUsername, authPassword, mode = "signup") {
  if (!authModal) {
    console.error("authModal not found in DOM");
    return;
  }
  const isLogin = mode === "login";
  updateAuthMode(authTitle, authActionBtn, switchToSignup, isLogin);
  authModal.style.display = "flex";
  authUsername.value = "";
  authPassword.value = "";
  console.log("Modal opened for", mode);
}

function closeAuthModal(authModal) {
  if (authModal) authModal.style.display = "none";
}

function resetProfileMenu(profileMenu) {
  profileMenu.style.opacity = "0";
  profileMenu.style.pointerEvents = "none";
  profileMenu.style.display = "none";
}

document.addEventListener("DOMContentLoaded", () => {
  const authModal = document.getElementById("authModal");
  const authTitle = document.getElementById("authTitle");
  const authUsername = document.getElementById("authUsername");
  const authPassword = document.getElementById("authPassword");
  const authActionBtn = document.getElementById("authActionBtn");
  const closeAuth = document.getElementById("closeAuth");
  const switchToSignup = document.getElementById("switchToSignup");

  const profileIcon = document.getElementById("profileIcon");
  const profileMenu = document.getElementById("profileMenu");
  const loginOption = document.getElementById("loginOption");
  const signupOption = document.getElementById("signupOption");

  /* const heroHeading = document.getElementById("heroMainHeading"); */
  const exploreCTA = document.getElementById("exploreNow");

  let isLogin = true;

  updateAuthMode(authTitle, authActionBtn, switchToSignup, isLogin);

  switchToSignup?.addEventListener("click", () => {
    isLogin = !isLogin;
    updateAuthMode(authTitle, authActionBtn, switchToSignup, isLogin);
  });

  closeAuth?.addEventListener("click", () => closeAuthModal(authModal));

  authActionBtn?.addEventListener("click", () => {
    const username = authUsername.value.trim();
    const password = authPassword.value;

    if (!username || !password) return showToast("❌ Enter username and password");

    const users = JSON.parse(localStorage.getItem("users") || "{}");

    if (isLogin) {
      if (!users[username] || users[username] !== password)
        return showToast("⚠️ Invalid credentials");

      localStorage.setItem("loggedInUser", username);
      loggedInUser = username;

      // 🟢 Restore user stats
      const userStats = localStorage.getItem(`${username}_stats`);
      if (userStats) {
        localStorage.setItem("animeStats", userStats);
      } else {
        const emptyStats = JSON.stringify({
          watched: [],
          episodes: 0,
          liked: [],
          watchlist: [],
          genres: [],
          genreMap: {},
          weekdayMap: {}
        });
        localStorage.setItem("animeStats", emptyStats);
        localStorage.setItem(`${username}_stats`, emptyStats);
      }

      renderAfterLogin();
      initMobileNavbar();
      closeAuthModal(authModal);
      showToast("✅ Logged in successfully");
    } else {
      if (users[username]) return showToast("⚠️ Username already exists");

      users[username] = password;
      localStorage.setItem("users", JSON.stringify(users));
      localStorage.setItem("loggedInUser", username);
      loggedInUser = username;

      // 🟢 Initialize user stats
      const emptyStats = JSON.stringify({
        watched: [],
        episodes: 0,
        liked: [],
        watchlist: [],
        genres: [],
        genreMap: {},
        weekdayMap: {}
      });
      localStorage.setItem("animeStats", emptyStats);
      localStorage.setItem(`${username}_stats`, emptyStats);

      renderAfterLogin();
      initMobileNavbar();
      closeAuthModal(authModal);
      showToast("🎉 Signed up successfully");
    }
  });

  loginOption?.addEventListener("click", () => {
    showAuthModal(authModal, authTitle, authUsername, authPassword, "login");
    profileMenu.style.display = "none";
  });

  signupOption?.addEventListener("click", () => {
    showAuthModal(authModal, authTitle, authUsername, authPassword, "signup");
    profileMenu.style.display = "none";
  });

  function renderAfterLogin() {
    resetProfileMenu(profileMenu); // Reset styles before update
    profileMenu.innerHTML = `<li id="logoutOption" class="profile-item">Logout</li>`;

    waitForElement("#heroMainHeading", (heroHeading) => {
      heroHeading.textContent = `Hello ${loggedInUser}, ready to conquer AniVerse?`;
    });

    updateStatsUI();

    document.getElementById("logoutOption")?.addEventListener("click", () => {
      localStorage.removeItem("loggedInUser");
      loggedInUser = null;

      // Set dummy data for animeStats only
      localStorage.setItem("animeStats", JSON.stringify({
        watched: [],
        episodes: 0,
        liked: [],
        watchlist: [],
        genres: [],
        genreMap: {},
        weekdayMap: {}
      }));

      updateStatsUI();

      resetProfileMenu(profileMenu); // Reset styles before update
      profileMenu.innerHTML = `
        <li id="loginOption" class="profile-item">Login</li>
        <li id="signupOption" class="profile-item">Sign Up</li>`;

      waitForElement("#heroMainHeading", (heroHeading) => {
        heroHeading.textContent = "Track. Discover. Conquer Anime Universes.";
      });

      document.getElementById("loginOption")?.addEventListener("click", () => {
        showAuthModal(authModal, authTitle, authUsername, authPassword, "login");
        profileMenu.style.display = "none";
      });

      document.getElementById("signupOption")?.addEventListener("click", () => {
        showAuthModal(authModal, authTitle, authUsername, authPassword, "signup");
        profileMenu.style.display = "none";
      });

      initMobileNavbar();
      showToast("👋 Logged out successfully");
    });
  }

  if (loggedInUser) {
    const userStats = localStorage.getItem(`${loggedInUser}_stats`);
    if (userStats) {
      localStorage.setItem("animeStats", userStats);
    }
    renderAfterLogin();
  }

  function forceLoginCheck(callback) {
    if (!loggedInUser) {
      showAuthModal(authModal, authTitle, authUsername, authPassword, "signup");
    } else {
      callback?.();
    }
  }

  document.getElementById("animeSearch")?.addEventListener("focus", () => {
    if (!loggedInUser) showAuthModal(authModal, authTitle, authUsername, authPassword, "signup");
  });

  document.getElementById("searchBtn")?.addEventListener("click", () => {
    if (!loggedInUser) showAuthModal(authModal, authTitle, authUsername, authPassword, "signup");
  });

  exploreCTA?.addEventListener("click", () => {
    if (!loggedInUser) showAuthModal(authModal, authTitle, authUsername, authPassword, "signup");
  });

  document.getElementById("animeCarousel")?.addEventListener("click", (e) => {
    if (!loggedInUser) {
      e.stopPropagation();
      showAuthModal(authModal, authTitle, authUsername, authPassword, "signup");
    }
  });
});

document.addEventListener("DOMContentLoaded", () => {
  const profileDropdown = document.querySelector(".profile-dropdown");
  const profileMenu = document.getElementById("profileMenu");
  const profileIcon = document.getElementById("profileIcon");
  let hideTimeout;

  function showMenu() {
    clearTimeout(hideTimeout);
    profileMenu.style.display = "flex";
    requestAnimationFrame(() => {
      profileMenu.style.opacity = "1";
      profileMenu.style.pointerEvents = "auto";
    });
  }

  function hideMenu() {
    hideTimeout = setTimeout(() => {
      profileMenu.style.opacity = "0";
      profileMenu.style.pointerEvents = "none";
      setTimeout(() => {
        profileMenu.style.display = "none";
      }, 250);
    }, 300);
  }

  profileDropdown.addEventListener("mouseenter", showMenu);
  profileDropdown.addEventListener("mouseleave", hideMenu);

  profileIcon.addEventListener("click", (e) => {
    e.stopPropagation();
    const isVisible = profileMenu.style.display === "flex";
    if (!isVisible) showMenu();
    else {
      profileMenu.style.opacity = "0";
      profileMenu.style.pointerEvents = "none";
      setTimeout(() => {
        profileMenu.style.display = "none";
      }, 250);
    }
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".profile-dropdown")) hideMenu();
  });
});

function initMobileNavbar() {
  const navbar = document.querySelector(".navbar");
  const searchBox = document.querySelector(".search-container-nav");

  // 🧹 Remove old injected elements if exist
  document.querySelector(".hamburger")?.remove();
  document.getElementById("themeToggleMobile")?.remove();
  document.querySelector(".mobile-sidebar")?.remove();
  document.querySelector(".overlay")?.remove();

  if (window.innerWidth < 767) {
    // 🔸 Hamburger
    const hamburger = document.createElement("div");
    hamburger.className = "hamburger";
    hamburger.innerHTML = `<span></span><span></span><span></span>`;
    navbar.insertBefore(hamburger, searchBox);

    // 🔸 Overlay and Sidebar
    const overlay = document.createElement("div");
    overlay.className = "overlay";
    document.body.appendChild(overlay);

    const sidebar = document.createElement("div");
    sidebar.className = "mobile-sidebar";
    sidebar.innerHTML = `
      <ul>
        <li><a href="#" class="mobile-link">Home</a></li>
        <li><a href="#about" class="mobile-link">About</a></li>
        <li><a href="#stats" class="mobile-link">Stats</a></li>
        <li><a href="#" id="toggleWatchlistMobile" class="mobile-link">Watchlist</a></li>
        <li class="mobile-link" id="mobileLogin">Login</li>
        <li class="mobile-link" id="mobileSignup">Sign Up</li>
        <li id="themeToggleMobilePlaceholder"></li>
      </ul>
    `;
    document.body.appendChild(sidebar);

    // 🔸 Theme Toggle (mobile version) - Button with Sun/Moon icons
    const themeToggleMobile = document.createElement("li");
    themeToggleMobile.id = "themeToggleMobile";
    themeToggleMobile.className = "theme-toggle-sidebar-item";
    themeToggleMobile.innerHTML = `
      <div class="theme-toggle">
        <button class="theme-toggle-button">
          <div class="sun-logo"><i class="fas fa-sun"></i></div>
          <div class="moon-logo"><i class="fas fa-moon"></i></div>
        </button>
      </div>
    `;
    const themeTogglePlaceholder = sidebar.querySelector("#themeToggleMobilePlaceholder");
    if (themeTogglePlaceholder) {
      themeTogglePlaceholder.replaceWith(themeToggleMobile);
    } else {
      sidebar.querySelector("ul").appendChild(themeToggleMobile);
    }
    console.log("Theme toggle added:", themeToggleMobile.outerHTML);

    // 🔸 Toggle Sidebar
    hamburger.addEventListener("click", () => {
      hamburger.classList.toggle("active");
      sidebar.classList.toggle("open");
      overlay.classList.toggle("active");
    });

    overlay.addEventListener("click", () => {
      hamburger.classList.remove("active");
      sidebar.classList.remove("open");
      overlay.classList.remove("active");
    });

    sidebar.querySelectorAll(".mobile-link").forEach(link => {
      link.addEventListener("click", () => {
        hamburger.classList.remove("active");
        sidebar.classList.remove("open");
        overlay.classList.remove("active");
      });
    });

    // 🔸 Login/Signup actions
    const mobileLogin = document.getElementById("mobileLogin");
    const mobileSignup = document.getElementById("mobileSignup");

    if (!mobileLogin || !mobileSignup) {
      console.error("mobileLogin or mobileSignup not found in sidebar");
      return;
    }

    // Update sidebar based on login state
    if (loggedInUser) {
      mobileLogin.style.display = "none";
      mobileSignup.style.display = "none";

      const logoutItem = document.createElement("li");
      logoutItem.id = "mobileLogout";
      logoutItem.className = "mobile-link";
      logoutItem.textContent = "Logout";
      sidebar.querySelector("ul").insertBefore(logoutItem, themeToggleMobile);

      logoutItem.addEventListener("click", () => {
        localStorage.removeItem("loggedInUser");
        loggedInUser = null;

        // Set dummy data for animeStats only
        localStorage.setItem("animeStats", JSON.stringify({
          watched: [],
          episodes: 0,
          liked: [],
          watchlist: [],
          genres: [],
          genreMap: {},
          weekdayMap: {}
        }));

        updateStatsUI();

        mobileLogin.style.display = "block";
        mobileSignup.style.display = "block";
        logoutItem.remove();

        waitForElement("#heroMainHeading", (heroHeading) => {
          heroHeading.textContent = "Track. Discover. Conquer Anime Universes.";
        });

        initMobileNavbar();
        showToast("👋 Logged out successfully");

        mobileLogin.addEventListener("click", () => {
          showAuthModal(authModal, authTitle, authUsername, authPassword, "login");
          hamburger.classList.remove("active");
          sidebar.classList.remove("open");
          overlay.classList.remove("active");
        });

        mobileSignup.addEventListener("click", () => {
          showAuthModal(authModal, authTitle, authUsername, authPassword, "signup");
          hamburger.classList.remove("active");
          sidebar.classList.remove("open");
          overlay.classList.remove("active");
        });
      });
    } else {
      mobileLogin.addEventListener("click", () => {
        showAuthModal(authModal, authTitle, authUsername, authPassword, "login");
        hamburger.classList.remove("active");
        sidebar.classList.remove("open");
        overlay.classList.remove("active");
      });

      mobileSignup.addEventListener("click", () => {
        showAuthModal(authModal, authTitle, authUsername, authPassword, "signup");
        hamburger.classList.remove("active");
        sidebar.classList.remove("open");
        overlay.classList.remove("active");
      });
    }

    // 🔸 Theme toggle logic
    const sun = themeToggleMobile.querySelector(".sun-logo");
    const moon = themeToggleMobile.querySelector(".moon-logo");
    const themeToggleButton = themeToggleMobile.querySelector(".theme-toggle-button");

    const updateTheme = (mode) => {
      const isDark = mode === "dark";
      document.body.classList.toggle("dark", isDark);
      
      if (isDark) {
        sun.classList.add("animate-sun");
        sun.classList.remove("animate-moon");
        moon.classList.add("animate-moon");
        moon.classList.remove("animate-sun");
      } else {
        sun.classList.add("animate-moon");
        sun.classList.remove("animate-sun");
        moon.classList.add("animate-sun");
        moon.classList.remove("animate-moon");
      }

      document.querySelectorAll(".stat-card, .chart-box, .testimonial-card, .navbar, #watchlistPanel, .genre-badge, .active-day, button, .watchlist-item span")
        .forEach(el => el.classList.toggle("dark", isDark));

      updateAnimeCardTextColors();

      localStorage.setItem("theme", mode);
    };

    const savedTheme = localStorage.getItem("theme") || "light";
    updateTheme(savedTheme);
    console.log("Initial theme set to:", savedTheme);

    themeToggleButton.addEventListener("click", (e) => {
      e.stopPropagation();
      console.log("Theme toggle button clicked at:", e.target);
      const currentTheme = localStorage.getItem("theme") || "light";
      const newTheme = currentTheme === "light" ? "dark" : "light";
      updateTheme(newTheme);
      if (typeof rerenderChartsWithCurrentData === "function") {
        rerenderChartsWithCurrentData();
      }
    });

    const toggleWatchlistMobile = document.getElementById("toggleWatchlistMobile");
    const toggleWatchlist = document.getElementById("toggleWatchlist");
    if (toggleWatchlistMobile && toggleWatchlist) {
      toggleWatchlistMobile.addEventListener("click", () => {
        toggleWatchlist.click();
        hamburger.classList.remove("active");
        sidebar.classList.remove("open");
        overlay.classList.remove("active");
      });
    }

    const homeLink = sidebar.querySelector('a[href="#"]');
    if (homeLink) {
      homeLink.addEventListener("click", async (e) => {
        e.preventDefault();
        // Close the sidebar
        hamburger.classList.remove("active");
        sidebar.classList.remove("open");
        overlay.classList.remove("active");
        // Clear search and suggestions
        const animeSearch = document.getElementById("animeSearch");
        const suggestionsBox = document.getElementById("suggestions");
        if (animeSearch) animeSearch.value = "";
        if (suggestionsBox) suggestionsBox.innerHTML = "";
        // Fetch and render popular anime (same as first load)
        const { fetchKitsuAnime, renderAnimeCards } = await import("./dummy.js");
        const resp = await fetchKitsuAnime();
        renderAnimeCards(resp, true);
        // Optionally scroll to top or to the anime section
        setTimeout(() => {
          document.getElementById("explore")?.scrollIntoView({ behavior: "smooth" });
        }, 50);
      });
    }
  } else {
    document.getElementById("themeToggleMobile")?.remove();
  }
}



document.addEventListener("DOMContentLoaded", () => {
  initMobileNavbar();
});

window.addEventListener("resize", () => {
  initMobileNavbar();
});