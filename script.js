document.addEventListener("DOMContentLoaded", () => {
  /* ========================================================================
     1. SCROLL PROGRESS BAR & FLOATING NAVBAR ELEVATION
     ======================================================================== */
  const progressBar = document.querySelector(".scroll-progress");
  const navShell = document.querySelector(".nav-shell");

  const updateScrollUI = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (progressBar) {
      progressBar.style.width = `${progress}%`;
    }
    if (navShell) {
      navShell.classList.toggle("scrolled", scrollTop > 16);
    }
  };

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  /* ========================================================================
     2. MOBILE NAV TOGGLE
     ======================================================================== */
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.textContent = isOpen ? "Close" : "Menu";
    });
  }

  /* ========================================================================
     3. SOFT SCROLL-REVEAL ANIMATIONS (INTERSECTION OBSERVER)
     ======================================================================== */
  const revealElements = document.querySelectorAll("[data-reveal]");

  if ("IntersectionObserver" in window && revealElements.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = entry.target.getAttribute("data-delay");
            if (delay) {
              entry.target.style.transitionDelay = `${delay}ms`;
            }
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  }

  /* ========================================================================
     4. PROJECT CATEGORY FILTERING
     ======================================================================== */
  const filterButtons = document.querySelectorAll(".filter-pill");
  const projectCards = document.querySelectorAll(".project-card");
  const projectCount = document.getElementById("project-count");

  const updateProjectCount = (visibleCount) => {
    if (projectCount) {
      projectCount.textContent = `${visibleCount} ${visibleCount === 1 ? "PROJECT" : "PROJECTS"}`;
    }
  };

  if (filterButtons.length > 0 && projectCards.length > 0) {
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const selected = btn.dataset.filter;

        filterButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        let visibleCount = 0;
        projectCards.forEach((card) => {
          const matches = selected === "all" || card.dataset.category === selected;
          if (matches) {
            card.classList.remove("is-hidden");
            card.style.transitionDelay = "0ms";
            card.classList.add("is-visible");
            visibleCount++;
          } else {
            card.classList.add("is-hidden");
          }
        });

        updateProjectCount(visibleCount);
      });
    });

    updateProjectCount(projectCards.length);
  }

  /* ========================================================================
     5. SLIDE-OVER CASE STUDY DRAWER
     ======================================================================== */
  const drawerOverlay = document.getElementById("case-study-drawer");
  const drawerTitle = document.getElementById("drawer-title");
  const drawerCategory = document.getElementById("drawer-category");
  const drawerBody = document.getElementById("drawer-body");
  const drawerClose = document.getElementById("drawer-close");

  let lastFocusedCard = null;

  const openDrawer = (card) => {
    const template = card.querySelector("template.case-study-template");
    if (!template || !drawerOverlay) return;

    lastFocusedCard = card;
    const titleText = card.querySelector(".card-title")?.textContent || "";
    drawerCategory.textContent = card.dataset.label || "Case Study";
    drawerTitle.textContent = titleText;

    drawerBody.innerHTML = "";
    drawerBody.appendChild(template.content.cloneNode(true));
    drawerBody.scrollTop = 0;

    // Bind both the top hero photo and all bottom gallery photos to the lightbox
    bindGalleryLightbox(drawerBody);

    drawerOverlay.classList.add("active");
    drawerOverlay.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    drawerClose.focus();
  };

  const closeDrawer = () => {
    if (!drawerOverlay || !drawerOverlay.classList.contains("active")) return;

    drawerOverlay.classList.remove("active");
    drawerOverlay.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");

    if (lastFocusedCard) {
      lastFocusedCard.focus();
    }
  };

  projectCards.forEach((card) => {
    card.addEventListener("click", () => openDrawer(card));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openDrawer(card);
      }
    });
  });

  if (drawerClose) {
    drawerClose.addEventListener("click", closeDrawer);
  }

  if (drawerOverlay) {
    drawerOverlay.addEventListener("click", (e) => {
      if (e.target === drawerOverlay) closeDrawer();
    });
  }

  /* ========================================================================
     6. IMAGE LIGHTBOX
     ======================================================================== */
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");

  const openLightbox = (src, alt, captionText) => {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = alt || "Expanded project photo";
    if (lightboxCaption) {
      lightboxCaption.textContent = captionText || "";
    }
    lightbox.classList.add("active");
  };

  const closeLightbox = () => {
    if (!lightbox || !lightbox.classList.contains("active")) return;
    lightbox.classList.remove("active");
    setTimeout(() => {
      if (lightboxImg) lightboxImg.src = "";
    }, 200);
  };

  function bindGalleryLightbox(scope) {
    scope.querySelectorAll(".drawer-hero, .gallery-grid figure").forEach((figure) => {
      figure.addEventListener("click", () => {
        const img = figure.querySelector("img");
        const caption = figure.querySelector("figcaption");
        if (img) {
          openLightbox(img.src, img.alt, caption ? caption.textContent.trim() : "");
        }
      });
    });
  }

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  // Global Escape key: close lightbox first, otherwise close drawer
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (lightbox && lightbox.classList.contains("active")) {
        closeLightbox();
      } else {
        closeDrawer();
      }
    }
  });
});