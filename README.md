# TaskFlow — Dynamic Task Manager & Productivity Tracker

A lightweight, responsive task management web application with zero server dependencies. Built with vanilla JavaScript (ES6+), semantic HTML5, and CSS3 transitions, all tasks are persisted locally in the browser using the `localStorage` API.

## Features

- **Complete CRUD Operations:** Create, view, inline-edit, and delete tasks, plus a one-click **Clear completed** action.
- **Categories & Due Dates:** Tag tasks as `Work`, `Personal`, `Study`, or `Health`, and set due dates with automatic **Due Today** and **Overdue** badges.
- **Filtering & Quick Search:** Filter tasks by status (`All`, `Active`, `Completed`), by category, or via real-time keyword search.
- **Drag-and-Drop Reordering:** Reorder tasks directly in the list using the HTML5 Drag and Drop API.
- **Progress Tracking & Animations:** Live completion progress bar, status badge counts, and smooth CSS animations for task entry, completion, and removal.
- **Instant Persistence:** State is automatically saved to and restored from `localStorage` across page reloads.

## Tech Stack

- **HTML5** (`index.html`)
- **CSS3** (`styles.css`) — Flexbox/Grid, CSS variables, keyframe animations, responsive layout
- **JavaScript (ES6+)** (`app.js`) — DOM manipulation, `localStorage` API, Drag and Drop API

## Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/<your-username>/<your-repo-name>.git
   ```
2. Open `index.html` directly in any modern web browser—no build step or server required.
