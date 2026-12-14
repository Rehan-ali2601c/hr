(function () {
  'use strict';

  /* ============================================================
     Helpers
  ============================================================ */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const pad = (n) => String(n).padStart(2, '0');
  const STORAGE_KEY = 'ipecs_hr_v1';

  const money = (n) => 'Rs ' + Number(n || 0).toLocaleString('en-PK');

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
  }

  function initials(name) {
    return String(name || '?').trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
  }

  function todayISO() {
    const d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function nowTime() {
    const d = new Date();
    return pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function fmtDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso + 'T00:00:00');
    if (isNaN(d)) return iso;
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function daysBetween(a, b) {
    const ms = new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00');
    return Math.max(1, Math.round(ms / 86400000) + 1);
  }

  /* ============================================================
     Default sample data
  ============================================================ */
  function defaultData() {
    const employees = [
      { id: 1, name: 'Shahzaman Ali', role: 'HR Administrator', dept: 'Human Resources', office: 'Karachi', status: 'Active', email: 'shahzaman.ali@ipecs.pk', phone: '+92 300 1234567', joined: '2021-03-15', leave: { annual: 14, sick: 8, casual: 5 } },
      { id: 2, name: 'Ayesha Khan', role: 'Senior Software Engineer', dept: 'Engineering', office: 'Karachi', status: 'Active', email: 'ayesha.khan@ipecs.pk', phone: '+92 301 2345678', joined: '2019-07-01', leave: { annual: 11, sick: 10, casual: 6 } },
      { id: 3, name: 'Bilal Ahmed', role: 'Finance Analyst', dept: 'Finance', office: 'Hyderabad', status: 'Active', email: 'bilal.ahmed@ipecs.pk', phone: '+92 302 3456789', joined: '2020-01-20', leave: { annual: 18, sick: 9, casual: 7 } },
      { id: 4, name: 'Sana Tariq', role: 'UX Designer', dept: 'Design', office: 'Karachi', status: 'Active', email: 'sana.tariq@ipecs.pk', phone: '+92 303 4567890', joined: '2022-05-10', leave: { annual: 16, sick: 7, casual: 8 } },
      { id: 5, name: 'Usman Raza', role: 'Operations Manager', dept: 'Operations', office: 'Sukkur', status: 'Active', email: 'usman.raza@ipecs.pk', phone: '+92 304 5678901', joined: '2018-11-05', leave: { annual: 20, sick: 10, casual: 4 } },
      { id: 6, name: 'Fatima Noor', role: 'Recruitment Specialist', dept: 'Human Resources', office: 'Karachi', status: 'Active', email: 'fatima.noor@ipecs.pk', phone: '+92 305 6789012', joined: '2021-09-12', leave: { annual: 13, sick: 9, casual: 6 } },
      { id: 7, name: 'Hamza Sheikh', role: 'Backend Developer', dept: 'Engineering', office: 'Hyderabad', status: 'On Leave', email: 'hamza.sheikh@ipecs.pk', phone: '+92 306 7890123', joined: '2020-06-18', leave: { annual: 6, sick: 3, casual: 5 } },
      { id: 8, name: 'Zara Malik', role: 'Marketing Lead', dept: 'Marketing', office: 'Karachi', status: 'Active', email: 'zara.malik@ipecs.pk', phone: '+92 307 8901234', joined: '2019-02-25', leave: { annual: 15, sick: 8, casual: 7 } },
      { id: 9, name: 'Imran Qureshi', role: 'Data Analyst', dept: 'Analytics', office: 'Sukkur', status: 'Probation', email: 'imran.qureshi@ipecs.pk', phone: '+92 308 9012345', joined: '2026-10-01', leave: { annual: 5, sick: 4, casual: 3 } },
      { id: 10, name: 'Nida Hussain', role: 'Customer Success Manager', dept: 'Client Services', office: 'Karachi', status: 'Active', email: 'nida.hussain@ipecs.pk', phone: '+92 309 0123456', joined: '2021-12-06', leave: { annual: 17, sick: 10, casual: 6 } },
      { id: 11, name: 'Kamran Ali', role: 'QA Engineer', dept: 'Engineering', office: 'Hyderabad', status: 'Active', email: 'kamran.ali@ipecs.pk', phone: '+92 310 1234567', joined: '2022-08-22', leave: { annual: 12, sick: 7, casual: 8 } },
      { id: 12, name: 'Hira Baloch', role: 'Business Consultant', dept: 'Consulting', office: 'Sukkur', status: 'On Leave', email: 'hira.baloch@ipecs.pk', phone: '+92 311 2345678', joined: '2020-04-14', leave: { annual: 8, sick: 5, casual: 4 } }
    ];

    const attendance = [
      { empId: 1, checkIn: '09:02', checkOut: null, mode: 'Head Office', status: 'Present' },
      { empId: 2, checkIn: '08:55', checkOut: '17:30', mode: 'Head Office', status: 'Present' },
      { empId: 3, checkIn: '09:41', checkOut: null, mode: 'Field Visit', status: 'Late' },
      { empId: 4, checkIn: '09:00', checkOut: null, mode: 'Remote', status: 'Present' },
      { empId: 5, checkIn: '08:48', checkOut: '17:10', mode: 'Head Office', status: 'Present' },
      { empId: 6, checkIn: '09:25', checkOut: null, mode: 'Head Office', status: 'Late' },
      { empId: 7, checkIn: null, checkOut: null, mode: null, status: 'On Leave' },
      { empId: 8, checkIn: '09:05', checkOut: null, mode: 'Remote', status: 'Present' },
      { empId: 9, checkIn: '09:12', checkOut: null, mode: 'Field Visit', status: 'Late' },
      { empId: 10, checkIn: '08:59', checkOut: '17:05', mode: 'Head Office', status: 'Present' },
      { empId: 11, checkIn: null, checkOut: null, mode: null, status: 'Absent' },
      { empId: 12, checkIn: null, checkOut: null, mode: null, status: 'On Leave' }
    ];

    const leaveRequests = [
      { id: 1, empId: 2, type: 'Annual', start: '2026-12-20', end: '2026-12-24', reason: 'Family vacation planned in advance.', status: 'Pending', applied: '2026-12-10' },
      { id: 2, empId: 7, type: 'Sick', start: '2026-12-14', end: '2026-12-16', reason: 'Medical treatment and recovery.', status: 'Approved', applied: '2026-12-13' },
      { id: 3, empId: 5, type: 'Casual', start: '2026-12-18', end: '2026-12-18', reason: 'Personal errand at the bank.', status: 'Pending', applied: '2026-12-14' },
      { id: 4, empId: 10, type: 'Annual', start: '2026-12-28', end: '2027-01-02', reason: 'Year-end holidays with family.', status: 'Pending', applied: '2026-12-12' },
      { id: 5, empId: 11, type: 'Sick', start: '2026-12-10', end: '2026-12-11', reason: 'Flu and fever.', status: 'Rejected', applied: '2026-12-09' }
    ];

    const payroll = [
      { empId: 1, base: 280000, deductions: 18000, status: 'Paid' },
      { empId: 2, base: 240000, deductions: 15000, status: 'Paid' },
      { empId: 3, base: 165000, deductions: 10000, status: 'Pending' },
      { empId: 4, base: 155000, deductions: 9000, status: 'Paid' },
      { empId: 5, base: 210000, deductions: 12000, status: 'Pending' },
      { empId: 6, base: 140000, deductions: 8000, status: 'Paid' },
      { empId: 7, base: 195000, deductions: 11000, status: 'Pending' },
      { empId: 8, base: 185000, deductions: 10500, status: 'Paid' },
      { empId: 9, base: 120000, deductions: 6000, status: 'Pending' },
      { empId: 10, base: 160000, deductions: 9500, status: 'Paid' },
      { empId: 11, base: 150000, deductions: 8500, status: 'Pending' },
      { empId: 12, base: 175000, deductions: 10000, status: 'Pending' }
    ];

    const positions = [
      { id: 1, title: 'Senior React Developer', dept: 'Engineering', office: 'Karachi', type: 'Full-time', applicants: 3 },
      { id: 2, title: 'HR Business Partner', dept: 'Human Resources', office: 'Karachi', type: 'Full-time', applicants: 2 },
      { id: 3, title: 'Financial Analyst', dept: 'Finance', office: 'Hyderabad', type: 'Full-time', applicants: 1 },
      { id: 4, title: 'Data Engineer', dept: 'Analytics', office: 'Sukkur', type: 'Remote', applicants: 1 }
    ];

    const applicants = [
      { name: 'Ali Hassan', role: 'Senior React Developer', status: 'Interview' },
      { name: 'Mehwish Iqbal', role: 'Senior React Developer', status: 'Applied' },
      { name: 'Danish Ali', role: 'HR Business Partner', status: 'Hired' },
      { name: 'Rabia Shah', role: 'Financial Analyst', status: 'Interview' },
      { name: 'Owais Ahmed', role: 'Data Engineer', status: 'Applied' }
    ];

    const weekly = [
      { d: 'Mon', v: 9 },
      { d: 'Tue', v: 11 },
      { d: 'Wed', v: 10 },
      { d: 'Thu', v: 12 },
      { d: 'Fri', v: 8 }
    ];

    const activity = [
      { text: '<strong>Fatima Noor</strong> requested 1 day of casual leave', tone: 'amber', time: '12 min ago' },
      { text: '<strong>Ayesha Khan</strong> checked in at 08:55 · Head Office', tone: 'green', time: '34 min ago' },
      { text: 'Payroll for <strong>6 employees</strong> marked as paid', tone: 'sky', time: '1 hr ago' },
      { text: '<strong>Ali Hassan</strong> moved to Interview — Senior React Developer', tone: 'sky', time: '2 hrs ago' },
      { text: '<strong>Kamran Ali</strong> marked absent today', tone: 'red', time: '3 hrs ago' },
      { text: '<strong>Danish Ali</strong> hired for HR Business Partner', tone: 'green', time: 'Yesterday' }
    ];

    return {
      employees,
      attendance,
      leaveRequests,
      payroll,
      positions,
      applicants,
      weekly,
      activity,
      punch: null,
      role: 'hr',
      nextEmployeeId: 13,
      nextLeaveId: 6
    };
  }

  /* ============================================================
     State + persistence
  ============================================================ */
  let data;
  const ui = {
    attendanceSearch: '',
    attendanceFilter: 'all',
    employeeSearch: '',
    leaveFilter: 'all'
  };

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultData();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultData(), parsed);
    } catch (e) {
      return defaultData();
    }
  }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) { /* ignore */ }
  }

  const empById = (id) => data.employees.find((e) => e.id === id);

  /* ============================================================
     Toast
  ============================================================ */
  function toast(msg, type) {
    const container = $('#toastContainer');
    const el = document.createElement('div');
    el.className = 'toast ' + (type || '');
    el.innerHTML = '<span class="dot"></span><span>' + esc(msg) + '</span>';
    container.appendChild(el);
    setTimeout(() => {
      el.classList.add('out');
      setTimeout(() => el.remove(), 300);
    }, 2800);
  }

  /* ============================================================
     Activity feed
  ============================================================ */
  function addActivity(text, tone) {
    data.activity.unshift({ text, tone: tone || '', time: 'Just now' });
    if (data.activity.length > 14) data.activity.length = 14;
    save();
    renderActivity();
  }

  function renderActivity() {
    $('#activityFeed').innerHTML = data.activity.map((a) => (
      '<li><span class="activity-dot ' + esc(a.tone) + '"></span>' +
      '<div><div class="activity-text">' + a.text + '</div>' +
      '<div class="activity-time">' + esc(a.time) + '</div></div></li>'
    )).join('');
  }

  /* ============================================================
     Dashboard
  ============================================================ */
  function renderDashboard() {
    const present = data.attendance.filter((a) => a.status === 'Present' || a.status === 'Late').length;
    const pending = data.leaveRequests.filter((r) => r.status === 'Pending').length;

    $('#kpiEmployees').textContent = data.employees.length;
    $('#kpiPresent').textContent = present;
    $('#kpiLeave').textContent = pending;
    $('#kpiPositions').textContent = data.positions.length;

    const max = Math.max(1, ...data.weekly.map((w) => w.v));
    $('#weeklyChart').innerHTML = data.weekly.map((w) => {
      const h = Math.round((w.v / max) * 100);
      return '<div class="chart-col">' +
        '<div class="chart-bar-wrap"><div class="chart-bar" style="height:' + h + '%"><span>' + w.v + '</span></div></div>' +
        '<div class="chart-label">' + esc(w.d) + '</div></div>';
    }).join('');

    renderActivity();
  }

  /* ============================================================
     Attendance
  ============================================================ */
  const statusClass = {
    Present: 'present', Late: 'late', Absent: 'absent', 'On Leave': 'leave',
    Active: 'active', Probation: 'probation', Pending: 'pending',
    Approved: 'approved', Rejected: 'rejected', Paid: 'paid',
    Applied: 'applied', Interview: 'interview', Hired: 'hired'
  };

  function renderAttendanceTable() {
    const q = ui.attendanceSearch.trim().toLowerCase();
    const filter = ui.attendanceFilter;
    const tbody = $('#attendanceTable tbody');

    const rows = data.attendance.map((a) => ({ a, emp: empById(a.empId) }))
      .filter((r) => r.emp)
      .filter((r) => filter === 'all' || r.a.status === filter)
      .filter((r) => !q || r.emp.name.toLowerCase().includes(q) || r.emp.office.toLowerCase().includes(q));

    $('#attendanceCount').textContent = rows.length + ' of ' + data.attendance.length + ' employees shown';

    tbody.innerHTML = rows.map(({ a, emp }) => {
      const sc = statusClass[a.status] || 'leave';
      const select = '<select class="status-select" data-emp="' + emp.id + '">' +
        ['Present', 'Late', 'Absent', 'On Leave'].map((s) =>
          '<option value="' + s + '"' + (s === a.status ? ' selected' : '') + '>' + s + '</option>'
        ).join('') + '</select>';

      return '<tr>' +
        '<td><div class="emp-cell"><div class="avatar">' + esc(initials(emp.name)) + '</div>' +
          '<div><strong>' + esc(emp.name) + '</strong><span>' + esc(emp.role) + '</span></div></div></td>' +
        '<td>' + esc(emp.office) + '</td>' +
        '<td>' + (a.checkIn || '—') + '</td>' +
        '<td>' + (a.checkOut || '—') + '</td>' +
        '<td>' + (a.mode ? '<span class="mode-tag">' + esc(a.mode) + '</span>' : '—') + '</td>' +
        '<td><span class="badge ' + sc + '">' + esc(a.status) + '</span></td>' +
        '<td class="hr-only-col">' + select + '</td>' +
      '</tr>';
    }).join('');

    $('#attendanceEmpty').hidden = rows.length > 0;
  }

  function setAttendanceStatus(empId, status) {
    const rec = data.attendance.find((a) => a.empId === empId);
    const emp = empById(empId);
    if (!rec || !emp) return;
    rec.status = status;
    if (status === 'On Leave' || status === 'Absent') {
      rec.checkIn = rec.checkIn || null;
    }
    save();
    renderAttendanceTable();
    renderDashboard();
    toast(emp.name + ' marked ' + status, status === 'Absent' ? 'error' : 'success');
    addActivity('<strong>' + esc(emp.name) + '</strong> marked ' + status + ' by HR', status === 'Absent' ? 'red' : 'amber');
  }

  function renderPunch() {
    const btn = $('#punchBtn');
    const status = $('#punchStatus');
    const p = data.punch;

    if (!p || p.date !== todayISO()) {
      btn.textContent = 'Check In';
      btn.className = 'btn primary block';
      btn.disabled = false;
      $('#workMode').value = 'Head Office';
      status.innerHTML = 'You have not checked in yet today.';
      return;
    }
    $('#workMode').value = p.mode || 'Head Office';
    if (p.in && !p.out) {
      btn.textContent = 'Check Out';
      btn.className = 'btn checkout block';
      btn.disabled = false;
      status.innerHTML = 'Checked in at <strong>' + p.in + '</strong> · ' + esc(p.mode);
    } else if (p.in && p.out) {
      btn.textContent = 'Day Completed';
      btn.className = 'btn ghost block';
      btn.disabled = true;
      status.innerHTML = 'In <strong>' + p.in + '</strong> · Out <strong>' + p.out + '</strong> · ' + esc(p.mode);
    }
  }

  function punch() {
    const mode = $('#workMode').value;
    let p = data.punch;
    if (!p || p.date !== todayISO()) {
      p = data.punch = { date: todayISO(), in: null, out: null, mode };
    }
    const rec = data.attendance.find((a) => a.empId === 1);

    if (!p.in) {
      p.in = nowTime();
      p.mode = mode;
      const late = p.in > '09:15';
      if (rec) {
        rec.checkIn = p.in;
        rec.mode = mode;
        rec.status = late ? 'Late' : 'Present';
      } else {
        data.attendance.push({ empId: 1, checkIn: p.in, checkOut: null, mode, status: late ? 'Late' : 'Present' });
      }
      toast('Checked in at ' + p.in, 'success');
      addActivity('<strong>Shahzaman Ali</strong> checked in at ' + p.in + ' · ' + esc(mode), 'green');
    } else if (!p.out) {
      p.out = nowTime();
      p.mode = mode;
      if (rec) { rec.checkOut = p.out; rec.mode = mode; }
      toast('Checked out at ' + p.out, 'success');
      addActivity('<strong>Shahzaman Ali</strong> checked out at ' + p.out, 'sky');
    }

    save();
    renderPunch();
    renderAttendanceTable();
    renderDashboard();
  }

  /* ============================================================
     Employees
  ============================================================ */
  function renderEmployeesTable() {
    const q = ui.employeeSearch.trim().toLowerCase();
    const tbody = $('#employeesTable tbody');

    const rows = data.employees.filter((e) => {
      if (!q) return true;
      return [e.name, e.role, e.dept, e.office, e.email].join(' ').toLowerCase().includes(q);
    });

    $('#employeeCount').textContent = rows.length + ' of ' + data.employees.length + ' employees';

    tbody.innerHTML = rows.map((e) => (
      '<tr class="clickable-row" data-id="' + e.id + '">' +
        '<td><div class="emp-cell"><div class="avatar">' + esc(initials(e.name)) + '</div>' +
          '<div><strong>' + esc(e.name) + '</strong><span>' + esc(e.office) + ' Office</span></div></div></td>' +
        '<td>' + esc(e.role) + '</td>' +
        '<td>' + esc(e.dept) + '</td>' +
        '<td>' + esc(e.office) + '</td>' +
        '<td><span class="badge ' + (statusClass[e.status] || 'active') + '">' + esc(e.status) + '</span></td>' +
        '<td>' + esc(e.email) + '</td>' +
      '</tr>'
    )).join('');

    $('#employeesEmpty').hidden = rows.length > 0;
  }

  function openDrawer(id) {
    const e = empById(id);
    if (!e) return;
    $('#drawerBody').innerHTML =
      '<div class="profile-top">' +
        '<div class="avatar">' + esc(initials(e.name)) + '</div>' +
        '<div><h3>' + esc(e.name) + '</h3><p>' + esc(e.role) + ' · ' + esc(e.dept) + '</p></div>' +
      '</div>' +
      '<div class="profile-stats">' +
        '<div class="profile-stat"><span>Email</span><strong>' + esc(e.email) + '</strong></div>' +
        '<div class="profile-stat"><span>Phone</span><strong>' + esc(e.phone) + '</strong></div>' +
        '<div class="profile-stat"><span>Office</span><strong>' + esc(e.office) + '</strong></div>' +
        '<div class="profile-stat"><span>Status</span><strong>' + esc(e.status) + '</strong></div>' +
        '<div class="profile-stat"><span>Department</span><strong>' + esc(e.dept) + '</strong></div>' +
        '<div class="profile-stat"><span>Joined</span><strong>' + fmtDate(e.joined) + '</strong></div>' +
      '</div>' +
      '<p class="drawer-section-title">Leave Balance (days)</p>' +
      '<div class="leave-balance">' +
        '<div class="balance-item annual"><span class="num">' + e.leave.annual + '</span><span class="lbl">Annual</span></div>' +
        '<div class="balance-item sick"><span class="num">' + e.leave.sick + '</span><span class="lbl">Sick</span></div>' +
        '<div class="balance-item casual"><span class="num">' + e.leave.casual + '</span><span class="lbl">Casual</span></div>' +
      '</div>' +
      '<p class="drawer-section-title">Recent Leave Requests</p>' +
      renderEmployeeLeave(e.id);

    $('#employeeDrawer').classList.add('show');
    $('#drawerScrim').classList.add('show');
  }

  function renderEmployeeLeave(empId) {
    const reqs = data.leaveRequests.filter((r) => r.empId === empId).slice(0, 4);
    if (!reqs.length) return '<p class="empty-state" style="padding:14px">No leave requests on record.</p>';
    return '<div class="payslip-rows">' + reqs.map((r) => (
      '<div class="payslip-row"><span>' + esc(r.type) + ' · ' + fmtDate(r.start) + '</span>' +
      '<span class="badge ' + (statusClass[r.status] || 'pending') + '">' + esc(r.status) + '</span></div>'
    )).join('') + '</div>';
  }

  function closeDrawer() {
    $('#employeeDrawer').classList.remove('show');
    $('#drawerScrim').classList.remove('show');
  }

  function addEmployee(e) {
    e.preventDefault();
    const name = $('#empName').value.trim();
    const role = $('#empRole').value.trim();
    const dept = $('#empDept').value.trim();
    const office = $('#empOffice').value;
    const email = $('#empEmail').value.trim();
    const status = $('#empStatus').value;
    if (!name || !role || !dept || !email) { toast('Please fill in all fields', 'error'); return; }

    const id = data.nextEmployeeId++;
    data.employees.push({
      id, name, role, dept, office, status, email,
      phone: '+92 300 0000000',
      joined: todayISO(),
      leave: { annual: 20, sick: 10, casual: 8 }
    });
    data.payroll.push({ empId: id, base: 120000, deductions: 6000, status: 'Pending' });

    save();
    closeModal('employeeModal');
    $('#addEmployeeForm').reset();
    renderEmployeesTable();
    renderLeaveEmployeeOptions();
    renderPayroll();
    renderDashboard();
    toast(name + ' added to the directory', 'success');
    addActivity('<strong>' + esc(name) + '</strong> joined as ' + esc(role), 'green');
  }

  /* ============================================================
     Leave
  ============================================================ */
  function renderLeaveEmployeeOptions() {
    $('#leaveEmployee').innerHTML = data.employees.map((e) =>
      '<option value="' + e.id + '">' + esc(e.name) + ' — ' + esc(e.dept) + '</option>'
    ).join('');
  }

  function renderLeaveTable() {
    const filter = ui.leaveFilter;
    const tbody = $('#leaveTable tbody');
    const rows = data.leaveRequests.filter((r) => filter === 'all' || r.status === filter);

    $('#leaveCount').textContent = rows.length + ' request' + (rows.length === 1 ? '' : 's') + ' shown';

    tbody.innerHTML = rows.map((r) => {
      const emp = empById(r.empId);
      if (!emp) return '';
      const actions = r.status === 'Pending'
        ? '<div class="row-actions">' +
            '<button class="btn small success" data-approve="' + r.id + '">Approve</button>' +
            '<button class="btn small danger" data-reject="' + r.id + '">Reject</button>' +
          '</div>'
        : '<span style="color:#94a3b8">—</span>';
      return '<tr>' +
        '<td><div class="emp-cell"><div class="avatar">' + esc(initials(emp.name)) + '</div>' +
          '<div><strong>' + esc(emp.name) + '</strong><span>' + esc(emp.dept) + '</span></div></div></td>' +
        '<td>' + esc(r.type) + '</td>' +
        '<td><div class="leave-dates">' + fmtDate(r.start) + '<span>to ' + fmtDate(r.end) + ' · ' + daysBetween(r.start, r.end) + ' day(s)</span></div></td>' +
        '<td class="reason-cell">' + esc(r.reason) + '</td>' +
        '<td><span class="badge ' + (statusClass[r.status] || 'pending') + '">' + esc(r.status) + '</span></td>' +
        '<td class="hr-only-col">' + actions + '</td>' +
      '</tr>';
    }).join('');

    $('#leaveEmpty').hidden = rows.length > 0;
  }

  function decideLeave(id, decision) {
    const r = data.leaveRequests.find((x) => x.id === id);
    if (!r) return;
    const emp = empById(r.empId);
    r.status = decision;
    save();
    renderLeaveTable();
    renderDashboard();
    toast('Leave ' + decision.toLowerCase() + (emp ? ' for ' + emp.name : ''), decision === 'Approved' ? 'success' : 'error');
    addActivity('Leave request by <strong>' + esc(emp ? emp.name : 'employee') + '</strong> ' + decision.toLowerCase(), decision === 'Approved' ? 'green' : 'red');
  }

  function submitLeave(ev) {
    ev.preventDefault();
    const empId = Number($('#leaveEmployee').value);
    const type = $('#leaveType').value;
    const start = $('#leaveStart').value;
    const end = $('#leaveEnd').value;
    const reason = $('#leaveReason').value.trim();

    if (!start || !end || !reason) { toast('Please complete the form', 'error'); return; }
    if (end < start) { toast('End date cannot be before start date', 'error'); return; }

    data.leaveRequests.unshift({
      id: data.nextLeaveId++,
      empId, type, start, end, reason,
      status: 'Pending',
      applied: todayISO()
    });
    save();
    $('#leaveForm').reset();
    renderLeaveTable();
    renderDashboard();
    const emp = empById(empId);
    toast('Leave request submitted', 'success');
    addActivity('<strong>' + esc(emp ? emp.name : 'Employee') + '</strong> requested ' + esc(type) + ' leave', 'amber');
  }

  /* ============================================================
     Payroll & Hiring
  ============================================================ */
  function renderPayroll() {
    const now = new Date();
    const period = now.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    $('#payrollPeriod').textContent = 'Salary cycle — ' + period;

    let totalNet = 0;
    const tbody = $('#payrollTable tbody');
    tbody.innerHTML = data.payroll.map((p) => {
      const emp = empById(p.empId);
      if (!emp) return '';
      const net = p.base - p.deductions;
      totalNet += net;
      const paid = p.status === 'Paid';
      const actions =
        '<div class="row-actions">' +
          (paid ? '' : '<button class="btn small success" data-pay="' + emp.id + '">Mark Paid</button>') +
          '<button class="btn small sky" data-payslip="' + emp.id + '">Payslip</button>' +
        '</div>';
      return '<tr>' +
        '<td><div class="emp-cell"><div class="avatar">' + esc(initials(emp.name)) + '</div>' +
          '<div><strong>' + esc(emp.name) + '</strong><span>' + esc(emp.dept) + '</span></div></div></td>' +
        '<td>' + money(p.base) + '</td>' +
        '<td>' + money(p.deductions) + '</td>' +
        '<td><strong>' + money(net) + '</strong></td>' +
        '<td><span class="badge ' + (paid ? 'paid' : 'pending') + '">' + esc(p.status) + '</span></td>' +
        '<td class="hr-only-col">' + actions + '</td>' +
      '</tr>';
    }).join('');

    $('#payrollTotal').textContent = 'Net payroll: ' + money(totalNet);

    $('#positionsList').innerHTML = data.positions.map((p) => (
      '<li class="position-item">' +
        '<div><strong>' + esc(p.title) + '</strong><span>' + esc(p.dept) + ' · ' + esc(p.office) + '</span></div>' +
        '<div class="position-meta"><span class="pill sky">' + esc(p.type) + '</span><br>' +
        esc(p.applicants) + ' applicant' + (p.applicants === 1 ? '' : 's') + '</div>' +
      '</li>'
    )).join('');
    $('#positionCount').textContent = data.positions.length + ' open';

    $('#applicantsList').innerHTML = data.applicants.map((a) => (
      '<li class="applicant-item">' +
        '<div class="avatar">' + esc(initials(a.name)) + '</div>' +
        '<div class="applicant-info"><strong>' + esc(a.name) + '</strong><span>' + esc(a.role) + '</span></div>' +
        '<span class="badge ' + (statusClass[a.status] || 'applied') + '">' + esc(a.status) + '</span>' +
      '</li>'
    )).join('');
  }

  function markPaid(empId) {
    const p = data.payroll.find((x) => x.empId === empId);
    const emp = empById(empId);
    if (!p || !emp) return;
    p.status = 'Paid';
    save();
    renderPayroll();
    toast('Salary marked paid for ' + emp.name, 'success');
    addActivity('Salary for <strong>' + esc(emp.name) + '</strong> marked as paid', 'sky');
  }

  function openPayslip(empId) {
    const p = data.payroll.find((x) => x.empId === empId);
    const emp = empById(empId);
    if (!p || !emp) return;
    const net = p.base - p.deductions;
    const period = new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

    $('#payslipBody').innerHTML =
      '<div class="payslip-brand">' +
        '<div><h3>IPECS Consulting</h3><p>Payslip — ' + esc(period) + '</p></div>' +
        '<span class="badge ' + (p.status === 'Paid' ? 'paid' : 'pending') + '">' + esc(p.status) + '</span>' +
      '</div>' +
      '<div class="payslip-rows">' +
        '<div class="payslip-row"><span>Employee</span><strong>' + esc(emp.name) + '</strong></div>' +
        '<div class="payslip-row"><span>Designation</span><strong>' + esc(emp.role) + '</strong></div>' +
        '<div class="payslip-row"><span>Department</span><strong>' + esc(emp.dept) + '</strong></div>' +
        '<div class="payslip-row"><span>Office</span><strong>' + esc(emp.office) + '</strong></div>' +
        '<div class="payslip-row"><span>Base Salary</span><strong>' + money(p.base) + '</strong></div>' +
        '<div class="payslip-row"><span>Deductions</span><strong>− ' + money(p.deductions) + '</strong></div>' +
      '</div>' +
      '<div class="payslip-total"><span>Net Pay</span><strong>' + money(net) + '</strong></div>' +
      '<p class="payslip-note">This is a system-generated demo payslip for IPECS Consulting.</p>';

    openModal('payslip');
  }

  /* ============================================================
     Modals
  ============================================================ */
  function openModal(name) { $('#' + name + 'Scrim').classList.add('show'); }
  function closeModal(name) { $('#' + name + 'Scrim').classList.remove('show'); }

  /* ============================================================
     Navigation
  ============================================================ */
  const subtitles = {
    dashboard: 'Overview of your organization',
    attendance: 'Track daily check-ins across all offices',
    employees: 'Browse and manage your people directory',
    leave: 'Review and manage leave applications',
    payroll: 'Salary overview and active hiring pipeline'
  };

  function goTo(page) {
    $$('.nav-item').forEach((b) => b.classList.toggle('active', b.dataset.page === page));
    $$('.page').forEach((p) => p.classList.toggle('active', p.id === 'page-' + page));
    $('#pageSubtitle').textContent = subtitles[page] || '';
    closeSidebar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openSidebar() {
    $('#sidebar').classList.add('open');
    $('#scrim').classList.add('show');
  }
  function closeSidebar() {
    $('#sidebar').classList.remove('open');
    $('#scrim').classList.remove('show');
  }

  /* ============================================================
     Role
  ============================================================ */
  function setRole(role) {
    data.role = role;
    save();
    document.body.classList.toggle('role-employee', role === 'employee');
    $('#roleSwitcher').value = role;
    $('#sidebarRole').textContent = role === 'employee' ? 'Employee' : 'HR Administrator';
    const addBtn = $('#openAddEmployee');
    if (addBtn) addBtn.style.display = role === 'employee' ? 'none' : '';
    toast('Switched to ' + (role === 'employee' ? 'Employee' : 'HR Admin') + ' view', 'success');
  }

  /* ============================================================
     Clock
  ============================================================ */
  function tickClock() {
    const d = new Date();
    $('#liveClock').textContent = d.toLocaleTimeString('en-GB');
    $('#liveDate').textContent = d.toLocaleDateString('en-GB', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });
  }

  /* ============================================================
     Init / Events
  ============================================================ */
  function renderAll() {
    renderDashboard();
    renderAttendanceTable();
    renderEmployeesTable();
    renderLeaveEmployeeOptions();
    renderLeaveTable();
    renderPayroll();
    renderPunch();
  }

  function resetDemo() {
    if (!window.confirm('Reset all demo data to the original sample records?')) return;
    data = defaultData();
    save();
    ui.attendanceSearch = '';
    ui.attendanceFilter = 'all';
    ui.employeeSearch = '';
    ui.leaveFilter = 'all';
    $('#attendanceSearch').value = '';
    $('#attendanceFilter').value = 'all';
    $('#employeeSearch').value = '';
    $('#globalSearch').value = '';
    $('#leaveFilter').value = 'all';
    document.body.classList.remove('role-employee');
    $('#roleSwitcher').value = 'hr';
    $('#sidebarRole').textContent = 'HR Administrator';
    $('#openAddEmployee').style.display = '';
    renderAll();
    toast('Demo data restored', 'success');
  }

  function bind() {
    $$('.nav-item').forEach((b) => b.addEventListener('click', () => goTo(b.dataset.page)));

    $('#menuToggle').addEventListener('click', openSidebar);
    $('#scrim').addEventListener('click', closeSidebar);

    $('#globalSearch').addEventListener('input', (e) => {
      ui.employeeSearch = e.target.value;
      $('#employeeSearch').value = e.target.value;
      goTo('employees');
      renderEmployeesTable();
    });

    $('#roleSwitcher').addEventListener('change', (e) => setRole(e.target.value));

    $('#punchBtn').addEventListener('click', punch);

    $('#attendanceSearch').addEventListener('input', (e) => {
      ui.attendanceSearch = e.target.value;
      renderAttendanceTable();
    });
    $('#attendanceFilter').addEventListener('change', (e) => {
      ui.attendanceFilter = e.target.value;
      renderAttendanceTable();
    });
    $('#attendanceTable tbody').addEventListener('change', (e) => {
      const sel = e.target.closest('.status-select');
      if (sel) setAttendanceStatus(Number(sel.dataset.emp), sel.value);
    });

    $('#employeeSearch').addEventListener('input', (e) => {
      ui.employeeSearch = e.target.value;
      renderEmployeesTable();
    });
    $('#employeesTable tbody').addEventListener('click', (e) => {
      const row = e.target.closest('.clickable-row');
      if (row) openDrawer(Number(row.dataset.id));
    });

    $('#openAddEmployee').addEventListener('click', () => openModal('employeeModal'));
    $('#addEmployeeForm').addEventListener('submit', addEmployee);

    $('#leaveForm').addEventListener('submit', submitLeave);
    $('#leaveFilter').addEventListener('change', (e) => {
      ui.leaveFilter = e.target.value;
      renderLeaveTable();
    });
    $('#leaveTable tbody').addEventListener('click', (e) => {
      const approve = e.target.closest('[data-approve]');
      const reject = e.target.closest('[data-reject]');
      if (approve) decideLeave(Number(approve.dataset.approve), 'Approved');
      if (reject) decideLeave(Number(reject.dataset.reject), 'Rejected');
    });

    $('#payrollTable tbody').addEventListener('click', (e) => {
      const pay = e.target.closest('[data-pay]');
      const slip = e.target.closest('[data-payslip]');
      if (pay) markPaid(Number(pay.dataset.pay));
      if (slip) openPayslip(Number(slip.dataset.payslip));
    });

    $('#closeDrawer').addEventListener('click', closeDrawer);
    $('#drawerScrim').addEventListener('click', closeDrawer);

    $$('[data-close]').forEach((btn) => btn.addEventListener('click', () => closeModal(btn.dataset.close)));
    $$('.modal-scrim').forEach((scrim) => scrim.addEventListener('click', (e) => {
      if (e.target === scrim) scrim.classList.remove('show');
    }));

    $('#resetDemo').addEventListener('click', resetDemo);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeDrawer();
        closeSidebar();
        $$('.modal-scrim').forEach((s) => s.classList.remove('show'));
      }
    });
  }

  /* ============================================================
     Boot
  ============================================================ */
  data = load();
  bind();
  renderAll();
  tickClock();
  setInterval(tickClock, 1000);

  if (data.role === 'employee') {
    document.body.classList.add('role-employee');
    $('#roleSwitcher').value = 'employee';
    $('#sidebarRole').textContent = 'Employee';
    $('#openAddEmployee').style.display = 'none';
  }
})();
