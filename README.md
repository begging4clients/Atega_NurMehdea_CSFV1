# Dea's Dossier — JSON-Driven Portfolio Website

## Author

Nur-Mehdea Atega

## Repository

https://github.com/begging4clients/Atega_NurMehdea_CSFV1

## Live Site

https://begging4clients.github.io/Atega_NurMehdea_CSFV1/

## Description

A personal portfolio designed like an editorial profile sheet or case file: off-white paper, black rules, pink blocks, blue handwriting, tape, stamps and sticky notes. All content (profile, skills, projects, education, social links, contact details and fun facts) is stored in `data/portfolio.json`. JavaScript loads it with `fetch()` and builds every section dynamically, so new projects, skills, education records or links are added by editing the JSON only. The site has six sections (Home, About, Skills, Projects, Education and Contact) and works on desktop, tablet and phone.

## Technologies

- HTML5 (semantic structure)
- CSS3 (Flexbox, Grid, media queries, custom properties, animations)
- Vanilla JavaScript (`fetch()`, `async/await`, `try/catch`, DOM rendering, `IntersectionObserver`, Clipboard API, `localStorage`)
- JSON (static data file)
- GitHub and GitHub Pages

## Features

- All portfolio content rendered from JSON, with loading and error messages
- Responsive layout for desktop, tablet and phone, with a bottom navigation dock on smaller screens
- Dark mode toggle that remembers your choice
- Active navigation that highlights the current section while scrolling
- Floating "back to top" button
- Sticky-note fun facts that peel to reveal and flip to the next fact
- Copy email button
- Ticket stamp that gets punched as you visit each section
- Animated skill bars, stamps and hand-drawn arrow, with reduced-motion support

## Screenshots

**Desktop**

![Full Desktop Light mode view](images/fullsize-screenshot-desktop-light.png)

![Full Desktop Dark mode view](images/fullsize-screenshot-desktop-dark.png)

**Mobile**

![Full Mobile Light mode view](images/fullsize-screenshot-mobile-light.png)

![Full Mobile Dark mode view](images/fullsize-screenshot-mobile-dark.png)
