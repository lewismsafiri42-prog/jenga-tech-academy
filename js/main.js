// Mobile navigation toggle
const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector("#primary-nav");

// Only run if both exist on this page (prevents errors)
if (navToggle && siteNav) {
  navToggle.addEventListener("click", () => {
    // Read the current state ("true" or "false" as text)
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";

    // Flip it
    navToggle.setAttribute("aria-expanded", String(!isOpen));
    siteNav.classList.toggle("is-open");
  });
  // Close the menu when pressing the Escape key
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && siteNav.classList.contains("is-open")) {
      navToggle.setAttribute("aria-expanded", "false");
      siteNav.classList.remove("is-open");
      navToggle.focus();   // put the keyboard user back on the button
    }
  });
}
// ===== Course filter (Courses page) =====
const filterBar = document.querySelector(".filter-bar");
const filterButtons = document.querySelectorAll(".filter-btn");
const courseCards = document.querySelectorAll(".course-card[data-level]");
const filterStatus = document.querySelector("#filter-status");

// Decide whether one card should be shown for the chosen filter
function cardMatches(card, filter) {
  if (filter === "all") return true;
  if (filter === "short") return Number(card.dataset.weeks) <= 8;
  return card.dataset.level === filter;
}

if (filterBar && courseCards.length > 0) {
  filterBar.hidden = false;

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;

      filterButtons.forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn === button));
      });

      let shown = 0;
      courseCards.forEach((card) => {
        const matches = cardMatches(card, filter);
        card.hidden = !matches;
        if (matches) shown++;
      });

      filterStatus.textContent = `Showing ${shown} of ${courseCards.length} courses.`;
    });
  });
}
// ===== Pre-select course from the URL (Admissions page) =====
const courseSelect = document.querySelector("#course");

if (courseSelect) {
  const params = new URLSearchParams(window.location.search);
  const requested = params.get("course");   // e.g. "python", or null

  // Only use it if it matches a real option
  const isValid = [...courseSelect.options].some((option) => option.value === requested);

  if (requested && isValid) {
    courseSelect.value = requested;
  }
}
// ===== Friendly form messages & submission (Admissions and Contact) =====
const forms = document.querySelectorAll("#application-form, #contact-form");

forms.forEach((form) => {
  const status = form.querySelector(".form-status");
  const submitBtn = form.querySelector('button[type="submit"]');

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const nameField = form.querySelector('[autocomplete="name"]');
    const firstName = nameField.value.trim().split(" ")[0];

    submitBtn.disabled = true;
    status.textContent = "Sending...";

    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
      });
      const result = await response.json();

      if (result.success) {
        status.textContent = `Thank you, ${firstName}! ${form.dataset.success}`;
        form.reset();
      } else {
        status.textContent = "Something went wrong. Please try again or email us directly.";
      }
    } catch (error) {
      status.textContent = "Network error. Please check your connection and try again.";
    } finally {
      submitBtn.disabled = false;
    }
  });
});
