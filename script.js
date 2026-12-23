
document.addEventListener("DOMContentLoaded", () => {

  // ==========================
  // FRENZO THEME SYSTEM
  // ==========================

  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = themeToggle?.querySelector("i");

  function applyTheme(theme) {
    document.body.classList.toggle("dark", theme === "dark");

    if (themeIcon) {
      themeIcon.className = theme === "dark"
        ? "fa-solid fa-sun"
        : "fa-solid fa-moon";
    }

    const themeColor = document.querySelector(
      'meta[name="theme-color"]'
    );

    if (themeColor) {
      themeColor.content =
        theme === "dark" ? "#10101e" : "#f6f7fc";
    }

    localStorage.setItem("frenzo-theme", theme);
  }

  const savedTheme = localStorage.getItem("frenzo-theme") || "light";
  applyTheme(savedTheme);

  themeToggle?.addEventListener("click", () => {
    const darkMode = document.body.classList.contains("dark");
    applyTheme(darkMode ? "light" : "dark");
  });


  // ==========================
  // LIKE SYSTEM
  // ==========================

  function setupLike(button) {
    button.addEventListener("click", () => {
      const card = button.closest(".post-card");
      if (!card) return;

      const countElement = card.querySelector(".likeCount");
      const stats = card.querySelector(".post-stats span");

      let count = Number(
        countElement?.textContent || "0"
      );

      const liked = button.classList.toggle("liked");

      count = liked ? count + 1 : Math.max(0, count - 1);

      if (countElement) {
        countElement.textContent = count;
      } else if (stats) {
        stats.innerHTML =
          `<i class="fa-solid fa-heart"></i> ${count} likes`;
      }

      button.innerHTML = liked
        ? '<i class="fa-solid fa-heart"></i> Liked'
        : '<i class="fa-regular fa-heart"></i> Like';
    });
  }

  document.querySelectorAll(".like-btn").forEach(setupLike);


  // ==========================
  // CREATE POST SYSTEM
  // ==========================

  const postsContainer = document.getElementById("postsContainer");
  const openPost = document.getElementById("openPost");
  const createButton = document.getElementById("createButton");

  const photoButton = document.getElementById("photoButton");
  const photoInput = document.getElementById("photoInput");

  let selectedImage = "";

  photoButton?.addEventListener("click", () => {
    photoInput?.click();
  });

  photoInput?.addEventListener("change", () => {
    const file = photoInput.files?.[0];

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

    if (selectedImage) {
      URL.revokeObjectURL(selectedImage);
    }

    selectedImage = URL.createObjectURL(file);

    alert("Photo selected! Now tap Create to make your post.");
  });


  function createPost() {
    if (!postsContainer) return;

    const message = prompt("What's happening today?");

    if (message === null) return;

    if (!message.trim() && !selectedImage) {
      alert("Write something or select a photo first.");
      return;
    }

    const post = document.createElement("article");
    post.className = "post-card";

    const header = document.createElement("div");
    header.className = "post-header";

    header.innerHTML = `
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
    `;

    post.appendChild(header);

    if (message.trim()) {
      const caption = document.createElement("p");
      caption.className = "post-caption";
      caption.textContent = message.trim();
      post.appendChild(caption);
    }

    if (selectedImage) {
      const image = document.createElement("img");
      image.src = selectedImage;
      image.className = "user-post-image";
      image.alt = "Post image";
      post.appendChild(image);

      selectedImage = "";
      photoInput.value = "";
    }

    const stats = document.createElement("div");
    stats.className = "post-stats";
    stats.innerHTML = `
      <span><i class="fa-solid fa-heart"></i>
      <b class="likeCount">0</b> likes</span>
      <span>0 comments · 0 shares</span>
    `;

    post.appendChild(stats);

    const actions = document.createElement("div");
    actions.className = "post-actions";

    actions.innerHTML = `
      <button class="action-btn like-btn">
        <i class="fa-regular fa-heart"></i> Like
      </button>
      <button class="action-btn comment-btn">
        <i class="fa-regular fa-comment"></i> Comment
      </button>
      <button class="action-btn share-btn">
        <i class="fa-solid fa-share"></i> Share
      </button>
    `;

    post.appendChild(actions);

    setupLike(post.querySelector(".like-btn"));
    postsContainer.prepend(post);

    post.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  }

  openPost?.addEventListener("click", createPost);
  createButton?.addEventListener("click", createPost);


  // ==========================
  // COMMENT SYSTEM
  // ==========================

  document.addEventListener("click", (event) => {
    const button = event.target.closest(".comment-btn");

    if (!button) return;

    const comment = prompt("Write your comment:");

    if (comment && comment.trim()) {
      alert("Comment preview: " + comment.trim() +
        "\n\nReal comments will be added with the database.");
    }
  });


  // ==========================
  // SHARE SYSTEM
  // ==========================

  document.addEventListener("click", async (event) => {
    const button = event.target.closest(".share-btn");

    if (!button) return;

    const card = button.closest(".post-card");
    const caption = card?.querySelector(".post-caption")?.textContent || "";

    const shareData = {
      title: "Frenzo",
      text: caption || "Check out this post on Frenzo!",
      url: window.location.href
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(
          shareData.text + "\n" + shareData.url
        );
        alert("Post link copied!");
      } else {
        alert("Sharing is not supported in this browser.");
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        alert("Unable to share right now.");
      }
    }
  });


  // ==========================
  // SEARCH
  // ==========================

  document.getElementById("searchButton")
    ?.addEventListener("click", () => {

      const query = prompt("Search Frenzo:");

      if (query && query.trim()) {
        alert("Search feature will connect to the user database soon.");
      }
    });


  // ==========================
  // MESSAGES
  // ==========================

  document.getElementById("messageButton")
    ?.addEventListener("click", () => {
      alert("Frenzo Messenger is coming soon!");
    });


  // ==========================
  // NAVIGATION
  // ==========================

  const navItems = document.querySelectorAll(
    ".nav-item[data-page]"
  );

  navItems.forEach((item) => {
    item.addEventListener("click", () => {

      navItems.forEach((nav) => {
        nav.classList.remove("active");
      });

      item.classList.add("active");

      const page = item.dataset.page;

      if (page === "Home") {
        window.scrollTo({
          top: 0,
          behavior: "smooth"
        });
      } else {
        alert(page + " page is coming soon!");
      }
    });
  });


  // ==========================
  // FRENZO INITIALIZED
  // ==========================

  console.log("Frenzo App Initialized!");

});
