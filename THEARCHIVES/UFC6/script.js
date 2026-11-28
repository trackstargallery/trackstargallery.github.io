/* ========================================
    UFC 6 — GALLERY SCRIPT
======================================== */

document.addEventListener("DOMContentLoaded", () => {

  // ----------------------------------------
  // ARCHIVES — SMOOTH BACKGROUND MOUSE LIGHT
  // ----------------------------------------

  const archivesLight = document.querySelector(".archives-mouse-light");

  if (archivesLight && window.matchMedia("(pointer: fine)").matches) {

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;

    let currentX = targetX;
    let currentY = targetY;

    let targetBrightness = 0.20;
    let currentBrightness = targetBrightness;

    let currentRadius = 85;
    let targetRadius = 85;

    let currentRings = [0.28, 0.20, 0.11, 0.04];
    let targetRings = [0.28, 0.20, 0.11, 0.04];

    let animationFrame = null;

    function animateArchivesLight() {

      const positionEase = 0.009;
      const brightnessEase = 0.035;
      const ringEase = 0.025;

      currentX += (targetX - currentX) * positionEase;
      currentY += (targetY - currentY) * positionEase;

      currentBrightness +=
        (targetBrightness - currentBrightness) * brightnessEase;

      currentRadius += (targetRadius - currentRadius) * ringEase;

      currentRings = currentRings.map((value, index) =>
        value + (targetRings[index] - value) * ringEase
      );

      archivesLight.style.setProperty("--light-x", `${currentX}px`);
      archivesLight.style.setProperty("--light-y", `${currentY}px`);

      archivesLight.style.setProperty(
        "--light-opacity",
        currentBrightness.toFixed(3)
      );

      archivesLight.style.setProperty(
        "--light-radius",
        `${currentRadius}vmax`
      );

      archivesLight.style.setProperty("--light-core", currentRings[0].toFixed(3));
      archivesLight.style.setProperty("--light-inner", currentRings[1].toFixed(3));
      archivesLight.style.setProperty("--light-middle", currentRings[2].toFixed(3));
      archivesLight.style.setProperty("--light-outer", currentRings[3].toFixed(3));

      const stillMoving =
        Math.abs(targetX - currentX) > 0.15 ||
        Math.abs(targetY - currentY) > 0.15 ||
        Math.abs(targetBrightness - currentBrightness) > 0.002 ||
        Math.abs(targetRadius - currentRadius) > 0.1 ||
        currentRings.some(
          (value, index) => Math.abs(targetRings[index] - value) > 0.002
        );

      if (stillMoving) {
        animationFrame = requestAnimationFrame(animateArchivesLight);
      } else {
        animationFrame = null;
      }

    }

    function startAnimation() {
      if (animationFrame === null) {
        animationFrame = requestAnimationFrame(animateArchivesLight);
      }
    }

    window.addEventListener("pointermove", (event) => {

      if (event.pointerType === "touch") return;

      targetX = event.clientX;
      targetY = event.clientY;

      const overControl = event.target.closest(
        "a, button, [role='button']"
      );

      const overPhoto = event.target.closest(".archives-photo-card");

      const overInteractive = overControl || overPhoto;

      targetBrightness = overInteractive ? 0.195 : 0.20;

      targetRings = overInteractive
      ? [0.48, 0.34, 0.20, 0.09]
      : [0.28, 0.20, 0.11, 0.04];

      targetRadius = 85;

      startAnimation();

    });

    window.addEventListener("focus", startAnimation);

  }

  // ----------------------------------------
  // ARCHIVES LOGO FLASHLIGHT
  // ----------------------------------------

  const archivesLogo = document.querySelector(".archives-logo");
  const archivesLogoFlashlight = document.querySelector(".archives-logo-flashlight");

  if (archivesLogo && archivesLogoFlashlight) {

    archivesLogo.addEventListener("mouseenter", () => {
      archivesLogoFlashlight.style.opacity = "1";
    });

    archivesLogo.addEventListener("mouseleave", () => {
      archivesLogoFlashlight.style.opacity = "0";
    });

  }

  // Update photograph counters independently
  const updateCounters = () => {

    document.querySelectorAll(".gallery-category").forEach(section => {

      const photoGrid = section.querySelector(".archives-photo-grid");
      const counter = section.querySelector(".archives-image-counter");

      if (!photoGrid || !counter) return;

      counter.textContent =
        photoGrid.querySelectorAll(".archives-photo-card").length;

    });

  };

    updateCounters();

    // Highlight the category currently being viewed
  const categoryTabs = document.querySelectorAll(".category-tab");
  const categorySections = document.querySelectorAll(".gallery-category");

  let tabLockUntil = 0;

  const setActiveTab = (id) => {
    categoryTabs.forEach(tab => {
      tab.classList.toggle("active", tab.getAttribute("href") === `#${id}`);
    });
  };

  const updateActiveCategory = () => {
    if (Date.now() < tabLockUntil) return;

    const marker = window.innerHeight * 0.35;
    let current = null;

    categorySections.forEach(section => {
      if (section.getBoundingClientRect().top <= marker) {
        current = section;
      }
    });

    const atBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 4;

    if (atBottom) {
      current = categorySections[categorySections.length - 1];
    }

    if (current) setActiveTab(current.id);
  };

  categoryTabs.forEach(tab => {
    tab.addEventListener("click", () => {
      tabLockUntil = Date.now() + 700;
      setActiveTab(tab.getAttribute("href").slice(1));
    });
  });

  window.addEventListener("scroll", updateActiveCategory);
  updateActiveCategory();

  // Download each category as its own ZIP
  const downloadButtons = document.querySelectorAll(".download-all");

  downloadButtons.forEach(button => {

    button.addEventListener("click", async () => {

      const section = button.closest(".gallery-category");
      const photoGrid = section?.querySelector(".archives-photo-grid");

      if (!photoGrid) return;

      const category = section.id;

      if (!photoGrid) return;

      const photographs = photoGrid.querySelectorAll(
        ".archives-photo-card img"
      );

      if (photographs.length === 0) return;

      if (typeof JSZip === "undefined") {
        alert("The ZIP library could not be loaded. Please refresh the page.");
        return;
      }

      const originalText = button.textContent;

      button.disabled = true;
      button.textContent = "PREPARING ZIP...";

      try {

        const zip = new JSZip();
        const usedNames = new Set();

        for (let index = 0; index < photographs.length; index++) {

          const image = photographs[index];

          const response = await fetch(image.src);

          if (!response.ok) {
            throw new Error(`Could not download photograph ${index + 1}`);
          }

          const imageBlob = await response.blob();

          let filename = image.dataset.filename ||
            decodeURIComponent(
              new URL(image.src).pathname.split("/").pop()
            );

          filename = filename.split("/").pop();

          // Prevent duplicate filenames
          const dotIndex = filename.lastIndexOf(".");
          const extension = dotIndex > 0
            ? filename.slice(dotIndex)
            : "";

          const baseName = dotIndex > 0
            ? filename.slice(0, dotIndex)
            : filename;

          let uniqueName = filename;
          let duplicate = 2;

          while (usedNames.has(uniqueName)) {
            uniqueName = `${baseName}_${duplicate}${extension}`;
            duplicate++;
          }

          usedNames.add(uniqueName);

          zip.file(uniqueName, imageBlob);

          button.textContent =
            `ADDING PHOTOGRAPHS ${index + 1}/${photographs.length}`;

        }

        const zipBlob = await zip.generateAsync({
          type: "blob",
          compression: "STORE"
        });

        const zipUrl = URL.createObjectURL(zipBlob);
        const downloadLink = document.createElement("a");

        const zipNames = {
        "screenshots": "UFC6-Screenshots.zip",
        "flow-state": "UFC6-FlowState.zip",
        "white-house": "UFC6-WhiteHouse.zip"
        };

        const zipName = zipNames[category] || "UFC6.zip";

        downloadLink.href = zipUrl;
        downloadLink.download = zipName;

        document.body.appendChild(downloadLink);
        downloadLink.click();
        downloadLink.remove();

        setTimeout(() => URL.revokeObjectURL(zipUrl), 1000);

      } catch (error) {

        console.error("ZIP download failed:", error);
        alert("Something went wrong while creating the ZIP file.");

      } finally {

        button.disabled = false;
        button.textContent = originalText;

      }

    });

  });

});

// ========================================
// PHOTO VIEWER
// ========================================

const viewerDownload = document.querySelector("#photo-viewer-download");
const viewerTabs = document.querySelectorAll(".photo-viewer-tab");
const photoViewer = document.querySelector("#photo-viewer");
const viewerImage = document.querySelector("#viewer-image");
const viewerBackgroundImage = document.querySelector("#viewer-background-image");
const viewerTitle = document.querySelector("#viewer-title");
const viewerCategory = document.querySelector("#viewer-category");
const viewerClose = document.querySelector("#photo-viewer-close");
const viewerPrev = document.querySelector("#photo-viewer-prev");
const viewerNext = document.querySelector("#photo-viewer-next");

const galleryImages = Array.from(
  document.querySelectorAll(".archives-photo-card img")
);

let currentImageIndex = 0;

// ========================================
// ZOOM
// ========================================

const MIN_ZOOM = 1;
const MAX_ZOOM = 5;

let zoom = 1;
let panX = 0;
let panY = 0;

const activePointers = new Map();
let dragStart = null;
let pinchStartDistance = 0;
let pinchStartZoom = 1;
let moved = false;

function clampZoom(value) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value));
}

function clampPan() {
  const maxX = (viewerImage.offsetWidth * (zoom - 1)) / 2;
  const maxY = (viewerImage.offsetHeight * (zoom - 1)) / 2;

  panX = Math.min(maxX, Math.max(-maxX, panX));
  panY = Math.min(maxY, Math.max(-maxY, panY));
}

function applyZoom() {
  viewerImage.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
  viewerImage.classList.toggle("zoomed", zoom > 1);
}

function resetZoom() {
  zoom = 1;
  panX = 0;
  panY = 0;
  applyZoom();
}

function zoomAt(clientX, clientY, newZoom) {
  const parent = viewerImage.offsetParent.getBoundingClientRect();

  const centreX = parent.left + viewerImage.offsetLeft + viewerImage.offsetWidth / 2;
  const centreY = parent.top + viewerImage.offsetTop + viewerImage.offsetHeight / 2;

  const cx = clientX - centreX;
  const cy = clientY - centreY;
  const ratio = newZoom / zoom;

  panX = cx - (cx - panX) * ratio;
  panY = cy - (cy - panY) * ratio;
  zoom = newZoom;

  clampPan();
  applyZoom();
}

// Wheel / trackpad pinch
photoViewer.addEventListener("wheel", (event) => {
  if (!photoViewer.classList.contains("active")) return;

  event.preventDefault();

  const speed = event.ctrlKey ? 0.01 : 0.002;
  const factor = Math.exp(-event.deltaY * speed);

  zoomAt(event.clientX, event.clientY, clampZoom(zoom * factor));
}, { passive: false });

// Pointer: tap to zoom, drag to pan, two fingers to pinch
viewerImage.addEventListener("dragstart", (event) => event.preventDefault());

viewerImage.addEventListener("pointerdown", (event) => {
  viewerImage.setPointerCapture(event.pointerId);
  activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

  if (activePointers.size === 1) {
    moved = false;
    dragStart = { x: event.clientX, y: event.clientY, panX, panY };
  } else if (activePointers.size === 2) {
    const [a, b] = [...activePointers.values()];
    pinchStartDistance = Math.hypot(a.x - b.x, a.y - b.y);
    pinchStartZoom = zoom;
  }

  viewerImage.classList.add("dragging");
});

viewerImage.addEventListener("pointermove", (event) => {
  if (!activePointers.has(event.pointerId)) return;

  activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

  if (activePointers.size === 2) {
    const [a, b] = [...activePointers.values()];
    const distance = Math.hypot(a.x - b.x, a.y - b.y);

    moved = true;

    zoomAt(
      (a.x + b.x) / 2,
      (a.y + b.y) / 2,
      clampZoom(pinchStartZoom * (distance / pinchStartDistance))
    );
    return;
  }

  if (activePointers.size === 1 && dragStart && zoom > 1) {
    const dx = event.clientX - dragStart.x;
    const dy = event.clientY - dragStart.y;

    if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;

    panX = dragStart.panX + dx;
    panY = dragStart.panY + dy;

    clampPan();
    applyZoom();
  }
});

function endPointer(event, allowTap) {
  if (!activePointers.has(event.pointerId)) return;

  const wasSingle = activePointers.size === 1;
  activePointers.delete(event.pointerId);

  if (activePointers.size === 1) {
    const [remaining] = [...activePointers.values()];
    dragStart = { x: remaining.x, y: remaining.y, panX, panY };
  } else if (activePointers.size === 0) {
    dragStart = null;
    viewerImage.classList.remove("dragging");

    if (allowTap && wasSingle && !moved) {
      if (zoom > 1) {
        resetZoom();
      } else {
        zoomAt(event.clientX, event.clientY, 2.5);
      }
    }
  }
}

viewerImage.addEventListener("pointerup", (event) => endPointer(event, true));
viewerImage.addEventListener("pointercancel", (event) => endPointer(event, false));

// AMBIENT COLOUR EXTRACTION

function getAmbientColour(image) {
  const fallback = "120, 110, 160";

  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", { willReadFrequently: true });

    canvas.width = 32;
    canvas.height = 32;

    context.drawImage(image, 0, 0, 32, 32);

    const pixels = context.getImageData(0, 0, 32, 32).data;

    let red = 0, green = 0, blue = 0, count = 0;

    for (let i = 0; i < pixels.length; i += 4) {
      red += pixels[i];
      green += pixels[i + 1];
      blue += pixels[i + 2];
      count++;
    }

    let r = red / count;
    let g = green / count;
    let b = blue / count;

    // Brighten dark photos while keeping their hue
    const boost = Math.max(1, 190 / Math.max(r, g, b, 1));

    r = Math.min(255, Math.round(r * boost));
    g = Math.min(255, Math.round(g * boost));
    b = Math.min(255, Math.round(b * boost));

    return `${r}, ${g}, ${b}`;
  } catch (error) {
    console.warn("Ambient colour unavailable:", error);
    return fallback;
  }
}

// UPDATE VIEWER

function updatePhotoViewer() {
  const image = galleryImages[currentImageIndex];

  if (!image) return;
  resetZoom();

  const section = image.closest(".gallery-category");
  const heading = section?.querySelector(".archives-gallery-title h2");
  const source = image.currentSrc || image.src;

  viewerTabs.forEach(tab => {
    tab.classList.toggle("active", tab.dataset.category === section?.id);
  });

  viewerImage.src = source;
  viewerImage.alt = image.alt;

  const ambientColour = getAmbientColour(image);

  photoViewer.style.setProperty("--ambient-colour", ambientColour);

  if (viewerTitle) {
    viewerTitle.textContent = image.alt;
  }

  if (viewerCategory) {
    viewerCategory.textContent = heading?.textContent.trim() || "";
  }

  viewerPrev.disabled = currentImageIndex === 0;
  viewerNext.disabled = currentImageIndex === galleryImages.length - 1;
}

// OPEN VIEWER

function openPhotoViewer(index) {
  currentImageIndex = index;

  updatePhotoViewer();

  photoViewer.classList.add("active");
  document.body.style.overflow = "hidden";
}

// CLOSE VIEWER

function closePhotoViewer() {
  photoViewer.classList.remove("active");
  document.body.style.overflow = "";
  resetZoom();
}

// PHOTOGRAPH CLICK HANDLER

document.querySelector(".archives-gallery").addEventListener("click", (event) => {
  const image = event.target.closest(".archives-photo-card img");

  if (!image) return;

  const index = galleryImages.indexOf(image);

  if (index !== -1) {
    openPhotoViewer(index);
  }
});

// CLOSE BUTTON

viewerClose.addEventListener("click", closePhotoViewer);

// PREVIOUS PHOTOGRAPH

viewerPrev.addEventListener("click", () => {
  if (currentImageIndex > 0) {
    currentImageIndex--;
    updatePhotoViewer();
  }
});

// NEXT PHOTOGRAPH

viewerNext.addEventListener("click", () => {
  if (currentImageIndex < galleryImages.length - 1) {
    currentImageIndex++;
    updatePhotoViewer();
  }
});

// CATEGORY BUTTONS

viewerTabs.forEach(tab => {
  tab.addEventListener("click", () => {
    const firstIndex = galleryImages.findIndex(
      image => image.closest(".gallery-category")?.id === tab.dataset.category
    );

    if (firstIndex !== -1) {
      currentImageIndex = firstIndex;
      updatePhotoViewer();
    }
  });
});

// DOWNLOAD CURRENT PHOTOGRAPH

viewerDownload.addEventListener("click", () => {
  const image = galleryImages[currentImageIndex];

  if (!image) return;

  const source = image.src;

  const filename =
    image.dataset.filename ||
    decodeURIComponent(
      new URL(source, window.location.href).pathname.split("/").pop()
    );

  const link = document.createElement("a");

  link.href = source;
  link.download = filename;

  document.body.appendChild(link);
  link.click();
  link.remove();
});

// KEYBOARD NAVIGATION

document.addEventListener("keydown", (event) => {
  if (!photoViewer.classList.contains("active")) return;

  if (event.key === "Escape") {
    closePhotoViewer();
  }

    if (event.key === "+" || event.key === "=") {
    zoomAt(window.innerWidth / 2, window.innerHeight / 2, clampZoom(zoom * 1.4));
  }

  if (event.key === "-") {
    zoomAt(window.innerWidth / 2, window.innerHeight / 2, clampZoom(zoom / 1.4));
  }

  if (event.key === "0") {
    resetZoom();
  }

  if (event.key === "ArrowLeft" && currentImageIndex > 0) {
    currentImageIndex--;
    updatePhotoViewer();
  }

  if (event.key === "ArrowRight" && currentImageIndex < galleryImages.length - 1) {
    currentImageIndex++;
    updatePhotoViewer();
  }
});
