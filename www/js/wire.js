// Full backend wiring for all Reference frontend screens (Web & Mobile)
(() => {
  let path = location.pathname;
  const isMobile = path.includes('_mobile_') || path.includes('students-management_Mobile') || location.port === '5501';
  const { esc, pct, semLabel, initials, request, loadProtectedPhoto, toast, withButtonLoading } = window.SM || {};
  if (!document.querySelector('link[rel~="icon"]')) {
    const fav = document.createElement('link');
    fav.rel = 'icon';
    fav.type = 'image/png';
    fav.href = '../favicon.png';
    document.head.appendChild(fav);
  }

  const ROUTE_MAP = {
    'faculty-dashboard/FacultyDashboard.html': 'faculty_dashboard/code.html',
    'student-management/StudentManagement.html': 'student_management/code.html',
    'bulk-student-upload/BulkStudentUpload.html': 'bulk_student_upload/code.html',
    'attendance-management/AttendanceManagement.html': 'attendance_management/code.html',
    'marks-management/MarksManagement.html': 'marks_management/code.html',
    'academic-years-subjects/AcademicYearsSubjects.html': 'academic_years_subjects/code.html',
    'reports-analytics/ReportsAnalytics.html': 'reports_analytics/code.html',
    'faculty-settings/FacultySettings.html': 'faculty_settings/code.html',
    'student-dashboard/StudentDashboard.html': 'student_dashboard/code.html',
    'student-attendance/MyAttendance.html': 'my_attendance/code.html',
    'student-marks/MyMarks.html': 'my_marks/code.html',
    'student-profile/MyProfile.html': 'my_profile/code.html',
    'student-notifications/StudentNotifications.html': 'notifications/code.html',
    'unified-web-login/UnifiedWebLogin.html': 'unified_web_login/code.html',
    'faculty-mobile-dashboard/FacultyMobileDashboard.html': 'faculty_mobile_dashboard/code.html',
    'faculty-mobile-students/FacultyMobileStudents.html': 'faculty_mobile_students/code.html',
    'faculty-mobile-attendance/FacultyMobileAttendance.html': 'faculty_mobile_attendance/code.html',
    'faculty-mobile-marks/FacultyMobileMarks.html': 'faculty_mobile_marks/code.html',
    'faculty-mobile-settings/FacultyMobileSettings.html': 'faculty_mobile_settings/code.html',
    'student-mobile-dashboard/StudentMobileDashboard.html': 'student_mobile_dashboard/code.html',
    'student-mobile-attendance/StudentMobileAttendance.html': 'student_mobile_attendance/code.html',
    'student-mobile-marks/StudentMobileMarks.html': 'student_mobile_marks/code.html',
    'student-mobile-notifications/StudentMobileNotifications.html': 'student_mobile_notifications/code.html',
    'student-mobile-profile/StudentMobileProfile.html': 'student_mobile_profile/code.html',
    'unified-mobile-login/UnifiedMobileLogin.html': 'unified_mobile_login/code.html'
  };

  const loginUrl = isMobile ? '../unified_mobile_login/code.html' : '../unified_web_login/code.html';
  const facDashUrl = isMobile ? '../faculty_mobile_dashboard/code.html' : '../faculty_dashboard/code.html';
  const stuDashUrl = isMobile ? '../student_mobile_dashboard/code.html' : '../student_dashboard/code.html';

  if (window.SM) window.SM.logout = () => { window.SM.clearSession(); location.href = loginUrl; };

  // Fix Stitch viewport ratios & lock Web shell (fixed sidebar + header, scrollable content only)
  document.querySelectorAll('[data-stitch-vh]').forEach((el) => {
    const [fromCls, toCls] = (el.getAttribute('data-stitch-vh') || '').split('===');
    if (fromCls && toCls) { el.classList.remove(fromCls); el.classList.add(toCls); }
  });
  if (!isMobile && !path.includes('login') && !path.includes('opening_animation')) {
    const shell = document.querySelector('body > div.flex');
    const asideEl = shell?.querySelector('aside');
    const mainCol = asideEl?.nextElementSibling;
    if (shell && asideEl && mainCol) {
      document.body.style.overflow = 'hidden';
      shell.style.height = '100vh';
      shell.style.overflow = 'hidden';
      asideEl.style.height = '100vh';
      asideEl.style.overflowY = 'auto';
      mainCol.style.height = '100vh';
      mainCol.style.overflowY = 'auto';
      mainCol.style.overflowX = 'hidden';
      const topBar = mainCol.querySelector('header');
      if (topBar) { topBar.style.minHeight = '80px'; topBar.style.height = '80px'; }
    }
  }

  document.querySelectorAll('a[href]').forEach((a) => {
    const raw = a.getAttribute('href') || '';
    if (raw.includes('#progression')) {
      a.setAttribute('href', '../academic_progression/code.html');
      return;
    }
    const clean = raw.replace(/^\.\.\//, '').split('#')[0];
    if (ROUTE_MAP[clean]) {
      const hash = raw.includes('#') ? '#' + raw.split('#')[1] : '';
      a.setAttribute('href', '../' + ROUTE_MAP[clean] + hash);
    }
  });

  // Ensure sidebar active highlight always matches current page folder
  document.querySelectorAll('aside nav a[href]').forEach((a) => {
    const folder = (a.getAttribute('href') || '').split('/').slice(-2, -1)[0];
    if (!folder) return;
    const isCurrent = path.includes('/' + folder + '/');
    a.className = isCurrent
      ? 'flex items-center gap-3 px-3 py-2.5 rounded-lg bg-sidebar-active text-on-sidebar'
      : 'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sidebar-muted hover:text-on-sidebar hover:bg-sidebar-hover transition-colors';
    if (isCurrent) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });

  document.querySelectorAll('img[alt*="IRAH"], img[alt*="logo" i]').forEach((img) => {
    const target = img.closest('header, aside, div.flex.items-center') || img;
    if (!target.closest('a')) {
      target.style.cursor = 'pointer';
      target.title = 'Go to Dashboard';
      target.addEventListener('click', (e) => {
        if (e.target.closest('button, a, input, select')) return;
        const u = window.SM?.getUser(), t = window.SM?.getToken();
        location.href = (t && u) ? (u.role === 'STUDENT' ? stuDashUrl : facDashUrl) : loginUrl;
      });
    }
  });

  if (path.includes('opening_animation')) {
    document.body.style.height = '100vh';
    document.body.style.overflow = 'hidden';
    setTimeout(() => {
      const u = window.SM?.getUser(), t = window.SM?.getToken();
      location.replace((t && u) ? (u.role === 'STUDENT' ? stuDashUrl : facDashUrl) : loginUrl);
    }, 1350);
    return;
  }

  if (path.includes('unified_web_login') || path.includes('unified_mobile_login')) {
    if (!isMobile) {
      document.body.style.height = '100vh';
      document.body.style.overflow = 'hidden';
    }
    const fBtn = document.getElementById('m-forgot-btn');
    if (isMobile) {
      const mHdr = document.querySelector('header');
      if (mHdr) {
        mHdr.style.height = 'auto';
        mHdr.style.minHeight = '70px';
        mHdr.style.padding = '14px 16px';
        mHdr.querySelectorAll('img, a.rounded-full').forEach((el) => {
          el.style.width = '40px';
          el.style.height = '40px';
        });
        mHdr.querySelectorAll('p').forEach((p) => {
          p.style.margin = '0';
          p.style.lineHeight = '1.25';
        });
      }
    }

    if (fBtn) {
      const nb = fBtn.cloneNode(true);
      fBtn.replaceWith(nb);
      document.getElementById('m-forgot-box')?.setAttribute('hidden', '');
      nb.onclick = () => {
        let root = document.getElementById('sm-forgot-modal');
        if (!root) { root = document.createElement('div'); root.id = 'sm-forgot-modal'; document.body.appendChild(root); }
        root.innerHTML = `<div class="fixed inset-0 z-50 bg-sidebar/60 flex items-center justify-center p-4"><div class="bg-surface border border-border rounded-xl max-w-sm w-full shadow-xl p-5 flex flex-col gap-3"><div class="flex items-center justify-between border-b border-border pb-2.5"><h2 class="font-headline text-title-md text-on-surface">Forgot Password</h2><button type="button" id="sm-fg-close" class="p-1 rounded hover:bg-surface-subtle text-on-surface-variant" aria-label="Close"><i data-lucide="x" class="w-5 h-5"></i></button></div><div class="p-3 rounded-lg bg-primary-surface text-on-primary-surface flex items-start gap-2.5"><i data-lucide="info" class="w-4 h-4 shrink-0 mt-0.5"></i><p class="font-body text-body-sm">Contact your <strong>CSE – Data Science</strong> faculty coordinator or system administrator to reset your password.</p></div><button type="button" id="sm-fg-ok" class="w-full py-2 rounded-lg bg-primary text-on-primary font-label text-label-md">OK, Got It</button></div></div>`;
        window.lucide?.createIcons();
        const close = () => { root.innerHTML = ''; };
        document.getElementById('sm-fg-close').onclick = close;
        document.getElementById('sm-fg-ok').onclick = close;
      };
    }
    const existingToken = window.SM?.getToken(), existingUser = window.SM?.getUser();
    if (existingToken && existingUser) {
      location.replace(existingUser.role === 'STUDENT' ? stuDashUrl : facDashUrl);
      return;
    }
    const form = document.querySelector('form');
    if (!form) return;
    const emailInp = form.querySelector('input[type="email"], input[type="text"]');
    const pwInp = form.querySelector('input[type="password"]');
    const rememberLabel = form.querySelector('input[type="checkbox"]')?.closest('label');
    if (rememberLabel) rememberLabel.remove();
    if (emailInp) { emailInp.type = 'text'; emailInp.required = true; }
    if (pwInp) pwInp.required = true;

    const signLink = form.querySelector('a[href]');
    const submitBtn = document.createElement('button');
    submitBtn.type = 'submit';
    submitBtn.className = signLink ? signLink.className : 'w-full py-2.5 px-4 rounded bg-primary text-on-primary';
    submitBtn.innerHTML = signLink ? signLink.innerHTML : '<span>Sign In</span>';
    if (signLink) signLink.replaceWith(submitBtn);

    const errBox = document.createElement('div');
    errBox.hidden = true;
    errBox.className = 'p-3 rounded bg-danger-surface text-on-danger-surface font-body text-body-sm';
    submitBtn.before(errBox);

    form.onsubmit = async (e) => {
      e.preventDefault();
      errBox.hidden = true;
      await withButtonLoading(submitBtn, async () => {
        try {
          const data = await request('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ userId: (emailInp?.value || '').trim(), password: pwInp?.value || '' })
          });
          window.SM.setSession(data.token, data.user, true);
          location.href = data.user.role === 'STUDENT' ? stuDashUrl : facDashUrl;
        } catch (err) {
          errBox.textContent = err.message || 'Invalid email/roll number or password.';
          errBox.hidden = false;
        }
      }, 'Signing in...');
    };
    return;
  }

  const user = window.SM?.getUser(), token = window.SM?.getToken();
  if (!token || !user) { location.replace(loginUrl); return; }

  const YEARS = ['Second Year', 'Third Year', 'Final Year'];
  const SEMS = { 'Second Year': [3, 4], 'Third Year': [5, 6], 'Final Year': [7, 8] };
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  const syncSemSelect = (yearVal, semSel, includeAll = false) => {
    if (!semSel) return;
    const ny = normYear(yearVal);
    const list = SEMS[ny] || [3, 4, 5, 6, 7, 8];
    semSel.innerHTML = (includeAll ? '<option value="all">All Semesters</option>' : '') +
      list.map(n => `<option value="${n}">Semester ${n}</option>`).join('');
    semSel.value = (ny !== 'All Years') ? String(list[0]) : (includeAll ? 'all' : String(list[0]));
  };
  const normYear = (v) => (v === '2' || v === 'second' || v === 'Second Year') ? 'Second Year' : (v === '3' || v === 'third' || v === 'Third Year') ? 'Third Year' : (v === '4' || v === 'final' || v === 'Final Year') ? 'Final Year' : 'All Years';
  const downloadBlob = (blob, name) => { const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 2000); };
  const csvCell = (c) => { let s = String(c ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
  const downloadCsv = (rows, name) => downloadBlob(new Blob([rows.map(r => r.map(csvCell).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' }), name);
  const DATA_PAGES = [
    'faculty_dashboard', 'faculty_mobile_dashboard',
    'student_management', 'faculty_mobile_students',
    'academic_years_subjects', 'academic_progression',
    'attendance_management', 'faculty_mobile_attendance',
    'marks_management', 'faculty_mobile_marks',
    'reports_analytics',
    'student_dashboard', 'student_mobile_dashboard',
    'my_attendance', 'student_mobile_attendance',
    'my_marks', 'student_mobile_marks',
    'my_profile', 'student_mobile_profile'
  ];

  const showPageSkeleton = () => {
    const main = document.querySelector('main');
    if (!main || document.getElementById('sm-page-skeleton')) return;
    [...main.children].forEach((ch) => {
      if (ch.id !== 'sm-page-skeleton') ch.dataset.smPreSkelDisplay = ch.style.display || '';
      if (ch.id !== 'sm-page-skeleton') ch.style.display = 'none';
    });
    const skel = document.createElement('div');
    skel.id = 'sm-page-skeleton';
    skel.className = 'flex flex-col gap-gutter-lg w-full';
    skel.setAttribute('aria-busy', 'true');
    skel.innerHTML = `
      <div class="flex items-center justify-center gap-2.5 py-2">
        <div class="w-5 h-5 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
        <span class="font-label text-label-sm text-on-surface-variant">Loading your portal…</span>
      </div>
      <div class="bg-surface border border-border rounded-lg p-gutter-lg flex flex-col gap-3">
        <div class="sm-skel-pulse h-6 w-56"></div>
        <div class="sm-skel-pulse h-4 w-80"></div>
      </div>
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        ${Array(4).fill('<div class="bg-surface border border-border rounded-lg p-gutter-lg flex flex-col gap-3"><div class="sm-skel-pulse h-4 w-24"></div><div class="sm-skel-pulse h-7 w-20"></div></div>').join('')}
      </div>
      <div class="bg-surface border border-border rounded-lg p-gutter-lg flex flex-col gap-3">
        <div class="sm-skel-pulse h-5 w-44"></div>
        <div class="sm-skel-pulse h-10 w-full"></div>
        <div class="sm-skel-pulse h-10 w-full"></div>
        <div class="sm-skel-pulse h-10 w-full"></div>
      </div>`;
    main.prepend(skel);
  };

  const hidePageSkeleton = () => {
    const skel = document.getElementById('sm-page-skeleton');
    const main = document.querySelector('main');
    if (skel) skel.remove();
    if (main) {
      [...main.children].forEach((ch) => {
        if ('smPreSkelDisplay' in ch.dataset) {
          ch.style.display = ch.dataset.smPreSkelDisplay;
          delete ch.dataset.smPreSkelDisplay;
        }
      });
    }
  };

  if (DATA_PAGES.some((p) => path.includes(p))) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', showPageSkeleton);
    else showPageSkeleton();
    setTimeout(hidePageSkeleton, 4000);
  }

  const openModal = (title, bodyHtml) => {
    let root = document.getElementById('sm-dyn-modal');
    if (!root) { root = document.createElement('div'); root.id = 'sm-dyn-modal'; document.body.appendChild(root); }
    root.innerHTML = `<div class="fixed inset-0 z-50 bg-sidebar/60 flex items-center justify-center p-4"><div class="bg-surface border border-border rounded-xl max-w-2xl w-full shadow-xl" style="max-height:85vh;display:flex;flex-direction:column;overflow:hidden;"><div class="flex items-center justify-between border-b border-border" style="padding:16px 20px;flex-shrink:0;background:#FFFFFF;"><h2 class="font-headline text-title-md text-on-surface" style="margin:0;">${esc(title)}</h2><button type="button" id="sm-m-close" class="p-1 rounded hover:bg-surface-subtle"><i data-lucide="x" class="w-5 h-5"></i></button></div><div style="flex:1;overflow-y:auto;padding:16px 20px;display:flex;flex-direction:column;gap:12px;">${bodyHtml}</div></div></div>`;
    window.lucide?.createIcons();
    document.getElementById('sm-m-close').onclick = () => { root.innerHTML = ''; };
    return root;
  };
  const detachClone = (el) => { if (!el || !el.parentNode) return el; const c = el.cloneNode(true); el.parentNode.replaceChild(c, el); return c; };

  const run = () => {
    window.lucide?.createIcons();

    if (isMobile) {
      const mHdr = document.querySelector('header');
      if (mHdr) {
        mHdr.style.height = 'auto';
        mHdr.style.minHeight = '70px';
        mHdr.style.padding = '14px 16px';
        mHdr.querySelectorAll('img, a.rounded-full').forEach((el) => {
          el.style.width = '40px';
          el.style.height = '40px';
        });
        mHdr.querySelectorAll('p').forEach((p) => {
          p.style.margin = '0';
          p.style.lineHeight = '1.25';
        });
      }
      const mNav = document.querySelector('nav');
      const mMain = document.querySelector('main');
      if (mNav) {
        mNav.style.position = 'fixed';
        mNav.style.bottom = '0';
        mNav.style.left = '0';
        mNav.style.right = '0';
        mNav.style.zIndex = '30';
        const syncNavActive = () => {
          mNav.querySelectorAll('a[href]').forEach((a) => {
            const href = a.getAttribute('href') || '';
            const folder = href.split('/').filter(Boolean).slice(-2, -1)[0] || '';
            const isAct = folder && path.includes('/' + folder + '/');
            if (isAct) {
              a.classList.add('bg-primary-surface', 'text-primary');
              a.classList.remove('text-on-surface-variant');
              a.setAttribute('aria-current', 'page');
            } else {
              a.classList.remove('bg-primary-surface', 'text-primary');
              a.classList.add('text-on-surface-variant');
              a.removeAttribute('aria-current');
            }
          });
        };
        const navigateTab = async (rawHref, push = true) => {
          if (!rawHref || rawHref.startsWith('#') || rawHref.includes('login')) {
            location.href = rawHref;
            return;
          }
          try {
            const targetUrl = new URL(rawHref, location.href);
            if (targetUrl.pathname === location.pathname && push) return;
            const res = await fetch(targetUrl.href, { cache: 'no-store' });
            if (!res.ok) throw new Error('fetch failed');
            const html = await res.text();
            const doc = new DOMParser().parseFromString(html, 'text/html');
            const nextMain = doc.querySelector('main');
            const curMain = document.querySelector('main');
            if (!nextMain || !curMain) { location.href = targetUrl.href; return; }
            if (push) history.pushState({ smTab: true }, '', targetUrl.href);
            path = targetUrl.pathname;
            document.title = doc.title || document.title;
            // Rewrite links inside swapped <main>
            nextMain.querySelectorAll('a[href]').forEach((a) => {
              const r = a.getAttribute('href') || '';
              const clean = r.replace(/^\.\.\//, '').split('#')[0];
              if (ROUTE_MAP[clean]) a.setAttribute('href', '../' + ROUTE_MAP[clean]);
            });
            curMain.style.opacity = '0.45';
            curMain.innerHTML = nextMain.innerHTML;
            curMain.className = nextMain.className;
            curMain.style.paddingBottom = '88px';
            curMain.style.transition = 'opacity 0.16s ease';
            window.scrollTo(0, 0);
            syncNavActive();
            window.lucide?.createIcons();
            requestAnimationFrame(() => { curMain.style.opacity = '1'; });
            run();
          } catch {
            location.href = rawHref;
          }
        };
        mNav.querySelectorAll('a[href]').forEach((a) => {
          if (a.dataset.smSpaBound) return;
          a.dataset.smSpaBound = '1';
          a.addEventListener('click', (e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault();
            navigateTab(a.getAttribute('href'), true);
          });
        });
        if (!window.__smPopBound) {
          window.__smPopBound = true;
          window.addEventListener('popstate', () => navigateTab(location.href, false));
        }
        syncNavActive();
      }
      if (mMain) {
        mMain.style.paddingBottom = '88px';
        if (!path.includes('login')) {
          mMain.querySelectorAll('h1').forEach((h) => {
            h.style.fontSize = '28px';
            h.style.fontWeight = '500';
            h.style.letterSpacing = '-0.02em';
            h.style.lineHeight = '1.15';
          });
        }
      }
    }

    const collapseBtn = document.querySelector('button[aria-label="Collapse sidebar"]');
    const aside = document.querySelector('aside');
    if (collapseBtn && aside) collapseBtn.onclick = () => aside.classList.toggle('hidden');

    document.querySelectorAll('button, a').forEach((el) => {
      const txt = (el.textContent || '').trim().toLowerCase();
      if (txt === 'logout' || txt === 'sign out' || el.getAttribute('aria-label') === 'Logout') {
        el.onclick = (e) => { e.preventDefault(); window.SM.logout(); };
      }
    });

    // Update top bar date to user's local date (Month Day, Year)
    const localDateStr = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    document.querySelectorAll('.sm-local-date').forEach((el) => { el.textContent = localDateStr; });
    document.querySelectorAll('header span').forEach((el) => {
      if (/^(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},\s+\d{4}$/.test(el.textContent.trim())) {
        el.textContent = localDateStr;
      }
    });

    // Notifications disabled for Student view; remove any leftover bell icons in header
    document.querySelectorAll('header a[aria-label*="Notification" i], header button[aria-label*="Notification" i]').forEach((b) => b.remove());

    document.querySelectorAll('button[aria-label*="Notification" i]').forEach((b) => {
      const nb = detachClone(b);
      nb.onclick = async (e) => {
        e.stopPropagation();
        let pop = document.getElementById('sm-notif-popover');
        if (pop) { pop.remove(); return; }
        const rect = nb.getBoundingClientRect();
        pop = document.createElement('div');
        pop.id = 'sm-notif-popover';
        pop.style.cssText = `position:fixed;top:${Math.round(rect.bottom + 8)}px;right:${Math.max(12, Math.round(window.innerWidth - rect.right))}px;z-index:60;width:min(340px,calc(100vw - 24px))`;
        pop.className = 'bg-surface border border-border rounded-xl shadow-xl p-4 flex flex-col gap-3';
        pop.innerHTML = `<div class="flex items-center justify-between border-b border-border pb-2"><span class="font-title text-title-sm text-on-surface">Notifications</span><div class="flex items-center gap-3"><button type="button" id="sm-notif-clear" class="text-label-sm text-primary hover:underline">Clear</button><button type="button" id="sm-notif-close" class="text-label-sm text-on-surface-variant hover:text-on-surface">Close</button></div></div><div id="sm-notif-list" class="space-y-2 text-body-sm text-on-surface-variant">Loading alerts…</div>`;
        document.body.appendChild(pop);
        document.getElementById('sm-notif-close').onclick = () => pop.remove();
        document.getElementById('sm-notif-clear').onclick = () => {
          const merged = [...new Set([...getCleared(), ...liveNotifs.map(x => x.id)])];
          setCleared(merged);
          liveNotifs = [];
          document.querySelectorAll('button[aria-label*="Notification" i] span').forEach((badge) => { badge.textContent = '0'; badge.hidden = true; });
          const listEl = document.getElementById('sm-notif-list');
          if (listEl) listEl.innerHTML = '<p class="text-on-surface-variant">All notifications cleared.</p>';
        };
        const closeOutside = (ev) => { if (!pop.contains(ev.target) && ev.target !== nb) { pop.remove(); document.removeEventListener('click', closeOutside); } };
        setTimeout(() => document.addEventListener('click', closeOutside), 0);
        await fetchLiveNotifs();
      };
    });

    document.querySelectorAll('form').forEach((form) => {
      const pws = form.querySelectorAll('input[type="password"]');
      if (pws.length >= 3) {
        form.onsubmit = async (e) => {
          e.preventDefault();
          await withButtonLoading(form.querySelector('button[type="submit"]'), async () => {
            try {
              await request('/api/auth/change-password', { method: 'POST', body: JSON.stringify({ currentPassword: pws[0].value, newPassword: pws[1].value, confirmPassword: pws[2].value }) });
              toast('Password updated successfully.'); form.reset();
            } catch (err) { toast(err.message || 'Could not update password.', true); }
          }, 'Saving...');
        };
      }
    });

    // ==================== FACULTY DASHBOARD ====================
    if (path.includes('faculty_dashboard') || path.includes('faculty_mobile_dashboard')) {
      (async () => {
        try {
          const [dash, students] = await Promise.all([request('/api/faculty/dashboard'), request('/api/faculty/students')]);
          const byY = dash.studentsByYear || {};
          const setCard = (label, val) => {
            document.querySelectorAll('h2, span, p').forEach((el) => {
              if (el.textContent.trim() === label) {
                const card = el.closest('article, div.bg-surface');
                const num = card?.querySelector('p.text-headline-lg, p.text-headline-md-mobile, span.text-headline-md-mobile');
                if (num) num.textContent = val;
              }
            });
          };
          setCard('Total Students', dash.totalStudents ?? students.length);
          setCard('Second Year Students', byY['Second Year'] ?? students.filter(s => s.academicYear === 'Second Year').length);
          setCard('Third Year Students', byY['Third Year'] ?? students.filter(s => s.academicYear === 'Third Year').length);
          setCard('Final Year Students', byY['Final Year'] ?? students.filter(s => s.academicYear === 'Final Year').length);
          setCard('Avg Attendance', (dash.averageAttendance ?? 0) + '%');
          const withAttAll = students.filter(s => Number(s.overallAttendancePercentage || 0) > 0);
          const eligTotal = withAttAll.filter(s => Number(s.overallAttendancePercentage || 0) >= 75).length;
          const riskTotal = withAttAll.length - eligTotal;
          setCard('Eligible (≥75%)', eligTotal);
          setCard('At-Risk (<75%)', riskTotal);
          const dayTotal = students.filter(s => (s.residenceType || '').toLowerCase().includes('day')).length;
          const hostelTotal = students.filter(s => (s.residenceType || '').toLowerCase().includes('host')).length;
          const unassignedRes = Math.max(0, students.length - dayTotal - hostelTotal);
          setCard('Day / Hostel', `${dayTotal} / ${hostelTotal}`);
          if (unassignedRes > 0) {
            document.querySelectorAll('span').forEach(sp => {
              if (sp.textContent.trim() === 'Day / Hostel') {
                const sub = sp.parentElement?.querySelector('span.text-body-sm');
                if (sub) sub.textContent = `Day • Hostel (${unassignedRes} unset)`;
              }
            });
          }
          const facDateEl = document.getElementById('fac-mob-date');
          if (facDateEl) facDateEl.textContent = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

          // Mobile Faculty Dashboard: Students by Academic Year counts & bar widths
          const yCounts = {
            'Second Year': Number(byY['Second Year'] ?? students.filter(s => s.academicYear === 'Second Year').length),
            'Third Year': Number(byY['Third Year'] ?? students.filter(s => s.academicYear === 'Third Year').length),
            'Final Year': Number(byY['Final Year'] ?? students.filter(s => s.academicYear === 'Final Year').length)
          };
          const maxYC = Math.max(yCounts['Second Year'], yCounts['Third Year'], yCounts['Final Year'], 1);
          document.querySelectorAll('span').forEach((sp) => {
            const t = sp.textContent.trim();
            const yrKey = t.startsWith('Second Year') ? 'Second Year' : t.startsWith('Third Year') ? 'Third Year' : t.startsWith('Final Year') ? 'Final Year' : null;
            if (!yrKey || !sp.nextElementSibling) return;
            const cnt = yCounts[yrKey];
            sp.nextElementSibling.textContent = `${cnt} student${cnt === 1 ? '' : 's'}`;
            const barWrap = sp.parentElement?.nextElementSibling;
            const barFill = barWrap?.querySelector('div');
            if (barFill) barFill.style.width = `${cnt ? Math.round((cnt / maxYC) * 100) : 0}%`;
          });

          const avgFor = (yr) => {
            const list = students.filter(s => s.academicYear === yr);
            return list.length ? (list.reduce((a, s) => a + Number(s.overallAttendancePercentage || 0), 0) / list.length).toFixed(1) : '0.0';
          };
          [['second', 'Second Year'], ['third', 'Third Year'], ['final', 'Final Year']].forEach(([key, yrName]) => {
            const row = document.querySelector(`[data-year-row="${key}"]`);
            if (!row) return;
            const v = avgFor(yrName);
            const lbl = row.querySelector('span.tabular-nums'); if (lbl) lbl.textContent = v + '%';
            const bar = row.querySelector('div.rounded-full > div'); if (bar) bar.style.width = v + '%';
          });

          const updateOverview = (yrKey = 'all') => {
            const list = yrKey === 'all' ? students : students.filter(s => s.academicYear === normYear(yrKey));
            const withAtt = list.filter(s => Number(s.overallAttendancePercentage || 0) > 0);
            const avg = withAtt.length ? (withAtt.reduce((a, s) => a + Number(s.overallAttendancePercentage || 0), 0) / withAtt.length).toFixed(1) : '0.0';
            const elig = withAtt.filter(s => Number(s.overallAttendancePercentage || 0) >= 75).length;
            const risk = withAtt.length - elig;
            const badge = document.getElementById('overview-avg-badge'); if (badge) badge.textContent = `${avg}% Avg`;
            const ec = document.getElementById('overview-eligible-count'); if (ec) ec.textContent = elig;
            const ep = document.getElementById('overview-eligible-pct'); if (ep) ep.textContent = `${list.length ? ((elig / list.length) * 100).toFixed(1) : '0.0'}% of students`;
            const rc = document.getElementById('overview-risk-count'); if (rc) rc.textContent = risk;
            const rp = document.getElementById('overview-risk-pct'); if (rp) rp.textContent = `${list.length ? ((risk / list.length) * 100).toFixed(1) : '0.0'}% of students`;
          };
          updateOverview('all');

          document.querySelectorAll('.year-filter-btn').forEach((b) => {
            const nb = detachClone(b);
            nb.onclick = () => {
              document.querySelectorAll('.year-filter-btn').forEach(x => { x.classList.remove('bg-surface', 'text-primary', 'shadow-sm'); x.setAttribute('aria-pressed', 'false'); });
              nb.classList.add('bg-surface', 'text-primary', 'shadow-sm'); nb.setAttribute('aria-pressed', 'true');
              updateOverview(nb.dataset.yearFilter || 'all');
            };
          });

          // Monthly Attendance Trend from live DB
          const loadTrend = async (yrKey = 'all') => {
            try {
              const yrParam = yrKey === 'all' ? 'All Years' : normYear(yrKey);
              const trend = await request(`/api/faculty/attendance/trend?academicYear=${encodeURIComponent(yrParam)}`);
              const vals = document.querySelectorAll('.trend-val');
              const bars = document.querySelectorAll('.trend-bar');
              const lblRow = document.querySelector('.trend-bar')?.closest('.relative')?.querySelector('.grid.text-center');
              const lbls = lblRow ? lblRow.querySelectorAll('span') : [];
              for (let i = 0; i < bars.length; i++) {
                const pt = trend[i];
                const v = pt ? Number(pt.averagePercentage || 0) : 0;
                if (vals[i]) vals[i].textContent = v.toFixed(1) + '%';
                if (bars[i]) {
                  bars[i].style.height = Math.max(4, v) + '%';
                  bars[i].className = `trend-bar w-12 rounded-t transition-all duration-300 ${v >= 75 ? 'bg-success' : 'bg-primary'}`;
                }
                if (lbls[i]) lbls[i].textContent = pt ? pt.monthName : '—';
              }
            } catch {}
          };
          await loadTrend('all');
          document.querySelectorAll('.trend-filter-btn').forEach((b) => {
            const nb = detachClone(b);
            nb.onclick = () => {
              document.querySelectorAll('.trend-filter-btn').forEach(x => { x.classList.remove('bg-surface', 'text-primary', 'shadow-sm'); x.setAttribute('aria-pressed', 'false'); });
              nb.classList.add('bg-surface', 'text-primary', 'shadow-sm'); nb.setAttribute('aria-pressed', 'true');
              loadTrend(nb.dataset.trendFilter || 'all');
            };
          });

          const qaMap = {
            '#add-student': '../student_management/code.html?action=add',
            '#bulk-upload': '../bulk_student_upload/code.html',
            '#upload-attendance': '../attendance_management/code.html?action=upload',
            '#upload-marks': '../marks_management/code.html?action=upload',
            '#manage-subjects': '../academic_years_subjects/code.html',
            '#generate-reports': '../reports_analytics/code.html'
          };
          document.querySelectorAll('a[href^="#"]').forEach((a) => { if (qaMap[a.getAttribute('href')]) a.setAttribute('href', qaMap[a.getAttribute('href')]); });
        } catch (err) { toast(err.message || 'Dashboard load failed', true); }
        finally { hidePageSkeleton(); }
      })();
    }

    // ==================== STUDENT MANAGEMENT ====================
    if (path.includes('student_management') || path.includes('faculty_mobile_students')) {
      (async () => {
        let students = [];
        const tbody = document.getElementById('student-table-body');
        const searchInp = detachClone(document.querySelector('input[type="search"], input[placeholder*="Search" i]'));
        const yearSel = detachClone(document.getElementById('filter-year'));
        const semSel = detachClone(document.getElementById('mob-stu-sem') || document.getElementById('filter-semester'));
        const countLbl = document.getElementById('student-count-label');

        const openEditModal = (s = {}) => {
          const isEdit = Boolean(s.rollNumber);
          const initY = s.academicYear || 'Second Year';
          const modal = openModal(isEdit ? `Edit Student — ${s.rollNumber}` : 'Add New Student', `
            ${isEdit ? `<div class="flex items-center gap-3 p-3 rounded-lg bg-surface-subtle border border-border"><div id="dynStuPhoto" class="w-12 h-12 rounded-full bg-primary-surface text-on-primary-surface flex items-center justify-center font-title text-title-sm overflow-hidden">${initials(s.fullName)}</div><div class="flex-1"><p class="font-title text-title-sm">${esc(s.fullName)}</p><p class="text-body-sm text-on-surface-variant">${esc(s.rollNumber)}</p></div><input id="dynStuPhotoInp" type="file" accept="image/*" hidden><button type="button" id="dynStuPhotoBtn" class="px-3 py-1.5 rounded border border-border bg-surface text-label-sm">Upload Photo</button></div>` : ''}
            <form id="dynStuForm" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label class="flex flex-col gap-1"><span class="text-label-sm">Roll Number</span><input name="rollNumber" required value="${esc(s.rollNumber || '')}" ${isEdit ? 'readonly' : ''} class="px-3 py-2 rounded border border-border"></label>
              <label class="flex flex-col gap-1"><span class="text-label-sm">Admission Number</span><input name="admissionNumber" required value="${esc(s.admissionNumber || s.rollNumber || '')}" class="px-3 py-2 rounded border border-border"></label>
              <label class="flex flex-col gap-1 sm:col-span-2"><span class="text-label-sm">Student Name</span><input name="fullName" required value="${esc(s.fullName || '')}" class="px-3 py-2 rounded border border-border"></label>
              <label class="flex flex-col gap-1"><span class="text-label-sm">Email</span><input name="email" type="email" value="${esc(s.email || '')}" class="px-3 py-2 rounded border border-border"></label>
              <label class="flex flex-col gap-1"><span class="text-label-sm">Mobile</span><input name="mobile" value="${esc(s.mobile || '')}" class="px-3 py-2 rounded border border-border"></label>
              <label class="flex flex-col gap-1"><span class="text-label-sm">Date of Birth</span><input name="dateOfBirth" placeholder="e.g. 14 Aug 2005" value="${esc(s.dateOfBirth || '')}" class="px-3 py-2 rounded border border-border"></label>
              <label class="flex flex-col gap-1"><span class="text-label-sm">Blood Group</span><input name="bloodGroup" placeholder="e.g. O+" value="${esc(s.bloodGroup || '')}" class="px-3 py-2 rounded border border-border"></label>
              <label class="flex flex-col gap-1"><span class="text-label-sm">Father Name</span><input name="fatherName" value="${esc(s.fatherName || '')}" class="px-3 py-2 rounded border border-border"></label>
              <label class="flex flex-col gap-1"><span class="text-label-sm">Father Mobile</span><input name="fatherMobile" value="${esc(s.fatherMobile || '')}" class="px-3 py-2 rounded border border-border"></label>
              <label class="flex flex-col gap-1"><span class="text-label-sm">Mother Name</span><input name="motherName" value="${esc(s.motherName || '')}" class="px-3 py-2 rounded border border-border"></label>
              <label class="flex flex-col gap-1"><span class="text-label-sm">Mother Mobile</span><input name="motherMobile" value="${esc(s.motherMobile || '')}" class="px-3 py-2 rounded border border-border"></label>
              <label class="flex flex-col gap-1"><span class="text-label-sm">Academic Year</span><select id="dynStuYr" name="academicYear" class="px-3 py-2 rounded border border-border">${YEARS.map(y => `<option ${initY === y ? 'selected' : ''}>${y}</option>`).join('')}</select></label>
              <label class="flex flex-col gap-1"><span class="text-label-sm">Semester</span><select id="dynStuSem" name="semester" class="px-3 py-2 rounded border border-border">${SEMS[initY].map(n => `<option value="${n}" ${Number(s.semester || SEMS[initY][0]) === n ? 'selected' : ''}>Semester ${n}</option>`).join('')}</select></label>
              <label class="flex flex-col gap-1"><span class="text-label-sm">Admission Quota</span><select name="admissionCategory" class="px-3 py-2 rounded border border-border"><option value="">— Select Quota —</option><option value="Convener" ${s.admissionCategory === 'Convener' ? 'selected' : ''}>Convener</option><option value="Management" ${s.admissionCategory === 'Management' ? 'selected' : ''}>Management</option></select></label>
              <label class="flex flex-col gap-1"><span class="text-label-sm">Residence Type</span><select name="residenceType" class="px-3 py-2 rounded border border-border"><option value="">— Select Residence —</option><option value="Hosteller" ${s.residenceType === 'Hosteller' ? 'selected' : ''}>Hosteller</option><option value="Day Scholar" ${s.residenceType === 'Day Scholar' ? 'selected' : ''}>Day Scholar</option></select></label>
              <div class="sm:col-span-2 flex justify-end pt-2"><button type="submit" class="px-4 py-2 rounded bg-primary text-on-primary font-label text-label-md">Save Student</button></div>
            </form>`);
          document.getElementById('dynStuYr').onchange = (e) => syncSemSelect(e.target.value, document.getElementById('dynStuSem'), false);
          if (isEdit) {
            if (s.hasPhoto && s.photoUrl) loadProtectedPhoto(s.photoUrl, document.getElementById('dynStuPhoto'), initials(s.fullName));
            const pBtn = document.getElementById('dynStuPhotoBtn'), pInp = document.getElementById('dynStuPhotoInp');
            pBtn.onclick = () => pInp.click();
            pInp.onchange = async () => {
              if (!pInp.files[0]) return;
              const fd = new FormData(); fd.append('file', pInp.files[0]);
              await withButtonLoading(pBtn, async () => {
                try {
                  const u = await request(`/api/faculty/students/${encodeURIComponent(s.rollNumber)}/photo`, { method: 'POST', body: fd });
                  if (u.hasPhoto && u.photoUrl) loadProtectedPhoto(u.photoUrl, document.getElementById('dynStuPhoto'), initials(u.fullName));
                  toast('Student photo updated.'); await refresh();
                } catch (err) { toast(err.message, true); }
              }, 'Uploading...');
            };
          }
          document.getElementById('dynStuForm').onsubmit = async (e) => {
            e.preventDefault();
            const f = Object.fromEntries(new FormData(e.target).entries()); f.semester = Number(f.semester);
            await withButtonLoading(e.target.querySelector('button[type="submit"]'), async () => {
              try { await request('/api/faculty/students', { method: 'POST', body: JSON.stringify(f) }); modal.innerHTML = ''; toast('Student saved.'); await refresh(); } catch (err) { toast(err.message, true); }
            }, 'Saving...');
          };
        };

        const quotaSel = document.getElementById('filter-quota');
        const resSel = document.getElementById('filter-residence');
        let mobChipYear = 'All Years';
        const getFiltered = () => {
          const q = (searchInp?.value || '').trim().toLowerCase();
          const yf = path.includes('faculty_mobile_students') ? mobChipYear : normYear(yearSel?.value);
          const sf = semSel?.value || 'all';
          const qf = quotaSel?.value || '';
          const rf = resSel?.value || '';
          return students.filter(s => {
            const yOk = yf === 'All Years' || s.academicYear === yf;
            const sOk = !sf || sf === 'all' || Number(s.semester) === Number(sf);
            const qtOk = !qf || (s.admissionCategory || '').toLowerCase() === qf.toLowerCase();
            const rsOk = !rf || (s.residenceType || '').toLowerCase() === rf.toLowerCase();
            const qOk = !q || `${s.rollNumber} ${s.fullName} ${s.email || ''}`.toLowerCase().includes(q);
            return yOk && sOk && qtOk && rsOk && qOk;
          });
        };

        const renderRows = () => {
          const filtered = getFiltered();
          if (countLbl) countLbl.textContent = `Showing ${filtered.length} of ${students.length} students`;
          const mobList = document.getElementById('mob-stu-list');
          if (mobList) {
            const subP = document.querySelector('main p.text-body-sm');
            if (subP && subP.textContent.includes('enrolled')) subP.textContent = `${students.length} enrolled in CSE – Data Science • Tap a student to view details`;
            mobList.innerHTML = filtered.length ? filtered.map(s => {
              return `<article data-stu-edit="${esc(s.rollNumber)}" class="bg-surface border border-border rounded-xl p-4 flex items-center justify-between gap-3 cursor-pointer hover:border-primary"><div class="flex items-center gap-3 min-w-0"><div class="w-10 h-10 rounded-full bg-primary-surface text-on-primary-surface font-label text-label-sm flex items-center justify-center shrink-0">${initials(s.fullName)}</div><div class="min-w-0"><h2 class="font-title text-title-sm text-on-surface">${esc(s.fullName)}</h2><p class="font-body text-body-sm text-on-surface-variant tabular-nums">${esc(s.rollNumber)} • ${esc(s.academicYear)} (Sem ${s.semester})</p></div></div></article>`;
            }).join('') : '<div class="bg-surface border border-border rounded-xl p-6 text-center text-body-sm text-on-surface-variant">No students found.</div>';
            mobList.querySelectorAll('[data-stu-edit]').forEach(card => card.onclick = () => {
              const s = students.find(x => x.rollNumber === card.dataset.stuEdit); if (s) openEditModal(s);
            });
          }
          if (!tbody) return;
          tbody.innerHTML = filtered.length ? filtered.map((s, i) => `
            <tr class="student-row hover:bg-surface-subtle transition-colors">
              <td class="px-4 py-3 tabular-nums text-body-md text-on-surface-variant">${i + 1}</td>
              <td class="px-4 py-3 tabular-nums text-body-md text-on-surface font-medium">${esc(s.rollNumber)}</td>
              <td class="px-4 py-3 text-body-md text-on-surface font-medium">${esc(s.fullName)}</td>
              <td class="px-4 py-3 text-body-sm text-on-surface-variant">${esc(s.email || '—')}</td>
              <td class="px-4 py-3 tabular-nums text-body-sm text-on-surface">${esc(s.mobile || '—')}</td>
              <td class="px-4 py-3 text-body-sm text-on-surface">${esc(s.academicYear)}</td>
              <td class="px-4 py-3 text-body-sm text-on-surface">Semester ${s.semester}</td>
              <td class="px-4 py-3"><span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-teal-surface text-on-teal-surface font-label text-label-sm">Password Set</span></td>
              <td class="px-4 py-3 text-right"><div class="inline-flex items-center gap-1">
                <button type="button" data-stu-edit="${esc(s.rollNumber)}" title="Edit / Photo" class="p-1.5 rounded text-on-surface-variant hover:text-primary hover:bg-background"><i data-lucide="pencil" class="w-4 h-4"></i></button>
                <button type="button" data-stu-pw="${esc(s.rollNumber)}" title="Reset Password" class="p-1.5 rounded text-on-surface-variant hover:text-warning hover:bg-background"><i data-lucide="key-round" class="w-4 h-4"></i></button>
              </div></td>
            </tr>`).join('') : '<tr><td colspan="9" class="px-4 py-8 text-center text-on-surface-variant">No students found.</td></tr>';
          window.lucide?.createIcons();
          tbody.querySelectorAll('[data-stu-edit]').forEach(b => b.onclick = () => { const s = students.find(x => x.rollNumber === b.dataset.stuEdit); if (s) openEditModal(s); });
          tbody.querySelectorAll('[data-stu-pw]').forEach(b => b.onclick = () => {
            const roll = b.dataset.stuPw;
            const m = openModal(`Reset Password — ${roll}`, `<form id="dynRstForm" class="flex flex-col gap-3"><input id="dynRst1" type="password" required minlength="8" placeholder="New password (min 8)" class="px-3 py-2 rounded border border-border"><input id="dynRst2" type="password" required minlength="8" placeholder="Confirm password" class="px-3 py-2 rounded border border-border"><button type="submit" class="py-2 rounded bg-primary text-on-primary font-label text-label-md">Reset Password</button></form>`);
            document.getElementById('dynRstForm').onsubmit = async (e) => {
              e.preventDefault();
              await withButtonLoading(e.target.querySelector('button'), async () => {
                try { await request(`/api/faculty/students/${encodeURIComponent(roll)}/reset-password`, { method: 'POST', body: JSON.stringify({ newPassword: document.getElementById('dynRst1').value, confirmPassword: document.getElementById('dynRst2').value }) }); m.innerHTML = ''; toast('Password reset.'); } catch (err) { toast(err.message, true); }
              }, 'Resetting...');
            };
          });
        };

        const refresh = async () => { students = await request('/api/faculty/students'); renderRows(); };
        try { await refresh(); } finally { hidePageSkeleton(); }
        if (yearSel && semSel) {
          syncSemSelect(normYear(yearSel.value), semSel, true);
          yearSel.onchange = () => { syncSemSelect(normYear(yearSel.value), semSel, true); renderRows(); };
          semSel.onchange = renderRows;
        }
        // Mobile filter chips on faculty_mobile_students
        if (path.includes('faculty_mobile_students')) {
          const chips = [...document.querySelectorAll('main button')].filter(b => /All Years|Second Year|Third Year|Final Year/.test(b.textContent));
          chips.forEach(c => {
            c.onclick = () => {
              const lbl = c.textContent.trim();
              chips.forEach(x => { x.className = 'px-3 py-1.5 rounded-full bg-surface border border-border text-on-surface-variant font-label text-label-sm shrink-0'; });
              c.className = 'px-3 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm shrink-0';
              mobChipYear = lbl.includes('All') ? 'All Years' : lbl;
              if (semSel) syncSemSelect(mobChipYear, semSel, true);
              renderRows();
            };
          });
        }
        if (semSel) semSel.onchange = renderRows;
        if (quotaSel) quotaSel.onchange = renderRows;
        if (resSel) resSel.onchange = renderRows;
        searchInp?.addEventListener('input', renderRows);
        document.querySelectorAll('button').forEach((b) => {
          const t = b.textContent.trim();
          if (/Add Student/i.test(t)) { const nb = detachClone(b); nb.removeAttribute('onclick'); nb.onclick = () => openEditModal(); }
          if (/Export Excel/i.test(t)) { const nb = detachClone(b); nb.onclick = () => downloadCsv([['Roll Number','Admission Number','Full Name','Email','Mobile','Academic Year','Semester'], ...students.map(s => [s.rollNumber, s.admissionNumber, s.fullName, s.email, s.mobile, s.academicYear, s.semester])], 'Students_Roster.csv'); }
        });
        if (location.search.includes('action=add')) openEditModal();
      })();
    }

    // ==================== BULK STUDENT UPLOAD ====================
    if (path.includes('bulk_student_upload')) {
      const fileInput = document.querySelector('input[type="file"]');
      const selects = document.querySelectorAll('select');
      const yrSel = selects[0], semSel = selects[1];
      if (yrSel && semSel) {
        syncSemSelect(yrSel.value, semSel, false);
        yrSel.onchange = () => syncSemSelect(yrSel.value, semSel, false);
      }
      const browseBtn = [...document.querySelectorAll('button')].find(b => /Browse Files/i.test(b.textContent));
      const confirmBtn = [...document.querySelectorAll('button')].find(b => /Confirm Upload/i.test(b.textContent));
      const sampleBtn = [...document.querySelectorAll('button')].find(b => /Sample Template/i.test(b.textContent));
      const dropLabel = fileInput?.closest('label, div');
      if (browseBtn && fileInput) browseBtn.onclick = () => fileInput.click();
      if (dropLabel && fileInput) {
        dropLabel.ondragover = (e) => { e.preventDefault(); dropLabel.classList.add('border-primary'); };
        dropLabel.ondragleave = () => dropLabel.classList.remove('border-primary');
        dropLabel.ondrop = (e) => { e.preventDefault(); dropLabel.classList.remove('border-primary'); if (e.dataTransfer.files.length) { fileInput.files = e.dataTransfer.files; toast(`Selected: ${e.dataTransfer.files[0].name}`); } };
        fileInput.onchange = () => { if (fileInput.files[0]) toast(`Selected: ${fileInput.files[0].name}`); };
      }
      if (sampleBtn) sampleBtn.onclick = () => downloadCsv([['Roll Number','Admission Number','Student Name','Email','Mobile','Father Mobile','Mother Mobile'],['24HR1A3201','24HR1A3201','Sample Student','sample@mtiet.org','9876543210','9876543211','9876543212']], 'Student_Bulk_Template.csv');
      if (fileInput && confirmBtn) {
        confirmBtn.onclick = async () => {
          const file = fileInput.files?.[0];
          if (!file) { toast('Please select an Excel file first.', true); return; }
          const fd = new FormData();
          fd.append('file', file);
          fd.append('academicYear', yrSel?.value || 'Second Year');
          fd.append('semester', semSel?.value || '3');
          await withButtonLoading(confirmBtn, async () => {
            try { const res = await request('/api/faculty/students/bulk-import', { method: 'POST', body: fd }); toast(`Uploaded: ${res.added} added, ${res.updated} updated.`); } catch (err) { toast(err.message, true); }
          }, 'Uploading...');
        };
      }
    }

    // ==================== SUBJECTS (ACADEMIC YEARS & SUBJECTS) ====================
    if (path.includes('academic_years_subjects')) {
      (async () => {
        try {
          let [subMap, students] = await Promise.all([request('/api/faculty/subjects'), request('/api/faculty/students')]);
          let selYear = 'Second Year', selSem = 3;
          const yrCards = document.querySelectorAll('main section.grid button');
          const semBtnsWrap = document.querySelector('main section:nth-of-type(2) .flex.items-center.gap-2');
          const tbody = document.getElementById('subjects-tbody');

          const drawSubjects = () => {
            yrCards.forEach((btn, idx) => {
              const yr = YEARS[idx];
              const cnt = students.filter(s => s.academicYear === yr).length;
              const sems = SEMS[yr];
              const badge = btn.querySelector('span.rounded-full'); if (badge) badge.textContent = `${cnt} Students`;
              const subTxt = btn.querySelector('p'); if (subTxt) subTxt.textContent = `Semester ${sems[0]} (${(subMap[`${yr}|${sems[0]}`] || []).length} subjects) • Semester ${sems[1]} (${(subMap[`${yr}|${sems[1]}`] || []).length} subjects)`;
              btn.className = `text-left bg-surface rounded-lg p-gutter-lg shadow-sm flex flex-col gap-2 ${yr === selYear ? 'border-2 border-primary' : 'border border-border hover:border-primary'}`;
              btn.onclick = () => { selYear = yr; selSem = SEMS[yr][0]; drawSubjects(); };
            });

            if (semBtnsWrap) {
              const sems = SEMS[selYear];
              semBtnsWrap.innerHTML = sems.map(n => `<button type="button" data-sem-pick="${n}" class="px-4 py-2 rounded font-label text-label-md ${n === selSem ? 'bg-primary text-on-primary' : 'border border-border text-on-surface hover:bg-surface-subtle'}">Semester ${n} (${(subMap[`${selYear}|${n}`] || []).length} Subjects)</button>`).join('');
              semBtnsWrap.querySelectorAll('[data-sem-pick]').forEach(b => b.onclick = () => { selSem = Number(b.dataset.semPick); drawSubjects(); });
            }

            const list = subMap[`${selYear}|${selSem}`] || [];
            if (tbody) {
              tbody.innerHTML = list.length ? list.map((name, i) => `
                <tr class="hover:bg-surface-subtle">
                  <td class="px-4 py-3 tabular-nums font-label text-label-md">${i + 1}</td>
                  <td class="px-4 py-3 text-body-md">${esc(name)}</td>
                  <td class="px-4 py-3"><span class="px-2.5 py-0.5 rounded-full ${/lab/i.test(name) ? 'bg-teal-surface text-on-teal-surface' : 'bg-primary-surface text-on-primary-surface'} font-label text-label-sm">${/lab/i.test(name) ? 'Practical' : 'Theory'}</span></td>
                  <td class="px-4 py-3 text-right"><button type="button" data-del-sub="${i}" class="p-1.5 rounded text-on-surface-variant hover:text-danger"><i data-lucide="trash-2" class="w-4 h-4"></i></button></td>
                </tr>`).join('') : '<tr><td colspan="4" class="px-4 py-8 text-center text-on-surface-variant">No subjects configured for this semester. Click Add Subject.</td></tr>';
              window.lucide?.createIcons();
              tbody.querySelectorAll('[data-del-sub]').forEach(b => b.onclick = async () => {
                const updated = list.filter((_, idx) => idx !== Number(b.dataset.delSub));
                await request('/api/faculty/subjects', { method: 'PUT', body: JSON.stringify({ academicYear: selYear, semester: selSem, subjects: updated }) });
                subMap = await request('/api/faculty/subjects'); drawSubjects(); toast('Subject removed.');
              });
            }
          };
          drawSubjects();

          const addBtn = [...document.querySelectorAll('button')].find(b => /Add Subject/i.test(b.textContent));
          if (addBtn) {
            addBtn.onclick = () => {
              const curList = subMap[`${selYear}|${selSem}`] || [];
              const m = openModal(`Edit Subjects — ${selYear} (Semester ${selSem})`, `
                <p class="text-body-sm text-on-surface-variant">Enter one subject name/code per line.</p>
                <textarea id="dynSubTxt" rows="7" class="w-full p-3 rounded border border-border font-mono text-body-sm">${esc(curList.join('\n'))}</textarea>
                <button id="dynSubSave" class="py-2 rounded bg-primary text-on-primary font-label text-label-md">Save Subjects</button>`);
              document.getElementById('dynSubSave').onclick = async (e) => {
                const updated = document.getElementById('dynSubTxt').value.split(/[\n,]/).map(x => x.trim()).filter(Boolean);
                await withButtonLoading(e.currentTarget, async () => {
                  try { await request('/api/faculty/subjects', { method: 'PUT', body: JSON.stringify({ academicYear: selYear, semester: selSem, subjects: updated }) }); subMap = await request('/api/faculty/subjects'); m.innerHTML = ''; drawSubjects(); toast('Subjects saved.'); } catch (err) { toast(err.message, true); }
                }, 'Saving...');
              };
            };
          }
        } catch (err) { toast(err.message, true); }
        finally { hidePageSkeleton(); }
      })();
    }

    // ==================== ACADEMIC PROGRESSION ====================
    if (path.includes('academic_progression')) {
      (async () => {
        let students = [];
        try { students = await request('/api/faculty/students'); } finally { hidePageSkeleton(); }
        const curY = document.getElementById('prog-cur-year');
        const curS = document.getElementById('prog-cur-sem');
        const trgY = document.getElementById('prog-target-year');
        const trgS = document.getElementById('prog-target-sem');
        const tbody = document.getElementById('prog-tbody');
        const selAll = document.getElementById('prog-select-all');
        const submitBtn = document.getElementById('prog-submit-btn');

        const nextStep = (yr, sem) => {
          const s = Number(sem);
          if (s === 3) return ['Second Year', 4];
          if (s === 4) return ['Third Year', 5];
          if (s === 5) return ['Third Year', 6];
          if (s === 6) return ['Final Year', 7];
          return ['Final Year', 8];
        };

        const syncTargetOrder = () => {
          const [ny, ns] = nextStep(curY.value, curS.value);
          trgY.value = ny;
          syncSemSelect(ny, trgS, false);
          trgS.value = String(ns);
        };

        syncSemSelect(curY.value, curS, false);
        syncTargetOrder();

        const drawProg = () => {
          const list = students.filter(s => s.academicYear === curY.value && Number(s.semester) === Number(curS.value));
          tbody.innerHTML = list.length ? list.map(s => `
            <tr class="hover:bg-surface-subtle">
              <td class="px-4 py-3"><input type="checkbox" class="prog-chk rounded border-border text-primary" value="${esc(s.rollNumber)}"></td>
              <td class="px-4 py-3 tabular-nums font-medium">${esc(s.rollNumber)}</td>
              <td class="px-4 py-3">${esc(s.fullName)}</td>
              <td class="px-4 py-3 text-body-sm text-on-surface-variant">${esc(s.academicYear)} • Sem ${s.semester}</td>
              <td class="px-4 py-3 tabular-nums">${s.overallAttendancePercentage ?? 0}%</td>
            </tr>`).join('') : '<tr><td colspan="5" class="px-4 py-8 text-center text-on-surface-variant">No students in this year &amp; semester.</td></tr>';
        };
        drawProg();

        curY.onchange = () => { syncSemSelect(curY.value, curS, false); syncTargetOrder(); drawProg(); };
        curS.onchange = () => { syncTargetOrder(); drawProg(); };
        trgY.onchange = () => syncSemSelect(trgY.value, trgS, false);
        selAll.onchange = () => document.querySelectorAll('.prog-chk').forEach(c => { c.checked = selAll.checked; });
        submitBtn.onclick = async () => {
          const rolls = [...document.querySelectorAll('.prog-chk:checked')].map(c => c.value);
          if (!rolls.length) { toast('Select at least one student to promote.', true); return; }
          await withButtonLoading(submitBtn, async () => {
            try {
              const res = await request('/api/faculty/promote', { method: 'POST', body: JSON.stringify({ rollNumbers: rolls, targetYear: trgY.value, targetSemester: Number(trgS.value) }) });
              students = await request('/api/faculty/students'); drawProg(); toast(`Promoted ${res.promoted} student(s).`);
            } catch (err) { toast(err.message, true); }
          }, 'Promoting...');
        };
      })();
    }

    // ==================== ATTENDANCE MANAGEMENT ====================
    if (path.includes('attendance_management') || path.includes('faculty_mobile_attendance')) {
      (async () => {
        const tbody = document.getElementById('att-tbody');
        const searchInp = detachClone(document.getElementById('att-search') || document.querySelector('input[type="search"]'));
        const yrSel = detachClone(document.getElementById('att-year'));
        const semSel = detachClone(document.getElementById('att-sem'));
        const monthSel = detachClone(document.getElementById('att-month'));
        const sortSel = detachClone(document.getElementById('att-sort'));
        const calYrSel = detachClone(document.getElementById('att-cal-year'));
        const now = new Date();
        let curYear = now.getFullYear(), curMonth = Number(monthSel?.value) || (now.getMonth() + 1), curAcad = normYear(yrSel?.value || 'all'), curSem = semSel?.value || '';

        const loadAtt = async () => {
          try {
            const q = `year=${curYear}&month=${curMonth}&academicYear=${encodeURIComponent(curAcad)}${curSem && curSem !== 'all' ? '&semester=' + curSem : ''}`;
            const data = await request(`/api/faculty/attendance?${q}`);
            const rows = data.rows || [], subs = data.subjects || [];
            const setEl = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
            const conducted = data.totalConducted ?? (rows[0]?.totalClasses ?? 0);
            const atRisk = data.atRiskCount ?? data.below75Count ?? rows.filter(r => Number(r.percentage || 0) < 75).length;
            const eligible = data.eligibleCount ?? Math.max(0, rows.length - atRisk);
            const monthNames = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
            setEl('kpi-total', data.totalStudents ?? rows.length);
            setEl('kpi-conducted', conducted);
            setEl('kpi-avg', (data.averagePercentage ?? 0) + '%');
            setEl('kpi-eligible', eligible);
            setEl('kpi-risk', atRisk);
            setEl('att-subtitle', `Showing ${monthNames[curMonth] || curMonth} ${curYear} • ${curAcad}`);
            const qStr = (searchInp?.value || '').trim().toLowerCase();
            const sortMode = sortSel?.value || 'roll-asc';
            const filtered = rows.filter(r => !qStr || `${r.rollNumber} ${r.fullName}`.toLowerCase().includes(qStr));
            if (sortMode === 'roll-desc') filtered.sort((a, b) => String(b.rollNumber || '').localeCompare(String(a.rollNumber || '')));
            else if (sortMode === 'pct-desc') filtered.sort((a, b) => Number(b.percentage || 0) - Number(a.percentage || 0));
            else if (sortMode === 'pct-asc') filtered.sort((a, b) => Number(a.percentage || 0) - Number(b.percentage || 0));
            else filtered.sort((a, b) => String(a.rollNumber || '').localeCompare(String(b.rollNumber || '')));
            const attCards = document.getElementById('att-cards');
            if (attCards) {
              const cntLbl = document.getElementById('student-count-label');
              if (cntLbl) cntLbl.textContent = `${filtered.length} students`;
              attCards.innerHTML = filtered.length ? filtered.map(r => {
                const v = Number(r.percentage || 0);
                const att = Number(r.attendedClasses ?? r.totalPresent ?? 0);
                return `<article data-att-detail="${esc(r.rollNumber)}" class="bg-surface border border-border rounded-xl p-3.5 flex items-center justify-between gap-2 cursor-pointer"><div><p class="font-title text-title-sm text-on-surface">${esc(r.fullName)}</p><p class="font-body text-body-sm text-on-surface-variant tabular-nums">${esc(r.rollNumber)} • ${att}/${r.totalClasses}</p></div><span class="px-2.5 py-0.5 rounded-full font-label text-label-sm tabular-nums ${v >= 75 ? 'bg-success-surface text-on-success-surface' : 'bg-danger-surface text-on-danger-surface'}">${v}%</span></article>`;
              }).join('') : '<div class="bg-surface border border-border rounded-xl p-6 text-center text-body-sm text-on-surface-variant">Attendance is coming soon for this month.</div>';
              attCards.querySelectorAll('[data-att-detail]').forEach(b => b.onclick = () => {
                const r = rows.find(x => x.rollNumber === b.dataset.attDetail);
                if (r) openModal(`${r.fullName} (${r.rollNumber})`, `<div class="space-y-2">${subs.map(s => `<div class="p-2.5 rounded bg-surface-subtle border border-border flex justify-between"><span>${esc(s)}</span><b class="tabular-nums">${(r.subjectPresent ?? r.subjects)?.[s] ?? 0} / ${(r.subjectTotal ?? r.subjectTotals)?.[s] ?? 0}</b></div>`).join('')}</div>`);
              });
            }
            if (tbody) {
              tbody.innerHTML = filtered.length ? filtered.map((r, i) => {
                const v = Number(r.percentage || 0);
                const tot = Number(r.totalClasses || 0);
                const att = Number(r.attendedClasses ?? r.totalPresent ?? 0);
                const abs = Math.max(0, tot - att);
                return `<tr class="hover:bg-surface-subtle"><td class="px-4 py-3 tabular-nums">${i + 1}</td><td class="px-4 py-3 tabular-nums font-label">${esc(r.rollNumber)}</td><td class="px-4 py-3">${esc(r.fullName)}</td><td class="px-4 py-3 text-body-sm text-on-surface-variant">${esc(r.academicYear)} • Sem ${r.semester}</td><td class="px-4 py-3 tabular-nums">${tot}</td><td class="px-4 py-3 tabular-nums">${att}</td><td class="px-4 py-3 tabular-nums">${abs}</td><td class="px-4 py-3 tabular-nums font-label ${v >= 75 ? 'text-on-success-surface' : 'text-on-danger-surface'}">${v}%</td><td class="px-4 py-3"><span class="px-2.5 py-0.5 rounded-full font-label text-label-sm ${v >= 75 ? 'bg-success-surface text-on-success-surface' : 'bg-danger-surface text-on-danger-surface'}">${v >= 75 ? 'Eligible' : 'At Risk'}</span></td><td class="px-4 py-3 text-right"><button type="button" data-att-detail="${esc(r.rollNumber)}" class="px-2.5 py-1 rounded border border-border text-label-sm">View</button></td></tr>`;
              }).join('') : '<tr><td colspan="10" class="px-4 py-8 text-center text-on-surface-variant">Attendance is coming soon for this month.</td></tr>';
              tbody.querySelectorAll('[data-att-detail]').forEach(b => b.onclick = () => {
                const r = rows.find(x => x.rollNumber === b.dataset.attDetail);
                if (r) openModal(`${r.fullName} (${r.rollNumber})`, `<div class="space-y-2">${subs.map(s => `<div class="p-2.5 rounded bg-surface-subtle border border-border flex justify-between"><span>${esc(s)}</span><b class="tabular-nums">${(r.subjectPresent ?? r.subjects)?.[s] ?? 0} / ${(r.subjectTotal ?? r.subjectTotals)?.[s] ?? 0}</b></div>`).join('')}</div>`);
              });
            }
          } catch (err) { toast(err.message, true); }
        };

        if (yrSel && semSel) {
          syncSemSelect(curAcad, semSel, true);
          yrSel.onchange = () => { curAcad = normYear(yrSel.value); syncSemSelect(curAcad, semSel, true); curSem = semSel.value; loadAtt(); };
          semSel.onchange = () => { curSem = semSel.value; loadAtt(); };
        }
        if (monthSel) monthSel.onchange = () => { curMonth = Number(monthSel.value) || curMonth; loadAtt(); };
        if (sortSel) sortSel.onchange = loadAtt;
        if (calYrSel) calYrSel.onchange = () => { curYear = Number(calYrSel.value) || curYear; loadAtt(); };

        const upModal = document.getElementById('upload-modal');
        const openUpBtn = detachClone(document.getElementById('btn-open-upload'));
        if (openUpBtn && upModal) openUpBtn.onclick = () => upModal.classList.remove('hidden');

        const confirmUp = detachClone(document.getElementById('confirm-upload-btn'));
        if (upModal && confirmUp) {
          const upFile = upModal.querySelector('input[type="file"]');
          confirmUp.onclick = async () => {
            const f = upFile?.files?.[0];
            if (!f) { toast('Choose an Excel/CSV attendance file first.', true); return; }
            const fd = new FormData();
            fd.append('file', f);
            fd.append('academicYear', curAcad === 'All Years' ? 'Second Year' : curAcad);
            fd.append('semester', (!curSem || curSem === 'all') ? '3' : curSem);
            fd.append('year', String(curYear));
            fd.append('month', String(curMonth));
            await withButtonLoading(confirmUp, async () => {
              try { const res = await request('/api/faculty/attendance/bulk-import', { method: 'POST', body: fd }); upModal.classList.add('hidden'); toast(`Imported ${res.updated} records (${res.unmatched} unmatched).`); await loadAtt(); } catch (err) { toast(err.message, true); }
            }, 'Importing...');
          };
        }
        searchInp?.addEventListener('input', loadAtt);
        try { await loadAtt(); } finally { hidePageSkeleton(); }
        if (location.search.includes('action=upload') && upModal) upModal.classList.remove('hidden');
      })();
    }

    // ==================== MARKS MANAGEMENT ====================
    if (path.includes('marks_management') || path.includes('faculty_mobile_marks')) {
      (async () => {
        const tbody = document.getElementById('marks-tbody');
        const searchInp = detachClone(document.getElementById('marks-search'));
        const yrSel = detachClone(document.getElementById('marks-year'));
        const semSel = detachClone(document.getElementById('faculty-marks-sem') || document.getElementById('marks-sem'));
        const examSel = detachClone(document.getElementById('marks-exam'));
        const sortSel = detachClone(document.getElementById('marks-sort'));
        let mYear = 'Second Year', mSem = 3, marksRows = [], subjectsMap = {};
        if (yrSel) {
          const ny = normYear(yrSel.value);
          if (ny && ny !== 'All Years') mYear = ny;
        }
        if (semSel && semSel.value && semSel.value !== 'all') mSem = Number(semSel.value) || 3;

        const getExamVal = (r, exam) => {
          if (exam === 'Mid-Term 2') return { val: r.mid2Marks, max: 30 };
          if (exam === 'Semester External') return { val: r.externalMarks, max: 100 };
          return { val: r.mid1Marks, max: 30 };
        };

        const renderMarksRows = () => {
          const exam = examSel?.value || 'Mid-Term 1';
          const sortMode = sortSel?.value || 'roll-asc';
          const byRoll = {};
          marksRows.forEach(m => {
            if (!byRoll[m.rollNumber]) byRoll[m.rollNumber] = { rollNumber: m.rollNumber, studentName: m.studentName, records: [], obt: 0, max: 0, hasExam: false };
            byRoll[m.rollNumber].records.push(m);
            const ev = getExamVal(m, exam);
            if (ev.val != null && ev.val !== '') {
              byRoll[m.rollNumber].obt += Number(ev.val);
              byRoll[m.rollNumber].max += Number(ev.max);
              byRoll[m.rollNumber].hasExam = true;
            }
          });
          const allList = Object.values(byRoll).filter(st => st.hasExam);
          allList.forEach(st => { st.pctVal = pct(st.obt, st.max); });
          const q = (searchInp?.value || '').trim().toLowerCase();
          const list = allList.filter(st => !q || `${st.rollNumber} ${st.studentName}`.toLowerCase().includes(q));
          if (sortMode === 'roll-desc') list.sort((a, b) => String(b.rollNumber || '').localeCompare(String(a.rollNumber || '')));
          else if (sortMode === 'pct-desc') list.sort((a, b) => b.pctVal - a.pctVal);
          else if (sortMode === 'pct-asc') list.sort((a, b) => a.pctVal - b.pctVal);
          else list.sort((a, b) => String(a.rollNumber || '').localeCompare(String(b.rollNumber || '')));

          let passCount = 0, sumPct = 0;
          allList.forEach(st => {
            sumPct += st.pctVal;
            if (st.pctVal >= 40) passCount++;
          });
          const avgScore = allList.length ? (sumPct / allList.length).toFixed(1) : '0.0';
          const setMk = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
          setMk('mk-kpi-total', allList.length);
          setMk('mk-kpi-avg', avgScore + '%');
          setMk('mk-kpi-pass', passCount);
          setMk('mk-kpi-fail', allList.length - passCount);
          setMk('mk-table-subtitle', `Showing ${exam} • ${mYear} • Semester ${mSem}`);
          setMk('mk-subtitle', `${exam} • ${mYear} • Semester ${mSem}`);

          const marksCards = document.getElementById('marks-cards');
          if (marksCards) {
            marksCards.innerHTML = list.length ? list.map(st => {
              const p = st.pctVal;
              return `<article data-mk-view="${esc(st.rollNumber)}" class="bg-surface border border-border rounded-xl p-3.5 flex items-center justify-between gap-2 cursor-pointer"><div><p class="font-title text-title-sm text-on-surface">${esc(st.studentName)}</p><p class="font-body text-body-sm text-on-surface-variant tabular-nums">${esc(st.rollNumber)} • ${st.obt}/${st.max}</p></div><span class="px-2.5 py-0.5 rounded-full font-label text-label-sm tabular-nums ${p >= 40 ? 'bg-success-surface text-on-success-surface' : 'bg-danger-surface text-on-danger-surface'}">${p}%</span></article>`;
            }).join('') : `<div class="bg-surface border border-border rounded-xl p-6 text-center text-body-sm text-on-surface-variant">No ${esc(exam)} marks uploaded for this semester yet.</div>`;
            marksCards.querySelectorAll('[data-mk-view]').forEach(b => b.onclick = () => {
              const st = byRoll[b.dataset.mkView];
              if (st) {
                const gFor = (val, max) => {
                  if (val == null || val === '') return '—';
                  const p = (Number(val) / max) * 100;
                  return p >= 90 ? 'O' : p >= 80 ? 'A+' : p >= 70 ? 'A' : p >= 60 ? 'B+' : p >= 50 ? 'B' : p >= 40 ? 'C' : 'F';
                };
                const cell = (lbl, val, max) => {
                  const has = val != null && val !== '';
                  const g = gFor(val, max);
                  return `<div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;padding:4px 8px;border-radius:6px;background:#FFFFFF;border:1px solid #E5E9F0;"><span style="color:#64748B;">${lbl}</span><span class="tabular-nums" style="font-weight:600;color:#0F172A;">${has ? `${val} <span style="color:#3157D5;">(${g})</span>` : '—'}</span></div>`;
                };
                openModal(`${st.studentName} (${st.rollNumber})`, `<div style="display:flex;flex-direction:column;gap:10px;">${st.records.map(r => `<div class="p-3 rounded-lg bg-surface-subtle border border-border" style="display:flex;flex-direction:column;gap:6px;"><div style="font-weight:600;font-size:14px;color:#0F172A;">${esc(r.subjectName)}</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">${cell('Mid-1', r.mid1Marks, 30)}${cell('Mid-2', r.mid2Marks, 30)}${cell('External', r.externalMarks, 100)}</div></div>`).join('')}</div>`);
              }
            });
          }

          if (tbody) {
            tbody.innerHTML = list.length ? list.map((st, i) => {
              const max = st.records.reduce((a, r) => a + Number(r.maxMarks || 30), 0);
              const obt = st.records.reduce((a, r) => a + Number(r.totalMarks || r.mid1Marks || 0), 0);
              const p = pct(obt, max);
              return `<tr class="hover:bg-surface-subtle"><td class="px-4 py-3 tabular-nums">${i + 1}</td><td class="px-4 py-3 tabular-nums font-label">${esc(st.rollNumber)}</td><td class="px-4 py-3">${esc(st.studentName)}</td><td class="px-4 py-3 text-body-sm text-on-surface-variant">${esc(mYear)} • Sem ${mSem}</td><td class="px-4 py-3 tabular-nums">${max}</td><td class="px-4 py-3 tabular-nums font-label">${obt}</td><td class="px-4 py-3 tabular-nums font-label ${p >= 40 ? 'text-on-success-surface' : 'text-on-danger-surface'}">${p}%</td><td class="px-4 py-3"><span class="px-2.5 py-0.5 rounded-full font-label text-label-sm ${p >= 40 ? 'bg-success-surface text-on-success-surface' : 'bg-danger-surface text-on-danger-surface'}">${p >= 40 ? 'Pass' : 'Review'}</span></td><td class="px-4 py-3 text-right"><button type="button" data-mk-view="${esc(st.rollNumber)}" class="px-2.5 py-1 rounded border border-border text-label-sm">View</button></td></tr>`;
            }).join('') : '<tr><td colspan="9" class="px-4 py-8 text-center text-on-surface-variant">No marks uploaded for this semester yet.</td></tr>';
            tbody.querySelectorAll('[data-mk-view]').forEach(b => b.onclick = () => {
              const st = byRoll[b.dataset.mkView];
              if (st) {
                const gFor = (val, max) => {
                  if (val == null || val === '') return '—';
                  const p = (Number(val) / max) * 100;
                  return p >= 90 ? 'O' : p >= 80 ? 'A+' : p >= 70 ? 'A' : p >= 60 ? 'B+' : p >= 50 ? 'B' : p >= 40 ? 'C' : 'F';
                };
                const cell = (lbl, val, max) => {
                  const has = val != null && val !== '';
                  const g = gFor(val, max);
                  return `<div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;padding:4px 8px;border-radius:6px;background:#FFFFFF;border:1px solid #E5E9F0;"><span style="color:#64748B;">${lbl}</span><span class="tabular-nums" style="font-weight:600;color:#0F172A;">${has ? `${val} <span style="color:#3157D5;">(${g})</span>` : '—'}</span></div>`;
                };
                openModal(`${st.studentName} (${st.rollNumber})`, `<div style="display:flex;flex-direction:column;gap:10px;">${st.records.map(r => `<div class="p-3 rounded-lg bg-surface-subtle border border-border" style="display:flex;flex-direction:column;gap:6px;"><div style="font-weight:600;font-size:14px;color:#0F172A;">${esc(r.subjectName)}</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">${cell('Mid-1', r.mid1Marks, 30)}${cell('Mid-2', r.mid2Marks, 30)}${cell('External', r.externalMarks, 100)}</div></div>`).join('')}</div>`);
              }
            });
          }
        };

        const loadMarks = async () => {
          try {
            [marksRows, subjectsMap] = await Promise.all([
              request(`/api/faculty/marks?academicYear=${encodeURIComponent(mYear)}&semester=${mSem}`),
              request('/api/faculty/subjects')
            ]);
            renderMarksRows();
          } catch (err) { toast(err.message, true); }
        };
        searchInp?.addEventListener('input', renderMarksRows);
        if (examSel) examSel.onchange = renderMarksRows;
        if (sortSel) sortSel.onchange = renderMarksRows;

        if (yrSel && semSel) {
          syncSemSelect(mYear, semSel, false);
          yrSel.onchange = () => { const ny = normYear(yrSel.value); mYear = ny === 'All Years' ? 'Second Year' : ny; syncSemSelect(mYear, semSel, false); mSem = Number(semSel.value); loadMarks(); };
          semSel.onchange = () => { mSem = Number(semSel.value); loadMarks(); };
        }

        const openBatchEntry = async () => {
          const students = await request(`/api/faculty/students?year=${encodeURIComponent(mYear)}`);
          const subs = subjectsMap[`${mYear}|${mSem}`] || ['Subject 1'];
          const m = openModal(`Upload / Enter Marks — ${mYear} (Sem ${mSem})`, `
            <div class="grid grid-cols-2 gap-3 mb-2">
              <label class="flex flex-col gap-1"><span class="text-label-sm">Subject</span><select id="dynMkSub" class="px-3 py-2 rounded border border-border">${subs.map(s => `<option>${esc(s)}</option>`).join('')}</select></label>
              <label class="flex flex-col gap-1"><span class="text-label-sm">Max Marks</span><input id="dynMkMax" type="number" value="30" class="px-3 py-2 rounded border border-border"></label>
            </div>
            <div class="max-h-72 overflow-y-auto border border-border rounded divide-y divide-border">
              ${students.filter(s => Number(s.semester) === Number(mSem)).map(s => `<div class="p-2 flex items-center justify-between gap-2"><span class="text-body-sm">${esc(s.rollNumber)} — ${esc(s.fullName)}</span><input type="number" min="0" max="100" data-mk-roll="${esc(s.rollNumber)}" placeholder="Marks" class="w-24 px-2 py-1 rounded border border-border tabular-nums"></div>`).join('') || '<p class="p-4 text-body-sm text-on-surface-variant">No students in this semester.</p>'}
            </div>
            <button id="dynMkSave" class="w-full py-2 rounded bg-primary text-on-primary font-label text-label-md">Save Marks</button>`);
          document.getElementById('dynMkSave').onclick = async (e) => {
            const sub = document.getElementById('dynMkSub').value, max = Number(document.getElementById('dynMkMax').value || 30);
            const batch = [...m.querySelectorAll('[data-mk-roll]')].filter(i => i.value !== '').map(i => ({ rollNumber: i.dataset.mkRoll, academicYear: mYear, semester: mSem, subjectName: sub, mid1Marks: Number(i.value), maxMarks: max }));
            if (!batch.length) { toast('Enter at least one mark.', true); return; }
            await withButtonLoading(e.currentTarget, async () => {
              try { const res = await request('/api/faculty/marks/batch', { method: 'POST', body: JSON.stringify(batch) }); m.innerHTML = ''; toast(`Saved ${res.saved} mark(s).`); await loadMarks(); } catch (err) { toast(err.message, true); }
            }, 'Saving...');
          };
        };

        const upMkBtn = detachClone(document.getElementById('btn-open-upload-marks'));
        if (upMkBtn) upMkBtn.onclick = openBatchEntry;
        const confirmMkBtn = detachClone(document.getElementById('confirm-upload-marks'));
        if (confirmMkBtn) confirmMkBtn.onclick = openBatchEntry;
        document.querySelectorAll('button').forEach(b => {
          if (/Export Excel/i.test(b.textContent)) {
            const nb = detachClone(b);
            nb.onclick = () => {
              if (!marksRows.length) { toast('No marks available to export for this semester.', true); return; }
              const subList = [...new Set([...(subjectsMap[`${mYear}|${mSem}`] || []), ...marksRows.map(r => r.subjectName)].filter(Boolean))];
              const maxBySubj = {};
              const byRoll = {};
              marksRows.forEach(r => {
                if (!byRoll[r.rollNumber]) byRoll[r.rollNumber] = { rollNumber: r.rollNumber, studentName: r.studentName, bySubj: {} };
                byRoll[r.rollNumber].bySubj[r.subjectName] = r;
                if (maxBySubj[r.subjectName] == null && r.maxMarks != null) maxBySubj[r.subjectName] = Number(r.maxMarks);
              });
              const totalMaxAll = subList.reduce((a, s) => a + Number(maxBySubj[s] ?? 30), 0);
              const header = ['S.No', 'Roll Number', 'Student Name', ...subList, 'Total Obtained', 'Total Max', 'Percentage'];
              const maxRow = ['', 'MAXIMUM MARKS', '', ...subList.map(s => maxBySubj[s] ?? 30), totalMaxAll, totalMaxAll, '100%'];
              const rows = Object.values(byRoll).map((st, idx) => {
                let obt = 0, max = 0;
                const vals = subList.map(s => {
                  const rec = st.bySubj[s];
                  if (!rec) return '';
                  const v = Number(rec.totalMarks ?? rec.mid1Marks ?? 0);
                  const mx = Number(rec.maxMarks ?? maxBySubj[s] ?? 30);
                  obt += v; max += mx;
                  return v;
                });
                return [idx + 1, st.rollNumber, st.studentName, ...vals, obt, max, max ? pct(obt, max) + '%' : '0%'];
              });
              downloadCsv([header, maxRow, ...rows], `Marks_${mYear.replace(/\s+/g, '_')}_Sem${mSem}.csv`);
              toast(`Exported ${rows.length} student(s) across ${subList.length} subject(s).`);
            };
          }
        });
        try { await loadMarks(); } finally { hidePageSkeleton(); }
        if (location.search.includes('action=upload')) openBatchEntry();
      })();
    }

    // ==================== REPORTS & ANALYTICS ====================
    if (path.includes('reports_analytics')) {
      (async () => {
        try {
          const [students, subMap] = await Promise.all([request('/api/faculty/students'), request('/api/faculty/subjects')]);
          const selects = [...document.querySelectorAll('select')].map(detachClone);
          const yrSel = selects[0], semSel = selects[1];
          const tabBtns = [...document.querySelectorAll('button')].filter(b => /Reports$/i.test(b.textContent.trim()));
          let activeTab = 'Student Reports', exportRows = [];

          const renderReport = async () => {
            const yr = yrSel?.value || 'All Years', sem = semSel?.value || 'all';
            const filtered = students.filter(s => (yr === 'All Years' || s.academicYear === yr) && (sem === 'all' || Number(s.semester) === Number(sem)));
            const thead = document.getElementById('rep-table-head'), tbody = document.getElementById('rep-table-body');
            const titleEl = document.getElementById('rep-table-title'), countEl = document.getElementById('rep-table-count');
            if (titleEl) titleEl.textContent = activeTab;

            // Update Top 3 Analytics Cards from live DB
            const y2 = students.filter(s => s.academicYear === 'Second Year').length;
            const y3 = students.filter(s => s.academicYear === 'Third Year').length;
            const y4 = students.filter(s => s.academicYear === 'Final Year').length;
            const maxY = Math.max(y2, y3, y4, 1);
            const setR = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
            setR('rep-cnt-y2', y2); setR('rep-cnt-y3', y3); setR('rep-cnt-y4', y4);
            const b2 = document.getElementById('rep-bar-y2'); if (b2) b2.style.width = Math.round((y2 / maxY) * 100) + '%';
            const b3 = document.getElementById('rep-bar-y3'); if (b3) b3.style.width = Math.round((y3 / maxY) * 100) + '%';
            const b4 = document.getElementById('rep-bar-y4'); if (b4) b4.style.width = Math.round((y4 / maxY) * 100) + '%';
            const eligCnt = filtered.filter(s => Number(s.overallAttendancePercentage || 0) >= 75).length;
            setR('rep-att-elig', eligCnt);
            setR('rep-att-risk', filtered.length - eligCnt);

            const targetY = yr === 'All Years' ? 'Second Year' : yr;
            const targetS = sem === 'all' ? SEMS[targetY][0] : Number(sem);
            const mks = await request(`/api/faculty/marks?academicYear=${encodeURIComponent(targetY)}&semester=${targetS}`).catch(() => []);
            const mkAvg = mks.length ? (mks.reduce((a, m) => a + pct(Number(m.totalMarks || m.mid1Marks || 0), Number(m.maxMarks || 30)), 0) / mks.length).toFixed(1) : '0.0';
            const mkPass = mks.length ? ((mks.filter(m => pct(Number(m.totalMarks || m.mid1Marks || 0), Number(m.maxMarks || 30)) >= 40).length / mks.length) * 100).toFixed(1) : '0.0';
            setR('rep-mk-avg', mkAvg + '%');
            setR('rep-mk-pass', mkPass + '%');
            setR('rep-mk-count', mks.length);

            let cols = [], rows = [];
            if (activeTab === 'Student Reports' || activeTab === 'Attendance Reports' || activeTab === 'At-Risk Students Reports') {
              const list = activeTab === 'At-Risk Students Reports' ? filtered.filter(s => Number(s.overallAttendancePercentage || 0) < 75) : filtered;
              cols = ['Roll Number', 'Student Name', 'Academic Year', 'Semester', 'Attendance %', 'Status'];
              rows = list.map(s => [s.rollNumber, s.fullName, s.academicYear, `Semester ${s.semester}`, `${s.overallAttendancePercentage ?? 0}%`, Number(s.overallAttendancePercentage || 0) >= 75 ? 'Eligible' : 'At Risk']);
            } else if (activeTab === 'Year-wise Reports') {
              cols = ['Academic Year', 'Total Students', 'Avg Attendance %', 'Eligible (>=75%)', 'At Risk (<75%)'];
              rows = YEARS.map(y => {
                const l = students.filter(s => s.academicYear === y);
                const avg = l.length ? (l.reduce((a, s) => a + Number(s.overallAttendancePercentage || 0), 0) / l.length).toFixed(1) : '0.0';
                const el = l.filter(s => Number(s.overallAttendancePercentage || 0) >= 75).length;
                return [y, l.length, avg + '%', el, l.length - el];
              });
            } else if (activeTab === 'Semester-wise Reports') {
              cols = ['Academic Year', 'Semester', 'Students', 'Avg Attendance %'];
              rows = YEARS.flatMap(y => SEMS[y].map(n => {
                const l = students.filter(s => s.academicYear === y && Number(s.semester) === n);
                const avg = l.length ? (l.reduce((a, s) => a + Number(s.overallAttendancePercentage || 0), 0) / l.length).toFixed(1) : '0.0';
                return [y, `Semester ${n}`, l.length, avg + '%'];
              }));
            } else if (activeTab === 'Subject-wise Reports') {
              cols = ['Academic Year', 'Semester', 'Subject'];
              rows = Object.entries(subMap).flatMap(([k, list]) => {
                const [y, n] = k.split('|');
                if ((yr !== 'All Years' && y !== yr) || (sem !== 'all' && Number(n) !== Number(sem))) return [];
                return list.map(sub => [y, `Semester ${n}`, sub]);
              });
            } else if (activeTab === 'Marks Reports') {
              const targetY = yr === 'All Years' ? 'Second Year' : yr;
              const targetS = sem === 'all' ? SEMS[targetY][0] : Number(sem);
              const mks = await request(`/api/faculty/marks?academicYear=${encodeURIComponent(targetY)}&semester=${targetS}`);
              const gradeFor = (val, max) => {
                if (val == null || val === '') return '—';
                const p = (Number(val) / max) * 100;
                return p >= 90 ? 'O' : p >= 80 ? 'A+' : p >= 70 ? 'A' : p >= 60 ? 'B+' : p >= 50 ? 'B' : p >= 40 ? 'C' : 'F';
              };
              cols = ['Roll Number', 'Student Name', 'Subject', 'Mid-1 Total', 'Mid-1 Grade', 'Mid-2 Total', 'Mid-2 Grade', 'Internal Total', 'Internal Grade', 'External Total', 'External Grade'];
              rows = mks.map(m => [
                m.rollNumber,
                m.studentName,
                m.subjectName,
                m.mid1Marks ?? '—', gradeFor(m.mid1Marks, 30),
                m.mid2Marks ?? '—', gradeFor(m.mid2Marks, 30),
                m.internalMarks ?? '—', gradeFor(m.internalMarks, 30),
                m.externalMarks ?? '—', gradeFor(m.externalMarks, 100)
              ]);
            }

            exportRows = [cols, ...rows];
            if (countEl) countEl.textContent = `${rows.length} record(s)`;
            if (thead) thead.innerHTML = `<tr>${cols.map(c => `<th class="px-4 py-3 font-label text-label-md text-on-surface">${esc(c)}</th>`).join('')}</tr>`;
            if (tbody) tbody.innerHTML = rows.length ? rows.map(r => `<tr class="hover:bg-surface-subtle">${r.map(c => `<td class="px-4 py-3 text-body-sm">${esc(c)}</td>`).join('')}</tr>`).join('') : `<tr><td colspan="${cols.length}" class="px-4 py-8 text-center text-on-surface-variant">No data for this selection.</td></tr>`;
          };

          tabBtns.forEach(b => {
            const nb = detachClone(b);
            nb.onclick = () => {
              activeTab = nb.textContent.trim();
              tabBtns.forEach(x => x.classList.remove('bg-primary', 'text-on-primary'));
              document.querySelectorAll('button').forEach(x => { if (/Reports$/i.test(x.textContent.trim())) x.className = x.textContent.trim() === activeTab ? 'px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-sm whitespace-nowrap' : 'px-4 py-2 rounded-full border border-border bg-surface text-on-surface font-label text-label-sm hover:bg-surface-subtle whitespace-nowrap'; });
              renderReport();
            };
          });
          if (yrSel && semSel) {
            yrSel.onchange = () => { syncSemSelect(normYear(yrSel.value), semSel, true); renderReport(); };
            semSel.onchange = renderReport;
          }
          const dlBtn = [...document.querySelectorAll('button')].find(b => /Download.*Report/i.test(b.textContent));
          if (dlBtn) dlBtn.onclick = () => downloadCsv(exportRows, `${activeTab.replace(/\s+/g, '_')}.csv`);
          await renderReport();
        } catch (err) { toast(err.message, true); }
        finally { hidePageSkeleton(); }
      })();
    }

    // ==================== FACULTY SETTINGS ====================
    if (path.includes('faculty_settings') || path.includes('faculty_mobile_settings')) {
      const mobSubList = document.getElementById('mob-sub-fac-list');
      const mobSubSel = document.getElementById('mob-sub-sem-filter');
      if (mobSubList) {
        (async () => {
          try {
            const details = await request('/api/faculty/subjects/details');
            const renderMobSubs = () => {
              const key = mobSubSel?.value || 'Second Year|3';
              const items = details?.[key] || [];
              mobSubList.innerHTML = items.length ? items.map(it => `
                <div class="py-2.5 flex items-start justify-between gap-3">
                  <div style="min-width:0;">
                    <div class="font-medium text-on-surface" style="line-height:1.3;">${it.subjectShortForm ? `<span class="font-label text-label-sm" style="color:#1D4ED8;margin-right:4px;">${esc(it.subjectShortForm)}</span>` : ''}${esc(it.subjectName)}</div>
                    ${it.subjectCode ? `<div class="font-mono text-label-sm text-on-surface-variant" style="font-size:11px;margin-top:2px;">${esc(it.subjectCode)}</div>` : ''}
                  </div>
                  <div class="text-right shrink-0">
                    <div class="text-on-surface-variant" style="font-size:12px;">${esc(it.facultyName || 'Not assigned')}</div>
                    ${it.facultyId ? `<div class="font-mono text-on-surface-variant" style="font-size:11px;opacity:0.8;">ID: ${esc(it.facultyId)}</div>` : ''}
                  </div>
                </div>`).join('') : '<p class="py-3 text-center text-on-surface-variant">No subjects configured for this semester.</p>';
            };
            renderMobSubs();
            if (mobSubSel) mobSubSel.onchange = renderMobSubs;
          } catch {
            mobSubList.innerHTML = '<p class="py-3 text-center text-on-surface-variant">Could not load subjects.</p>';
          }
        })();
      }
      const confBtn = [...document.querySelectorAll('button')].find(b => /Confirm Permanent Delete/i.test(b.textContent));
      if (confBtn) {
        const nBtn = detachClone(confBtn); nBtn.removeAttribute('onclick');
        nBtn.onclick = async () => {
          await withButtonLoading(nBtn, async () => {
            try {
              const res = await request('/api/faculty/students/final-year', { method: 'DELETE' });
              const pm = document.getElementById('purge-modal'); if (pm) pm.hidden = true;
              toast(`Deleted ${res.deletedStudents ?? 0} Final Year student(s).`);
            } catch (err) { toast(err.message, true); }
          }, 'Deleting...');
        };
      }
    }

    // ==================== STUDENT PORTAL ====================
    if (user.role === 'STUDENT') {
      const applyTopUser = (name, roll, hasPhoto, photoUrl) => {
        const displayName = (name && String(name).trim()) ? String(name).trim() : (roll || user.userId || 'Student');
        const displayRoll = roll || user.userId || '';
        const init = initials(displayName);
        document.querySelectorAll('header div.flex-col').forEach((box) => {
          const spans = box.querySelectorAll('span');
          if (spans.length >= 2) { spans[0].textContent = displayName; spans[1].textContent = displayRoll; }
        });
        document.querySelectorAll('header div.rounded-full.bg-teal, header button.rounded-full, header a.rounded-full').forEach((av) => {
          if (!av.querySelector('img')) av.textContent = init;
          if (hasPhoto && photoUrl) loadProtectedPhoto(photoUrl, av, init);
        });
        document.querySelectorAll('span, p, h1').forEach((el) => {
          const t = el.textContent.trim();
          if (t === 'Ananya Reddy' || t === 'Student') el.textContent = displayName;
          if (t === '23MT1A3201') el.textContent = displayRoll;
          if (t.startsWith('Roll No:')) el.textContent = `Roll No: ${displayRoll}`;
          if (t === 'Welcome, Ananya Reddy') el.textContent = `Welcome, ${displayName}`;
          if ((t === 'AR' || t === 'ST') && !el.querySelector('img')) {
            el.textContent = init;
            if (hasPhoto && photoUrl) loadProtectedPhoto(photoUrl, el, init);
          }
        });
      };

      // Immediately populate from logged-in session user so no placeholder ever shows
      applyTopUser(user.fullName, user.userId, user.hasPhoto, user.photoUrl);

      (async () => {
        try {
          const [pRes, attRes, mksRes] = await Promise.allSettled([
            request('/api/student/profile'),
            request('/api/student/attendance'),
            request('/api/student/marks')
          ]);
          const p = pRes.status === 'fulfilled' ? pRes.value : { fullName: user.fullName || user.userId, rollNumber: user.userId, academicYear: '', semester: '' };
          const rawAtt = attRes.status === 'fulfilled' ? (attRes.value || []) : [];
          const att = rawAtt.map(m => {
            const yr = m.year ?? m.yearNum ?? '';
            const mo = m.month ?? m.monthNum ?? 1;
            const mName = m.monthName || MONTHS[Number(mo) - 1] || '';
            const tot = Number(m.totalClasses || 0);
            const pres = Number(m.attendedClasses ?? m.totalPresent ?? 0);
            const entries = (m.entries || []).map(en => {
              const et = Number(en.totalClasses || 0);
              const ep = Number(en.attendedClasses ?? en.presentClasses ?? 0);
              return { ...en, totalClasses: et, attendedClasses: ep, presentClasses: ep, percentage: en.percentage != null ? Number(en.percentage) : pct(ep, et) };
            });
            return { ...m, year: yr, month: mo, monthName: mName, totalClasses: tot, attendedClasses: pres, totalPresent: pres, percentage: m.percentage != null ? Number(m.percentage) : pct(pres, tot), entries };
          });
          const mks = mksRes.status === 'fulfilled' ? (mksRes.value || []) : [];
          if (pRes.status === 'fulfilled') {
            window.SM.setSession(token, { ...user, fullName: p.fullName, hasPhoto: p.hasPhoto, photoUrl: p.photoUrl }, false);
          }
          applyTopUser(p.fullName, p.rollNumber, p.hasPhoto || user.hasPhoto, p.photoUrl || user.photoUrl);

          // Student Dashboard live data (Web + Mobile)
          if (path.includes('student_dashboard') || path.includes('student_mobile_dashboard')) {
            const totalConducted = att.reduce((a, m) => a + Number(m.totalClasses || 0), 0);
            const totalAttended = att.reduce((a, m) => a + Number(m.attendedClasses || 0), 0);
            const overallPct = pct(totalAttended, totalConducted);
            const absent = Math.max(0, totalConducted - totalAttended);
            const latest = att.length ? att[att.length - 1] : null;

            const setById = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
            setById('stu-welcome', `Welcome, ${p.fullName}`);
            setById('stu-meta', `Roll Number: ${p.rollNumber} • ${p.academicYear} • Semester ${p.semester} • CSE – Data Science`);
            setById('stu-updated-month', latest ? `Updated Month: ${latest.monthName} ${latest.year}` : 'Updated Month: No records yet');
            setById('stu-elig-text', !totalConducted ? 'Attendance Pending' : (overallPct >= 75 ? `Eligible for Examinations (${overallPct}%)` : `Below 75% Requirement (${overallPct}%)`));
            const eligPill = document.getElementById('stu-elig-pill');
            if (eligPill) {
              eligPill.className = `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-label text-label-md ${!totalConducted ? 'bg-primary-surface text-on-primary-surface' : (overallPct >= 75 ? 'bg-success-surface text-on-success-surface' : 'bg-danger-surface text-on-danger-surface')}`;
            }
            setById('stu-kpi-pct', totalConducted ? overallPct + '%' : '—');
            setById('stu-kpi-status', !totalConducted ? 'Pending' : (overallPct >= 75 ? 'Eligible' : 'At Risk'));
            const kpiStatus = document.getElementById('stu-kpi-status');
            if (kpiStatus) kpiStatus.className = `px-2 py-0.5 rounded-full font-label text-label-sm ${!totalConducted ? 'bg-primary-surface text-on-primary-surface' : (overallPct >= 75 ? 'bg-success-surface text-on-success-surface' : 'bg-danger-surface text-on-danger-surface')}`;
            setById('stu-kpi-total', totalConducted);
            setById('stu-kpi-month-lbl', `${att.length} Month(s)`);
            setById('stu-kpi-present', totalAttended);
            setById('stu-kpi-absent', absent);

            // Mobile Dashboard specific cards
            if (path.includes('student_mobile_dashboard')) {
              const yrSemSpan = document.querySelector('main section:first-of-type span.text-on-teal-surface');
              if (yrSemSpan) yrSemSpan.textContent = `${p.academicYear} • Semester ${p.semester}`;
              const eligSpan = document.querySelector('main section:first-of-type span.rounded-full');
              if (eligSpan) {
                eligSpan.textContent = !totalConducted ? 'Pending' : (overallPct >= 75 ? 'Eligible' : 'At Risk');
                eligSpan.className = `px-2.5 py-1 rounded-full font-label text-label-sm font-medium shrink-0 ${!totalConducted ? 'bg-primary-surface text-on-primary-surface' : (overallPct >= 75 ? 'bg-success-surface text-on-success-surface' : 'bg-danger-surface text-on-danger-surface')}`;
              }
              const attCard = document.querySelector('main section:nth-of-type(2)');
              if (attCard) {
                const bigPct = attCard.querySelector('.text-headline-md-mobile'); if (bigPct) bigPct.textContent = totalConducted ? overallPct + '%' : '0.0%';
                const bar = attCard.querySelector('.rounded-full > div'); if (bar) bar.style.width = overallPct + '%';
                const clsTxt = attCard.querySelector('.text-on-surface-variant.tabular-nums'); if (clsTxt) clsTxt.innerHTML = `${totalAttended} / ${totalConducted} classes • Min <strong class="text-on-surface">75%</strong>`;
              }
              const lowListMob = (latest?.entries || []).filter(en => Number(en.totalClasses || 0) > 0 && Number(en.percentage || 0) < 75);
              const quickCards = document.querySelectorAll('main section:nth-of-type(3) > div');
              if (quickCards[0]) {
                const v = quickCards[0].querySelector('.text-headline-md-mobile'); if (v) v.textContent = `${totalAttended} / ${totalConducted}`;
                const sub = quickCards[0].querySelector('.text-body-sm');
                if (sub) {
                  sub.textContent = `${absent} missed • ${lowListMob.length} at risk`;
                  sub.className = `font-body text-body-sm ${lowListMob.length > 0 || absent > 0 ? 'text-on-danger-surface' : 'text-on-surface-variant'}`;
                }
              }
              if (quickCards[1]) {
                const v = quickCards[1].querySelector('.text-headline-md-mobile');
                const mTot = mks.reduce((a, m) => a + Number(m.totalMarks || m.mid1Marks || 0), 0);
                const mMax = mks.reduce((a, m) => a + Number(m.maxMarks || 30), 0);
                if (v) v.textContent = mMax ? pct(mTot, mMax) + '%' : '—';
                const sub = quickCards[1].querySelector('.text-body-sm'); if (sub) sub.textContent = mks.length ? `${mTot} / ${mMax} • Published` : 'Not published yet';
              }
              // Mobile Monthly Attendance Trend
              const mTrendTitle = [...document.querySelectorAll('h2')].find(h => /Monthly Attendance Trend/i.test(h.textContent));
              const mTrendSec = mTrendTitle?.closest('section');
              if (mTrendSec) {
                const semTag = mTrendSec.querySelector('span.text-label-sm'); if (semTag) semTag.textContent = `Sem ${p.semester}`;
                const rowsBox = mTrendSec.querySelector('.flex.flex-col.gap-2\\.5, .space-y-2, div:nth-child(2)');
                const last3 = att.slice(-3);
                if (rowsBox && mTrendSec.children.length >= 2) {
                  mTrendSec.children[1].outerHTML = `<div class="flex flex-col gap-2.5">${last3.length ? last3.map(m => `<div class="flex flex-col gap-1"><div class="flex justify-between text-body-sm"><span>${esc(m.monthName)} ${m.year}</span><span class="font-label tabular-nums">${m.percentage}%</span></div><div class="w-full h-2 rounded-full bg-background overflow-hidden"><div class="h-full ${Number(m.percentage) >= 75 ? 'bg-success' : 'bg-primary'} rounded-full" style="width:${m.percentage}%"></div></div></div>`).join('') : '<p class="text-body-sm text-on-surface-variant">No monthly attendance uploaded yet.</p>'}</div>`;
                }
              }
              // Mobile Recent Alerts
              const mAlertTitle = [...document.querySelectorAll('h2')].find(h => /Recent Alerts/i.test(h.textContent));
              const mAlertSec = mAlertTitle?.closest('section');
              if (mAlertSec) {
                const entries = latest?.entries || [];
                const low = entries.filter(en => Number(en.totalClasses || 0) > 0 && Number(en.percentage || 0) < 75);
                const cards = [];
                if (low.length) cards.push(`<div class="p-3 rounded-lg bg-warning-surface text-on-warning-surface"><p class="font-title text-title-sm">${esc(low[0].subjectName)} (${low[0].percentage}%)</p><p class="text-body-sm mt-0.5">Below the 75% eligibility threshold.</p></div>`);
                if (mks.length) cards.push(`<div class="p-3 rounded-lg bg-primary-surface text-on-primary-surface"><p class="font-title text-title-sm">Semester ${p.semester} Marks Published</p><p class="text-body-sm mt-0.5">${mks.length} subject(s) updated.</p></div>`);
                if (!cards.length) cards.push('<div class="p-3 rounded-lg bg-surface-subtle text-on-surface-variant text-body-sm">No recent alerts.</div>');
                while (mAlertSec.children.length > 1) mAlertSec.lastElementChild.remove();
                mAlertSec.insertAdjacentHTML('beforeend', cards.join(''));
              }
            }

            // Low Attendance Subjects (< 75%)
            const lowHeading = [...document.querySelectorAll('h2')].find(h => /Low Attendance/i.test(h.textContent));
            const lowCard = lowHeading?.closest('div.bg-surface, section');
            const lowGrid = lowCard?.querySelector('.grid');
            if (lowGrid) {
              const entries = latest?.entries || [];
              const lowList = entries.filter(en => Number(en.totalClasses || 0) > 0 && Number(en.percentage || 0) < 75);
              const lowPill = lowCard?.querySelector('span.rounded-full');
              if (lowPill) {
                lowPill.textContent = lowList.length ? `${lowList.length} At Risk` : 'All Eligible';
                lowPill.className = `px-2 py-0.5 rounded-full font-label text-label-sm ${lowList.length ? 'bg-danger-surface text-on-danger-surface' : 'bg-success-surface text-on-success-surface'}`;
              }
              lowGrid.innerHTML = lowList.length ? lowList.map(en => `
                <div class="p-gutter-md rounded-lg border border-danger bg-danger-surface/20 flex flex-col gap-2">
                  <div class="flex items-center justify-between gap-2"><span class="font-title text-title-sm text-on-surface">${esc(en.subjectName)}</span><span class="px-2 py-0.5 rounded-full bg-danger-surface text-on-danger-surface font-label text-label-sm tabular-nums">${en.percentage}%</span></div>
                  <div class="w-full h-2 rounded-full bg-surface-subtle overflow-hidden"><div class="h-full bg-danger rounded-full" style="width:${en.percentage}%"></div></div>
                  <div class="flex items-center justify-between gap-2"><span class="font-label text-label-sm text-on-danger-surface tabular-nums">${en.attendedClasses} / ${en.totalClasses} classes</span><span class="font-label text-label-sm text-on-danger-surface">At Risk</span></div>
                </div>`).join('') : '<p class="text-body-sm text-on-surface-variant col-span-2">No low-attendance subjects right now.</p>';
            }

            // Marks Overview
            const mkHeading = [...document.querySelectorAll('h2')].find(h => /Marks Overview/i.test(h.textContent));
            const mkCard = mkHeading?.closest('div.bg-surface, section');
            const mkListBox = mkCard?.querySelector('.divide-y');
            const mkSub = mkHeading?.nextElementSibling;
            if (mkSub) mkSub.textContent = `Semester ${p.semester} • ${mks.length} subject(s) published`;
            if (mkListBox) {
              mkListBox.innerHTML = mks.length ? mks.slice(0, 4).map(m => `<div class="py-2.5 flex items-center justify-between gap-3"><span class="font-body text-body-md text-on-surface">${esc(m.subjectName)}</span><span class="font-label text-label-md text-on-surface tabular-nums shrink-0">${m.totalMarks ?? m.mid1Marks ?? 0} / ${m.maxMarks || 30}</span></div>`).join('') : '<p class="py-4 text-body-sm text-on-surface-variant">No marks published yet.</p>';
            }

            // Monthly Attendance Trend
            const trHeading = [...document.querySelectorAll('h2')].find(h => /Monthly Attendance Trend/i.test(h.textContent));
            const trCard = trHeading?.closest('div.bg-surface, section');
            if (trCard) {
              const badge = trCard.querySelector('span.rounded-full');
              if (badge) badge.textContent = latest ? `${latest.monthName}: ${latest.percentage}%` : 'No data';
              const barWrap = trCard.querySelector('.h-52');
              const lblWrap = barWrap?.nextElementSibling;
              const last3 = att.slice(-3);
              if (barWrap && lblWrap) {
                if (last3.length) {
                  barWrap.className = `grid grid-cols-${last3.length} gap-6 items-end h-52 border-b border-border pb-2`;
                  lblWrap.className = `grid grid-cols-${last3.length} gap-6 text-center`;
                  barWrap.innerHTML = last3.map(m => `<div class="flex flex-col items-center gap-1.5 h-full justify-end"><span class="font-label text-label-sm tabular-nums">${m.percentage}%</span><div class="w-12 rounded-t ${Number(m.percentage) >= 75 ? 'bg-success' : 'bg-primary'}" style="height:${Math.max(4, Number(m.percentage))}%"></div></div>`).join('');
                  lblWrap.innerHTML = last3.map(m => `<span class="font-label text-label-sm text-on-surface-variant">${esc(m.monthName)}</span>`).join('');
                } else {
                  barWrap.innerHTML = '<div class="col-span-3 text-center text-body-sm text-on-surface-variant self-center">No monthly attendance uploaded yet.</div>';
                  lblWrap.innerHTML = '';
                }
              }
            }

            // Recent Notifications
            const notifHeading = [...document.querySelectorAll('h2')].find(h => /Recent Notifications/i.test(h.textContent));
            const notifList = notifHeading?.closest('div.bg-surface')?.querySelector('ul');
            if (notifList) {
              const notes = [];
              if (latest && Number(latest.percentage || 0) < 75) notes.push({ color: 'bg-danger', title: `Attendance below 75% (${latest.percentage}%)`, sub: `${latest.monthName} record` });
              if (mks.length) notes.push({ color: 'bg-primary', title: `Semester ${p.semester} marks published`, sub: `${mks.length} subject(s)` });
              notifList.innerHTML = notes.length ? notes.map(n => `<li class="py-2.5 flex items-center gap-2.5"><span class="w-2 h-2 rounded-full ${n.color} shrink-0"></span><div><p class="font-body text-body-md text-on-surface">${esc(n.title)}</p><p class="font-body text-body-sm text-on-surface-variant">${esc(n.sub)}</p></div></li>`).join('') : '<li class="py-4 text-body-sm text-on-surface-variant">No recent alerts.</li>';
            }
          }

          if (path.includes('my_attendance') || path.includes('student_mobile_attendance')) {
            const monthSel = document.getElementById('stu-month');
            const tbody = document.querySelector('tbody');
            const drawAttMonth = (rec) => {
              const conducted = rec ? Number(rec.totalClasses || 0) : 0;
              const attended = rec ? Number(rec.attendedClasses || 0) : 0;
              const absent = Math.max(0, conducted - attended);
              const pVal = rec ? Number(rec.percentage || 0) : 0;
              const setA = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
              setA('stu-kpi-absent', absent);
              setA('stu-kpi-attended', attended);
              setA('stu-kpi-conducted', conducted);
              setA('stu-kpi-pct', conducted ? pVal + '%' : '0.0%');
              setA('stu-sheet-meta', `Admission No: ${p.admissionNumber || p.rollNumber} • ${p.fullName} • ${p.academicYear} Sem ${p.semester} • ${rec ? rec.monthName + ' ' + rec.year : 'No records'}`);
              const badge = document.getElementById('stu-eligibility-badge');
              if (badge) {
                badge.textContent = !conducted ? 'Pending' : (pVal >= 75 ? 'Eligible (≥ 75%)' : 'Below 75%');
                badge.className = `px-3 py-1 rounded-full font-label text-label-sm ${!conducted ? 'bg-primary-surface text-on-primary-surface' : (pVal >= 75 ? 'bg-success-surface text-on-success-surface' : 'bg-danger-surface text-on-danger-surface')}`;
              }
              if (tbody) {
                const entries = rec?.entries || [];
                tbody.innerHTML = entries.length ? entries.map((en, i) => `<tr><td class="px-4 py-3 tabular-nums">${i + 1}</td><td class="px-4 py-3 font-medium">${esc(en.subjectName)}</td><td class="px-4 py-3 tabular-nums">${en.totalClasses}</td><td class="px-4 py-3 tabular-nums">${en.attendedClasses}</td><td class="px-4 py-3 tabular-nums">${Math.max(0, en.totalClasses - en.attendedClasses)}</td><td class="px-4 py-3 tabular-nums">${en.percentage}%</td><td class="px-4 py-3"><span class="px-2 py-0.5 rounded-full text-label-sm ${Number(en.percentage) >= 75 ? 'bg-success-surface text-on-success-surface' : 'bg-danger-surface text-on-danger-surface'}">${Number(en.percentage) >= 75 ? 'Eligible' : 'Below 75%'}</span></td></tr>`).join('') : '<tr><td colspan="7" class="px-4 py-8 text-center text-on-surface-variant">Attendance is coming soon for this month.</td></tr>';
              }
              const tfoot = document.getElementById('stu-att-tfoot');
              if (tfoot) {
                tfoot.innerHTML = conducted ? `<tr><td class="px-4 py-3" colspan="2">TOTAL</td><td class="px-4 py-3">${conducted}</td><td class="px-4 py-3">${attended}</td><td class="px-4 py-3">${absent}</td><td class="px-4 py-3">${pVal}%</td><td class="px-4 py-3"><span class="px-2 py-0.5 rounded-full text-label-sm ${pVal >= 75 ? 'bg-success-surface text-on-success-surface' : 'bg-danger-surface text-on-danger-surface'}">${pVal >= 75 ? 'Eligible' : 'Below 75%'}</span></td></tr>` : '';
              }
              const mobAttList = document.getElementById('mob-att-list');
              if (mobAttList) {
                const entries = rec?.entries || [];
                const topKpis = document.querySelectorAll('main section:first-of-type .text-headline-md-mobile');
                if (topKpis[0]) topKpis[0].textContent = absent;
                if (topKpis[1]) topKpis[1].textContent = attended;
                if (topKpis[2]) topKpis[2].textContent = conducted;
                if (topKpis[3]) topKpis[3].textContent = conducted ? pVal + '%' : '0.0%';
                const cumPct = document.querySelector('main section:nth-of-type(2) .text-headline-lg-mobile');
                const cumCls = document.querySelector('main section:nth-of-type(2) .text-on-surface-variant.tabular-nums');
                const cumBar = document.querySelector('main section:nth-of-type(2) .rounded-full > div');
                if (cumPct) cumPct.textContent = conducted ? pVal + '%' : '0.0%';
                if (cumCls) cumCls.textContent = `${attended} / ${conducted} classes`;
                if (cumBar) cumBar.style.width = pVal + '%';
                mobAttList.innerHTML = `<h2 class="font-title text-title-md text-on-surface">Subject-wise Breakdown</h2>` + (entries.length ? entries.map(en => {
                  const ep = Number(en.percentage || 0);
                  return `<article class="bg-surface border border-border rounded-xl p-4 flex flex-col gap-2.5"><div class="flex items-start justify-between gap-2"><div><h3 class="font-title text-title-sm text-on-surface">${esc(en.subjectName)}</h3><p class="font-body text-body-sm text-on-surface-variant tabular-nums">${en.attendedClasses} / ${en.totalClasses} classes</p></div><span class="px-2 py-0.5 rounded-full ${ep >= 75 ? 'bg-success-surface text-on-success-surface' : 'bg-danger-surface text-on-danger-surface'} font-label text-label-sm">${ep}%</span></div><div class="w-full h-2 rounded-full bg-background overflow-hidden"><div class="h-full ${ep >= 75 ? 'bg-success' : 'bg-danger'} rounded-full" style="width:${ep}%"></div></div></article>`;
                }).join('') : '<div class="bg-surface border border-border rounded-xl p-6 text-center text-body-sm text-on-surface-variant">Attendance is coming soon for this month.</div>');
              }
            };
            document.querySelectorAll('span').forEach(sp => {
              if (sp.textContent.trim() === 'Academic Year (Fixed)' && sp.nextElementSibling) sp.nextElementSibling.textContent = p.academicYear;
              if (sp.textContent.trim() === 'Semester (Fixed)' && sp.nextElementSibling) sp.nextElementSibling.textContent = `Semester ${p.semester}`;
            });
            if (monthSel && att.length) {
              monthSel.innerHTML = att.map((m, i) => `<option value="${i}" ${i === att.length - 1 ? 'selected' : ''}>${esc(m.monthName)} ${m.year}</option>`).join('');
              monthSel.onchange = () => drawAttMonth(att[Number(monthSel.value)]);
            }
            drawAttMonth(att.length ? att[att.length - 1] : null);
          }

          if (path.includes('my_marks') || path.includes('student_mobile_marks')) {
            const tbody = document.querySelector('tbody');
            const totalMax = mks.reduce((a, m) => a + Number(m.maxMarks || 30), 0);
            const totalObt = mks.reduce((a, m) => a + Number(m.totalMarks || m.mid1Marks || 0), 0);
            const overallM = pct(totalObt, totalMax);
            const setM = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
            setM('stu-marks-total', `${totalObt} / ${totalMax}`);
            setM('stu-marks-pct', mks.length ? overallM + '%' : '0.0%');
            setM('stu-marks-rank', '—');
            setM('stu-marks-meta', `Admission No: ${p.admissionNumber || p.rollNumber} • ${p.fullName} • ${p.academicYear} • Semester ${p.semester}`);
            if (tbody) {
              tbody.innerHTML = mks.length ? mks.map((m, i) => {
                const max = Number(m.maxMarks || 30), obt = Number(m.totalMarks || m.mid1Marks || 0), mp = pct(obt, max);
                return `<tr><td class="px-4 py-3 tabular-nums">${i + 1}</td><td class="px-4 py-3 font-medium">${esc(m.subjectName)}</td><td class="px-4 py-3 tabular-nums">${max}</td><td class="px-4 py-3 tabular-nums">${obt}</td><td class="px-4 py-3 tabular-nums">${mp}%</td><td class="px-4 py-3"><span class="px-2 py-0.5 rounded-full text-label-sm ${mp >= 40 ? 'bg-success-surface text-on-success-surface' : 'bg-danger-surface text-on-danger-surface'}">${mp >= 40 ? 'Pass' : 'Review'}</span></td></tr>`;
              }).join('') : '<tr><td colspan="6" class="px-4 py-8 text-center text-on-surface-variant">Your marks have not been published yet.</td></tr>';
            }
            const mkFoot = document.getElementById('stu-marks-tfoot');
            if (mkFoot) {
              mkFoot.innerHTML = mks.length ? `<tr><td class="px-4 py-3" colspan="2">TOTAL</td><td class="px-4 py-3">${totalMax}</td><td class="px-4 py-3">${totalObt}</td><td class="px-4 py-3">${overallM}%</td><td class="px-4 py-3"><span class="px-2 py-0.5 rounded-full text-label-sm ${overallM >= 40 ? 'bg-success-surface text-on-success-surface' : 'bg-danger-surface text-on-danger-surface'}">${overallM >= 40 ? 'Pass' : 'Review'}</span></td></tr>` : '';
            }
            const mobMarksList = document.getElementById('mob-marks-list');
            if (mobMarksList) {
              const semSel = document.querySelector('main select');
              const yrSub = document.querySelector('main h1')?.nextElementSibling;
              if (yrSub) yrSub.textContent = `${p.academicYear} • CSE – Data Science`;
              const sems = [...new Set([p.semester, ...mks.map(m => m.semester)].filter(Boolean))].sort((a, b) => a - b);
              if (semSel && sems.length) {
                semSel.innerHTML = sems.map(s => `<option value="${s}" ${Number(s) === Number(p.semester) ? 'selected' : ''}>Semester ${s}</option>`).join('');
              }
              let activeExam = 'mid1';
              const examTabs = [...document.querySelectorAll('.exam-tab')];
              const renderMobMarks = () => {
                const selSem = semSel ? Number(semSel.value || p.semester) : Number(p.semester);
                const examLabel = activeExam === 'mid1' ? 'Mid-Term 1' : activeExam === 'mid2' ? 'Mid-Term 2' : 'Semester External';
                const getObt = (m) => activeExam === 'mid1' ? m.mid1Marks : activeExam === 'mid2' ? m.mid2Marks : m.externalMarks;
                const getMax = (m) => activeExam === 'semester' ? 100 : 30;
                const gradeFor = (val, max) => {
                  const mp = pct(val, max);
                  return mp >= 90 ? 'O' : mp >= 80 ? 'A+' : mp >= 70 ? 'A' : mp >= 60 ? 'B+' : mp >= 50 ? 'B' : mp >= 40 ? 'C' : 'F';
                };
                const list = mks
                  .filter(m => !m.semester || Number(m.semester) === selSem)
                  .map(m => ({ m, val: getObt(m), max: getMax(m) }))
                  .filter(x => x.val != null && x.val !== '');
                const totObt = list.reduce((a, x) => a + Number(x.val), 0);
                const totMax = list.reduce((a, x) => a + Number(x.max), 0);
                const avgPct = pct(totObt, totMax);
                const examEl = document.getElementById('mob-mk-exam');
                const scoreEl = document.getElementById('mob-mk-score');
                if (examEl) examEl.textContent = examLabel;
                if (scoreEl) scoreEl.textContent = list.length ? `${totObt} / ${totMax} (${avgPct}%)` : '—';
                mobMarksList.innerHTML = list.length ? list.map(x => {
                  const obt = Number(x.val), max = Number(x.max), mp = pct(obt, max), g = gradeFor(obt, max);
                  return `<article class="bg-surface border border-border rounded-xl p-3.5 flex items-center justify-between gap-3"><div class="min-w-0"><h2 class="font-title text-title-sm text-on-surface truncate">${esc(x.m.subjectName)}</h2><p class="font-body text-body-sm text-on-surface-variant" style="margin:2px 0 0 0;">Grade: <strong class="text-primary">${g}</strong></p></div><div class="text-right shrink-0"><span class="font-headline text-title-md text-on-surface tabular-nums">${obt} / ${max}</span><p class="font-label text-label-sm ${mp >= 40 ? 'text-success' : 'text-danger'}" style="margin:2px 0 0 0;">${mp >= 40 ? 'Pass' : 'Review'}</p></div></article>`;
                }).join('') : `<div class="bg-surface border border-border rounded-xl p-6 text-center text-body-sm text-on-surface-variant">No ${examLabel} marks published for Semester ${selSem} yet.</div>`;
              };
              examTabs.forEach((btn, idx) => {
                btn.onclick = () => {
                  activeExam = idx === 0 ? 'mid1' : idx === 1 ? 'mid2' : 'semester';
                  examTabs.forEach((b, j) => {
                    b.className = j === idx
                      ? 'exam-tab py-2 rounded-lg bg-primary text-on-primary font-label text-label-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary'
                      : 'exam-tab py-2 rounded-lg text-on-surface-variant hover:text-on-surface font-label text-label-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary';
                  });
                  renderMobMarks();
                };
              });
              if (semSel) semSel.onchange = renderMobMarks;
              renderMobMarks();
            }
          }

          if (path.includes('student_mobile_notifications')) {
            const listEl = document.getElementById('mob-notif-list');
            const latest = att.length ? att[att.length - 1] : null;
            const notifs = [];
            if (latest) {
              const pVal = Number(latest.percentage || 0);
              notifs.push({ cat: 'Attendance', unread: true, title: pVal >= 75 ? `Attendance Eligible (${pVal}%)` : `Attendance Below 75% (${pVal}%)`, desc: `${latest.monthName} ${latest.year} cumulative attendance (${latest.attendedClasses}/${latest.totalClasses}).`, tone: pVal >= 75 ? 'border-l-success' : 'border-l-warning' });
              (latest.entries || []).filter(en => Number(en.totalClasses || 0) > 0 && Number(en.percentage || 0) < 75).forEach(en => {
                notifs.push({ cat: 'Attendance', unread: true, title: `${en.subjectName} Below 75%`, desc: `Currently at ${en.percentage}% (${en.attendedClasses}/${en.totalClasses} classes).`, tone: 'border-l-warning' });
              });
            }
            if (mks.length) {
              notifs.push({ cat: 'Marks', unread: true, title: `Semester ${p.semester} Marks Published`, desc: `${mks.length} subject mark record(s) are available in My Marks.`, tone: 'border-l-primary' });
            }
            const readStoreKey = `sm_read_notifs_${p.rollNumber || user.userId || 'stu'}`;
            let readSet = new Set();
            try { readSet = new Set(JSON.parse(localStorage.getItem(readStoreKey) || '[]')); } catch {}
            const notifKey = (n) => `${n.cat}:${n.title}:${n.desc}`;
            notifs.forEach(n => { n.key = notifKey(n); n.unread = !readSet.has(n.key); });
            let filterCat = 'All';
            const drawNotifs = () => {
              const items = notifs.filter(n => filterCat === 'All' || (filterCat === 'Unread' ? n.unread : n.cat === filterCat));
              const unreadCnt = notifs.filter(n => n.unread).length;
              const subP = document.querySelector('main p.text-body-sm');
              if (subP) subP.textContent = `${unreadCnt} unread update(s)`;
              const bellDot = document.querySelector('header a[aria-label="Notifications"] span.bg-danger');
              if (bellDot) bellDot.hidden = unreadCnt === 0;
              if (listEl) {
                listEl.innerHTML = items.length ? items.map(n => `<article class="bg-surface border-l-4 ${n.tone || 'border-l-primary'} border border-border rounded-xl p-4 flex flex-col gap-1"><span class="font-label text-label-sm text-primary">${esc(n.cat)}</span><h2 class="font-title text-title-sm text-on-surface">${esc(n.title)}</h2><p class="font-body text-body-sm text-on-surface-variant">${esc(n.desc)}</p></article>`).join('') : '<div class="bg-surface border border-border rounded-xl p-6 text-center text-body-sm text-on-surface-variant">No notifications in this category.</div>';
              }
            };
            drawNotifs();
            const chips = [...document.querySelectorAll('main button')].filter(b => /All|Unread|Attendance|Marks/.test(b.textContent));
            chips.forEach(b => {
              b.onclick = () => {
                const t = b.textContent.trim();
                filterCat = t.startsWith('All') ? 'All' : t.startsWith('Unread') ? 'Unread' : t;
                chips.forEach(x => { x.className = 'px-3 py-1.5 rounded-full bg-surface border border-border text-on-surface-variant font-label text-label-sm shrink-0'; });
                b.className = 'px-3 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm shrink-0';
                drawNotifs();
              };
            });
            const markBtn = [...document.querySelectorAll('main button')].find(b => /Mark all read/i.test(b.textContent));
            if (markBtn) markBtn.onclick = () => {
              notifs.forEach(n => { n.unread = false; readSet.add(n.key); });
              try { localStorage.setItem(readStoreKey, JSON.stringify([...readSet])); } catch {}
              drawNotifs();
              toast('All notifications marked as read.');
            };
          }

          if (path.includes('my_profile') || path.includes('student_mobile_profile')) {
            const setField = (labels, val) => {
              document.querySelectorAll('span').forEach((sp) => {
                if (labels.includes(sp.textContent.trim()) && sp.nextElementSibling) sp.nextElementSibling.textContent = val || '—';
              });
            };
            setField(['Student Name', 'Full Name'], p.fullName);
            setField(['Roll Number'], p.rollNumber);
            setField(['Date of Birth'], p.dateOfBirth);
            setField(['Blood Group'], p.bloodGroup);
            setField(['Admission Number'], p.admissionNumber);
            setField(['Father Name'], p.fatherName);
            setField(['Father Mobile Number', 'Father Mobile'], p.fatherMobile);
            setField(['Mother Name'], p.motherName);
            setField(['Mother Mobile Number', 'Mother Mobile'], p.motherMobile);
            setField(['Academic Year'], p.academicYear);
            setField(['Current Semester', 'Semester'], `Semester ${p.semester}`);
            setField(['Class / Section'], `${p.academicYear} CSE (DS)`);
            const regDigits = String(p.rollNumber || '').match(/^\d{2}/);
            setField(['Regulation'], regDigits ? `R${regDigits[0]}` : '—');
            const emailInp = document.getElementById('stu-email') || document.querySelector('input[type="email"]'); if (emailInp) emailInp.value = p.email || '';
            const mobInp = document.getElementById('stu-mobile') || document.querySelector('input[type="tel"]'); if (mobInp) mobInp.value = p.mobile || '';
            const yrSemPill = document.querySelector('main section:first-of-type span.rounded-full');
            if (yrSemPill && yrSemPill.textContent.trim() === '—') yrSemPill.textContent = `${p.academicYear} • Semester ${p.semester}`;
            const profAv = document.querySelector('main section:first-of-type .rounded-full');
            if (profAv && (p.hasPhoto || user.hasPhoto) && (p.photoUrl || user.photoUrl)) {
              loadProtectedPhoto(p.photoUrl || user.photoUrl, profAv, initials(p.fullName));
            }
            const contactForm = emailInp?.closest('form');
            if (contactForm) {
              contactForm.onsubmit = async (ev) => {
                ev.preventDefault();
                const btn = contactForm.querySelector('button[type="submit"]');
                await withButtonLoading(btn, async () => {
                  try {
                    const updated = await request('/api/student/profile', {
                      method: 'PUT',
                      body: JSON.stringify({ email: emailInp.value.trim(), mobile: mobInp.value.trim() })
                    });
                    emailInp.value = updated.email || '';
                    mobInp.value = updated.mobile || '';
                    toast('Contact details saved.');
                  } catch (err) { toast(err.message || 'Could not save contact details.', true); }
                }, 'Saving...');
              };
            }
            // Ensure profile photo card exists on Desktop My Profile only
            const mainEl = document.querySelector('main');
            if (!isMobile && mainEl && !document.getElementById('sm-stu-photo-card')) {
              const card = document.createElement('section');
              card.id = 'sm-stu-photo-card';
              card.className = 'bg-surface border border-border rounded-lg p-gutter-lg shadow-sm flex flex-wrap items-center justify-between gap-4';
              card.innerHTML = `<div class="flex items-center gap-4"><div id="sm-stu-photo-box" class="w-16 h-16 rounded-full bg-teal text-on-teal flex items-center justify-center font-headline text-title-lg overflow-hidden shrink-0">${initials(p.fullName || p.rollNumber)}</div><div><p class="font-title text-card-title text-on-surface">${esc(p.fullName || p.rollNumber)}</p><p class="font-body text-body-sm text-on-surface-variant tabular-nums">${esc(p.rollNumber)} • ${esc(p.academicYear || '')}</p></div></div><div><input id="sm-stu-photo-inp" type="file" accept="image/*" hidden><button type="button" id="sm-stu-photo-btn" class="px-4 py-2 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-label-md">Upload Photo</button></div>`;
              mainEl.insertBefore(card, mainEl.children[1] || null);
              const photoFlag = p.hasPhoto || user.hasPhoto;
              const photoSrc = p.photoUrl || user.photoUrl;
              if (photoFlag && photoSrc) loadProtectedPhoto(photoSrc, document.getElementById('sm-stu-photo-box'), initials(p.fullName));
              document.getElementById('sm-stu-photo-btn').onclick = () => document.getElementById('sm-stu-photo-inp').click();
              document.getElementById('sm-stu-photo-inp').onchange = async (ev) => {
                const f = ev.target.files?.[0]; if (!f) return;
                const fd = new FormData(); fd.append('file', f);
                await withButtonLoading(document.getElementById('sm-stu-photo-btn'), async () => {
                  try {
                    const u = await request('/api/auth/me/photo', { method: 'POST', body: fd });
                    if (u.hasPhoto && u.photoUrl) {
                      loadProtectedPhoto(u.photoUrl, document.getElementById('sm-stu-photo-box'), initials(p.fullName));
                      applyTopUser(p.fullName, p.rollNumber, true, u.photoUrl);
                    }
                    toast('Profile photo updated.');
                  } catch (err) { toast(err.message, true); }
                }, 'Uploading...');
              };
            }
          }
        } catch (err) { toast(err.message || 'Could not load student data', true); }
        finally { hidePageSkeleton(); }
      })();
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(run, 0));
  else setTimeout(run, 0);
})();
