const API = window.BACKEND_URL || "https://your-backend.onrender.com";

async function apiFetch(path) {
  const res = await fetch(API + path);
  if (!res.ok) return null;
  return res.json();
}

function qs(sel, ctx = document) { return ctx.querySelector(sel); }
function qsa(sel, ctx = document) { return [...ctx.querySelectorAll(sel)]; }

function applySettings(s) {
  if (!s) return;
  document.documentElement.style.setProperty("--navy", s.primary_color || "#0a1628");
  document.documentElement.style.setProperty("--navy-mid", s.accent_color || "#1a3a6b");
  document.documentElement.style.setProperty("--text-dark", s.body_text || "#1a1a2e");
  document.documentElement.style.setProperty("--body-bg", s.body_bg || "#ffffff");
  if (s.font_family) document.body.style.fontFamily = s.font_family;
  document.title = s.meta_title || "TechSerenia";

  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute("content", s.meta_description || "");

  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute("content", s.meta_title || "TechSerenia");

  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) ogDesc.setAttribute("content", s.meta_description || "");

  if (s.favicon_url) {
    let link = document.querySelector('link[rel="icon"]');
    if (!link) { link = document.createElement("link"); link.rel = "icon"; document.head.appendChild(link); }
    link.href = API + s.favicon_url;
  }

  const logo = qs("#nav-logo-img");
  if (logo && s.logo_url) { logo.src = API + s.logo_url; logo.style.display = "block"; }

  const siteName = qs("#nav-site-name");
  if (siteName) siteName.textContent = s.site_name || "TechSerenia";

  const heroTitle = qs("#hero-title");
  if (heroTitle) heroTitle.textContent = s.site_name || "TechSerenia";

  const heroTagline = qs("#hero-tagline");
  if (heroTagline) heroTagline.textContent = s.tagline || "Building The Unexpected";

  const heroVideo = qs("#hero-video");
  if (heroVideo && s.hero_video_url) {
    heroVideo.src = API + s.hero_video_url;
    heroVideo.style.display = "block";
  }

  const footerText = qs("#footer-text");
  if (footerText) footerText.textContent = s.footer_text || "";

  ["linkedin","twitter","instagram","github"].forEach(net => {
    const el = qs(`#social-${net}`);
    if (el && s[`social_${net}`]) { el.href = s[`social_${net}`]; el.style.display = "inline"; }
  });

  const contactEmail = qs("#contact-email");
  if (contactEmail && s.contact_email) { contactEmail.textContent = s.contact_email; contactEmail.href = "mailto:" + s.contact_email; }

  const contactPhone = qs("#contact-phone");
  if (contactPhone && s.contact_phone) { contactPhone.textContent = s.contact_phone; contactPhone.href = "tel:" + s.contact_phone; }

  const contactAddress = qs("#contact-address");
  if (contactAddress) contactAddress.textContent = s.contact_address || "";

  if (s.google_analytics_id) {
    const script = document.createElement("script");
    script.src = `https://www.googletagmanager.com/gtag/js?id=${s.google_analytics_id}`;
    script.async = true;
    document.head.appendChild(script);
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag("js", new Date());
    gtag("config", s.google_analytics_id);
  }

  if (s.custom_head_code) {
    const div = document.createElement("div");
    div.innerHTML = s.custom_head_code;
    document.head.appendChild(div);
  }

  if (s.chatbot_enabled === "1") {
    initChatbot(s);
  }

  if (s.custom_footer_code) {
    const div = document.createElement("div");
    div.innerHTML = s.custom_footer_code;
    document.body.appendChild(div);
  }
}

function buildNav(pages, navLinks, s) {
  const ul = qs("#nav-links");
  if (!ul) return;

  const headerPages = (pages || []).filter(p => p.show_in_header);
  const headerLinks = (navLinks || []).filter(l => l.location === "header");

  const items = [
    { label: "Home", url: "/" },
    { label: "Blog", url: "/blog.html" },
  ];

  headerPages.forEach(p => items.push({ label: p.header_label || p.title, url: `/page.html?slug=${p.slug}` }));
  headerLinks.forEach(l => items.push({ label: l.label, url: l.url, external: l.open_new_tab }));

  items.forEach(item => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = item.url;
    a.textContent = item.label;
    if (item.external) a.target = "_blank";
    li.appendChild(a);
    ul.appendChild(li);
  });

  const quoteLi = document.createElement("li");
  const quoteA = document.createElement("a");
  quoteA.href = "#";
  quoteA.className = "nav-cta";
  quoteA.textContent = "Get a Quote";
  quoteA.addEventListener("click", e => { e.preventDefault(); openQuoteModal(); });
  quoteLi.appendChild(quoteA);
  ul.appendChild(quoteLi);

  buildFooterNav(pages, navLinks, s);
}

function buildFooterNav(pages, navLinks, s) {
  const footerPages = qs("#footer-pages");
  if (!footerPages) return;

  const fpages = (pages || []).filter(p => p.show_in_footer);
  const flinks = (navLinks || []).filter(l => l.location === "footer");

  [...fpages].forEach(p => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = `/page.html?slug=${p.slug}`;
    a.textContent = p.footer_label || p.title;
    li.appendChild(a);
    footerPages.appendChild(li);
  });

  [...flinks].forEach(l => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = l.url;
    a.textContent = l.label;
    if (l.open_new_tab) a.target = "_blank";
    li.appendChild(a);
    footerPages.appendChild(li);
  });
}

function renderPortfolio(items) {
  const grid = qs("#portfolio-grid");
  if (!grid) return;
  if (!items || items.length === 0) {
    grid.innerHTML = '<p class="empty-state">Portfolio items coming soon.</p>';
    return;
  }
  grid.innerHTML = items.map(item => `
    <div class="portfolio-card">
      ${item.image_url
        ? `<img src="${API + item.image_url}" alt="${item.title}" loading="lazy">`
        : `<div class="portfolio-img-placeholder">No image</div>`
      }
      <div class="portfolio-info">
        ${item.category ? `<div class="portfolio-category">${item.category}</div>` : ""}
        <h3>${item.title}</h3>
        <p>${item.description || ""}</p>
        ${item.link ? `<a class="portfolio-link" href="${item.link}" target="_blank">View project &rarr;</a>` : ""}
      </div>
    </div>
  `).join("");
}

function renderClients(items) {
  const grid = qs("#clients-grid");
  if (!grid) return;
  if (!items || items.length === 0) {
    grid.innerHTML = '<p class="empty-state">Clients coming soon.</p>';
    return;
  }
  grid.innerHTML = items.map(c => `
    ${c.logo_url
      ? `<a href="${c.website || "#"}" target="${c.website ? "_blank" : "_self"}"><img class="client-logo" src="${API + c.logo_url}" alt="${c.name}"></a>`
      : `<span style="font-size:15px;font-weight:600;color:var(--navy)">${c.name}</span>`
    }
  `).join("");
}

function renderTestimonials(items) {
  const grid = qs("#testimonials-grid");
  if (!grid) return;
  if (!items || items.length === 0) {
    grid.innerHTML = '<p class="empty-state">Testimonials coming soon.</p>';
    return;
  }
  grid.innerHTML = items.map(t => `
    <div class="testimonial-card">
      <div class="testimonial-stars">${"★".repeat(t.rating || 5)}</div>
      <p class="testimonial-text">"${t.content}"</p>
      <div class="testimonial-author">
        ${t.author_image
          ? `<img class="testimonial-avatar" src="${API + t.author_image}" alt="${t.author_name}">`
          : `<div class="testimonial-avatar"></div>`
        }
        <div class="testimonial-author-info">
          <strong>${t.author_name}</strong>
          <span>${t.author_position || ""}</span>
        </div>
      </div>
    </div>
  `).join("");
}

function renderOwner(team, s) {
  const section = qs("#owner-section");
  if (!section) return;
  const name = s.owner_name || "";
  const pos = s.owner_position || "";
  const bio = s.owner_bio || "";
  const img = s.owner_image;

  if (!name) { section.style.display = "none"; return; }

  qs("#owner-name").textContent = name;
  qs("#owner-position").textContent = pos;
  qs("#owner-bio").textContent = bio;

  const imgEl = qs("#owner-img");
  const placeholder = qs("#owner-img-placeholder");
  if (imgEl && img) {
    imgEl.src = API + img;
    imgEl.style.display = "block";
    if (placeholder) placeholder.style.display = "none";
  }

  const teamGrid = qs("#team-grid");
  if (!teamGrid || !team || team.length === 0) return;

  teamGrid.innerHTML = team.map(m => `
    <div class="team-card">
      ${m.image_url
        ? `<img src="${API + m.image_url}" alt="${m.name}">`
        : `<div style="width:120px;height:120px;border-radius:50%;background:var(--grey-mid);margin:0 auto 1rem;"></div>`
      }
      <h4>${m.name}</h4>
      <span>${m.position || ""}</span>
    </div>
  `).join("");
}

function renderServices(s) {
  const grid = qs("#services-grid");
  const title = qs("#services-title");
  if (!grid) return;
  if (title && s.services_title) title.textContent = s.services_title;

  let services = [];
  try { services = JSON.parse(s.services_content || "[]"); } catch(e) {}

  if (!services.length) {
    services = [
      { icon: "&#128187;", title: "SaaS Development", desc: "End-to-end SaaS platforms built to scale." },
      { icon: "&#127758;", title: "Web Applications", desc: "Custom web apps tailored to your business needs." },
      { icon: "&#128241;", title: "Mobile-First Design", desc: "Responsive interfaces that work everywhere." },
      { icon: "&#128200;", title: "API Development", desc: "Robust APIs that power your product ecosystem." },
    ];
  }

  grid.innerHTML = services.map(sv => `
    <div class="service-card">
      <div class="service-icon">${sv.icon || "&#128187;"}</div>
      <h3>${sv.title}</h3>
      <p>${sv.desc}</p>
    </div>
  `).join("");
}

function renderBlogPreview(blogs) {
  const grid = qs("#blog-preview-grid");
  if (!grid) return;
  if (!blogs || blogs.length === 0) {
    grid.innerHTML = '<p class="empty-state">Blog posts coming soon.</p>';
    return;
  }
  const recent = blogs.slice(0, 3);
  grid.innerHTML = recent.map(b => `
    <a class="blog-card" href="/blog-post.html?slug=${b.slug}">
      ${b.cover_image
        ? `<img class="blog-card-media" src="${API + b.cover_image}" alt="${b.title}" loading="lazy">`
        : `<div class="blog-card-media"></div>`
      }
      <div class="blog-card-body">
        <div class="blog-date">${new Date(b.created_at).toLocaleDateString("en-IN", { year:"numeric", month:"long", day:"numeric" })}</div>
        <h3>${b.title}</h3>
        <p>${b.excerpt || ""}</p>
        <span class="blog-read-more">Read more &rarr;</span>
      </div>
    </a>
  `).join("");
}

// --- QUOTE MODAL ---
function openQuoteModal() {
  qs("#quote-modal").classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeQuoteModal() {
  qs("#quote-modal").classList.remove("open");
  document.body.style.overflow = "";
}

async function submitQuotation(e) {
  e.preventDefault();
  const form = e.target;
  const btn = form.querySelector(".form-submit");
  btn.textContent = "Sending...";
  btn.disabled = true;

  const data = {
    name: form.name.value,
    email: form.email.value,
    phone: form.phone.value,
    company: form.company.value,
    service: form.service.value,
    budget: form.budget.value,
    message: form.message.value,
  };

  try {
    const res = await fetch(API + "/api/public/quotation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (json.success) {
      form.innerHTML = '<p style="text-align:center;padding:2rem;color:var(--navy);font-size:1.1rem;font-weight:600;">Your request has been received.<br><span style="font-weight:400;font-size:15px;color:var(--grey-text)">We will be in touch within 24 hours.</span></p>';
    } else {
      btn.textContent = "Submit Request";
      btn.disabled = false;
      alert(json.error || "Something went wrong.");
    }
  } catch(err) {
    btn.textContent = "Submit Request";
    btn.disabled = false;
  }
}

// --- CHATBOT ---
function initChatbot(s) {
  const widget = qs("#chatbot-widget");
  if (!widget) return;
  widget.style.display = "flex";

  const toggle = qs("#chatbot-toggle");
  const win = qs("#chatbot-window");
  const closeBtn = qs("#chatbot-close");
  const sendBtn = qs("#chatbot-send");
  const input = qs("#chatbot-input");
  const messages = qs("#chatbot-messages");
  const name = qs("#chatbot-name");
  const welcomeMsg = qs("#chatbot-welcome-msg");

  if (name) name.textContent = s.chatbot_name || "Henosis";
  if (welcomeMsg) welcomeMsg.textContent = s.chatbot_welcome || "Hello! How can I help?";

  toggle.style.background = s.chatbot_color || "var(--navy)";
  qs("#chatbot-header").style.background = s.chatbot_color || "var(--navy)";

  toggle.addEventListener("click", () => win.classList.toggle("open"));
  closeBtn.addEventListener("click", () => win.classList.remove("open"));

  async function sendMessage() {
    const msg = input.value.trim();
    if (!msg) return;
    input.value = "";

    appendMessage("user", msg);
    appendMessage("bot", "...", "typing");

    try {
      const res = await fetch(API + "/api/public/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg }),
      });
      const json = await res.json();
      const typing = messages.querySelector(".typing");
      if (typing) typing.remove();
      appendMessage("bot", json.reply || "I could not process that.");
    } catch(e) {
      const typing = messages.querySelector(".typing");
      if (typing) typing.remove();
      appendMessage("bot", "Something went wrong. Please try again.");
    }
  }

  sendBtn.addEventListener("click", sendMessage);
  input.addEventListener("keydown", e => { if (e.key === "Enter") sendMessage(); });

  function appendMessage(role, text, cls = "") {
    const div = document.createElement("div");
    div.className = `chat-msg ${role} ${cls}`;
    div.textContent = text;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
  }
}

// --- HAMBURGER NAV ---
function initHamburger() {
  const btn = qs("#nav-hamburger");
  const ul = qs("#nav-links");
  if (!btn || !ul) return;
  btn.addEventListener("click", () => ul.classList.toggle("mobile-open"));
}

// --- INIT ---
async function init() {
  initHamburger();

  const [settings, portfolio, clients, testimonials, team, blogs, pages, navLinks] = await Promise.all([
    apiFetch("/api/public/settings"),
    apiFetch("/api/public/portfolio"),
    apiFetch("/api/public/clients"),
    apiFetch("/api/public/testimonials"),
    apiFetch("/api/public/team"),
    apiFetch("/api/public/blogs"),
    apiFetch("/api/public/pages"),
    apiFetch("/api/public/nav-links"),
  ]);

  applySettings(settings);
  buildNav(pages, navLinks, settings);
  renderServices(settings || {});
  renderPortfolio(portfolio);
  renderClients(clients);
  renderTestimonials(testimonials);
  renderOwner(team, settings || {});
  renderBlogPreview(blogs);

  const quoteForm = qs("#quote-form");
  if (quoteForm) quoteForm.addEventListener("submit", submitQuotation);

  const modalOverlay = qs("#quote-modal");
  if (modalOverlay) modalOverlay.addEventListener("click", e => { if (e.target === modalOverlay) closeQuoteModal(); });

  const quoteClose = qs("#quote-modal-close");
  if (quoteClose) quoteClose.addEventListener("click", closeQuoteModal);

  qsa(".open-quote").forEach(el => el.addEventListener("click", e => { e.preventDefault(); openQuoteModal(); }));
}

document.addEventListener("DOMContentLoaded", init);