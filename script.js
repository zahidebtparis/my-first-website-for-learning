document.addEventListener("DOMContentLoaded", () => {
  // 1. Mobile navigation drawer
  const burgerBtn = document.getElementById("burgerBtn");
  const navMenu = document.getElementById("navMenu");

  if (burgerBtn && navMenu) {
    burgerBtn.addEventListener("click", () => {
      const open = navMenu.classList.toggle("is-open");
      burgerBtn.setAttribute("aria-expanded", String(open));
    });

    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("is-open");
        burgerBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Sticky header shadow on scroll
  const header = document.getElementById("header");
  if (header) {
    const updateHeader = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 10);
    };
    window.addEventListener("scroll", updateHeader, { passive: true });
    updateHeader();
  }

  // 3. Scroll reveal (progressive: sections never stay hidden)
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealItems.length > 0) {
    revealItems.forEach((el) => el.classList.add("reveal--pending"));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal--visible");
            entry.target.classList.remove("reveal--pending");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 },
    );

    revealItems.forEach((el) => observer.observe(el));
  }

  // 4. Fallback SVG for missing offer images (assets/offers/offer1.jpg ... offer4.jpg)
  document.querySelectorAll(".offer-img").forEach((img) => {
    const applyFallback = () => {
      const label = encodeURIComponent(img.dataset.label || "Offre");
      img.src =
        "data:image/svg+xml," +
        `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='360'>` +
        `<rect width='100%' height='100%' fill='%23dbeafe'/>` +
        `<text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' ` +
        `fill='%230f172a' font-family='sans-serif' font-size='28' font-weight='700'>${label}</text>` +
        `</svg>`;
    };

    img.addEventListener("error", applyFallback, { once: true });
    if (img.complete && img.naturalWidth === 0) {
      applyFallback();
    }
  });

  // 5. Prefill quote bar when clicking "Explorer" or "Choisir"
  const destinationInput = document.getElementById("destinationInput");
  const serviceSelect = document.getElementById("serviceSelect");
  const quoteForm = document.getElementById("quoteForm");

  document.querySelectorAll("[data-prefill-service]").forEach((el) => {
    el.addEventListener("click", () => {
      if (serviceSelect) {
        serviceSelect.value = el.dataset.prefillService;
      }
      destinationInput?.focus();
    });
  });

  document.querySelectorAll("[data-select-offer]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (destinationInput) {
        destinationInput.value = btn.dataset.selectOffer;
      }
      if (serviceSelect) {
        serviceSelect.value = "Séjour";
      }
      quoteForm?.scrollIntoView({ behavior: "smooth", block: "center" });
      document.getElementById("contactInput")?.focus();
    });
  });

  // 6. Quote form submission -> generates clickable WhatsApp link (never blocked by popup blockers)
  const quoteResult = document.getElementById("quoteResult");
  const quoteResultText = document.getElementById("quoteResultText");
  const quoteWhatsAppLink = document.getElementById("quoteWhatsAppLink");

  quoteForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(quoteForm);
    const destination = String(formData.get("destination") || "").trim();
    const service = String(formData.get("service") || "").trim();
    const contact = String(formData.get("contact") || "").trim();

    const message =
      `Bonjour Aise Voyage,\n` +
      `Destination : ${destination}\n` +
      `Service : ${service}\n` +
      `Contact : ${contact}`;

    const waUrl = `https://wa.me/33763540344?text=${encodeURIComponent(message)}`;

    if (quoteResult && quoteResultText && quoteWhatsAppLink) {
      quoteResultText.textContent = `Devis prêt pour "${destination}" (${service}).`;
      quoteWhatsAppLink.href = waUrl;
      quoteResult.hidden = false;
    }
  });
});
