/**
 * Renders the navbar based on auth state (guest / student / admin)
 * into any element with id="app-navbar".
 */
function renderNavbar(active = '') {
  const el = document.getElementById('app-navbar');
  if (!el) return;
  const user = API.getUser();

  const link = (href, label, key) =>
    `<li class="nav-item"><a class="nav-link ${active === key ? 'active fw-semibold' : ''}" href="${href}">${label}</a></li>`;

  let links = '';
  if (!user) {
    links = link('/index.html', 'Home', 'home') + link('/colleges.html', 'Colleges', 'colleges') +
      link('/login.html', 'Login', 'login') + link('/register.html', 'Register', 'register');
  } else if (user.role === 'admin') {
    links = link('/admin/dashboard.html', 'Admin Dashboard', 'admin-dashboard') +
      link('/admin/colleges.html', 'Colleges', 'admin-colleges') +
      `<li class="nav-item"><a class="nav-link" href="#" onclick="logout(event)">Logout</a></li>`;
  } else {
    links = link('/dashboard.html', 'Dashboard', 'dashboard') +
      link('/colleges.html', 'Find Colleges', 'colleges') +
      link('/recommendations.html', 'Recommendations', 'recommendations') +
      link('/compare.html', 'Compare', 'compare') +
      link('/favorites.html', 'Favorites', 'favorites') +
      link('/profile.html', 'Profile', 'profile') +
      `<li class="nav-item"><a class="nav-link" href="#" onclick="logout(event)">Logout</a></li>`;
  }

  el.innerHTML = `
    <nav class="navbar navbar-expand-lg navbar-light bg-white shadow-sm sticky-top">
      <div class="container">
        <a class="navbar-brand fw-bold" href="/index.html"><i class="bi bi-mortarboard-fill me-2" aria-hidden="true"></i>Campus<span class="accent">Match</span></a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navMain" aria-controls="navMain" aria-expanded="false" aria-label="Toggle navigation">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="navMain">
          <ul class="navbar-nav ms-auto align-items-lg-center gap-lg-2">${links}</ul>
        </div>
      </div>
    </nav>`;
}

function logout(e) {
  if (e) e.preventDefault();
  API.clearSession();
  window.location.href = '/index.html';
}

/** Redirects to login if not authenticated. Returns the user or null. */
function requireStudentOrRedirect() {
  const user = API.getUser();
  if (!user) {
    window.location.href = '/login.html';
    return null;
  }
  if (user.role === 'admin') {
    window.location.href = '/admin/dashboard.html';
    return null;
  }
  return user;
}

function requireAdminOrRedirect() {
  const user = API.getUser();
  if (!user || user.role !== 'admin') {
    window.location.href = '/login.html';
    return null;
  }
  return user;
}

function showToast(message, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
    container.style.zIndex = 1080;
    document.body.appendChild(container);
  }
  const id = 'toast-' + Date.now();
  const bg = type === 'success' ? 'text-bg-success' : type === 'error' ? 'text-bg-danger' : 'text-bg-warning';
  container.insertAdjacentHTML('beforeend', `
    <div id="${id}" class="toast ${bg}" role="alert" data-bs-delay="4000">
      <div class="d-flex">
        <div class="toast-body">${message}</div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
      </div>
    </div>`);
  const toastEl = document.getElementById(id);
  const toast = new bootstrap.Toast(toastEl);
  toast.show();
  toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
}

const ADMISSION_DISCLAIMER =
  'Recommendations are based on available data and historical admission trends. Admission is not guaranteed. Admission also depends on future cutoffs, category, seat availability, counselling rules, eligibility, and other official admission criteria.';
