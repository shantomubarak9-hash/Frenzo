
// ======================================
// FRENZO - MAIN APP JAVASCRIPT
// ======================================

document.addEventListener("DOMContentLoaded", () => {

  // 1. LIGHT / DARK MODE

  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = themeToggle.querySelector("i");

  function applyTheme(theme) {
    document.body.classList.toggle("dark", theme === "dark");

    themeIcon.className = theme === "dark"
      ? "fa-solid fa-sun"
      : "fa-solid fa-moon";

    document.querySelector('meta[name="theme-color"]')
      ?.setAttribute(
        "content",
        theme === "dark" ? "#10101e" : "#f6f7fc"
      );

    localStorage.setItem("frenzo-theme", theme);
  }

  const savedTheme = localStorage.getItem("frenzo-theme") || "light";
  applyTheme(savedTheme);

  themeToggle.addEventListener("click", () => {
    const newTheme = document.body.classList.contains("dark")
      ? "light"
      : "dark";

    applyTheme(newTheme);
  });


  // 2. LIKE SYSTEM

  function setupLike(button) {
    button.addEventListener("click", () => {
      const card = button.closest(".post-card");
      const countElement = card.querySelector(".likeCount");

      const icon = button.querySelector("i");
      let count = Number(countElement.textContent);

      const liked = button.classList.toggle("liked");

      if (liked) {
        count++;
        icon.className = "fa-solid fa-heart";
        button.innerHTML = '<i class="fa-solid fa-heart"></i> Liked';
        button.classList.add("liked");
      } else {
        count--;
        button.innerHTML = '<i class="fa-regular fa-heart"></i> Like';
        button.classList.remove("liked");
      }

      countElement.textContent = count;
    });
  }

  document.querySelectorAll(".like-btn").forEach(setupLike);


  // 3. CREATE POST

  const postsContainer = document.getElementById("postsContainer");
  const openPost = document.getElementById("openPost");
  const createButton = document.getElementById("createButton");

  function createPost() {
    const message = prompt("What's happening today?");

    if (!message || !message.trim()) return;

    addPost(message.trim());
  }

  function addPost(message, imageUrl = null) {

    const post = document.createElement("article");
    post.className = "post-card";

    post.innerHTML = `
      <div class="post-header">
        <div class="post-user">
          <div class="user-avatar"
            style="background:linear-gradient(135deg,#7357f5,#b18cff)">
            F
          </div>
          <div>
            <h3>You</h3>
            <p>Just now · <i class="fa-solid fa-earth-americas"></i></p>
          </div>
        </div>
        <button class="more-btn" aria-label="More options">
          <i class="fa-solid fa-ellipsis"></i>
        </button>
      </div>

      <p class="post-caption"></p>

      ${imageUrl ? '<img class="user-post-image" alt="Post image">' : ''}

      <div class="post-stats">
        <span><i class="fa-solid fa-heart"></i>
          <b class="likeCount">0</b> likes
        </span>
        <span>0 comments · 0 shares</span>
      </div>

      <div class="post-actions">
        <button class="action-btn like-btn">
          <i class="fa-regular fa-heart"></i> Like
        </button>
        <button class="action-btn comment-btn">
          <i class="fa-regular fa-comment"></i> Comment
        </button>
        <button class="action-btn share-btn">
          <i class="fa-solid fa-share"></i> Share
        </button>
      </div>
    `;

    post.querySelector(".post-caption").textContent = message;

    if (imageUrl) {
      post.querySelector(".user-post-image").src = imageUrl;
    }

    setupLike(post.querySelector(".like-btn"));

    postsContainer.prepend(post);
    post.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  openPost.addEventListener("click", createPost);
  createButton.addEventListener("click", createPost);


  // 4. PHOTO POST

  const photoButton = document.getElementById("photoButton");
  const photoInput = document.getElementById("photoInput");

  photoButton.addEventListener("click", () => {
    photoInput.click();
  });

  photoInput.addEventListener("change", () => {
    const file = photoInput.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be smaller than 5 MB.");
      photoInput.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const caption = prompt("Write something about this photo:");

      if (caption === null) return;

      addPost(caption.trim(), reader.result);
      photoInput.value = "";
    };

    reader.readAsDataURL(file);
  });


  // 5. SEARCH

  document.getElementById("searchButton")
    .addEventListener("click", () => {

      const query = prompt("Search Frenzo:");

      if (query && query.trim()) {
        alert("Search system will be connected in a future update.");
      }
    });


  // 6. MESSENGER

  document.getElementById("messageButton")
    .addEventListener("click", () => {
      alert("Frenzo Messenger is coming in a future update!");
    });


  // 7. NAVIGATION

  const navItems = document.querySelectorAll(".nav-item[data-page]");

  navItems.forEach(item => {

    item.addEventListener("click", () => {

      navItems.forEach(nav => nav.classList.remove("active"));
      item.classList.add("active");

      const page = item.dataset.page;

      if (page === "Home") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        alert(page + " page is coming soon!");
      }
    });
  });


  // 8. POST BUTTONS

  document.addEventListener("click", event => {

    if (event.target.closest(".comment-btn")) {
      alert("Comment feature is coming soon!");
    }

    if (event.target.closest(".share-btn")) {
      const card = event.target.closest(".post-card");
      const text = card.querySelector(".post-caption").textContent;

      if (navigator.share) {
        navigator.share({
          title: "Frenzo Post",
          text: text
        }).catch(() => {});
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(text)
          .then(() => alert("Post text copied!"))
          .catch(() => alert("Sharing is not available."));
      } else {
        alert("Sharing is not available.");
      }
    }

  });


  console.log("Frenzo App Loaded Successfully!");
});
