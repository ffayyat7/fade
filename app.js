/*
  Journalist Portfolio - Single Page App
  - Simple hash router for perma-links.
  - Data stored in localStorage so the admin panel works without a server.
  - Admin panel is protected by a 4-digit code (default: 0000).
*/

const STORAGE_KEYS = {
  CONFIG: 'journalist_siteConfig',
  ARTICLES: 'journalist_articles',
  PHOTOS: 'journalist_photos',
  BANNERS: 'journalist_banners',
  ADMIN_CODE: 'journalist_adminCode',
};

const DEFAULT_CONFIG = {
  siteName: 'Journalist Portfolio',
  logoUrl: '',
  description: 'A showcase of journalism, photography, and media coverage.',
  email: 'hello@example.com',
  social: {
    twitter: 'https://twitter.com/',
    instagram: 'https://instagram.com/',
    linkedin: 'https://linkedin.com/',
  },
  about: {
    title: 'About Me',
    content:
      "<p>Hello, I am a journalist who reports on stories that matter. My work has appeared in multiple publications, and I document stories through words and photography.</p><p>This portfolio showcases my latest articles, photo essays, and media features.</p>",
  },
};

const DEFAULT_ARTICLES = [
  {
    id: createId(),
    title: 'A Day in the Field',
    content:
      '<p>I spent a week on assignment experiencing the story up close. This article shares what I saw, heard, and learned.</p><p>Read on for a photo journal and key takeaways from the field.</p>',
    images: [
      'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=70',
    ],
    publishedAt: new Date().toISOString(),
  },
];

const DEFAULT_PHOTOS = [
  {
    id: createId(),
    name: 'City Sunset',
    description: 'A sunset over the city captured during an evening assignment.',
    url: 'https://images.unsplash.com/photo-1503264116251-35a269479413?auto=format&fit=crop&w=1400&q=70',
    createdAt: new Date().toISOString(),
  },
];

const DEFAULT_BANNERS = [
  {
    id: createId(),
    imageUrl: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=1400&q=70',
    title: 'Latest reporting & photo essays',
    subtitle: 'An evolving collection of stories and visuals.',
    link: '#articles',
  },
  {
    id: createId(),
    imageUrl: 'https://images.unsplash.com/photo-1521120098171-4e2b8b54dbd2?auto=format&fit=crop&w=1400&q=70',
    title: 'A compelling moment through the lens',
    subtitle: 'The gallery highlights chosen works from assignments.',
    link: '#gallery',
  },
];

const DEFAULT_ADMIN_CODE = '0000';

let state = {
  config: null,
  articles: [],
  photos: [],
  banners: [],
  isAdmin: false,
  currentHash: '',
  currentBannerIndex: 0,
};

const el = {
  app: document.getElementById('app'),
  logo: document.getElementById('siteLogo'),
  logoWrapper: document.getElementById('siteLogoWrapper'),
  title: document.getElementById('siteTitle'),
  footerYear: document.getElementById('footerYear'),
  footerSiteName: document.getElementById('footerSiteName'),
  toast: document.getElementById('toast'),
  navLinks: () => Array.from(document.querySelectorAll('.nav-link')),
  secretAdminLink: document.getElementById('secretAdminLink'),
  mobileMenuToggle: document.getElementById('mobileMenuToggle'),
  mainNav: document.querySelector('.main-nav'),
};

function init() {
  loadState();
  applySiteConfig();
  applyFooter();
  setupEvents();
  router();
  startBannerRotation();
}

function loadState() {
  state.config = readJson(STORAGE_KEYS.CONFIG) || DEFAULT_CONFIG;
  state.articles = readJson(STORAGE_KEYS.ARTICLES) || DEFAULT_ARTICLES;
  state.photos = readJson(STORAGE_KEYS.PHOTOS) || DEFAULT_PHOTOS;
  state.banners = readJson(STORAGE_KEYS.BANNERS) || DEFAULT_BANNERS;
  if (!readJson(STORAGE_KEYS.ADMIN_CODE)) {
    writeJson(STORAGE_KEYS.ADMIN_CODE, DEFAULT_ADMIN_CODE);
  }
}

function applySiteConfig() {
  el.title.textContent = state.config.siteName || DEFAULT_CONFIG.siteName;
  el.logo.src = state.config.logoUrl || 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=80&q=60';
  el.logo.alt = state.config.siteName ? `${state.config.siteName} logo` : 'Site logo';
}

function applyFooter() {
  el.footerYear.textContent = new Date().getFullYear();
  el.footerSiteName.textContent = state.config.siteName || DEFAULT_CONFIG.siteName;
}

function setupEvents() {
  window.addEventListener('hashchange', router);
  el.secretAdminLink.addEventListener('click', (event) => {
    event.preventDefault();
    window.location.hash = '#admin';
  });
  el.mobileMenuToggle.addEventListener('click', () => {
    el.mainNav.classList.toggle('open');
  });
  document.addEventListener('click', (e) => {
    if (!el.mainNav.contains(e.target) && !el.mobileMenuToggle.contains(e.target)) {
      el.mainNav.classList.remove('open');
    }
  });
}

function router() {
  const hash = window.location.hash || '#home';
  state.currentHash = hash;
  updateNavActive();
  if (hash.startsWith('#article/')) {
    renderArticlePage(hash.replace('#article/', ''));
  } else if (hash.startsWith('#photo/')) {
    renderPhotoPage(hash.replace('#photo/', ''));
  } else if (hash.startsWith('#admin')) {
    renderAdmin();
  } else if (hash === '#articles') {
    renderArticles();
  } else if (hash === '#gallery') {
    renderGallery();
  } else if (hash === '#about') {
    renderAbout();
  } else if (hash === '#contact') {
    renderContact();
  } else {
    renderHome();
  }
}

function updateNavActive() {
  const hash = state.currentHash;
  el.navLinks().forEach((link) => {
    const target = link.getAttribute('href');
    link.classList.toggle('active', target === hash);
  });
}

function renderHome() {
  const latestArticles = [...state.articles]
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
    .slice(0, 3);
  const featuredPhotos = state.photos.slice(0, 4);

  el.app.innerHTML = `
    <section class="section" aria-label="Homepage banner">
      <div class="banner-slider" id="bannerSlider"></div>
    </section>

    <section class="section" aria-label="Latest articles">
      <div class="page-title">
        <div>
          <div class="overline">Latest Articles</div>
          <h2>Recent reports & stories</h2>
        </div>
        <a class="button secondary" href="#articles">View all</a>
      </div>
      <div class="card-grid" id="homeArticles"></div>
    </section>

    <section class="section" aria-label="Featured photos">
      <div class="page-title">
        <div>
          <div class="overline">Featured Gallery</div>
          <h2>Selected photos</h2>
        </div>
        <a class="button secondary" href="#gallery">View all</a>
      </div>
      <div class="card-grid" id="homePhotos"></div>
    </section>
  `;

  renderBannerSlider();
  fillArticlesGrid(latestArticles, 'homeArticles');
  fillPhotosGrid(featuredPhotos, 'homePhotos');
}

function renderBannerSlider() {
  const slider = document.getElementById('bannerSlider');
  slider.innerHTML = '';
  if (!state.banners.length) {
    slider.innerHTML = '<p style="padding:2rem;color:rgba(233,235,240,0.75);">No banners configured. Use the admin panel to add slides.</p>';
    return;
  }

  state.banners.forEach((banner, index) => {
    const slide = document.createElement('div');
    slide.className = 'banner-slide';
    if (index === state.currentBannerIndex) slide.classList.add('active');
    slide.innerHTML = `
      <img src="${banner.imageUrl}" alt="${escapeHtml(banner.title)}" />
      <div class="banner-overlay">
        <h2>${escapeHtml(banner.title)}</h2>
        <p>${escapeHtml(banner.subtitle || '')}</p>
        <div>
          <a href="${banner.link || '#articles'}" class="button">Explore</a>
        </div>
      </div>
    `;
    slider.appendChild(slide);
  });

  const controls = document.createElement('div');
  controls.className = 'banner-controls';

  const prev = document.createElement('button');
  prev.type = 'button';
  prev.innerText = '‹';
  prev.title = 'Previous slide';
  prev.addEventListener('click', () => {
    state.currentBannerIndex = (state.currentBannerIndex - 1 + state.banners.length) % state.banners.length;
    renderBannerSlider();
  });

  const next = document.createElement('button');
  next.type = 'button';
  next.innerText = '›';
  next.title = 'Next slide';
  next.addEventListener('click', () => {
    state.currentBannerIndex = (state.currentBannerIndex + 1) % state.banners.length;
    renderBannerSlider();
  });

  controls.appendChild(prev);
  controls.appendChild(next);
  slider.appendChild(controls);
}

function startBannerRotation() {
  setInterval(() => {
    if (window.location.hash !== '#home') return;
    if (!state.banners.length) return;
    state.currentBannerIndex = (state.currentBannerIndex + 1) % state.banners.length;
    const slider = document.getElementById('bannerSlider');
    if (slider) renderBannerSlider();
  }, 9000);
}

function renderArticles() {
  const sorted = [...state.articles].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  el.app.innerHTML = `
    <section class="section">
      <div class="page-title">
        <div>
          <div class="overline">Articles</div>
          <h1>Reporting & features</h1>
        </div>
      </div>
      <div class="card-grid" id="articlesGrid"></div>
    </section>
  `;
  fillArticlesGrid(sorted, 'articlesGrid');
}

function fillArticlesGrid(articles, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  if (!articles.length) {
    container.innerHTML = '<p>No articles have been published yet.</p>';
    return;
  }
  container.innerHTML = '';
  articles.forEach((article) => {
    const card = document.createElement('article');
    card.className = 'card';

    const imageUrl = article.images?.[0] || 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=1400&q=70';

    card.innerHTML = `
      <img src="${imageUrl}" alt="${escapeHtml(article.title)}" />
      <div class="card-body">
        <h3>${escapeHtml(article.title)}</h3>
        <p>${escapeHtml(truncate(stripHtml(article.content), 120))}</p>
        <div class="meta">${formatDate(article.publishedAt)}</div>
        <a class="button" href="#article/${article.id}">Read article</a>
      </div>
    `;
    container.appendChild(card);
  });
}

function renderArticlePage(id) {
  const article = state.articles.find((item) => item.id === id);
  if (!article) {
    el.app.innerHTML = `<section class="section"><h1>Article not found</h1><p>The article you are looking for does not exist.</p><a class="button" href="#articles">Back to articles</a></section>`;
    return;
  }

  const images = article.images || [];
  const imageHtml = images
    .map((src) => `<img src="${src}" alt="${escapeHtml(article.title)}" class="article-image" />`)
    .join('');

  el.app.innerHTML = `
    <section class="section">
      <div class="breadcrumbs"><a href="#articles">Articles</a> &rsaquo; <span>${escapeHtml(article.title)}</span></div>
      <div class="page-title">
        <div>
          <h1>${escapeHtml(article.title)}</h1>
          <div class="meta">Published on ${formatDate(article.publishedAt)}</div>
        </div>
      </div>
      <div class="article-content">
        ${imageHtml}
        ${article.content}
      </div>
      <div style="margin-top:2rem;">
        <a class="button secondary" href="#articles">Back to articles</a>
        <a class="button" href="#home">Home</a>
      </div>
    </section>
  `;
}

function renderGallery() {
  el.app.innerHTML = `
    <section class="section">
      <div class="page-title">
        <div>
          <div class="overline">Gallery</div>
          <h1>Photography & visuals</h1>
        </div>
      </div>
      <div class="card-grid" id="photosGrid"></div>
    </section>
  `;
  fillPhotosGrid(state.photos, 'photosGrid');
}

function fillPhotosGrid(photos, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  if (!photos.length) {
    container.innerHTML = '<p>No gallery items yet.</p>';
    return;
  }
  container.innerHTML = '';
  photos.forEach((photo) => {
    const card = document.createElement('article');
    card.className = 'card';

    card.innerHTML = `
      <img src="${photo.url}" alt="${escapeHtml(photo.name)}" />
      <div class="card-body">
        <h3>${escapeHtml(photo.name)}</h3>
        <p>${escapeHtml(truncate(photo.description, 100))}</p>
        <div class="meta">${formatDate(photo.createdAt)}</div>
        <a class="button" href="#photo/${photo.id}">View photo</a>
      </div>
    `;
    container.appendChild(card);
  });
}

function renderPhotoPage(id) {
  const photo = state.photos.find((item) => item.id === id);
  if (!photo) {
    el.app.innerHTML = `<section class="section"><h1>Photo not found</h1><p>The photo you are looking for does not exist.</p><a class="button" href="#gallery">Back to gallery</a></section>`;
    return;
  }
  el.app.innerHTML = `
    <section class="section">
      <div class="breadcrumbs"><a href="#gallery">Gallery</a> &rsaquo; <span>${escapeHtml(photo.name)}</span></div>
      <div class="page-title">
        <div>
          <h1>${escapeHtml(photo.name)}</h1>
          <div class="meta">Taken on ${formatDate(photo.createdAt)}</div>
        </div>
      </div>
      <div class="article-content">
        <img src="${photo.url}" alt="${escapeHtml(photo.name)}" style="width:100%;max-height:520px;object-fit:cover;border-radius:18px;" />
        <p style="margin-top:1.5rem;line-height:1.7;">${escapeHtml(photo.description)}</p>
      </div>
      <div style="margin-top:2rem;">
        <a class="button secondary" href="#gallery">Back to gallery</a>
        <a class="button" href="#home">Home</a>
      </div>
    </section>
  `;
}

function renderAbout() {
  el.app.innerHTML = `
    <section class="section">
      <div class="page-title">
        <div>
          <div class="overline">About</div>
          <h1>${escapeHtml(state.config.about.title || 'About Me')}</h1>
        </div>
      </div>
      <div class="article-content">
        ${state.config.about.content}
      </div>
    </section>
  `;
}

function renderContact() {
  const email = state.config.email;
  el.app.innerHTML = `
    <section class="section">
      <div class="page-title">
        <div>
          <div class="overline">Contact</div>
          <h1>Get in touch</h1>
        </div>
      </div>
      <div class="card-grid" style="grid-template-columns: 1fr;">
        <div style="padding:0;">
          <div class="inputGroup">
            <label class="label" for="contactName">Name</label>
            <input id="contactName" placeholder="Your name" />
          </div>
          <div class="inputGroup">
            <label class="label" for="contactEmail">Email</label>
            <input id="contactEmail" type="email" placeholder="you@example.com" />
          </div>
          <div class="inputGroup">
            <label class="label" for="contactMessage">Message</label>
            <textarea id="contactMessage" placeholder="Write your message here..."></textarea>
          </div>
          <button class="button" id="sendContact">Send message</button>
        </div>
        <div style="padding:1rem 1.25rem; background: rgba(0,0,0,0.2); border-radius: 18px; border: 1px solid rgba(255,255,255,0.08);">
          <h2>Quick contacts</h2>
          <p>Send an email directly:</p>
          <p><a class="button secondary" href="mailto:${encodeURI(email)}">Email</a></p>
          <h3 style="margin-top:1.5rem;">Social</h3>
          <ul style="list-style:none;padding:0;">
            <li><a class="button secondary" href="${state.config.social.twitter}" target="_blank" rel="noopener">Twitter</a></li>
            <li><a class="button secondary" href="${state.config.social.instagram}" target="_blank" rel="noopener">Instagram</a></li>
            <li><a class="button secondary" href="${state.config.social.linkedin}" target="_blank" rel="noopener">LinkedIn</a></li>
          </ul>
        </div>
      </div>
    </section>
  `;

  document.getElementById('sendContact').addEventListener('click', () => {
    const name = document.getElementById('contactName').value.trim();
    const emailInput = document.getElementById('contactEmail').value.trim();
    const message = document.getElementById('contactMessage').value.trim();

    if (!name || !emailInput || !message) {
      showToast('Please fill in all fields before sending.');
      return;
    }

    const mailto = `mailto:${encodeURI(email)}?subject=${encodeURI('Contact from ' + name)}&body=${encodeURI(
      `Name: ${name}\nEmail: ${emailInput}\n\n${message}`
    )}`;
    window.location.href = mailto;
  });
}

function renderAdmin() {
  const isLoggedIn = state.isAdmin || verifyAdminSession();
  if (!isLoggedIn) {
    renderAdminLogin();
    return;
  }
  renderAdminDashboard();
}

function verifyAdminSession() {
  const session = sessionStorage.getItem('journalist_admin_session');
  if (session === 'ok') {
    state.isAdmin = true;
    return true;
  }
  return false;
}

function renderAdminLogin() {
  el.app.innerHTML = `
    <section class="section">
      <div class="page-title">
        <div>
          <div class="overline">لوحة التحكم</div>
          <h1>تسجيل الدخول</h1>
        </div>
      </div>
      <div style="max-width: 480px; margin: 0 auto;">
        <div class="inputGroup">
          <label class="label" for="adminCode">رمز الدخول (4 أرقام)</label>
          <input id="adminCode" maxlength="4" pattern="\\d*" inputmode="numeric" placeholder="0000" />
        </div>
        <button class="button" id="adminLoginBtn">دخول</button>
        <p style="margin-top:1rem; color: rgba(233,235,240,0.7);">الرمز الافتراضي هو <strong>0000</strong>. يمكنك تغييره من داخل لوحة التحكم.</p>
      </div>
    </section>
  `;

  document.getElementById('adminLoginBtn').addEventListener('click', () => {
    const value = document.getElementById('adminCode').value.trim();
    const code = readJson(STORAGE_KEYS.ADMIN_CODE) || DEFAULT_ADMIN_CODE;
    if (value === code) {
      state.isAdmin = true;
      sessionStorage.setItem('journalist_admin_session', 'ok');
      showToast('تم تسجيل الدخول بنجاح');
      setTimeout(() => {
        renderAdminDashboard();
      }, 250);
    } else {
      showToast('رمز غير صحيح. حاول مرة أخرى.');
    }
  });
}

function renderAdminDashboard() {
  el.app.innerHTML = `
    <section class="section">
      <div class="page-title">
        <div>
          <div class="overline">لوحة التحكم</div>
          <h1>إدارة الموقع</h1>
        </div>
        <button class="button danger" id="adminLogoutBtn">تسجيل الخروج</button>
      </div>
      <div class="admin-tabs" style="display:grid;grid-template-columns:1fr;gap:1rem;">
        <div class="inputGroup">
          <label class="label">القسم</label>
          <select id="adminSection" style="width:100%;">
            <option value="site">الموقع العام</option>
            <option value="banners">إدارة السلايدر</option>
            <option value="articles">المقالات</option>
            <option value="gallery">المعرض</option>
            <option value="settings">الإعدادات</option>
          </select>
        </div>
        <div id="adminSectionContent"></div>
      </div>
    </section>
  `;

  document.getElementById('adminLogoutBtn').addEventListener('click', () => {
    state.isAdmin = false;
    sessionStorage.removeItem('journalist_admin_session');
    showToast('تم تسجيل الخروج');
    setTimeout(() => {
      window.location.hash = '#home';
    }, 200);
  });

  document.getElementById('adminSection').addEventListener('change', (e) => {
    renderAdminSection(e.target.value);
  });

  renderAdminSection('site');
}

function renderAdminSection(section) {
  const container = document.getElementById('adminSectionContent');
  container.innerHTML = '';

  if (section === 'site') {
    container.innerHTML = `
      <div class="section" style="padding:1.25rem;">
        <div class="page-title"><h2>اعدادات الموقع</h2></div>
        <div class="inputGroup">
          <label class="label">اسم الموقع</label>
          <input id="adminSiteName" value="${escapeHtml(state.config.siteName)}" />
        </div>
        <div class="inputGroup">
          <label class="label">رابط الشعار (Logo URL)</label>
          <input id="adminLogoUrl" value="${escapeHtml(state.config.logoUrl)}" placeholder="https://..." />
        </div>
        <div class="inputGroup">
          <label class="label">البريد الإلكتروني (للنموذج)</label>
          <input id="adminEmail" value="${escapeHtml(state.config.email)}" placeholder="email@example.com" />
        </div>
        <div class="inputGroup">
          <label class="label">رابط تويتر</label>
          <input id="adminTwitter" value="${escapeHtml(state.config.social.twitter)}" placeholder="https://twitter.com/" />
        </div>
        <div class="inputGroup">
          <label class="label">رابط إنستجرام</label>
          <input id="adminInstagram" value="${escapeHtml(state.config.social.instagram)}" placeholder="https://instagram.com/" />
        </div>
        <div class="inputGroup">
          <label class="label">رابط لينكدإن</label>
          <input id="adminLinkedIn" value="${escapeHtml(state.config.social.linkedin)}" placeholder="https://linkedin.com/" />
        </div>
        <div class="inputGroup">
          <label class="label">محتوى صفحة "من أنا" (HTML)</label>
          <textarea id="adminAboutContent">${escapeHtml(state.config.about.content)}</textarea>
        </div>
        <button class="button" id="adminSaveSite">حفظ الإعدادات</button>
      </div>
    `;

    document.getElementById('adminSaveSite').addEventListener('click', () => {
      state.config.siteName = document.getElementById('adminSiteName').value.trim() || state.config.siteName;
      state.config.logoUrl = document.getElementById('adminLogoUrl').value.trim();
      state.config.email = document.getElementById('adminEmail').value.trim() || state.config.email;
      state.config.social.twitter = document.getElementById('adminTwitter').value.trim();
      state.config.social.instagram = document.getElementById('adminInstagram').value.trim();
      state.config.social.linkedin = document.getElementById('adminLinkedIn').value.trim();
      state.config.about.content = document.getElementById('adminAboutContent').value.trim();

      writeJson(STORAGE_KEYS.CONFIG, state.config);
      applySiteConfig();
      applyFooter();
      showToast('تم حفظ إعدادات الموقع');
    });

    return;
  }

  if (section === 'banners') {
    container.innerHTML = `
      <div class="section" style="padding:1.25rem;">
        <div class="page-title"><h2>إدارة السلايدر</h2></div>
        <div class="inputGroup">
          <label class="label">إضافة شريحة جديدة</label>
          <input id="bannerImageUrl" placeholder="رابط الصورة" />
          <input id="bannerTitle" placeholder="العنوان الرئيسي" />
          <input id="bannerSubtitle" placeholder="الوصف القصير" />
          <input id="bannerLink" placeholder="رابط الوجهة (#articles أو #gallery)" />
          <button class="button" id="addBannerBtn">إضافة شريحة</button>
        </div>
        <div id="bannerList"></div>
      </div>
    `;

    document.getElementById('addBannerBtn').addEventListener('click', () => {
      const imageUrl = document.getElementById('bannerImageUrl').value.trim();
      const title = document.getElementById('bannerTitle').value.trim();
      const subtitle = document.getElementById('bannerSubtitle').value.trim();
      const link = document.getElementById('bannerLink').value.trim() || '#home';

      if (!imageUrl || !title) {
        showToast('يرجى إضافة عنوان ورابط صورة.');
        return;
      }

      state.banners.unshift({ id: createId(), imageUrl, title, subtitle, link });
      writeJson(STORAGE_KEYS.BANNERS, state.banners);
      renderAdminSection('banners');
      showToast('تمت إضافة الشريحة');
    });

    renderBannerList();
    return;
  }

  if (section === 'articles') {
    container.innerHTML = `
      <div class="section" style="padding:1.25rem;">
        <div class="page-title"><h2>المقالات</h2></div>
        <button class="button" id="newArticleBtn">إضافة مقال جديد</button>
        <div id="articleList" style="margin-top:1rem;"></div>
      </div>
    `;

    document.getElementById('newArticleBtn').addEventListener('click', () => {
      renderArticleEditor();
    });

    renderAdminArticleList();
    return;
  }

  if (section === 'gallery') {
    container.innerHTML = `
      <div class="section" style="padding:1.25rem;">
        <div class="page-title"><h2>المعرض</h2></div>
        <button class="button" id="newPhotoBtn">إضافة صورة جديدة</button>
        <div id="photoList" style="margin-top:1rem;"></div>
      </div>
    `;

    document.getElementById('newPhotoBtn').addEventListener('click', () => {
      renderPhotoEditor();
    });

    renderAdminPhotoList();
    return;
  }

  if (section === 'settings') {
    container.innerHTML = `
      <div class="section" style="padding:1.25rem;">
        <div class="page-title"><h2>الإعدادات العامة</h2></div>
        <div class="inputGroup">
          <label class="label">تغيير رمز الدخول (4 أرقام)</label>
          <input id="adminNewCode" maxlength="4" pattern="\\d*" inputmode="numeric" placeholder="0000" />
        </div>
        <button class="button" id="changeCodeBtn">تحديث الرمز</button>
      </div>
    `;

    document.getElementById('changeCodeBtn').addEventListener('click', () => {
      const newCode = document.getElementById('adminNewCode').value.trim();
      if (!/^[0-9]{4}$/.test(newCode)) {
        showToast('الرمز يجب أن يتألف من 4 أرقام');
        return;
      }
      writeJson(STORAGE_KEYS.ADMIN_CODE, newCode);
      showToast('تم تحديث رمز الدخول');
    });

    return;
  }

  container.innerHTML = '<p>Choose a section to manage.</p>';
}

function renderBannerList() {
  const list = document.getElementById('bannerList');
  if (!list) return;
  list.innerHTML = '';
  if (!state.banners.length) {
    list.innerHTML = '<p>لا يوجد شرائح بعد.</p>';
    return;
  }

  state.banners.forEach((banner) => {
    const row = document.createElement('div');
    row.style.padding = '0.75rem 0';
    row.style.borderBottom = '1px solid rgba(255,255,255,0.1)';
    row.innerHTML = `
      <div style="display:flex;align-items:center;gap:1rem;flex-wrap:wrap;">
        <img src="${banner.imageUrl}" alt="${escapeHtml(banner.title)}" style="width:100px;height:60px;object-fit:cover;border-radius:10px;border:1px solid rgba(255,255,255,0.12);" />
        <div style="flex:1;min-width:220px;">
          <div><strong>${escapeHtml(banner.title)}</strong></div>
          <div style="color:rgba(233,235,240,0.6);">${escapeHtml(banner.subtitle || '')}</div>
          <div style="color:rgba(233,235,240,0.6);font-size:0.9rem;">${escapeHtml(banner.link)}</div>
        </div>
        <div style="display:flex;gap:0.5rem;">
          <button class="button sm" data-action="move-up" data-id="${banner.id}">↑</button>
          <button class="button sm" data-action="move-down" data-id="${banner.id}">↓</button>
          <button class="button danger sm" data-action="delete" data-id="${banner.id}">حذف</button>
        </div>
      </div>
    `;
    list.appendChild(row);
  });

  list.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const action = btn.dataset.action;
      updateBanner(action, id);
    });
  });
}

function updateBanner(action, id) {
  const index = state.banners.findIndex((b) => b.id === id);
  if (index === -1) return;

  if (action === 'delete') {
    state.banners.splice(index, 1);
    showToast('تم حذف الشريحة');
  } else if (action === 'move-up' && index > 0) {
    [state.banners[index - 1], state.banners[index]] = [state.banners[index], state.banners[index - 1]];
    showToast('تم تحريك الشريحة للأعلى');
  } else if (action === 'move-down' && index < state.banners.length - 1) {
    [state.banners[index + 1], state.banners[index]] = [state.banners[index], state.banners[index + 1]];
    showToast('تم تحريك الشريحة للأسفل');
  }

  writeJson(STORAGE_KEYS.BANNERS, state.banners);
  renderAdminSection('banners');
}

function renderAdminArticleList() {
  const list = document.getElementById('articleList');
  list.innerHTML = '';
  if (!state.articles.length) {
    list.innerHTML = '<p>لا يوجد مقالات بعد.</p>';
    return;
  }

  state.articles
    .slice()
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
    .forEach((article) => {
      const row = document.createElement('div');
      row.style.padding = '0.75rem 0';
      row.style.borderBottom = '1px solid rgba(255,255,255,0.1)';
      row.innerHTML = `
        <div style="display:flex;align-items:center;gap:1rem;flex-wrap:wrap;">
          <div style="flex:1;min-width:220px;">
            <strong>${escapeHtml(article.title)}</strong>
            <div style="color:rgba(233,235,240,0.65);font-size:0.9rem;">${formatDate(article.publishedAt)}</div>
          </div>
          <div style="display:flex;gap:0.5rem;">
            <button class="button sm" data-action="edit" data-id="${article.id}">تعديل</button>
            <button class="button danger sm" data-action="delete" data-id="${article.id}">حذف</button>
          </div>
        </div>
      `;
      list.appendChild(row);
    });

  list.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const action = btn.dataset.action;
      if (action === 'edit') renderArticleEditor(id);
      if (action === 'delete') deleteArticle(id);
    });
  });
}

function renderArticleEditor(articleId) {
  const article = articleId ? state.articles.find((item) => item.id === articleId) : null;
  const title = article ? article.title : '';
  const content = article ? article.content : '';
  const images = article ? article.images.join('\n') : '';

  el.app.innerHTML = `
    <section class="section">
      <div class="page-title">
        <div>
          <div class="overline">المقالات</div>
          <h1>${article ? 'تعديل المقال' : 'إنشاء مقال جديد'}</h1>
        </div>
      </div>
      <div class="inputGroup">
        <label class="label">العنوان</label>
        <input id="articleTitle" value="${escapeHtml(title)}" placeholder="عنوان المقال" />
      </div>
      <div class="inputGroup">
        <label class="label">المحتوى (HTML)</label>
        <textarea id="articleContent" placeholder="اكتب محتوى المقال هنا...">${escapeHtml(content)}</textarea>
      </div>
      <div class="inputGroup">
        <label class="label">روابط الصور (واحدة في كل سطر)</label>
        <textarea id="articleImages" placeholder="https://..." >${escapeHtml(images)}</textarea>
      </div>
      <div style="display:flex;gap:0.75rem;flex-wrap:wrap;align-items:center;">
        <button class="button" id="saveArticleBtn">حفظ المقال</button>
        <a class="button secondary" href="#admin" style="padding:0.6rem 1rem;">العودة للوحة التحكم</a>
      </div>
    </section>
  `;

  document.getElementById('saveArticleBtn').addEventListener('click', () => {
    const newTitle = document.getElementById('articleTitle').value.trim();
    const newContent = document.getElementById('articleContent').value.trim();
    const imagesInput = document.getElementById('articleImages').value
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    if (!newTitle || !newContent) {
      showToast('العنوان والمحتوى مطلوبان.');
      return;
    }

    if (article) {
      article.title = newTitle;
      article.content = newContent;
      article.images = imagesInput;
      writeJson(STORAGE_KEYS.ARTICLES, state.articles);
      showToast('تم تحديث المقال');
    } else {
      state.articles.unshift({
        id: createId(),
        title: newTitle,
        content: newContent,
        images: imagesInput,
        publishedAt: new Date().toISOString(),
      });
      writeJson(STORAGE_KEYS.ARTICLES, state.articles);
      showToast('تم إنشاء المقال');
    }

    setTimeout(() => {
      window.location.hash = '#admin';
    }, 200);
  });
}

function deleteArticle(id) {
  if (!confirm('هل تريد حذف هذا المقال؟')) return;
  state.articles = state.articles.filter((item) => item.id !== id);
  writeJson(STORAGE_KEYS.ARTICLES, state.articles);
  showToast('تم حذف المقال');
  renderAdminSection('articles');
}

function renderAdminPhotoList() {
  const list = document.getElementById('photoList');
  list.innerHTML = '';
  if (!state.photos.length) {
    list.innerHTML = '<p>لا توجد صور بعد.</p>';
    return;
  }

  state.photos
    .slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .forEach((photo) => {
      const row = document.createElement('div');
      row.style.padding = '0.75rem 0';
      row.style.borderBottom = '1px solid rgba(255,255,255,0.1)';
      row.innerHTML = `
        <div style="display:flex;align-items:center;gap:1rem;flex-wrap:wrap;">
          <img src="${photo.url}" alt="${escapeHtml(photo.name)}" style="width:84px;height:56px;object-fit:cover;border-radius:10px;border:1px solid rgba(255,255,255,0.12);" />
          <div style="flex:1;min-width:220px;">
            <strong>${escapeHtml(photo.name)}</strong>
            <div style="color:rgba(233,235,240,0.65);font-size:0.9rem;">${formatDate(photo.createdAt)}</div>
          </div>
          <div style="display:flex;gap:0.5rem;">
            <button class="button sm" data-action="edit" data-id="${photo.id}">تعديل</button>
            <button class="button danger sm" data-action="delete" data-id="${photo.id}">حذف</button>
          </div>
        </div>
      `;
      list.appendChild(row);
    });

  list.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const action = btn.dataset.action;
      if (action === 'edit') renderPhotoEditor(id);
      if (action === 'delete') deletePhoto(id);
    });
  });
}

function renderPhotoEditor(photoId) {
  const photo = photoId ? state.photos.find((item) => item.id === photoId) : null;
  const name = photo ? photo.name : '';
  const description = photo ? photo.description : '';
  const url = photo ? photo.url : '';

  el.app.innerHTML = `
    <section class="section">
      <div class="page-title">
        <div>
          <div class="overline">المعرض</div>
          <h1>${photo ? 'تعديل صورة' : 'إضافة صورة جديدة'}</h1>
        </div>
      </div>
      <div class="inputGroup">
        <label class="label">اسم الصورة</label>
        <input id="photoName" value="${escapeHtml(name)}" placeholder="مثال: لحظة في الميدان" />
      </div>
      <div class="inputGroup">
        <label class="label">رابط الصورة</label>
        <input id="photoUrl" value="${escapeHtml(url)}" placeholder="https://..." />
      </div>
      <div class="inputGroup">
        <label class="label">الوصف</label>
        <textarea id="photoDescription" placeholder="اكتب وصفًا قصيرًا">${escapeHtml(description)}</textarea>
      </div>
      <div style="display:flex;gap:0.75rem;flex-wrap:wrap;align-items:center;">
        <button class="button" id="savePhotoBtn">حفظ الصورة</button>
        <a class="button secondary" href="#admin" style="padding:0.6rem 1rem;">العودة للوحة التحكم</a>
      </div>
    </section>
  `;

  document.getElementById('savePhotoBtn').addEventListener('click', () => {
    const newName = document.getElementById('photoName').value.trim();
    const newUrl = document.getElementById('photoUrl').value.trim();
    const newDescription = document.getElementById('photoDescription').value.trim();

    if (!newName || !newUrl) {
      showToast('يرجى إعطاء اسم ورابط للصورة.');
      return;
    }

    if (photo) {
      photo.name = newName;
      photo.url = newUrl;
      photo.description = newDescription;
      writeJson(STORAGE_KEYS.PHOTOS, state.photos);
      showToast('تم تحديث الصورة');
    } else {
      state.photos.unshift({
        id: createId(),
        name: newName,
        url: newUrl,
        description: newDescription,
        createdAt: new Date().toISOString(),
      });
      writeJson(STORAGE_KEYS.PHOTOS, state.photos);
      showToast('تم إضافة الصورة');
    }

    setTimeout(() => {
      window.location.hash = '#admin';
    }, 200);
  });
}

function deletePhoto(id) {
  if (!confirm('هل تريد حذف هذه الصورة؟')) return;
  state.photos = state.photos.filter((item) => item.id !== id);
  writeJson(STORAGE_KEYS.PHOTOS, state.photos);
  showToast('تم حذف الصورة');
  renderAdminSection('gallery');
}

function readJson(key) {
  try {
    const data = localStorage.getItem(key);
    if (!data) return null;
    return JSON.parse(data);
  } catch {
    return null;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function createId() {
  return `id_${Math.random().toString(36).slice(2)}_${Date.now()}`;
}

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function truncate(str, max) {
  if (!str) return '';
  return str.length > max ? str.slice(0, max - 1) + '…' : str;
}

function stripHtml(html) {
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.textContent || div.innerText || '';
}

function escapeHtml(string) {
  if (!string) return '';
  return String(string)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

let toastTimer;
function showToast(message) {
  if (!el.toast) return;
  el.toast.textContent = message;
  el.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.toast.classList.remove('show');
  }, 2600);
}

init();
