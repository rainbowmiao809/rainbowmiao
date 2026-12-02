(() => {
  const body = document.body;
  const hero = document.querySelector(".hero");
  const layers = Array.from(document.querySelectorAll(".hero__bg-layer"));
  const index = document.querySelector(".index");
  const items = Array.from(document.querySelectorAll(".index-item"));
  const triggers = Array.from(document.querySelectorAll(".index-item__trigger"));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  let currentLayer = 0;
  let rotationTimer = null;
  let rotationStarted = false;
  let heroVisible = true;

  const activateLayer = (next) => {
    layers.forEach((layer, layerIndex) => {
      layer.classList.toggle("is-active", layerIndex === next);
    });
    currentLayer = next;
  };

  const stopRotation = () => {
    if (rotationTimer !== null) {
      window.clearInterval(rotationTimer);
      rotationTimer = null;
    }
  };

  const startRotation = () => {
    if (
      reduceMotion ||
      rotationTimer !== null ||
      !rotationStarted ||
      !heroVisible ||
      document.hidden
    ) {
      return;
    }

    rotationTimer = window.setInterval(() => {
      if (document.hidden || !heroVisible) return;
      activateLayer((currentLayer + 1) % layers.length);
    }, 15000);
  };

  if (reduceMotion) {
    activateLayer(0);
    body.classList.add("is-ready");
  } else {
    window.requestAnimationFrame(() => {
      activateLayer(0);

      window.setTimeout(() => {
        body.classList.add("is-ready");
      }, 800);

      window.setTimeout(() => {
        rotationStarted = true;
        startRotation();
      }, 1600);
    });
  }

  if ("IntersectionObserver" in window && hero) {
    const heroObserver = new IntersectionObserver(
      (entries) => {
        heroVisible = entries[0].isIntersecting;
        if (heroVisible) {
          startRotation();
        } else {
          stopRotation();
        }
      },
      { threshold: 0.15 }
    );
    heroObserver.observe(hero);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopRotation();
    } else {
      startRotation();
    }
  });

  if (finePointer && !reduceMotion && hero) {
    hero.addEventListener(
      "pointermove",
      (event) => {
        const rect = hero.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        const y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
        hero.style.setProperty("--mx", x.toFixed(3));
        hero.style.setProperty("--my", y.toFixed(3));
      },
      { passive: true }
    );

    hero.addEventListener("pointerleave", () => {
      hero.style.setProperty("--mx", "0");
      hero.style.setProperty("--my", "0");
    });
  }

  if (finePointer && !reduceMotion && index) {
    let proximityFrame = null;
    const radius = 260;

    index.addEventListener(
      "pointermove",
      (event) => {
        if (proximityFrame !== null) return;
        const pointerX = event.clientX;

        proximityFrame = window.requestAnimationFrame(() => {
          proximityFrame = null;

          items.forEach((item) => {
            const rect = item.getBoundingClientRect();
            const center = rect.left + rect.width / 2;
            const proximity = Math.max(
              0,
              1 - Math.abs(pointerX - center) / radius
            );
            item.style.setProperty("--p", proximity.toFixed(3));
          });
        });
      },
      { passive: true }
    );

    index.addEventListener("pointerleave", () => {
      items.forEach((item) => item.style.setProperty("--p", "0"));
    });
  }

  const soundtracks = document.querySelectorAll(".soundtrack");
  soundtracks.forEach((track) => {
    track.addEventListener("play", () => {
      soundtracks.forEach((other) => {
        if (other !== track) other.pause();
      });
    });
  });

  const setOpenItem = (nextItem) => {
    items.forEach((item) => {
      const open = item === nextItem;
      const trigger = item.querySelector(".index-item__trigger");
      const drawer = item.querySelector(".index-item__drawer");

      item.classList.toggle("is-open", open);

      if (trigger) {
        trigger.setAttribute("aria-expanded", String(open));
      }

      if (drawer) {
        drawer.setAttribute("aria-hidden", String(!open));
        drawer.toggleAttribute("inert", !open);
        if (!open) drawer.querySelectorAll(".soundtrack").forEach((track) => track.pause());
      }
    });

    if (index) {
      index.classList.toggle("has-open", Boolean(nextItem));
    }
  };

  triggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const item = trigger.closest(".index-item");
      if (!item) return;

      if (item.classList.contains("is-open")) {
        setOpenItem(null);
      } else {
        setOpenItem(item);
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;

    const openItem = items.find((item) => item.classList.contains("is-open"));
    if (!openItem) return;

    setOpenItem(null);
    const trigger = openItem.querySelector(".index-item__trigger");
    if (trigger) trigger.focus();
  });

  const revealTargets = Array.from(document.querySelectorAll(".reveal-block"));

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealTargets.forEach((element) => element.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" }
    );

    revealTargets.forEach((element) => revealObserver.observe(element));
  }

  const requestedOpen = new URLSearchParams(window.location.search).get("open");
  if (requestedOpen) {
    const target = items.find((item) => item.dataset.item === requestedOpen);
    if (target) {
      window.setTimeout(() => setOpenItem(target), 120);
    }
  }
})();
