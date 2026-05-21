const navigation = document.querySelector("[data-navigation]");
const hamburger = document.querySelector("[data-hamburger-toggle]");
const mobileMenu = document.querySelector("[data-mobile-menu]");
const revealLoad = document.querySelectorAll(".reveal-load");
const revealScroll = document.querySelectorAll(".reveal-on-scroll");
const productRows = document.querySelectorAll(".product-row");
const parallaxNodes = document.querySelectorAll("[data-parallax]");
const newsletterForm = document.querySelector("[data-newsletter-form]");

function setMobileMenu(open) {
  if (!hamburger || !mobileMenu || !navigation) return;

  hamburger.classList.toggle("is-open", open);
  hamburger.setAttribute("aria-expanded", String(open));
  mobileMenu.classList.toggle("is-open", open);
  navigation.classList.toggle("menu-open", open);
  document.body.classList.toggle("menu-open", open);
}

function updateProductInfo(row) {
  const title = document.getElementById("product-title");
  const price = document.getElementById("product-price");
  const subtitle = document.getElementById("product-subtitle");
  const sourcing = document.getElementById("sourcing-tag");
  const card = document.getElementById("fixed-product-info");

  if (!row || !title || !price || !subtitle || !sourcing || !card) return;

  title.textContent = row.dataset.productTitle || "";
  price.textContent = row.dataset.productPrice || "";
  subtitle.textContent = row.dataset.productSubtitle || "";
  sourcing.textContent = row.dataset.productSourcing || "";
  card.setAttribute("href", row.dataset.productUrl || "#contact");
}

function handleParallax() {
  const viewportHeight = window.innerHeight || 1;

  parallaxNodes.forEach((node) => {
    const speed = Number(node.dataset.speed || 0);
    const rect = node.getBoundingClientRect();

    if (rect.bottom < 0 || rect.top > viewportHeight) return;

    const progress = (rect.top + rect.height / 2 - viewportHeight / 2) / viewportHeight;
    node.style.transform = `translate3d(0, ${progress * speed * viewportHeight}px, 0)`;
  });
}

if (hamburger) {
  hamburger.addEventListener("click", () => {
    setMobileMenu(!hamburger.classList.contains("is-open"));
  });
}

if (mobileMenu) {
  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMobileMenu(false));
  });
}

document.querySelectorAll("[data-scroll-to], a[href^='#']").forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetId = link.getAttribute("href");
    if (!targetId || targetId === "#") return;

    const target = document.querySelector(targetId);
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

window.addEventListener("load", () => {
  revealLoad.forEach((node, index) => {
    window.setTimeout(() => node.classList.add("is-visible"), index * 120);
  });
  handleParallax();
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.16,
    rootMargin: "0px 0px -8% 0px",
  },
);

revealScroll.forEach((node) => revealObserver.observe(node));

if (productRows.length) {
  updateProductInfo(productRows[0]);

  const productObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (visible) updateProductInfo(visible.target);
    },
    {
      threshold: [0.28, 0.42, 0.56, 0.7],
      rootMargin: "-18% 0px -18% 0px",
    },
  );

  productRows.forEach((row) => productObserver.observe(row));
}

if (newsletterForm) {
  newsletterForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = newsletterForm.querySelector("input[type='email']");
    const note = newsletterForm.querySelector("[data-form-note]");

    if (!input || !note) return;

    note.textContent = "Thank you. Marta will write when the next selection opens.";
    input.value = "";
  });
}

let ticking = false;

window.addEventListener(
  "scroll",
  () => {
    if (ticking) return;

    window.requestAnimationFrame(() => {
      handleParallax();
      ticking = false;
    });
    ticking = true;
  },
  { passive: true },
);

window.addEventListener("resize", handleParallax);
