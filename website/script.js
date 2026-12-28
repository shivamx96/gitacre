const previews = {
  repositories: {
    src: "assets/screenshots/gitacre-pending.png",
    alt: "gitacre showing repositories with uncommitted, ahead-of-remote, and stashed work",
    title: "Unfinished work, surfaced.",
    description: "See every repository that needs attention without opening a terminal."
  },
  worktrees: {
    src: "assets/screenshots/gitacre-worktrees.png",
    alt: "gitacre showing a repository expanded to reveal its linked worktrees",
    title: "Worktrees stay together.",
    description: "Keep linked checkouts beneath their repository, with branch context intact."
  },
  prs: {
    src: "assets/screenshots/gitacre-prs.png",
    alt: "gitacre showing open pull requests and review requests",
    title: "Reviews beside the work.",
    description: "See your open pull requests and review requests through the GitHub CLI session you already use."
  }
};

const previewImage = document.querySelector("#preview-image");
const previewTitle = document.querySelector("#preview-title");
const previewDescription = document.querySelector("#preview-description");
const previewPanel = document.querySelector(".preview-window");
const previewTabs = [...document.querySelectorAll("[data-preview]")];

function selectPreview(key, moveFocus = false) {
  const preview = previews[key];
  const activeTab = previewTabs.find((tab) => tab.dataset.preview === key);
  if (!preview || !activeTab || activeTab.getAttribute("aria-selected") === "true") return;

  previewTabs.forEach((tab) => {
    const selected = tab === activeTab;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });

  previewPanel.setAttribute("aria-labelledby", activeTab.id);
  previewImage.classList.add("is-changing");

  window.setTimeout(() => {
    previewImage.src = preview.src;
    previewImage.alt = preview.alt;
    previewTitle.textContent = preview.title;
    previewDescription.textContent = preview.description;
    previewImage.classList.remove("is-changing");
  }, 140);

  if (moveFocus) activeTab.focus();
}

previewTabs.forEach((tab, index) => {
  tab.tabIndex = tab.getAttribute("aria-selected") === "true" ? 0 : -1;
  tab.addEventListener("click", () => selectPreview(tab.dataset.preview));
  tab.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();

    let nextIndex = index;
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + previewTabs.length) % previewTabs.length;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % previewTabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = previewTabs.length - 1;

    selectPreview(previewTabs[nextIndex].dataset.preview, true);
  });
});

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();
