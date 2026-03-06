const ROLE_ARCHIVE_THUMBS = {
  nun: [
    {
      thumb: "/static/archive/nun/nun1_thumb.jpg",
      large: "/static/archive/nun/nun1_thumb.jpg",
      profile: "The half-dark made her look more 'authentic'.",
      overlay: "the light broke years ago."
    },
    {
      thumb: "/static/archive/nun/nun2_thumb.jpg",
      large: "/static/archive/nun/nun2_thumb.jpg",
      profile: "Three seconds of devotion; hours of numb knees.",
      overlay: "habit pressed thin against the tiles."
    },
    {
      thumb: "/static/archive/nun/nun3_thumb.jpg",
      large: "/static/archive/nun/nun3_thumb.jpg",
      profile: "They called scratches 'beautiful accidents'.",
      overlay: "rosary tangled in IV lines."
    },
    {
      thumb: "/static/archive/nun/nun4_thumb.jpg",
      large: "/static/archive/nun/nun4_thumb.jpg",
      profile: "The floor remembered tripod marks longer than people remembered her.",
      overlay: "kneeling where the cameras used to be."
    },
    {
      thumb: "/static/archive/nun/nun5_thumb.jpg",
      large: "/static/archive/nun/nun5_thumb.jpg",
      profile: "Her lines cut to fit the hero's arc.",
      overlay: "prayer rewritten as blocking notes."
    },
    {
      thumb: "/static/archive/nun/nun6_thumb.jpg",
      large: "/static/archive/nun/nun6_thumb.jpg",
      profile: "Her image survives endlessly; her name never correct.",
      overlay: "off-duty, still on call."
    }
  ],
  school_girl: [
    { thumb: "", large: "", profile: "", overlay: "" },
    { thumb: "", large: "", profile: "", overlay: "" },
    { thumb: "", large: "", profile: "", overlay: "" },
    { thumb: "", large: "", profile: "", overlay: "" },
    { thumb: "", large: "", profile: "", overlay: "" },
    { thumb: "", large: "", profile: "", overlay: "" }
  ],
  mother: [
    { thumb: "", large: "", profile: "", overlay: "" },
    { thumb: "", large: "", profile: "", overlay: "" },
    { thumb: "", large: "", profile: "", overlay: "" },
    { thumb: "", large: "", profile: "", overlay: "" },
    { thumb: "", large: "", profile: "", overlay: "" },
    { thumb: "", large: "", profile: "", overlay: "" }
  ],
  nurse: [
    { thumb: "", large: "", profile: "", overlay: "" },
    { thumb: "", large: "", profile: "", overlay: "" },
    { thumb: "", large: "", profile: "", overlay: "" },
    { thumb: "", large: "", profile: "", overlay: "" },
    { thumb: "", large: "", profile: "", overlay: "" },
    { thumb: "", large: "", profile: "", overlay: "" }
  ]
};

const ARCHIVE_ALLOW_CLICKBAIT = false;
const ARCHIVE_BLOCKED_SELECTOR = [
  ".clickbait",
  "[data-clickbait]",
  ".banner",
  "[class*='banner']",
  ".ad",
  "[class*=' ad-']",
  "[class^='ad-']",
  "[id*='ad-']",
  "[id^='ad-']",
  "[class*='promo']",
  "[id*='promo']",
  "iframe[src*='ads']",
  "iframe[src*='doubleclick']"
].join(", ");

let archiveClickbaitObserver = null;
let archiveGlobalBaitObserver = null;
const ARCHIVE_BAIT_HIDDEN_ATTR = "data-archive-bait-hidden";
const ARCHIVE_GLOBAL_BAIT_SELECTOR = [
  ".bait-layout",
  "#bait-modal",
  ".ad-slot",
  ".clickbait",
  "[data-clickbait]",
  ".banner",
  "[class*='banner']",
  ".ad",
  "[class*=' ad-']",
  "[class^='ad-']",
  "[id*='ad-']",
  "[id^='ad-']",
  "[class*='promo']",
  "[id*='promo']",
  "iframe[src*='ads']",
  "iframe[src*='doubleclick']"
].join(", ");

function hideGlobalBaitNode(node) {
  if (!(node instanceof HTMLElement)) return;
  if (node.closest("#archive-overlay")) return;
  if (node.getAttribute(ARCHIVE_BAIT_HIDDEN_ATTR) === "1") return;
  node.setAttribute(ARCHIVE_BAIT_HIDDEN_ATTR, "1");
  node.dataset.archivePrevDisplay = node.style.display || "";
  node.dataset.archivePrevVisibility = node.style.visibility || "";
  node.dataset.archivePrevPointerEvents = node.style.pointerEvents || "";
  node.style.display = "none";
  node.style.visibility = "hidden";
  node.style.pointerEvents = "none";
}

function sanitizeGlobalBaitOutsideArchive() {
  if (ARCHIVE_ALLOW_CLICKBAIT) return;
  document.querySelectorAll(ARCHIVE_GLOBAL_BAIT_SELECTOR).forEach((node) => {
    hideGlobalBaitNode(node);
  });
}

function startArchiveGlobalBaitHardBlock() {
  if (ARCHIVE_ALLOW_CLICKBAIT) return;
  sanitizeGlobalBaitOutsideArchive();
  if (archiveGlobalBaitObserver) return;
  archiveGlobalBaitObserver = new MutationObserver(() => {
    sanitizeGlobalBaitOutsideArchive();
  });
  archiveGlobalBaitObserver.observe(document.body, {
    childList: true,
    subtree: true
  });
}

function restoreArchiveGlobalBaitHiddenState() {
  document.querySelectorAll(`[${ARCHIVE_BAIT_HIDDEN_ATTR}="1"]`).forEach((node) => {
    if (!(node instanceof HTMLElement)) return;
    node.style.display = node.dataset.archivePrevDisplay || "";
    node.style.visibility = node.dataset.archivePrevVisibility || "";
    node.style.pointerEvents = node.dataset.archivePrevPointerEvents || "";
    delete node.dataset.archivePrevDisplay;
    delete node.dataset.archivePrevVisibility;
    delete node.dataset.archivePrevPointerEvents;
    node.removeAttribute(ARCHIVE_BAIT_HIDDEN_ATTR);
  });
}

function sanitizeArchiveClickbait() {
  if (ARCHIVE_ALLOW_CLICKBAIT) return;
  const archiveOverlayEl = document.getElementById("archive-overlay");
  if (!archiveOverlayEl) return;
  archiveOverlayEl.querySelectorAll(ARCHIVE_BLOCKED_SELECTOR).forEach((node) => {
    node.remove();
  });
}

function startArchiveClickbaitGuard() {
  if (ARCHIVE_ALLOW_CLICKBAIT) return;
  const archiveOverlayEl = document.getElementById("archive-overlay");
  if (!archiveOverlayEl) return;
  sanitizeArchiveClickbait();
  if (archiveClickbaitObserver) return;
  archiveClickbaitObserver = new MutationObserver(() => {
    sanitizeArchiveClickbait();
  });
  archiveClickbaitObserver.observe(archiveOverlayEl, {
    childList: true,
    subtree: true
  });
}

function stopArchiveClickbaitGuard() {
  if (archiveClickbaitObserver) {
    archiveClickbaitObserver.disconnect();
    archiveClickbaitObserver = null;
  }
  if (archiveGlobalBaitObserver) {
    archiveGlobalBaitObserver.disconnect();
    archiveGlobalBaitObserver = null;
  }
  restoreArchiveGlobalBaitHiddenState();
}

function openArchiveView() {
  if (!archiveUnlocked) return;

  const archiveOverlayEl = document.getElementById("archive-overlay");
  const archiveGrid = document.getElementById("archive-grid");
  if (!archiveOverlayEl || !archiveGrid) return;

  if (endingOverlay) {
    endingOverlay.classList.remove("show");
  }
  archiveOverlayEl.classList.add("show");
  startArchiveGlobalBaitHardBlock();
  startArchiveClickbaitGuard();

  const firstSlot = archiveGrid.querySelector('[data-slot="0"]');
  if (firstSlot) {
    const nameEl = firstSlot.querySelector(".archive-name");
    const metricEl = firstSlot.querySelector(".archive-metric");
    if (nameEl && metricEl) {
      const roleKey = getRoleKey();
      const archiveProfiles = {
        nun: {
          name: "#218 — VEILED NUN",
          lines: [
            "• Matched once on this device.",
            "• Gesture pattern: " + (affection >= 1 ? "Stayed, watched, listened." : "Unstable."),
            "• Note: Her story was archived instead of erased."
          ]
        },
        school_girl: {
          name: "#219 — SCHOOL GIRL",
          lines: [
            "• Matched once on this device.",
            "• Gesture pattern: " + (affection >= 1 ? "Stayed, watched, listened." : "Unstable."),
            "• Note: (placeholder) school_girl archive text."
          ]
        },
        mother: {
          name: "#220 — MOTHER",
          lines: [
            "• Matched once on this device.",
            "• Gesture pattern: " + (affection >= 1 ? "Stayed, watched, listened." : "Unstable."),
            "• Note: (placeholder) mother archive text."
          ]
        },
        nurse: {
          name: "#221 — NURSE",
          lines: [
            "• Matched once on this device.",
            "• Gesture pattern: " + (affection >= 1 ? "Stayed, watched, listened." : "Unstable."),
            "• Note: (placeholder) nurse archive text."
          ]
        }
      };
      const profile = archiveProfiles[roleKey] || archiveProfiles.nun;
      nameEl.innerHTML = profile.name;
      metricEl.innerHTML = profile.lines.join("<br>");
    }

    const thumbEls = firstSlot.querySelectorAll(".archive-thumb");
    const roleKey = getRoleKey();
    const thumbs = ROLE_ARCHIVE_THUMBS[roleKey] || ROLE_ARCHIVE_THUMBS.nun;
    thumbEls.forEach((thumbEl, index) => {
      const data = thumbs[index] || {};
      const img = thumbEl.querySelector("img");
      const overlayTextEl = thumbEl.querySelector(".archive-thumb-text");

      if (data.thumb) {
        thumbEl.classList.remove("hidden");
        if (img) img.src = data.thumb;
        thumbEl.dataset.large = data.large || data.thumb;
        thumbEl.dataset.profile = data.profile || "";
        if (overlayTextEl) overlayTextEl.textContent = data.overlay || "";
      } else {
        thumbEl.classList.add("hidden");
        if (img) img.src = "";
        thumbEl.dataset.large = "";
        thumbEl.dataset.profile = "";
        if (overlayTextEl) overlayTextEl.textContent = "";
      }
    });

    const detailImage = document.getElementById("archive-detail-image");
    const detailText = document.getElementById("archive-detail-text");
    if (detailImage) detailImage.src = "";
    if (detailText) {
      detailText.textContent = "Hover or click a still to read how she ended up on this shelf.";
    }
  }
}

function closeArchiveAndRestart() {
  const archiveOverlayEl = document.getElementById("archive-overlay");
  if (archiveOverlayEl) {
    archiveOverlayEl.classList.remove("show");
  }
  stopArchiveClickbaitGuard();
  archiveUnlocked = false;
  restartSession();
}

window.addEventListener("DOMContentLoaded", () => {
  const archiveDetailPanel = document.getElementById("archive-detail-panel");
  const archiveDetailImage = document.getElementById("archive-detail-image");
  const archiveDetailText = document.getElementById("archive-detail-text");
  const archiveNavPrev = document.getElementById("archive-nav-prev");
  const archiveNavNext = document.getElementById("archive-nav-next");

  const archiveStills = document.querySelectorAll(".archive-thumb");
  let currentStillIndex = -1;

  function showStill(index) {
    if (index < 0 || index >= archiveStills.length) return;

    currentStillIndex = index;
    const thumb = archiveStills[index];
    const largeSrc = thumb.dataset.large;
    const profileText = thumb.dataset.profile;

    if (largeSrc && archiveDetailImage) {
      archiveDetailImage.src = largeSrc;
    }
    if (profileText && archiveDetailText) {
      archiveDetailText.textContent = profileText;
    }

    if (archiveDetailPanel) {
      archiveDetailPanel.classList.add("show");
    }
  }

  archiveStills.forEach((thumb, index) => {
    thumb.addEventListener("click", () => {
      showStill(index);
    });
  });

  if (archiveNavPrev) {
    archiveNavPrev.addEventListener("click", () => {
      if (currentStillIndex > 0) {
        showStill(currentStillIndex - 1);
      } else if (currentStillIndex === 0) {
        showStill(archiveStills.length - 1);
      }
    });
  }

  if (archiveNavNext) {
    archiveNavNext.addEventListener("click", () => {
      if (currentStillIndex < archiveStills.length - 1) {
        showStill(currentStillIndex + 1);
      } else if (currentStillIndex === archiveStills.length - 1) {
        showStill(0);
      }
    });
  }
});
