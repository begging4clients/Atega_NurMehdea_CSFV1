"use strict"; // catches common mistakes (e.g. using a variable we never declared)

// Path to the JSON file. Relative, so it also works on GitHub Pages.
const DATA_URL = "data/portfolio.json";

// The loaded data is kept here so the features (fun facts) can use it.
let portfolioData = null;

/** True if the visitor's system asks for less motion. Checked each time. */
function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}


/* ============ SMALL HELPERS ============ */

/**
 * Create an element with an optional class and text.
 * Example: createEl("p", "tagline", "Hello") → <p class="tagline">Hello</p>
 * textContent is used (not innerHTML), so text from the JSON is always
 * shown as plain text and can never break the page.
 */
function createEl(tag, className, text) {
  const element = document.createElement(tag);
  if (className) {
    element.className = className;
  }
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}

/** Turn 1 into "01", 12 into "12" (for RECORD 01, FILE 01 / 03, ...). */
function twoDigits(number) {
  return String(number).padStart(2, "0");
}

/** A checkbox drawing. ticked = true adds the pink tick. */
function createCheckbox(ticked) {
  const box = createEl("span", ticked ? "chk chk-on" : "chk");
  box.setAttribute("aria-hidden", "true"); // decoration only
  return box;
}

/**
 * Put an image inside one of the photo boxes.
 * If the file is missing, the box shows its pink placeholder label instead
 * (the label text is in the box's data-placeholder attribute).
 */
function fillPhoto(box, src, alt) {
  box.textContent = ""; // clear anything left from before

  if (!src) {
    box.classList.add("is-missing");
    return;
  }

  const img = document.createElement("img");
  img.src = src;
  img.alt = alt || "";
  img.loading = "lazy"; // only download when it is near the screen

  // If the image cannot load, remove it and show the labelled pink box
  img.addEventListener("error", function () {
    img.remove();
    box.classList.add("is-missing");
  });

  box.appendChild(img);
}

/**
 * Make a link tick its checkbox when it is clicked.
 * The same link can appear twice (social links on Home and in Contact),
 * so every link with the same address gets ticked together.
 */
function tickWhenClicked(anchor) {
  anchor.addEventListener("click", function () {
    document.querySelectorAll("a[href]").forEach(function (link) {
      if (link.getAttribute("href") === anchor.getAttribute("href")) {
        const box = link.querySelector(".chk");
        if (box) {
          box.classList.add("chk-on");
        }
      }
    });
  });
}

/** Links to other websites open in a new tab; links inside the page do not. */
function isExternal(url) {
  return /^https?:\/\//.test(url);
}


/* ============ RENDER: PERSONAL INFO ============ */

function renderPersonalInfo(info) {
  // 1. Every element with data-field="..." gets that value from personalInfo.
  //    e.g. <span data-field="nickname"> gets info.nickname.
  //    The nickname appears 3 times (header, logo, confirmation),
  //    so one loop fills them all.
  document.querySelectorAll("[data-field]").forEach(function (element) {
    const key = element.dataset.field; // the text inside data-field="..."
    element.textContent = info[key] || "";
  });

  // 2. Browser tab title
  document.title = info.fullName + " | Portfolio";

  // 3. Every photo box with data-image="..." gets that image from personalInfo.images
  const images = info.images || {};
  document.querySelectorAll("[data-image]").forEach(function (box) {
    const image = images[box.dataset.image] || {};
    fillPhoto(box, image.src, image.alt);
  });

  // 4. Call-to-action button on Home
  const cta = info.cta || { text: "view my projects", link: "#projects" };
  document.getElementById("home-cta-text").textContent = cta.text;
  document.getElementById("home-cta").href = cta.link;

  // 5. Interests: one chip per item in the array
  renderChips("interests-list", info.interests || []);

  // 6. Goals checklist
  renderGoals(info.goals || []);
}

/** Fill a <ul> with one <li class="chip"> per text. */
function renderChips(listId, items) {
  const list = document.getElementById(listId);
  list.textContent = "";
  items.forEach(function (text) {
    list.appendChild(createEl("li", "chip", text));
  });
}

function renderGoals(goals) {
  const list = document.getElementById("goals-list");
  list.textContent = "";

  let doneCount = 0;

  goals.forEach(function (goal, index) {
    const item = createEl("li", goal.done ? "goal is-done" : "goal");
    item.appendChild(createCheckbox(goal.done));
    item.appendChild(createEl("span", "goal-no", twoDigits(index + 1)));
    item.appendChild(createEl("span", "goal-text", goal.text));

    // Screen readers cannot see the tick, so say it in words
    if (goal.done) {
      item.appendChild(createEl("span", "sr-only", " (done)"));
      doneCount = doneCount + 1;
    }

    list.appendChild(item);
  });

  // Progress: "1 / 4 done" and a small bar under the list
  document.getElementById("goals-progress").textContent =
    doneCount + " / " + goals.length + " done";
  const percent = goals.length > 0 ? (doneCount / goals.length) * 100 : 0;
  document.getElementById("goals-meter-fill").style.width = percent + "%";
}


/* ============ RENDER: SOCIAL LINKS ============ */

// The same list appears on Home and in Contact, so we fill both.
function renderSocialLinks(links) {
  const lists = [
    document.getElementById("home-socials"),
    document.getElementById("contact-socials")
  ];

  lists.forEach(function (list) {
    list.textContent = "";

    links.forEach(function (link) {
      const item = document.createElement("li");
      const anchor = createEl("a", "social-link", link.label + ": ");
      anchor.href = link.url;

      if (isExternal(link.url)) {
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer"; // safe way to open a new tab
        anchor.appendChild(createEl("span", "sr-only", "(opens in a new tab)"));
      }

      // The box starts empty and gets ticked once the link is clicked
      anchor.appendChild(createCheckbox(false));
      tickWhenClicked(anchor);

      item.appendChild(anchor);
      list.appendChild(item);
    });
  });
}


/* ============ RENDER: SKILLS ============ */

function renderSkills(categories) {
  const container = document.getElementById("skills-list");
  container.textContent = "";

  // One card per category...
  categories.forEach(function (category) {
    const group = createEl("article", "skill-group");

    // Black header strip with the category name
    const head = createEl("div", "skill-head");
    head.appendChild(createEl("h3", "skill-cat", category.category));
    group.appendChild(head);

    let total = 0; // to work out the average at the end

    // ...and one row per skill inside it
    category.items.forEach(function (skill) {
      // Keep the level between 0 and 100 even if the JSON has a typo
      const level = Math.min(100, Math.max(0, Number(skill.level) || 0));
      total = total + level;

      const row = createEl("div", "skill");
      row.appendChild(createEl("span", "skill-name", skill.name));
      row.appendChild(createEl("span", "skill-level", level + "%"));

      // The bar. CSS reads --level to set the width of the black fill.
      const bar = createEl("div", "bar");
      bar.setAttribute("aria-hidden", "true"); // the % text already says it
      const fill = createEl("span", "bar-fill");
      fill.style.setProperty("--level", level + "%");
      bar.appendChild(fill);
      row.appendChild(bar);

      group.appendChild(row);
    });

    // Tilted stamp with the category's average level
    if (category.items.length > 0) {
      const average = Math.round(total / category.items.length);
      group.appendChild(createEl("p", "stamp skill-avg", "AVG " + average + "%"));
    }

    container.appendChild(group);
  });
}


/* ============ RENDER: PROJECTS ============ */

function renderProjects(projects) {
  const container = document.getElementById("projects-list");
  container.textContent = "";

  projects.forEach(function (project, index) {
    const card = createEl("article", "project");

    // Bordered image
    const thumb = createEl("div", "project-thumb");
    const photo = createEl("div", "photo project-photo");
    photo.dataset.placeholder = "project" + (index + 1) + " image";
    fillPhoto(photo, project.image, project.imageAlt);
    thumb.appendChild(photo);
    card.appendChild(thumb);

    // Title and description
    card.appendChild(createEl("h3", "project-title", project.title));
    card.appendChild(createEl("p", "project-desc", project.description));

    // Pink technology tags (one per item in the technologies array)
    const tags = createEl("ul", "tags");
    tags.setAttribute("aria-label", "Technologies used");
    (project.technologies || []).forEach(function (tech) {
      tags.appendChild(createEl("li", "tag", tech));
    });
    card.appendChild(tags);

    // "view project ☐" link – the box ticks once it has been clicked
    const link = createEl("a", "project-link", "view project ");
    link.href = project.link;
    tickWhenClicked(link);
    // Extra words for screen readers so the link makes sense on its own
    link.appendChild(createEl("span", "sr-only", project.title + " "));
    if (isExternal(project.link)) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.appendChild(createEl("span", "sr-only", "(opens in a new tab) "));
    }
    link.appendChild(createCheckbox(false));
    card.appendChild(link);

    container.appendChild(card);
  });
}


/* ============ RENDER: EDUCATION ============ */

function renderEducation(records) {
  const container = document.getElementById("education-list");
  container.textContent = "";

  records.forEach(function (record, index) {
    const number = twoDigits(index + 1); // "01", "02", ...
    const years = record.startYear === record.endYear
      ? String(record.startYear)
      : record.startYear + " – " + record.endYear;

    const card = createEl("article", "record");

    // Big years on the left: "20XX" with "– 20XX" underneath
    const yearBox = createEl("p", "record-years", String(record.startYear));
    if (record.endYear && record.endYear !== record.startYear) {
      yearBox.appendChild(createEl("span", "record-end", "– " + record.endYear));
    }
    card.appendChild(yearBox);

    // Details in the middle
    const body = createEl("div", "record-body");
    body.appendChild(createEl("p", "meta", "RECORD " + number));
    body.appendChild(createEl("h3", "record-inst", record.institution));
    body.appendChild(createEl("p", "record-program", record.program + " · " + years));
    body.appendChild(createEl("p", "record-desc", record.description));
    card.appendChild(body);

    // Numbered stamp on the right (decoration)
    const stamp = createEl("span", "stamp record-stamp", number);
    stamp.setAttribute("aria-hidden", "true");
    card.appendChild(stamp);

    container.appendChild(card);
  });
}


/* ============ RENDER: CONTACT, FUN FACTS, FOOTER ============ */

function renderContact(contact) {
  document.getElementById("contact-message").textContent = contact.message;
  document.getElementById("contact-email").textContent = contact.email;
  // "send me a message →" opens the visitor's email app
  document.getElementById("mail-cta").href = "mailto:" + contact.email;
}

// Only the counters are set here. The facts themselves stay out of the
// page until someone peels the first sticky note (see setupFunFacts below).
function renderFunFactCounters(funFacts) {
  document.querySelectorAll(".file-total").forEach(function (element) {
    element.textContent = twoDigits(funFacts.length);
  });
  document.querySelectorAll(".file-current").forEach(function (element) {
    element.textContent = twoDigits(funFacts.length > 0 ? 1 : 0);
  });

  // No facts in the JSON? Hide the sticky notes completely.
  document.querySelectorAll(".sticky-stack").forEach(function (stack) {
    stack.hidden = funFacts.length === 0;
  });
}

function renderFooter(footer) {
  document.getElementById("image-credits").textContent = footer.imageCredits || "";
  // Current year in the footer and on the ticket stub
  document.querySelectorAll(".current-year").forEach(function (element) {
    element.textContent = new Date().getFullYear();
  });
}


/* ============ BUILD THE WHOLE PAGE ============ */

function renderPortfolio(data) {
  renderPersonalInfo(data.personalInfo);
  renderSocialLinks(data.socialLinks || []);
  renderSkills(data.skills || []);
  renderProjects(data.projects || []);
  renderEducation(data.education || []);
  renderContact(data.contact || {});
  renderFunFactCounters(data.funFacts || []);
  renderFooter(data.footer || {});
}


/* ============ LOADING AND ERROR STATES ============ */

function showLoaded() {
  document.getElementById("status").hidden = true;
  document.body.classList.remove("is-loading");
}

function showError(message) {
  const status = document.getElementById("status");
  status.textContent = message;
  status.classList.add("is-error");
  status.setAttribute("role", "alert"); // screen readers announce it right away
  document.body.classList.remove("is-loading");
  document.body.classList.add("is-error");
}


/* =====================================================================
   PART B – FEATURES AND ANIMATIONS
   ===================================================================== */


/* ============ 1. DARK MODE TOGGLE ============ */

const THEME_KEY = "portfolio-theme"; // name of the saved setting

/** Switch the page to "light" or "dark" and update the button. */
function applyTheme(theme) {
  const button = document.getElementById("theme-toggle");

  if (theme === "dark") {
    document.documentElement.dataset.theme = "dark"; // <html data-theme="dark">
    button.setAttribute("aria-label", "Switch to light mode");
  } else {
    delete document.documentElement.dataset.theme;
    button.setAttribute("aria-label", "Switch to dark mode");
  }
  // The moon/sun icon swap is done by CSS (style.css section 5).
}

/** Remember the choice. localStorage can fail (e.g. private mode), so try/catch. */
function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch (error) {
    // Not saved – the toggle still works for this visit.
  }
}

function loadSavedTheme() {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch (error) {
    return null;
  }
}

/**
 * Toggle the theme. With the View Transitions API the new theme spreads
 * in a circle from the button ("ink wipe"). Without it – or when reduced
 * motion is on – the theme simply switches instantly.
 */
function toggleTheme() {
  const isDark = document.documentElement.dataset.theme === "dark";
  const nextTheme = isDark ? "light" : "dark";

  function switchTheme() {
    applyTheme(nextTheme);
    saveTheme(nextTheme);
  }

  if (!document.startViewTransition || prefersReducedMotion()) {
    switchTheme();
    return;
  }

  // Centre of the button = where the ink circle starts
  const rect = document.getElementById("theme-toggle").getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  // Radius big enough to reach the furthest corner of the screen
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  // The browser takes a picture of the old page, runs switchTheme,
  // then lets us animate the new page on top of the old picture.
  const transition = document.startViewTransition(switchTheme);

  transition.ready
    .then(function () {
      document.documentElement.animate(
        {
          clipPath: [
            "circle(0px at " + x + "px " + y + "px)",
            "circle(" + radius + "px at " + x + "px " + y + "px)"
          ]
        },
        {
          duration: 650,
          easing: "ease-in-out",
          pseudoElement: "::view-transition-new(root)"
        }
      );
    })
    .catch(function () {
      // If the animation cannot run, the theme has still switched.
    });
}

function setupThemeToggle() {
  // Use the saved theme from last visit (light if nothing saved)
  applyTheme(loadSavedTheme() === "dark" ? "dark" : "light");
  document.getElementById("theme-toggle").addEventListener("click", toggleTheme);
}


/* ============ 2. ACTIVE NAVIGATION ============ */

/**
 * IntersectionObserver tells us when a section crosses a line across the
 * middle of the screen. That section's links get highlighted in the header
 * and the dock, and the side strip shows its number.
 */
function setupActiveNav() {
  const sections = document.querySelectorAll("main section[id]");
  const links = document.querySelectorAll(".nav-link, .dock-link");
  const sideNumber = document.getElementById("side-number");

  function setActive(id) {
    punchTicket(id); // mark this section as visited on the Home ticket

    links.forEach(function (link) {
      const isMatch = link.getAttribute("href") === "#" + id;
      link.classList.toggle("is-active", isMatch);
      if (isMatch) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    // Section number for the side strip: position in the page, 1-based
    const index = Array.from(sections).findIndex(function (section) {
      return section.id === id;
    });
    sideNumber.textContent = twoDigits(index + 1);
  }

  setActive("home"); // start on Home

  if (!("IntersectionObserver" in window)) {
    return; // very old browser: Home stays highlighted, links still work
  }

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          setActive(entry.target.id);
        }
      });
    },
    // Shrink the "viewport" to a thin band 40%–45% from the top of the screen
    { rootMargin: "-40% 0px -55% 0px" }
  );

  sections.forEach(function (section) {
    observer.observe(section);
  });
}


/* ============ 2b. TICKET PUNCH + STAMP ============ */

/**
 * Two tickets (top of Home, end of Contact) get one punch hole per
 * section. Each time you scroll into a section (see setActive above),
 * its hole is punched on both. When every section has been visited, the
 * "ADMITTED" stamp presses onto both – usually while you are looking at
 * the one at the end.
 */
const visitedSections = []; // ids of the sections seen so far

function setupTicket() {
  const sections = document.querySelectorAll("main section[id]");

  // There are two tickets (top of Home and end of Contact).
  // Each gets one hole per section, so adding a section adds a hole.
  document.querySelectorAll(".ticket-holes").forEach(function (holes) {
    holes.textContent = "";
    sections.forEach(function (section) {
      const hole = createEl("span", "ticket-hole");
      hole.dataset.section = section.id;
      holes.appendChild(hole);
    });
  });
}

function punchTicket(id) {
  if (visitedSections.includes(id)) {
    return; // already punched
  }
  visitedSections.push(id);

  // Punch this section's hole on both tickets
  document.querySelectorAll('.ticket-hole[data-section="' + id + '"]').forEach(function (hole) {
    hole.classList.add("is-punched");
  });

  // All sections visited? Press the stamp on both tickets.
  const total = document.querySelectorAll("main section[id]").length;
  if (visitedSections.length === total) {
    document.querySelectorAll(".ticket").forEach(function (ticket) {
      ticket.classList.add("is-complete");
    });
  }
}


/* ============ 3. COPY EMAIL ============ */

function setupCopyEmail() {
  const button = document.getElementById("copy-email");
  const stamp = document.getElementById("copied-stamp");
  const status = document.getElementById("copy-status"); // read by screen readers
  let hideTimer = null;

  /** Show the stamp with some text, announce a message, hide after a while. */
  function showStamp(stampText, announcement, milliseconds) {
    stamp.textContent = stampText;
    stamp.hidden = true;  // hide then show, so the press animation replays
    void stamp.offsetWidth; // (forces the browser to notice the change)
    stamp.hidden = false;
    status.textContent = announcement;

    clearTimeout(hideTimer);
    hideTimer = setTimeout(function () {
      stamp.hidden = true;
      status.textContent = "";
    }, milliseconds);
  }

  button.addEventListener("click", async function () {
    const email = portfolioData.contact.email;

    try {
      // The Clipboard API only works on https or localhost
      if (!navigator.clipboard) {
        throw new Error("Clipboard API not available");
      }
      await navigator.clipboard.writeText(email);
      showStamp("copied ✓", "Email address copied.", 2000);
    } catch (error) {
      // Copying was blocked or is not supported: say so, visibly and aloud
      showStamp(
        "copy failed – select the email",
        "Copying failed. Please select the email address and copy it yourself.",
        4000
      );
    }
  });
}


/* ============ 4. BACK TO TOP ============ */

/**
 * Two ways back up: the "back to top ↑" link in the footer, and a
 * floating button that appears once Home has scrolled out of view.
 */
function setupBackToTop() {
  const floatingButton = document.getElementById("to-top");

  function goToTop(event) {
    event.preventDefault(); // we scroll ourselves instead of jumping

    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? "auto" : "smooth"
    });

    // Move keyboard focus back to the top too (without a second jump)
    document.querySelector(".brand").focus({ preventScroll: true });
  }

  document.getElementById("back-to-top").addEventListener("click", goToTop);
  floatingButton.addEventListener("click", goToTop);

  // Show the floating button only when neither Home nor the footer is on
  // screen (the footer already has its own "back to top" link).
  const home = document.getElementById("home");
  const footer = document.querySelector(".site-footer");
  if (!("IntersectionObserver" in window)) {
    floatingButton.classList.add("is-visible"); // old browser: always show it
    return;
  }

  let homeIsVisible = true;
  let footerIsVisible = false;

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.target === home) {
        homeIsVisible = entry.isIntersecting;
      } else {
        footerIsVisible = entry.isIntersecting;
      }
    });
    floatingButton.classList.toggle("is-visible", !homeIsVisible && !footerIsVisible);
  });
  observer.observe(home);
  observer.observe(footer);
}


/* ============ 5. STICKY-NOTE FUN FACTS ============ */

/**
 * A stack of sticky notes:
 * - At first the top note says "psst… a secret is stuck here".
 * - First click: the note peels away and fact 1 appears.
 * - Every click after that: the note flips away and the next fact appears.
 * - After the last fact it loops back to the first.
 */
function setupFunFacts() {
  const facts = portfolioData.funFacts || [];
  if (facts.length === 0) {
    return; // the stack is hidden by renderFunFactCounters
  }

  // Sticky-note colours the top note cycles through (see .note-c0, .note-c1...)
  const COLOURS = 3;

  document.querySelectorAll(".sticky-stack").forEach(function (stack) {
    const note = stack.querySelector(".note-front");
    const button = stack.querySelector(".note-btn");
    const buttonText = stack.querySelector(".note-btn-text");
    const cover = stack.querySelector(".note-cover");
    const factText = stack.querySelector(".fact");
    const counter = stack.querySelector(".file-current");

    let index = -1;      // -1 = still showing the cover note
    let flips = 0;       // how many notes have been peeled (for the colour)
    let isBusy = false;  // ignore clicks while a note is flipping

    note.classList.add("note-c0");

    /** Put the next fact on the note (runs while the note is out of sight). */
    function showNextFact() {
      index = (index + 1) % facts.length;  // % loops back to 0
      cover.hidden = true;
      factText.textContent = facts[index]; // only now is this fact in the page
      counter.textContent = twoDigits(index + 1);
      buttonText.textContent = "next fact";

      // Change the note colour each time, like a new note from the pad
      flips = flips + 1;
      for (let i = 0; i < COLOURS; i = i + 1) {
        note.classList.remove("note-c" + i);
      }
      note.classList.add("note-c" + (flips % COLOURS));
    }

    button.addEventListener("click", function () {
      if (isBusy) {
        return;
      }

      // No animation wanted: just swap the text
      if (prefersReducedMotion()) {
        showNextFact();
        return;
      }

      // 1. Peel the top note away...
      isBusy = true;
      note.classList.add("is-peeling");

      setTimeout(function () {
        // 2. ...swap in the next fact while it is invisible...
        showNextFact();
        note.classList.remove("is-peeling");

        // 3. ...and drop the "new" note onto the stack
        note.classList.add("is-landing");
        setTimeout(function () {
          note.classList.remove("is-landing");
          isBusy = false;
        }, 350);
      }, 350);
    });
  });
}


/* ============ 6. SKILL BARS FILL ============ */

/** Bars start empty and fill to their level the first time Skills is seen. */
function setupSkillBars() {
  const grid = document.getElementById("skills-list");

  // No animation wanted (or not possible)? Bars simply stay full.
  if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
    return;
  }

  grid.classList.add("bars-ready"); // CSS: width 0

  const observer = new IntersectionObserver(
    function (entries) {
      if (entries[0].isIntersecting) {
        // Wait two frames so the browser paints the empty bars first
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            grid.classList.add("is-filled"); // CSS: grow to --level
          });
        });
        observer.disconnect(); // only once
      }
    },
    { threshold: 0.3 } // when 30% of the skills area is visible
  );

  observer.observe(grid);
}


/* ============ 7. EDUCATION STAMP PRESS ============ */

/** Each numbered stamp presses down once when it scrolls into view. */
function setupStamps() {
  const list = document.getElementById("education-list");

  if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
    return; // stamps just show normally
  }

  list.classList.add("stamps-ready"); // CSS: stamps wait, invisible

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-pressed"); // CSS: stamp-press animation
          observer.unobserve(entry.target);         // only once
        }
      });
    },
    { threshold: 0.8 }
  );

  list.querySelectorAll(".record-stamp").forEach(function (stamp) {
    observer.observe(stamp);
  });
}

/** Features that need the JSON data, started after the page is built. */
function setupFeatures() {
  setupTicket();      // must run before setupActiveNav, which punches it
  setupActiveNav();
  setupCopyEmail();
  setupFunFacts();
  setupSkillBars();
  setupStamps();
}


/* ============ FETCH THE JSON ============ */

async function loadPortfolio() {
  try {
    // 1. Ask for the file. "await" waits for the answer.
    const response = await fetch(DATA_URL);

    // 2. Check it worked (status 200–299). A 404 means the file was not found.
    if (!response.ok) {
      throw new Error("Could not load " + DATA_URL + " (status " + response.status + ").");
    }

    // 3. Turn the JSON text into a JavaScript object
    const data = await response.json();

    // 4. Build the page from it
    portfolioData = data;
    renderPortfolio(data);
    showLoaded();
    setupFeatures();
  } catch (error) {
    // Something went wrong: bad path, invalid JSON, or the page was
    // opened as a file instead of from a server.
    console.error("Portfolio failed to load:", error);
    showError(
      "Sorry, the portfolio could not be loaded. Please refresh the page. " +
      "(If you opened index.html straight from your computer, use a local " +
      "server such as VS Code Live Server instead.)"
    );
  }
}

/* ============ START ============ */

// The script tag uses "defer", so the HTML is ready when this runs.
// These two do not need the JSON, so they work even if loading fails.
setupThemeToggle();
setupBackToTop();

loadPortfolio();