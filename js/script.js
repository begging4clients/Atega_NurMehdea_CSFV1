/* =====================================================================
   IT 110 Portfolio – script.js
   Step 4: load data/portfolio.json and build the page from it.

   How it works (JSON → fetch → DOM):
   1. loadPortfolio() asks the browser to fetch the JSON file.
   2. It checks the answer (response.ok), then turns the text into a
      JavaScript object with response.json().
   3. renderPortfolio() passes each part of that object to a small
      render function (skills, projects, education, ...).
   4. Each render function loops over its array and creates elements
      with document.createElement + textContent.
   If anything fails, the catch block shows a readable error message.
   ===================================================================== */

"use strict"; // catches common mistakes (e.g. using a variable we never declared)

// Path to the JSON file. Relative, so it also works on GitHub Pages.
const DATA_URL = "data/portfolio.json";

// The loaded data is kept here so step 5's features (fun facts) can use it.
let portfolioData = null;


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

  // 5. Interests: first two after "Interest:", the rest after "Also likes:"
  const interests = info.interests || [];
  document.getElementById("interest-main").textContent = interests.slice(0, 2).join(", ");

  const extra = interests.slice(2);
  const extraField = document.getElementById("interest-extra");
  extraField.textContent = extra.join(", ");
  // Hide the "Also likes" row if there is nothing to show
  extraField.parentElement.hidden = extra.length === 0;

  // 6. Goals checklist
  renderGoals(info.goals || []);
}

function renderGoals(goals) {
  const list = document.getElementById("goals-list");
  list.textContent = "";

  goals.forEach(function (goal) {
    const item = createEl("li", "goal");
    item.appendChild(createCheckbox(goal.done));
    item.appendChild(createEl("span", "", goal.text));

    // Screen readers cannot see the tick, so say it in words
    if (goal.done) {
      item.appendChild(createEl("span", "sr-only", " (done)"));
    }

    list.appendChild(item);
  });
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

    links.forEach(function (link, index) {
      const item = document.createElement("li");
      const anchor = createEl("a", "social-link", link.label + ": ");
      anchor.href = link.url;

      if (isExternal(link.url)) {
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer"; // safe way to open a new tab
        anchor.appendChild(createEl("span", "sr-only", "(opens in a new tab)"));
      }

      // As in the design, only the first link's box is ticked
      anchor.appendChild(createCheckbox(index === 0));

      item.appendChild(anchor);
      list.appendChild(item);
    });
  });
}


/* ============ RENDER: SKILLS ============ */

function renderSkills(categories) {
  const container = document.getElementById("skills-list");
  container.textContent = "";

  // One column per category...
  categories.forEach(function (category) {
    const group = createEl("div", "skill-group");
    group.appendChild(createEl("h3", "label", category.category + " : Parameter"));

    // ...and one row per skill inside it
    category.items.forEach(function (skill) {
      // Keep the level between 0 and 100 even if the JSON has a typo
      const level = Math.min(100, Math.max(0, Number(skill.level) || 0));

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

    // "check ☑" link to the project
    const link = createEl("a", "project-link", "check ");
    link.href = project.link;
    // Extra words for screen readers so the link makes sense on its own
    link.appendChild(createEl("span", "sr-only", project.title + " "));
    if (isExternal(project.link)) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.appendChild(createEl("span", "sr-only", "(opens in a new tab) "));
    }
    link.appendChild(createCheckbox(true));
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
// page until someone presses "declassify" (step 5).
function renderFunFactCounters(funFacts) {
  document.querySelectorAll(".file-total").forEach(function (element) {
    element.textContent = twoDigits(funFacts.length);
  });
  document.querySelectorAll(".file-current").forEach(function (element) {
    element.textContent = twoDigits(funFacts.length > 0 ? 1 : 0);
  });

  // No facts in the JSON? Hide the fun-fact cards completely.
  document.querySelectorAll(".secret-file").forEach(function (card) {
    card.hidden = funFacts.length === 0;
  });
}

function renderFooter(footer) {
  document.getElementById("image-credits").textContent = footer.imageCredits || "";
  document.getElementById("year").textContent = new Date().getFullYear();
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

// The script tag uses "defer", so the HTML is ready when this runs.
loadPortfolio();
