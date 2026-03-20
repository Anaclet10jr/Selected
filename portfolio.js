// ── STATE ──
let state = {
  name: '', eyebrow: '', role: '', bio: '', skills: [],
  years: '', projcount: '', clients: '',
  email: '', phone: '', location: '',
  github: '', linkedin: '', twitter: '',
  footer: '',
  projects: [],
  gallery: []
};

let currentProjImg = null;
let editingProjectId = null;

// ── LOAD from localStorage ──
function loadState() {
  const saved = localStorage.getItem('portfolio_v2');
  if (saved) {
    try { state = { ...state, ...JSON.parse(saved) }; } catch(e) {}
  }
  applyState();
}

function saveState() {
  localStorage.setItem('portfolio_v2', JSON.stringify(state));
}

function applyState() {
  if (state.name) {
    const parts = state.name.split(' ');
    const last = parts.pop();
    document.getElementById('hero-name').innerHTML =
      (parts.join(' ') ? parts.join(' ') + ' ' : '') + `<em>${last}</em>`;
    document.getElementById('nav-name').textContent = state.name;
  }
  if (state.eyebrow) document.getElementById('hero-eyebrow').textContent = state.eyebrow;
  if (state.role)    document.getElementById('hero-role').textContent = state.role;
  if (state.bio)     document.getElementById('about-bio').innerHTML = state.bio;
  if (state.years)   document.getElementById('stat-years').textContent = state.years;
  if (state.projcount) document.getElementById('stat-projects').textContent = state.projcount;
  if (state.clients) document.getElementById('stat-clients').textContent = state.clients;
  if (state.email)   document.getElementById('contact-email').textContent = state.email;
  if (state.phone)   document.getElementById('contact-phone').textContent = state.phone;
  if (state.location) document.getElementById('contact-location').textContent = state.location;
  if (state.github)  { const el = document.getElementById('social-github'); el.href = state.github; }
  if (state.linkedin){ const el = document.getElementById('social-linkedin'); el.href = state.linkedin; }
  if (state.footer)  document.getElementById('footer-copy').textContent = state.footer;

  renderSkills();
  renderProjects();
  renderGallery();

  // Profile photo
  if (state.profilePhoto) {
    const ph = document.getElementById('hero-photo-placeholder');
    const wrap = document.getElementById('hero-photo-wrap');
    ph.style.display = 'none';
    let img = wrap.querySelector('img.profile-img');
    if (!img) {
      img = document.createElement('img');
      img.className = 'profile-img';
      img.style.cssText = 'width:340px;height:420px;object-fit:cover;display:block;cursor:pointer;';
      img.onclick = () => triggerProfilePhoto();
      wrap.insertBefore(img, ph);
    }
    img.src = state.profilePhoto;
  }
}

// ── SKILLS RENDER ──
function renderSkills() {
  const list = document.getElementById('skills-list');
  if (!state.skills || state.skills.length === 0) { list.innerHTML = ''; return; }
  list.innerHTML = state.skills.map(s => `
    <div class="skill-item">
      <div class="skill-name"><span>${s.name}</span><span>${s.level}%</span></div>
      <div class="skill-bar"><div class="skill-fill" style="width:${s.level}%"></div></div>
    </div>
  `).join('');
}

// ── PROJECTS ──
function renderProjects() {
  const grid = document.getElementById('projects-grid');
  const addBtn = grid.querySelector('.add-project-card');
  // Remove old project cards
  grid.querySelectorAll('.project-card').forEach(c => c.remove());
  // Insert before add button
  state.projects.forEach((p, i) => {
    const card = document.createElement('div');
    card.className = 'project-card';
    card.style.position = 'relative';
    card.innerHTML = `
      <button class="project-del-btn" onclick="deleteProject(${i}, event)" title="Delete">×</button>
      <div class="project-img">
        ${p.image
          ? `<img src="${p.image}" alt="${p.title}" onclick="openLightbox('${p.image}')">`
          : `<div class="project-img-placeholder"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg></div>`
        }
      </div>
      <div class="project-body">
        <div class="project-tag">${p.tag || 'Project'}</div>
        <div class="project-title">${p.title}</div>
        <div class="project-desc">${p.desc || ''}</div>
        <div class="project-links">
          ${p.url ? `<a class="project-link" href="${p.url}" target="_blank">View Live ↗</a>` : ''}
        </div>
      </div>
    `;
    grid.insertBefore(card, addBtn);
  });
}

function deleteProject(idx, e) {
  e.stopPropagation();
  state.projects.splice(idx, 1);
  saveState();
  renderProjects();
  showToast('Project removed');
}

// ── GALLERY ──
function renderGallery() {
  const grid = document.getElementById('gallery-grid');
  const addBtn = grid.querySelector('.gallery-add');
  grid.querySelectorAll('.gallery-item:not(.gallery-add)').forEach(c => c.remove());
  const sizes = ['wide tall','','wide','','','tall','',''];
  state.gallery.forEach((src, i) => {
    const item = document.createElement('div');
    const cls = sizes[i % sizes.length];
    item.className = 'gallery-item ' + cls;
    item.style.position = 'relative';
    item.innerHTML = `
      <img src="${src}" alt="Gallery ${i+1}" onclick="openLightbox('${src}')">
      <button class="project-del-btn" onclick="deleteGalleryItem(${i}, event)" title="Delete">×</button>
    `;
    grid.insertBefore(item, addBtn);
  });
}

function deleteGalleryItem(idx, e) {
  e.stopPropagation();
  state.gallery.splice(idx, 1);
  saveState();
  renderGallery();
  showToast('Photo removed');
}

// ── ADMIN MODAL ──
function openAdmin() {
  // Pre-fill inputs
  document.getElementById('inp-name').value = state.name || '';
  document.getElementById('inp-eyebrow').value = state.eyebrow || '';
  document.getElementById('inp-role').value = state.role || '';
  document.getElementById('inp-bio').value = state.bio || '';
  document.getElementById('inp-skills').value = (state.skills||[]).map(s => `${s.name}, ${s.level}`).join('\n');
  document.getElementById('inp-years').value = state.years || '';
  document.getElementById('inp-projcount').value = state.projcount || '';
  document.getElementById('inp-clients').value = state.clients || '';
  document.getElementById('inp-email').value = state.email || '';
  document.getElementById('inp-phone').value = state.phone || '';
  document.getElementById('inp-location').value = state.location || '';
  document.getElementById('inp-github').value = state.github || '';
  document.getElementById('inp-linkedin').value = state.linkedin || '';
  document.getElementById('inp-footer').value = state.footer || '';
  document.getElementById('admin-modal').classList.add('open');
}
function closeAdmin() {
  document.getElementById('admin-modal').classList.remove('open');
}

function switchTab(name) {
  document.querySelectorAll('.modal-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.getElementById('tab-' + name).classList.add('active');
  event.target.classList.add('active');
}

function saveIdentity() {
  state.name = document.getElementById('inp-name').value;
  state.eyebrow = document.getElementById('inp-eyebrow').value;
  state.role = document.getElementById('inp-role').value;
  saveState(); applyState(); closeAdmin();
  showToast('Identity saved ✓');
}
function saveBio() {
  state.bio = document.getElementById('inp-bio').value;
  const raw = document.getElementById('inp-skills').value.trim();
  state.skills = raw ? raw.split('\n').map(line => {
    const [name, level] = line.split(',').map(s => s.trim());
    return { name: name||'Skill', level: parseInt(level)||50 };
  }) : [];
  saveState(); applyState(); closeAdmin();
  showToast('Bio & Skills saved ✓');
}
function saveStats() {
  state.years = document.getElementById('inp-years').value;
  state.projcount = document.getElementById('inp-projcount').value;
  state.clients = document.getElementById('inp-clients').value;
  saveState(); applyState(); closeAdmin();
  showToast('Stats saved ✓');
}
function saveContact() {
  state.email = document.getElementById('inp-email').value;
  state.phone = document.getElementById('inp-phone').value;
  state.location = document.getElementById('inp-location').value;
  state.github = document.getElementById('inp-github').value;
  state.linkedin = document.getElementById('inp-linkedin').value;
  state.footer = document.getElementById('inp-footer').value;
  saveState(); applyState(); closeAdmin();
  showToast('Contact info saved ✓');
}

// ── PROJECT MODAL ──
function openProjectModal() {
  currentProjImg = null;
  document.getElementById('proj-title').value = '';
  document.getElementById('proj-tag').value = '';
  document.getElementById('proj-desc').value = '';
  document.getElementById('proj-url').value = '';
  document.getElementById('proj-img-label').textContent = 'Click to upload image';
  document.getElementById('project-modal').classList.add('open');
}
function closeProjectModal() {
  document.getElementById('project-modal').classList.remove('open');
}
function handleProjImg(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    currentProjImg = ev.target.result;
    document.getElementById('proj-img-label').textContent = '✓ ' + file.name;
  };
  reader.readAsDataURL(file);
}
function addProject() {
  const title = document.getElementById('proj-title').value.trim();
  if (!title) { showToast('Please add a title'); return; }
  state.projects.push({
    title,
    tag: document.getElementById('proj-tag').value.trim(),
    desc: document.getElementById('proj-desc').value.trim(),
    url: document.getElementById('proj-url').value.trim(),
    image: currentProjImg || null
  });
  saveState(); renderProjects(); closeProjectModal();
  showToast('Project added ✓');
}

// ── PROFILE PHOTO ──
function triggerProfilePhoto() {
  document.getElementById('profile-photo-input').click();
}
function handleProfilePhoto(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    state.profilePhoto = ev.target.result;
    saveState(); applyState();
    showToast('Profile photo updated ✓');
  };
  reader.readAsDataURL(file);
}

// ── GALLERY UPLOAD ──
function triggerGalleryUpload() {
  document.getElementById('gallery-input').click();
}
function handleGalleryUpload(e) {
  const files = Array.from(e.target.files);
  let loaded = 0;
  files.forEach(file => {
    const reader = new FileReader();
    reader.onload = ev => {
      state.gallery.push(ev.target.result);
      loaded++;
      if (loaded === files.length) {
        saveState(); renderGallery();
        showToast(`${files.length} photo(s) added ✓`);
      }
    };
    reader.readAsDataURL(file);
  });
  e.target.value = '';
}

// ── LIGHTBOX ──
function openLightbox(src) {
  document.getElementById('lightbox-img').src = src;
  document.getElementById('lightbox').classList.add('open');
}
function closeLightbox() {
  document.getElementById('lightbox').classList.remove('open');
}

// ── TOAST ──
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2800);
}

// ── CLOSE MODALS ON OVERLAY CLICK ──
document.getElementById('admin-modal').addEventListener('click', function(e) {
  if (e.target === this) closeAdmin();
});
document.getElementById('project-modal').addEventListener('click', function(e) {
  if (e.target === this) closeProjectModal();
});

// ── INIT ──
loadState();