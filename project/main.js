const programsList = [
  {
    id: "web-foundations",
    title: "Semantic Web & Responsive UI Sprint",
    category: "Frontend",
    schedule: "Saturdays • 6 Weeks",
    level: "Beginner–Intermediate",
    image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=700&q=75",
    summary: "Build accessible multi-page sites using clean semantic HTML, CSS grid/flexbox, and vanilla JavaScript."
  },
  {
    id: "js-dom-lab",
    title: "Interactive JavaScript & State Lab",
    category: "Frontend",
    schedule: "Wednesdays • 4 Weeks",
    level: "Intermediate",
    image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=700&q=75",
    summary: "Practice array transformations, event-driven UI updates, form handling, and browser storage."
  },
  {
    id: "api-workflows",
    title: "Web APIs & Data Pipelines",
    category: "Systems",
    schedule: "Thursdays • 6 Weeks",
    level: "Intermediate",
    image: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=700&q=75",
    summary: "Design resilient data flows, JSON schemas, and client-side caching patterns for low-bandwidth networks."
  },
  {
    id: "testing-qa",
    title: "Code Quality, Testing & Audits",
    category: "Systems",
    schedule: "Saturdays • 4 Weeks",
    level: "All Levels",
    image: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=700&q=75",
    summary: "Run accessibility checks, performance audits, and structured bug triage across frontend codebases."
  }
];

function readSavedIds() {
  const raw = localStorage.getItem("hubSavedPrograms");
  return raw ? JSON.parse(raw) : [];
}

function writeSavedIds(ids) {
  localStorage.setItem("hubSavedPrograms", JSON.stringify(ids));
}

function readRegistrations() {
  const raw = localStorage.getItem("hubRegistrations");
  return raw ? JSON.parse(raw) : [];
}

function writeRegistrations(entries) {
  localStorage.setItem("hubRegistrations", JSON.stringify(entries));
}

function initChrome() {
  const toggleBtn = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("site-nav");
  const yearEl = document.getElementById("year");
  const modifiedEl = document.getElementById("last-modified");
  const summaryEl = document.getElementById("saved-summary");

  if (toggleBtn && navMenu) {
    toggleBtn.addEventListener("click", () => {
      const opened = navMenu.classList.toggle("open");
      toggleBtn.setAttribute("aria-expanded", `${opened}`);
    });
  }

  if (yearEl) {
    yearEl.textContent = `${new Date().getFullYear()}`;
  }

  if (modifiedEl) {
    modifiedEl.textContent = `Last Modified: ${document.lastModified}`;
  }

  if (summaryEl) {
    const count = readSavedIds().length;
    if (count > 0) {
      summaryEl.textContent = `You have ${count} bookmarked program(s) saved for your study plan.`;
    }
  }
}

function toggleBookmark(programId, currentCategory) {
  let saved = readSavedIds();
  if (saved.includes(programId)) {
    saved = saved.filter((item) => item !== programId);
  } else {
    saved.push(programId);
  }
  writeSavedIds(saved);
  renderPrograms(currentCategory);
}

function renderPrograms(category = "all") {
  const grid = document.getElementById("programs-grid");
  const countBadge = document.getElementById("saved-count");
  if (!grid) return;

  const saved = readSavedIds();
  if (countBadge) {
    countBadge.textContent = `${saved.length}`;
  }

  let visible = programsList;
  if (category === "Saved") {
    visible = programsList.filter((prog) => saved.includes(prog.id));
  } else if (category !== "all") {
    visible = programsList.filter((prog) => prog.category === category);
  }

  if (visible.length === 0) {
    grid.innerHTML = `<p class="muted">No programs in this view yet.</p>`;
    return;
  }

  grid.innerHTML = visible
    .map((prog) => {
      const bookmarked = saved.includes(prog.id);
      const btnText = bookmarked ? `Saved` : `Bookmark`;
      const btnCls = bookmarked ? `save-btn active` : `save-btn`;

      return `
        <article class="pillar-card">
          <img src="${prog.image}" alt="${prog.title}" loading="lazy" width="700" height="467">
          <div class="pillar-body">
            <h3>${prog.title}</h3>
            <p class="pillar-meta">${prog.category} • ${prog.schedule} • ${prog.level}</p>
            <p>${prog.summary}</p>
            <div class="pillar-actions">
              <button type="button" class="${btnCls}" data-id="${prog.id}">${btnText}</button>
              <a href="join.html?program=${prog.id}" class="cta-link cta-primary">Enroll</a>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  grid.querySelectorAll(".save-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      toggleBookmark(btn.dataset.id, category);
    });
  });
}

function initProgramsPage() {
  const grid = document.getElementById("programs-grid");
  if (!grid) return;

  let activeCategory = "all";
  renderPrograms(activeCategory);

  const buttons = document.querySelectorAll(".filter-pill");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.dataset.category;
      renderPrograms(activeCategory);
    });
  });
}

function renderRegistrations() {
  const container = document.getElementById("registrations-list");
  if (!container) return;

  const entries = readRegistrations();
  if (entries.length === 0) {
    container.innerHTML = `<p class="muted">No registrations saved yet.</p>`;
    return;
  }

  container.innerHTML = entries
    .map(
      (entry) => `
      <div class="reg-card">
        <strong>${entry.programTitle}</strong>
        <p>${entry.memberName} • ${entry.attendance}</p>
        <p class="muted">Start: ${entry.startDate} • Exp: ${entry.yearsExp} yr(s)</p>
      </div>
    `
    )
    .join("");
}

function initJoinPage() {
  const form = document.getElementById("join-form");
  const selectEl = document.getElementById("program-choice");
  if (!form || !selectEl) return;

  const optionsHtml = programsList
    .map((prog) => `<option value="${prog.id}">${prog.title}</option>`)
    .join("");
  selectEl.insertAdjacentHTML("beforeend", optionsHtml);

  const query = new URLSearchParams(window.location.search);
  const preselect = query.get("program");
  if (preselect) {
    selectEl.value = preselect;
  }

  renderRegistrations();

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const matched = programsList.find((p) => p.id === selectEl.value);
    const modeInput = form.querySelector(`input[name="attendance"]:checked`);

    const record = {
      memberName: document.getElementById("member-name").value.trim(),
      memberEmail: document.getElementById("member-email").value.trim(),
      programTitle: matched ? matched.title : `General Track`,
      startDate: document.getElementById("start-date").value,
      yearsExp: Number(document.getElementById("years-exp").value),
      attendance: modeInput ? modeInput.value : `In-Person (Lagos)`
    };

    const current = readRegistrations();
    current.unshift(record);
    writeRegistrations(current);

    renderRegistrations();
    form.reset();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initChrome();
  initProgramsPage();
  initJoinPage();
});