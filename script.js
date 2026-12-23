
// ==================================
// FRENZO - MAIN JAVASCRIPT
// ==================================

document.addEventListener("DOMContentLoaded", () => {

  // LIKE SYSTEM
  const likeButton = document.getElementById("likeButton");
  const likeCount = document.getElementById("likeCount");

  if (likeButton && likeCount) {
    let liked = false;
    let count = Number(likeCount.textContent);

    likeButton.addEventListener("click", () => {
      liked = !liked;

      if (liked) {
        count++;
        likeButton.classList.add("liked");
        likeButton.innerHTML =
          '<i class="fa-solid fa-heart"></i> Liked';
      } else {
        count--;
        likeButton.classList.remove("liked");
        likeButton.innerHTML =
          '<i class="fa-regular fa-heart"></i> Like';
      }

      likeCount.textContent = count;
    });
  }

  // BOTTOM NAVIGATION
  const navItems = document.querySelectorAll(".nav-item");

  navItems.forEach((item) => {
    item.addEventListener("click", () => {

      navItems.forEach((nav) => {
        nav.classList.remove("active");
      });

      item.classList.add("active");

      const label = item.querySelector("span")?.textContent;

      if (label === "Home") {
        window.scrollTo({
          top: 0,
          behavior: "smooth"
        });
      }

      if (label && label !== "Home") {
        console.log("Frenzo navigation:", label);
      }
    });
  });

  // CREATE POST BUTTON
  const openPost = document.getElementById("openPost");
  const createButton = document.getElementById("createButton");

  function createNewPost() {
    const message = prompt("What's happening today?");

    if (!message || !message.trim()) return;

    const feed = document.querySelector(".feed-section");

    if (!feed) return;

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

      <div class="post-stats">
        <span><i class="fa-solid fa-heart"></i> 0 likes</span>
        <span>0 comments · 0 shares</span>
      </div>

      <div class="post-actions">
        <button class="action-btn">
          <i class="fa-regular fa-heart"></i> Like
        </button>
        <button class="action-btn">
          <i class="fa-regular fa-comment"></i> Comment
        </button>
        <button class="action-btn">
          <i class="fa-solid fa-share"></i> Share
        </button>
      </div>
    `;

    post.querySelector(".post-caption").textContent =
      message.trim();

    const heading = feed.querySelector(".section-heading");

    heading.insertAdjacentElement("afterend", post);
  }

  if (openPost) {
    openPost.addEventListener("click", createNewPost);
  }

  if (createButton) {
    createButton.addEventListener("click", createNewPost);
  }

  // SEARCH BUTTON
  const searchButton = document.querySelector(
    ".header-actions .icon-btn:first-child"
  );

  if (searchButton) {
    searchButton.addEventListener("click", () => {
      const search = prompt("Search Frenzo");

      if (search && search.trim()) {
        alert("Search feature coming soon: " + search.trim());
      }
    });
  }

  // MESSAGE BUTTON
  const messageButton = document.querySelector(
    ".header-actions .icon-btn:nth-child(2)"
  );

  if (messageButton) {
    messageButton.addEventListener("click", () => {
      alert("Frenzo Messenger is coming soon!");
    });
  }

  console.log("Frenzo initialized successfully!");
});
