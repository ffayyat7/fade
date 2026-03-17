# Journalist Portfolio Website

A lightweight static portfolio site for a journalist to publish articles and showcase photography.

## 🚀 Getting Started
1. Open `index.html` in a browser.
2. Navigate through the site using the top menu.

## 🧩 Features
- **Home**: Banner slideshow + latest articles + featured photos.
- **Articles**: List of articles with dedicated page per article (permalink).
- **Gallery**: Photo gallery with dedicated page per photo (permalink).
- **About**: Biography, experience, and mission content.
- **Contact**: Contact form + quick links to email/socials.
- **Admin Panel**: Hidden link in the footer (•••) opens an admin panel.

## 🔐 Admin Panel
- Access via the small link in the footer (`•••`) or by visiting `#admin` directly.
- Default code: `0000` (can be changed in settings).
- Manage:
  - Site name & logo
  - Banners / slideshow
  - Articles (create, edit, delete)
  - Gallery photos (upload via URL)
  - Admin code

## 💾 Data Persistence
All content is stored in your browser's **localStorage** (no backend required).

## 🛠️ Customization
- Update default content inside `app.js` in the `DEFAULT_*` constants.
- Change styling in `styles.css`.
