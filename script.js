document.addEventListener("DOMContentLoaded", () => {

  // ==========================
  // FRENZO SETTINGS
  // ==========================

  const STORAGE_KEY = "frenzo-posts-v1";
  const FRIENDS_KEY = "frenzo-friends-v1";
  const NOTIFICATIONS_KEY = "frenzo-notifications-v1";

  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = themeToggle?.querySelector("i");

  const postsContainer = document.getElementById("postsContainer");
  const openPost = document.getElementById("openPost");
  const createButton = document.getElementById("createButton");
  const photoButton = document.getElementById("photoButton");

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
  // NOTIFICATIONS STORAGE
  // ==========================

  let notifications = [];

  try {
    const savedNotifications = localStorage.getItem(
      NOTIFICATIONS_KEY
    );

    if (savedNotifications) {
      notifications = JSON.parse(savedNotifications);

      if (!Array.isArray(notifications)) {
        notifications = [];
      }
    }
  } catch (error) {
    notifications = [];
  }

  function saveNotifications() {
    localStorage.setItem(
      NOTIFICATIONS_KEY,
      JSON.stringify(notifications)
    );
  }

  // ==========================
  // ADD NOTIFICATION
  // ==========================

  function addNotification(type, name, message) {
    const notification = {
      id: "notification-" + Date.now() + "-" + Math.random(),
      type,
      name,
      message,
      read: false,
      createdAt: Date.now()
    };

    notifications.unshift(notification);

    // Keep the latest 100 activities
    notifications = notifications.slice(0, 100);

    saveNotifications();
    renderNotifications();
  }

  // ==========================
  // NOTIFICATION TIME
  // ==========================

  function getNotificationTime(timestamp) {
    const seconds = Math.floor(
      (Date.now() - timestamp) / 1000
    );

    if (seconds < 60) return "Just now";

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return minutes + "m ago";

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return hours + "h ago";

    const days = Math.floor(hours / 24);
    if (days < 7) return days + "d ago";

    return new Date(timestamp).toLocaleDateString();
  }

  // ==========================
  // RENDER NOTIFICATIONS
  // ==========================

  const notificationsList = document.getElementById(
    "notificationsList"
  );

  const notificationSummary = document.getElementById(
    "notificationSummary"
  );

  let currentNotificationFilter = "all";

  function renderNotifications() {
    if (!notificationsList) return;

    notificationsList.innerHTML = "";

    const unreadCount = notifications.filter(
      (item) => !item.read
    ).length;

    if (notificationSummary) {
      notificationSummary.textContent = unreadCount
        ? unreadCount + " unread update" +
          (unreadCount === 1 ? "" : "s")
        : "You're all caught up.";
    }

    const filteredNotifications = notifications.filter(
      (item) => {
        if (currentNotificationFilter === "unread") {
          return !item.read;
        }

        return true;
      }
    );

    if (filteredNotifications.length === 0) {
      const empty = document.createElement("div");
      empty.className = "notification-empty";

      const emptyIcon = document.createElement("div");
      emptyIcon.className = "notification-empty-icon";
      emptyIcon.innerHTML =
        '<i class="fa-regular fa-bell"></i>';

      const heading = document.createElement("h3");
      heading.textContent =
        currentNotificationFilter === "unread"
          ? "No unread notifications"
          : "No notifications yet";

      const description = document.createElement("p");
      description.textContent =
        currentNotificationFilter === "unread"
          ? "You're all caught up!"
          : "Your activities will appear here.";

      empty.append(emptyIcon, heading, description);
      notificationsList.appendChild(empty);

      return;
    }

    filteredNotifications.forEach((item) => {
      const card = document.createElement("div");
      card.className = "notification-card";

      if (!item.read) {
        card.classList.add("unread");
      }

      const avatar = document.createElement("div");
      avatar.className = "notification-avatar";

      const icon = document.createElement("i");

      const icons = {
        friend: "fa-solid fa-user-plus",
        like: "fa-solid fa-heart",
        comment: "fa-solid fa-comment",
        share: "fa-solid fa-share",
        system: "fa-solid fa-bell"
      };

      icon.className = icons[item.type] || icons.system;
      avatar.appendChild(icon);

      const content = document.createElement("div");
      content.className = "notification-content";

      const message = document.createElement("p");
      message.textContent = item.message;

      const time = document.createElement("small");
      time.textContent = getNotificationTime(item.createdAt);

      content.append(message, time);

      card.append(avatar, content);

      if (!item.read) {
        const dot = document.createElement("span");
        dot.className = "notification-dot";
        card.appendChild(dot);
      }

      card.addEventListener("click", () => {
        const original = notifications.find(
          (notification) => notification.id === item.id
        );

        if (original) {
          original.read = true;
          saveNotifications();
          renderNotifications();
        }
      });

      notificationsList.appendChild(card);
    });
  }

  // ==========================
  // NOTIFICATION FILTERS
  // ==========================

  document.querySelectorAll(".notification-filter")
    .forEach((button) => {
      button.addEventListener("click", () => {
        currentNotificationFilter = button.dataset.filter;

        document.querySelectorAll(".notification-filter")
          .forEach((filter) => {
            filter.classList.toggle(
              "active",
              filter === button
            );
          });

        renderNotifications();
      });
    });

  // ==========================
  // MARK ALL AS READ
  // ==========================

  document.getElementById("markAllRead")
    ?.addEventListener("click", () => {
      notifications.forEach((item) => {
        item.read = true;
      });

      saveNotifications();
      renderNotifications();
    });

  // ==========================
  // CLEAR NOTIFICATIONS
  // ==========================

  document.getElementById("clearNotifications")
    ?.addEventListener("click", () => {
      if (notifications.length === 0) {
        alert("There are no notifications to clear.");
        return;
      }

      if (!confirm("Clear all notifications?")) return;

      notifications = [];

      saveNotifications();
      renderNotifications();
    });

  renderNotifications();

  // ==========================
  // PROFILE DATA
  // ==========================

  const PROFILE_KEY = "frenzo-profile-v1";

  const profileName = document.getElementById("profileName");
  const profileUsername = document.getElementById("profileUsername");
  const profileBio = document.getElementById("profileBio");

  const profilePhotoInput = document.getElementById("profilePhotoInput");
  const coverPhotoInput = document.getElementById("coverPhotoInput");

  const profilePhotoPreview = document.getElementById("profilePhotoPreview");
  const profileCoverPreview = document.getElementById("profileCoverPreview");
  const profileAvatarLetter = document.getElementById("profileAvatarLetter");

  const editProfileButton = document.getElementById("editProfileButton");
  const profilePostCount = document.getElementById("profilePostCount");
  const profileFriendCount = document.getElementById("profileFriendCount");
  const profilePosts = document.getElementById("profilePosts");

  let profileData = {
    name: "Frenzo User",
    username: "frenzouser",
    bio: "Welcome to my Frenzo profile!",
    photo: "",
    cover: ""
  };

  try {
    const savedProfile = localStorage.getItem(PROFILE_KEY);

    if (savedProfile) {
      const parsed = JSON.parse(savedProfile);

      if (parsed && typeof parsed === "object") {
        profileData = { ...profileData, ...parsed };
      }
    }
  } catch (error) {
    console.log("Profile data could not be loaded.");
  }

  // ==========================
  // POST STORAGE
  // ==========================

  function savePosts() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
      return true;
    } catch (error) {
      alert("Storage is full. Try removing some old posts.");
      return false;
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
      caption: getText(card, ".post-caption").replace(/[ \t]*\n\s*/g, "\n"),
      cover: !!card.querySelector(".post-image"),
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
      if (!Array.isArray(posts)) posts = [];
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
      if (post.author === "You" && profileData.photo) {
  const avatarImage = document.createElement("img");
  avatarImage.src = profileData.photo;
  avatarImage.alt = "Profile Photo";
  avatarImage.style.width = "100%";
  avatarImage.style.height = "100%";
  avatarImage.style.objectFit = "cover";
  avatarImage.style.borderRadius = "50%";

  avatar.appendChild(avatarImage);
} else {
  avatar.textContent = post.author === "You" ? "F" : (post.author || "U").charAt(0);
  avatar.style.background =
    "linear-gradient(135deg,#7357f5,#b18cff)";
}

      const userInfo = document.createElement("div");

      const name = document.createElement("h3");
      name.textContent = post.author || "You";

      const time = document.createElement("p");
      time.textContent = "Frenzo Post · " + (
  post.createdAt
    ? new Date(post.createdAt).toLocaleString()
    : "Just now"
);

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

      if (post.cover) {
        const cover = document.createElement("div");
        cover.className = "post-image image-one";
        cover.innerHTML = '<div class="image-overlay"><span>EXPLORE MORE</span><h2>Find your<br>next adventure.</h2></div>';
        card.appendChild(cover);
      }

      if (post.image) {
        const image = document.createElement("img");
        image.src = post.image;
        image.className = "user-post-image";
        image.alt = "Post image";
        card.appendChild(image);
      }
      // POST COMMENTS DISPLAY

if (Array.isArray(post.commentList) && post.commentList.length > 0) {
  const commentsBox = document.createElement("div");
  commentsBox.className = "post-comments";

  post.commentList.forEach((comment) => {
    const commentItem = document.createElement("p");
    commentItem.className = "post-comment-item";

    const commentName = document.createElement("strong");
    commentName.textContent = comment.name + ": ";

    const commentText = document.createElement("span");
    commentText.textContent = comment.text;

    commentItem.append(commentName, commentText);
    commentsBox.appendChild(commentItem);
  });

  card.appendChild(commentsBox);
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

      if (post.liked) likeButton.classList.add("liked");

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
    const post = posts.find(
      (item) => item.id === card?.dataset.postId
    );

    if (!post) return;

    post.liked = !post.liked;
    post.likes = Math.max(
      0,
      (Number(post.likes) || 0) + (post.liked ? 1 : -1)
    );

    if (post.liked) {
      addNotification(
        "like",
        post.author,
        "You liked a post by " + post.author + "."
      );
    }

    savePosts();
    renderPosts();
  });

  // ==========================
  // IMAGE SELECT SYSTEM
  // ==========================

  photoButton?.addEventListener("click", () => {
    openCreatePage();
    createPhotoInput?.click();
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

  // ==========================
  // PREMIUM CREATE POST SYSTEM
  // ==========================

  const createPage = document.getElementById("createPage");
  const createPhotoInput = document.getElementById("createPhotoInput");
  const postText = document.getElementById("postText");
  const selectedPostImage = document.getElementById("selectedPostImage");
  const postImagePreview = document.getElementById("postImagePreview");
  const removePostImage = document.getElementById("removePostImage");
  const publishPostButton = document.getElementById("publishPostButton");
  const createUserName = document.getElementById("createUserName");

  let createSelectedImage = "";

  function openCreatePage() {
    showPage("Create");

    if (createUserName) {
      createUserName.textContent = profileData.name;
    }
  }

  createButton?.addEventListener("click", openCreatePage);

  openPost?.addEventListener("click", openCreatePage);

  createPhotoInput?.addEventListener("change", async () => {
    const file = createPhotoInput.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image.");
      createPhotoInput.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be smaller than 5 MB.");
      createPhotoInput.value = "";
      return;
    }

    try {
      createSelectedImage = await compressImage(file);

      if (selectedPostImage) {
        selectedPostImage.src = createSelectedImage;
      }

      if (postImagePreview) {
        postImagePreview.hidden = false;
      }
    } catch (error) {
      alert("Unable to load this image.");
      createSelectedImage = "";
    }
  });

  removePostImage?.addEventListener("click", () => {
    createSelectedImage = "";

    if (createPhotoInput) {
      createPhotoInput.value = "";
    }

    if (selectedPostImage) {
      selectedPostImage.removeAttribute("src");
    }

    if (postImagePreview) {
      postImagePreview.hidden = true;
    }
  });

  publishPostButton?.addEventListener("click", () => {
    const message = postText?.value.trim() || "";

    if (!message && !createSelectedImage) {
      alert("Write something or select a photo first.");
      return;
    }

    const newPost = {
      id: "post-" + Date.now() + "-" + Math.random(),
      author: "You",
      caption: message,
      image: createSelectedImage,
      likes: 0,
      liked: false,
      comments: 0,
      shares: 0,
      createdAt: Date.now()
    };

    posts.unshift(newPost);

    if (!savePosts()) {
      posts.shift();
      return;
    }

    renderPosts();
    renderProfile();

    if (postText) postText.value = "";

    createSelectedImage = "";

    if (createPhotoInput) {
      createPhotoInput.value = "";
    }

    if (selectedPostImage) {
      selectedPostImage.removeAttribute("src");
    }

    if (postImagePreview) {
      postImagePreview.hidden = true;
    }

    showPage("Home");

    alert("Your post has been published!");
  });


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

    if (!confirm("Do you want to delete this post?")) return;

    posts = posts.filter((item) => item.id !== postId);

    savePosts();
    renderPosts();
    renderProfile();

    alert("Post deleted!");
  });

  // ==========================
  // COMMENT SYSTEM
  // ==========================

  postsContainer?.addEventListener("click", (event) => {
    const button = event.target.closest(".comment-btn");
    if (!button) return;

    const card = button.closest(".post-card");
    const post = posts.find(
      (item) => item.id === card?.dataset.postId
    );

    if (!post) return;

    const comment = prompt("Write your comment:");
if (comment && comment.trim()) {

  if (!Array.isArray(post.commentList)) {
    post.commentList = [];
  }

  post.commentList.push({
    name: profileData.name || "You",
    text: comment.trim(),
    createdAt: Date.now()
  });

  post.comments = post.commentList.length;

  addNotification(
    "comment",
    post.author,
    "You commented on a post by " + post.author + "."
  );

  savePosts();
  renderPosts();
}
   
  });

  // ==========================
  // SHARE SYSTEM
  // ==========================

  postsContainer?.addEventListener("click", async (event) => {
    const button = event.target.closest(".share-btn");
    if (!button) return;

    const card = button.closest(".post-card");
    const post = posts.find(
      (item) => item.id === card?.dataset.postId
    );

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

        addNotification(
          "share",
          post.author,
          "You shared a post by " + post.author + "."
        );

        savePosts();
        renderPosts();
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(
          shareData.text + "\n" + shareData.url
        );

        post.shares = (post.shares || 0) + 1;

        addNotification(
          "share",
          post.author,
          "You copied a post link from " + post.author + "."
        );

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
  // FRIENDS STORAGE
  // ==========================

  const friendRequests = document.getElementById("friendRequests");
  const suggestedFriends = document.getElementById("suggestedFriends");
  const myFriends = document.getElementById("myFriends");
  const friendSearch = document.getElementById("friendSearch");

  const requestCount = document.getElementById("requestCount");
  const myFriendCount = document.getElementById("myFriendCount");

  let friendData = {
    accepted: [],
    removedRequests: [],
    sentRequests: []
  };

  try {
    const savedFriends = localStorage.getItem(FRIENDS_KEY);

    if (savedFriends) {
      const parsed = JSON.parse(savedFriends);

      if (parsed && typeof parsed === "object") {
        friendData = {
          accepted: Array.isArray(parsed.accepted) ? parsed.accepted : [],
          removedRequests: Array.isArray(parsed.removedRequests)
            ? parsed.removedRequests : [],
          sentRequests: Array.isArray(parsed.sentRequests)
            ? parsed.sentRequests : []
        };
      }
    }
  } catch (error) {
    console.log("Friends storage could not be loaded.");
  }

  function saveFriends() {
    try {
      localStorage.setItem(FRIENDS_KEY, JSON.stringify(friendData));
    } catch (error) {
      alert("Unable to save Friends data on this device.");
    }
  }

  function getFriendName(card) {
    return (
      card?.dataset.name ||
      card?.querySelector(".friend-info h3")?.textContent?.trim() ||
      card?.querySelector(".friend-details h3")?.textContent?.trim() ||
      card?.querySelector(".friend-name")?.textContent?.trim() ||
      card?.querySelector("h3")?.textContent?.trim() ||
      "Frenzo User"
    );
  }

  function updateFriendCounts() {
    if (requestCount) {
      requestCount.textContent =
        friendRequests?.querySelectorAll(".friend-card").length || 0;
    }

    if (myFriendCount) {
      myFriendCount.textContent = friendData.accepted.length;
    }
  }

  // ==========================
  // RENDER MY FRIENDS
  // ==========================

  function renderMyFriends() {
    if (!myFriends) return;

    myFriends.innerHTML = "";

    if (friendData.accepted.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-friends";
      empty.textContent = "No friends yet. Start adding friends!";
      myFriends.appendChild(empty);
      updateFriendCounts();
      return;
    }

    friendData.accepted.forEach((friend) => {
      const card = document.createElement("div");
      card.className = "friend-card";
      card.dataset.name = friend.name;

      const avatar = document.createElement("div");
      avatar.className = "friend-avatar avatar-one";
      avatar.textContent = friend.name.charAt(0).toUpperCase();

      const info = document.createElement("div");
      info.className = "friend-info";

      const name = document.createElement("h3");
      name.textContent = friend.name;

      const status = document.createElement("p");
      status.textContent = "Your Friend";

      info.append(name, status);

      const label = document.createElement("span");
      label.className = "friend-status";
      label.textContent = "Friends";

      card.append(avatar, info, label);
      myFriends.appendChild(card);
    });

    updateFriendCounts();
  }

  // ==========================
  // RESTORE FRIENDS DATA
  // ==========================

  friendRequests?.querySelectorAll(".friend-card").forEach((card) => {
    const name = getFriendName(card);

    if (friendData.removedRequests.includes(name)) {
      card.remove();
      return;
    }

    if (friendData.accepted.some((friend) => friend.name === name)) {
      card.remove();
    }
  });

  suggestedFriends?.querySelectorAll(".friend-card").forEach((card) => {
    const name = getFriendName(card);
    const button = card.querySelector(".friend-add");

    if (
      button &&
      friendData.sentRequests.includes(name)
    ) {
      button.textContent = "Request Sent";
      button.disabled = true;
      button.classList.add("request-sent");
    }
  });

  // ==========================
  // ACCEPT FRIEND REQUEST
  // ==========================

  friendRequests?.addEventListener("click", (event) => {
    const button = event.target.closest(".friend-accept");
    if (!button) return;

    const card = button.closest(".friend-card");
    if (!card) return;

    const name = getFriendName(card);

    const alreadyAdded = friendData.accepted.some(
      (friend) => friend.name === name
    );

    if (!alreadyAdded) {
      friendData.accepted.push({
        name: name,
        addedAt: Date.now()
      });

      addNotification(
        "friend",
        name,
        "You accepted " + name + "'s friend request."
      );
    }

    friendData.removedRequests =
      friendData.removedRequests.filter((item) => item !== name);

    card.remove();

    saveFriends();
    renderMyFriends();
    renderProfile();

    alert(name + " is now your friend!");
  });

  // ==========================
  // REMOVE FRIEND REQUEST
  // ==========================

  friendRequests?.addEventListener("click", (event) => {
    const button = event.target.closest(".friend-remove");
    if (!button) return;

    const card = button.closest(".friend-card");
    if (!card) return;

    const name = getFriendName(card);

    if (!friendData.removedRequests.includes(name)) {
      friendData.removedRequests.push(name);
    }

    card.remove();

    saveFriends();
    updateFriendCounts();
  });

  // ==========================
  // ADD FRIEND SYSTEM
  // ==========================

  suggestedFriends?.addEventListener("click", (event) => {
    const button = event.target.closest(".friend-add");
    if (!button) return;

    const card = button.closest(".friend-card");
    if (!card) return;

    const name = getFriendName(card);

    if (
      friendData.accepted.some((friend) => friend.name === name)
    ) {
      button.textContent = "Friends";
      button.disabled = true;
      return;
    }

    if (!friendData.sentRequests.includes(name)) {
      friendData.sentRequests.push(name);

      addNotification(
        "friend",
        name,
        "You sent a friend request to " + name + "."
      );
    }

    button.textContent = "Request Sent";
    button.disabled = true;
    button.classList.add("request-sent");

    saveFriends();
  });

  // ==========================
  // FRIEND SEARCH
  // ==========================

  friendSearch?.addEventListener("input", () => {
    const query = friendSearch.value.trim().toLowerCase();

    document.querySelectorAll(".friend-card").forEach((card) => {
      const name = getFriendName(card).toLowerCase();
      card.hidden = !name.includes(query);
    });
  });

  
  // ==========================
  // FRENZO PROFILE SYSTEM
  // ==========================

  function saveProfile() {
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profileData));
    } catch (error) {
      alert("Unable to save profile. Try a smaller image.");
    }
  }

  function renderProfile() {
    if (profileName) {
      profileName.textContent = profileData.name;
    }

    if (profileUsername) {
      profileUsername.textContent = "@" + profileData.username;
    }

    if (profileBio) {
      profileBio.textContent = profileData.bio;
    }

    if (profilePhotoPreview && profileAvatarLetter) {
      if (profileData.photo) {
        profilePhotoPreview.src = profileData.photo;
        profilePhotoPreview.style.display = "block";
        profileAvatarLetter.style.display = "none";
      } else {
        profilePhotoPreview.removeAttribute("src");
        profilePhotoPreview.style.display = "none";
        profileAvatarLetter.style.display = "block";
        profileAvatarLetter.textContent =
          (profileData.name || "F").charAt(0).toUpperCase();
      }
    }

    if (profileCoverPreview) {
      if (profileData.cover) {
        profileCoverPreview.src = profileData.cover;
        profileCoverPreview.style.display = "block";
      } else {
        profileCoverPreview.removeAttribute("src");
        profileCoverPreview.style.display = "none";
      }
    }

    if (profilePostCount) {
      profilePostCount.textContent =
        posts.filter((post) => post.author === "You").length;
    }

    if (profileFriendCount) {
      profileFriendCount.textContent = friendData.accepted.length;
    }

    renderProfilePosts();
  }

  // EDIT PROFILE

  editProfileButton?.addEventListener("click", () => {
    const newName = prompt("Enter your display name:", profileData.name);
    if (newName === null) return;

    if (!newName.trim()) {
      alert("Name cannot be empty.");
      return;
    }

    const newUsername = prompt(
      "Enter username (3–20 letters, numbers or _):",
      profileData.username
    );

    if (newUsername === null) return;

    const cleanUsername = newUsername
      .trim()
      .toLowerCase()
      .replace(/^@/, "");

    if (!/^[a-z0-9_]{3,20}$/.test(cleanUsername)) {
      alert("Invalid username. Use 3–20 letters, numbers or underscores.");
      return;
    }

    const newBio = prompt("Write your bio:", profileData.bio);
    if (newBio === null) return;

    profileData.name = newName.trim();
    profileData.username = cleanUsername;
    profileData.bio = newBio.trim().slice(0, 160);

    saveProfile();
    renderProfile();
    renderPosts();

    alert("Profile updated successfully!");
  });

  // PROFILE PHOTO UPLOAD

  profilePhotoInput?.addEventListener("change", async () => {
    const file = profilePhotoInput.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image.");
      profilePhotoInput.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be smaller than 5 MB.");
      profilePhotoInput.value = "";
      return;
    }

    try {
      profileData.photo = await compressImage(file);
      saveProfile();
      renderProfile();
      alert("Profile photo updated!");
    } catch (error) {
      alert("Unable to load profile photo.");
    }

    profilePhotoInput.value = "";
  });

  // COVER PHOTO UPLOAD

  coverPhotoInput?.addEventListener("change", async () => {
    const file = coverPhotoInput.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image.");
      coverPhotoInput.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be smaller than 5 MB.");
      coverPhotoInput.value = "";
      return;
    }

    try {
      profileData.cover = await compressImage(file);
      saveProfile();
      renderProfile();
      alert("Cover photo updated!");
    } catch (error) {
      alert("Unable to load cover photo.");
    }

    coverPhotoInput.value = "";
  });

  // MY POSTS

  function renderProfilePosts() {
    if (!profilePosts) return;

    profilePosts.innerHTML = "";

    const myPosts = posts.filter(
      (post) => post.author === "You"
    );

    if (myPosts.length === 0) {
      const empty = document.createElement("div");
      empty.className = "profile-empty";
      empty.textContent = "You haven't created any posts yet.";
      profilePosts.appendChild(empty);
      return;
    }

    myPosts.forEach((post) => {
      const card = document.createElement("article");
      card.className = "post-card";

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
        image.alt = "My post image";
        card.appendChild(image);
      }

      const date = document.createElement("p");
      date.className = "profile-post-date";
      date.textContent = post.createdAt
        ? new Date(post.createdAt).toLocaleDateString()
        : "Frenzo Post";

      card.appendChild(date);
      profilePosts.appendChild(card);
    });
  }

  renderMyFriends();
  renderProfile();

  // ==========================
  // FRENZO SEARCH SYSTEM
  // ==========================

  const searchButton = document.getElementById("searchButton");
  const globalSearchInput = document.getElementById("globalSearchInput");
  const clearGlobalSearch = document.getElementById("clearGlobalSearch");
  const clearSearchHistory = document.getElementById("clearSearchHistory");
  const recentSearches = document.getElementById("recentSearches");
  const globalSearchResults = document.getElementById("globalSearchResults");

  const SEARCH_HISTORY_KEY = "frenzo-search-history-v1";

  let searchHistory = [];

  try {
    const saved = JSON.parse(
      localStorage.getItem(SEARCH_HISTORY_KEY) || "[]"
    );
    if (Array.isArray(saved)) searchHistory = saved;
  } catch (error) {
    searchHistory = [];
  }

  function openSearchPage() {
    showPage("Search");
    globalSearchInput?.focus();
    renderRecentSearches();
  }

  searchButton?.addEventListener("click", openSearchPage);

  function renderRecentSearches() {
    if (!recentSearches) return;

    recentSearches.innerHTML = "";

    if (!searchHistory.length) {
      recentSearches.innerHTML =
        '<p class="search-empty">Your recent searches will appear here.</p>';
      return;
    }

    searchHistory.forEach(term => {
      const item = document.createElement("button");
      item.className = "recent-search-item";
      item.type = "button";
      item.innerHTML = '<i class="fa-solid fa-clock-rotate-left"></i>';

      const label = document.createElement("span");
      label.textContent = term;
      item.appendChild(label);

      item.addEventListener("click", () => {
        globalSearchInput.value = term;
        performGlobalSearch(term);
      });

      recentSearches.appendChild(item);
    });
  }

  function getSearchUsers() {
    const users = [];

    document.querySelectorAll(".friend-card").forEach(card => {
      const name = card.querySelector("h3, h4, .friend-name");
      const username = card.querySelector(".username");

      if (name) {
        users.push({
          name: name.textContent.trim(),
          username: username?.textContent.trim() || "",
          letter: name.textContent.trim().charAt(0).toUpperCase()
        });
      }
    });

    return users;
  }

  function performGlobalSearch(query) {
    if (!globalSearchResults) return;

    const searchTerm = query.trim().toLowerCase();

    globalSearchResults.innerHTML = "";

    if (!searchTerm) {
      globalSearchResults.innerHTML =
        '<p class="search-empty">Search for someone on Frenzo.</p>';
      return;
    }

    const users = getSearchUsers();

    const matches = users.filter(user =>
      user.name.toLowerCase().includes(searchTerm) ||
      user.username.toLowerCase().includes(searchTerm)
    );

    if (!matches.length) {
      globalSearchResults.innerHTML =
        '<p class="search-empty">No matching people found.</p>';
      return;
    }

    matches.forEach(user => {
      const card = document.createElement("div");
      card.className = "search-result-card";

      const avatar = document.createElement("div");
      avatar.className = "search-result-avatar";
      avatar.textContent = user.letter;

      const info = document.createElement("div");
      info.className = "search-result-info";

      const name = document.createElement("h4");
      name.textContent = user.name;

      const username = document.createElement("p");
      username.textContent = user.username || "Frenzo member";

      info.appendChild(name);
      info.appendChild(username);

      card.appendChild(avatar);
      card.appendChild(info);

      globalSearchResults.appendChild(card);
    });
  }

  function saveSearchTerm(term) {
    if (!term || searchHistory.includes(term)) return;

    searchHistory.unshift(term);
    searchHistory = searchHistory.slice(0, 8);

    localStorage.setItem(
      SEARCH_HISTORY_KEY,
      JSON.stringify(searchHistory)
    );

    renderRecentSearches();
  }

  globalSearchInput?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      saveSearchTerm(globalSearchInput.value.trim());
    }
  });

  globalSearchInput?.addEventListener("input", () => {
    performGlobalSearch(globalSearchInput.value);
  });

  clearGlobalSearch?.addEventListener("click", () => {
    globalSearchInput.value = "";
    globalSearchResults.innerHTML =
      '<p class="search-empty">Search for someone on Frenzo.</p>';
    globalSearchInput.focus();
  });

  clearSearchHistory?.addEventListener("click", () => {
    searchHistory = [];
    localStorage.removeItem(SEARCH_HISTORY_KEY);
    renderRecentSearches();
  });

  renderRecentSearches();


  // ==========================
  // MESSAGES
  // ==========================

  document.getElementById("messageButton")
  ?.addEventListener("click", () => {
    showPage("Messages");
  });
  // ==========================
    // ==========================
  // FRENZO CHAT SYSTEM
  // ==========================

  const chatScreen = document.getElementById("chatScreen");
  const chatMessages = document.getElementById("chatMessages");
  const chatInput = document.getElementById("chatMessageInput");
  const CHAT_STORAGE_KEY = "frenzo-chat-history-v1";

let chatHistory = [];

try {
  chatHistory = JSON.parse(
    localStorage.getItem(CHAT_STORAGE_KEY) || "[]"
  );

  if (!Array.isArray(chatHistory)) {
    chatHistory = [];
  }
} catch (error) {
  chatHistory = [];
}

function saveChatHistory() {
  localStorage.setItem(
    CHAT_STORAGE_KEY,
    JSON.stringify(chatHistory)
  );
}

  const sendChatButton = document.getElementById("sendChatMessage");
  const backToMessages = document.getElementById("backToMessages");
// RESTORE SAVED CHAT MESSAGES
function renderChatHistory() {
  chatMessages.innerHTML = `
    <div class="chat-date">Today</div>
    <div class="message received"><p>Hello! Welcome to Frenzo.</p><span>10:30 AM</span></div>
  `;

  chatHistory.forEach((item) => {
    const message = document.createElement("div");
    message.className = "message sent";

    const text = document.createElement("p");
    text.textContent = item.text;

    const time = document.createElement("span");
    time.textContent = new Date(item.createdAt).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });    message.append(text, time);
    chatMessages.appendChild(message);
  });

  // RESTORE INBOX LAST MESSAGE
  if (chatHistory.length > 0) {
    const lastMessage = chatHistory[chatHistory.length - 1];

    const demoPreview = document.querySelector(
      "#demoConversation .conversation-details p"
    );

    if (demoPreview) {
      demoPreview.textContent = lastMessage.text;
    }

    const demoTime = document.querySelector(
      "#demoConversation .conversation-time"
    );

    if (demoTime) {
      demoTime.textContent = new Date(
        lastMessage.createdAt
      ).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
      });
    }
  }
}
  // OPEN CHAT
  function openFrenzoChat(name = "Alex Morgan") {
  document.getElementById("chatUserName").textContent = name;
  document.getElementById("chatUserStatus").textContent = "Demo Chat";

  renderChatHistory();

  chatScreen.hidden = false;
  chatInput.focus();
}

  // OPEN DEMO CONVERSATION
  document.getElementById("demoConversation")
    ?.addEventListener("click", () => {
      openFrenzoChat("Alex Morgan");
    });

  // BACK TO INBOX
  backToMessages?.addEventListener("click", () => {
    chatScreen.hidden = true;
  });

  // SEND MESSAGE
  function sendFrenzoMessage() {
    const messageText = chatInput.value.trim();

    if (!messageText) return;

    const message = document.createElement("div");
    message.className = "message sent";

    const text = document.createElement("p");
    text.textContent = messageText;

    const time = document.createElement("span");
    time.textContent = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });

    message.append(text, time);
    chatMessages.appendChild(message);

    // SAVE MESSAGE
    chatHistory.push({
      text: messageText,
      type: "sent",
      createdAt: Date.now()
    });

    saveChatHistory();
    // UPDATE INBOX LAST MESSAGE
const demoPreview = document.querySelector(
  "#demoConversation .conversation-details p"
);

if (demoPreview) {
  demoPreview.textContent = messageText;
}

const demoTime = document.querySelector(
  "#demoConversation .conversation-time"
);

if (demoTime) {
  demoTime.textContent = "Now";
}
    

    chatInput.value = "";
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  sendChatButton?.addEventListener("click", sendFrenzoMessage);

  chatInput?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      sendFrenzoMessage();
    }
  });
  // ==========================
  // PAGE NAVIGATION
  // ==========================

  const navItems = document.querySelectorAll(
    ".nav-item[data-page]"
  );

    const pageIds = {
    Home: "homePage",
    Friends: "friendsPage",
    Create: "createPage",
    Notifications: "notificationsPage",
    Profile: "profilePage",
    Search: "searchPage",
    Messages: "messagesPage"
  };
  function showPage(pageName) {
    const targetId = pageIds[pageName];

    if (!targetId) return;

    const targetPage = document.getElementById(targetId);

    if (!targetPage) {
      alert(pageName + " page could not be found.");
      return;
    }

    document.querySelectorAll(".app-page").forEach((page) => {
      page.hidden = page.id !== targetId;
    });

    navItems.forEach((nav) => {
      nav.classList.toggle(
        "active",
        nav.dataset.page === pageName
      );
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

    navItems.forEach((item) => {
    item.addEventListener("click", () => {
      showPage(item.dataset.name);
    });
  });
  const home = document.getElementById("homePage");

if (home) {
  document.querySelectorAll(".app-page").forEach((page) => {
    if (page !== home) home.parentElement.appendChild(page);
  });
}

  // ==========================
  // EXTRA BUTTONS
  // ==========================

  const conversation = document.getElementById("demoConversation");
  const messageSearch = document.getElementById("messageSearchInput");
  const messageTabs = document.querySelectorAll(".message-tab");

  function filterConversations() {
    if (!conversation) return;
    const query = messageSearch?.value.trim().toLowerCase() || "";
    const unreadOnly = messageTabs[1]?.classList.contains("active");
    // The demo conversation is always read
    conversation.hidden =
      unreadOnly || !conversation.textContent.toLowerCase().includes(query);
  }

  messageSearch?.addEventListener("input", filterConversations);

  messageTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      messageTabs.forEach((item) => item.classList.toggle("active", item === tab));
      filterConversations();
    });
  });

  document.getElementById("newMessageButton")
    ?.addEventListener("click", () => openFrenzoChat("Alex Morgan"));

  document.getElementById("chatEmojiButton")
    ?.addEventListener("click", () => {
      chatInput.value += "😊";
      chatInput.focus();
    });

  document.getElementById("chatMoreButton")
    ?.addEventListener("click", () => {
      if (!confirm("Clear your sent messages?")) return;
      chatHistory = [];
      saveChatHistory();
      renderChatHistory();
      conversation.querySelector("p").textContent = "Hello! Welcome to Frenzo.";
      conversation.querySelector(".conversation-time").textContent = "10:30 AM";
    });

  document.querySelectorAll(".story, .stories-see-all")
    .forEach((item) => {
      item.addEventListener("click", () => alert("Stories are coming soon!"));
    });

  // Show the last saved message in the inbox after a reload
  renderChatHistory();

    // ==========================
  // FRENZO SPLASH SCREEN
  // ==========================

  const splashScreen = document.getElementById("frenzoSplash");

  if (splashScreen) {
    setTimeout(() => {
      splashScreen.style.transition = "opacity 0.5s ease";
      splashScreen.style.opacity = "0";
      splashScreen.style.pointerEvents = "none";

      setTimeout(() => {
        splashScreen.style.display = "none";
      }, 550);

    }, 2000);
  }

  // ==========================
  // FRENZO READY
  // ==========================

  console.log("Frenzo App Initialized!");

});
