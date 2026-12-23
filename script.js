
document.addEventListener("DOMContentLoaded", () => {

  // ==========================
  // FRENZO SETTINGS
  // ==========================

  const STORAGE_KEY = "frenzo-posts-v1";

  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = themeToggle?.querySelector("i");

  const postsContainer = document.getElementById("postsContainer");
  const openPost = document.getElementById("openPost");
  const createButton = document.getElementById("createButton");
  const photoButton = document.getElementById("photoButton");
  const photoInput = document.getElementById("photoInput");

  let selectedImage = "";

  // ==========================
  // THEME SYSTEM
  // ==========================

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

  applyTheme(localStorage.getItem("frenzo-theme") || "light");

  themeToggle?.addEventListener("click", () => {
    applyTheme(
      document.body.classList.contains("dark") ? "light" : "dark"
    );
  });


  // ==========================
  // POST STORAGE
  // ==========================

  function savePosts() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
    } catch (error) {
      alert("Storage is full. Try removing some old posts.");
    }
  }

  function getText(element, selector) {
    return element.querySelector(selector)?.textContent?.trim() || "";
  }

  function getInitialPosts() {
    if (!postsContainer) return [];

    return Array.from(
      postsContainer.querySelectorAll(".post-card")
    ).map((card) => ({
      id: "post-" + Date.now() + "-" + Math.random(),
      author: getText(card, ".post-user h3") || "Frenzo User",
      caption: getText(card, ".post-caption"),
      image: card.querySelector(".user-post-image")?.src || "",
      likes: Number(
        getText(card, ".likeCount") ||
        getText(card, ".post-stats b") ||
        0
      ),
      liked: card.querySelector(".like-btn")?.classList.contains("liked") || false,
      comments: 0,
      shares: 0,
      createdAt: Date.now()
    }));
  }

  let posts = [];

  try {
    const savedPosts = localStorage.getItem(STORAGE_KEY);

    if (savedPosts) {
      posts = JSON.parse(savedPosts);

      if (!Array.isArray(posts)) {
        posts = [];
      }
    } else {
      posts = getInitialPosts();
      savePosts();
    }
  } catch (error) {
    posts = getInitialPosts();
  }


  // ==========================
  // RENDER POSTS
  // ==========================

  function renderPosts() {
    if (!postsContainer) return;

    postsContainer.innerHTML = "";

    posts.forEach((post) => {
      const card = document.createElement("article");
      card.className = "post-card";
      card.dataset.postId = post.id;

      const header = document.createElement("div");
      header.className = "post-header";

      const user = document.createElement("div");
      user.className = "post-user";

      const avatar = document.createElement("div");
      avatar.className = "user-avatar";
      avatar.textContent = post.author === "You" ? "F" : "U";
      avatar.style.background =
        "linear-gradient(135deg,#7357f5,#b18cff)";

      const userInfo = document.createElement("div");

      const name = document.createElement("h3");
      name.textContent = post.author || "You";

      const time = document.createElement("p");
      time.textContent = "Frenzo Post · 🌍";

      userInfo.append(name, time);
      user.append(avatar, userInfo);

      const more = document.createElement("button");
      more.className = "more-btn";
      more.setAttribute("aria-label", "Delete post");
      more.innerHTML = '<i class="fa-solid fa-ellipsis"></i>';

      header.append(user, more);
      card.appendChild(header);

      if (post.caption) {
        const caption = document.createElement("p");
        caption.className = "post-caption";
        caption.textContent = post.caption;
        card.appendChild(caption);
      }

      if (post.image) {
        const image = document.createElement("img");
        image.src = post.image;
        image.className = "user-post-image";
        image.alt = "Post image";
        card.appendChild(image);
      }

      const stats = document.createElement("div");
      stats.className = "post-stats";

      const likeStat = document.createElement("span");
      likeStat.innerHTML = '<i class="fa-solid fa-heart"></i> ';
      const likeCount = document.createElement("b");
      likeCount.className = "likeCount";
      likeCount.textContent = post.likes || 0;
      likeStat.append(likeCount, document.createTextNode(" likes"));

      const otherStats = document.createElement("span");
      otherStats.textContent =
        `${post.comments || 0} comments · ${post.shares || 0} shares`;

      stats.append(likeStat, otherStats);
      card.appendChild(stats);

      const actions = document.createElement("div");
      actions.className = "post-actions";

      const likeButton = document.createElement("button");
      likeButton.className = "action-btn like-btn";

      if (post.liked) {
        likeButton.classList.add("liked");
      }

      likeButton.innerHTML = post.liked
        ? '<i class="fa-solid fa-heart"></i> Liked'
        : '<i class="fa-regular fa-heart"></i> Like';

      const commentButton = document.createElement("button");
      commentButton.className = "action-btn comment-btn";
      commentButton.innerHTML =
        '<i class="fa-regular fa-comment"></i> Comment';

      const shareButton = document.createElement("button");
      shareButton.className = "action-btn share-btn";
      shareButton.innerHTML =
        '<i class="fa-solid fa-share"></i> Share';

      actions.append(likeButton, commentButton, shareButton);
      card.appendChild(actions);

      postsContainer.appendChild(card);
    });
  }

  renderPosts();


  // ==========================
  // LIKE SYSTEM
  // ==========================

  postsContainer?.addEventListener("click", (event) => {
    const button = event.target.closest(".like-btn");
    if (!button) return;

    const card = button.closest(".post-card");
    const post = posts.find((item) => item.id === card?.dataset.postId);

    if (!post) return;

    post.liked = !post.liked;
    post.likes = Math.max(
      0,
      (Number(post.likes) || 0) + (post.liked ? 1 : -1)
    );

    savePosts();
    renderPosts();
  });


  // ==========================
  // IMAGE SELECT SYSTEM
  // ==========================

  photoButton?.addEventListener("click", () => {
    photoInput?.click();
  });

  function compressImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        const image = new Image();

        image.onload = () => {
          const canvas = document.createElement("canvas");
          const maxSize = 1200;

          let width = image.width;
          let height = image.height;

          if (width > maxSize || height > maxSize) {
            const ratio = Math.min(
              maxSize / width,
              maxSize / height
            );

            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }

          canvas.width = width;
          canvas.height = height;

          const context = canvas.getContext("2d");
          context.drawImage(image, 0, 0, width, height);

          resolve(canvas.toDataURL("image/jpeg", 0.72));
        };

        image.onerror = reject;
        image.src = reader.result;
      };

      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  photoInput?.addEventListener("change", async () => {
    const file = photoInput.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image.");
      photoInput.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be smaller than 5 MB.");
      photoInput.value = "";
      return;
    }

    try {
      selectedImage = await compressImage(file);
      alert("Photo selected! Now create your post.");
    } catch (error) {
      alert("Unable to load this image.");
      selectedImage = "";
    }
  });


  // ==========================
  // CREATE POST SYSTEM
  // ==========================

  function createPost() {
    const message = prompt("What's happening today?");

    if (message === null) return;

    if (!message.trim() && !selectedImage) {
      alert("Write something or select a photo first.");
      return;
    }

    const newPost = {
      id: "post-" + Date.now() + "-" + Math.random(),
      author: "You",
      caption: message.trim(),
      image: selectedImage,
      likes: 0,
      liked: false,
      comments: 0,
      shares: 0,
      createdAt: Date.now()
    };

    posts.unshift(newPost);
    selectedImage = "";

    if (photoInput) {
      photoInput.value = "";
    }

    savePosts();
    renderPosts();

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  openPost?.addEventListener("click", createPost);
  createButton?.addEventListener("click", createPost);


  // ==========================
  // DELETE POST SYSTEM
  // ==========================

  postsContainer?.addEventListener("click", (event) => {
    const button = event.target.closest(".more-btn");
    if (!button) return;

    const card = button.closest(".post-card");
    const postId = card?.dataset.postId;

    if (!postId) return;

    const post = posts.find((item) => item.id === postId);

    if (!post || post.author !== "You") {
      alert("You can only delete your own posts.");
      return;
    }

    const confirmed = confirm("Do you want to delete this post?");

    if (!confirmed) return;

    posts = posts.filter((item) => item.id !== postId);

    savePosts();
    renderPosts();

    alert("Post deleted!");
  });


  // ==========================
  // COMMENT SYSTEM
  // ==========================

  postsContainer?.addEventListener("click", (event) => {
    const button = event.target.closest(".comment-btn");
    if (!button) return;

    const card = button.closest(".post-card");
    const post = posts.find((item) => item.id === card?.dataset.postId);

    if (!post) return;

    const comment = prompt("Write your comment:");

    if (comment && comment.trim()) {
      post.comments = (post.comments || 0) + 1;
      savePosts();
      renderPosts();

      alert("Comment count updated. Full comments will be added later.");
    }
  });


  // ==========================
  // SHARE SYSTEM
  // ==========================

  postsContainer?.addEventListener("click", async (event) => {
    const button = event.target.closest(".share-btn");
    if (!button) return;

    const card = button.closest(".post-card");
    const post = posts.find((item) => item.id === card?.dataset.postId);

    if (!post) return;

    const shareData = {
      title: "Frenzo",
      text: post.caption || "Check out this post on Frenzo!",
      url: window.location.href
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        post.shares = (post.shares || 0) + 1;
        savePosts();
        renderPosts();
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(
          shareData.text + "\n" + shareData.url
        );

        post.shares = (post.shares || 0) + 1;
        savePosts();
        renderPosts();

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
        alert("Search feature will connect to the database soon.");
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
      navItems.forEach((nav) => nav.classList.remove("active"));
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
  // FRENZO READY
  // ==========================

  console.log("Frenzo App Initialized!");

});
