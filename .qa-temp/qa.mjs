import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 9333;
const BASE = "http://localhost:4179";
const OUT = "C:\\Users\\User\\AppData\\Local\\Temp\\opencode\\sp-qa";
fs.mkdirSync(OUT, { recursive: true });
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "sp-qa-chrome-"));

const chrome = spawn(CHROME, [
  "--headless=new",
  "--disable-gpu",
  "--no-first-run",
  "--no-default-browser-check",
  "--disable-background-networking",
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${profile}`,
  "about:blank",
], { stdio: "ignore" });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitJson(url) {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(url);
      if (r.ok) return r.json();
    } catch {}
    await sleep(200);
  }
  throw new Error("Chrome DevTools endpoint did not start");
}

const version = await waitJson(`http://127.0.0.1:${PORT}/json/version`);
const targets = await waitJson(`http://127.0.0.1:${PORT}/json/list`);
const pageTarget = targets.find((t) => t.type === "page") || targets[0];
const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
await new Promise((res, rej) => {
  ws.addEventListener("open", res);
  ws.addEventListener("error", rej);
});

let nextId = 1;
const pending = new Map();
let consoleErrors = [];
let pageExceptions = [];
let logErrors = [];

ws.addEventListener("message", (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id) {
    const p = pending.get(msg.id);
    if (p) {
      pending.delete(msg.id);
      if (msg.error) p.reject(new Error(JSON.stringify(msg.error)));
      else p.resolve(msg.result);
    }
    return;
  }
  if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") {
    consoleErrors.push(msg.params.args.map((a) => a.value || a.description || "").join(" "));
  }
  if (msg.method === "Runtime.exceptionThrown") {
    const d = msg.params.exceptionDetails;
    pageExceptions.push(d.exception?.description || d.text || "exception");
  }
  if (msg.method === "Log.entryAdded" && msg.params.entry.level === "error") {
    const e = msg.params.entry;
    logErrors.push(`${e.source || ""}: ${e.text || ""} ${e.url || ""}`.trim());
  }
});

function send(method, params = {}) {
  const id = nextId++;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}

async function evaluate(expression) {
  const res = await send("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (res.exceptionDetails) {
    throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text);
  }
  return res.result.value;
}

async function setViewport(width, height) {
  await send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: false,
  });
}

async function goto(url) {
  consoleErrors = [];
  pageExceptions = [];
  logErrors = [];
  await send("Page.navigate", { url });
  for (let i = 0; i < 80; i++) {
    await sleep(100);
    const ready = await evaluate(
      `(() => { const r = document.readyState; const view = document.querySelector('.dashboard-root .view.is-active'); return r === 'complete' && !!view; })()`
    ).catch(() => false);
    if (ready) break;
  }
  await sleep(250);
}

async function shot(name) {
  const res = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  const file = path.join(OUT, `${name}.png`);
  fs.writeFileSync(file, Buffer.from(res.data, "base64"));
  return file;
}

async function installHelpers() {
  await evaluate(`
    (() => {
      if (window.__qa) return true;
      window.__qa = {
        setValue(sel, value) {
          const el = document.querySelector(sel);
          if (!el) throw new Error('Missing input ' + sel);
          const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
          const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
          setter.call(el, value);
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
        },
        clickText(selector, text) {
          const els = Array.from(document.querySelectorAll(selector));
          const el = els.find((e) => (e.textContent || '').trim().includes(text));
          if (!el) throw new Error('No ' + selector + ' containing ' + text);
          el.click();
          return true;
        },
        click(selector) {
          const el = document.querySelector(selector);
          if (!el) throw new Error('No element ' + selector);
          el.click();
          return true;
        }
      };
      return true;
    })()
  `);
}

async function acceptSwal() {
  await sleep(200);
  const clicked = await evaluate(`(() => {
    const btn = document.querySelector('.swal2-confirm');
    if (btn) { btn.click(); return true; }
    return false;
  })()`);
  await sleep(250);
  return clicked;
}

async function dismissSwalToast() {
  await evaluate(`(() => { Swal?.close?.(); const b = document.querySelector('.swal2-confirm'); if (b) b.click(); return true; })()`).catch(() => {});
}

const results = [];
function check(name, passed, detail = "") {
  results.push({ name, passed: Boolean(passed), detail });
  if (!passed) console.log(`FAIL ${name} ${detail}`);
}

async function pageMetrics() {
  return evaluate(`(() => {
    const root = document.querySelector('.dashboard-root');
    const de = document.documentElement;
    return {
      title: document.querySelector('.dashboard-root .view.is-active h1')?.textContent?.trim() || '',
      overflowX: de.scrollWidth - window.innerWidth,
      bodyOverflowX: document.body.scrollWidth - window.innerWidth,
      innerWidth: window.innerWidth,
      hasView: !!root && !!document.querySelector('.dashboard-root .view.is-active'),
      sidebarDisplay: root ? getComputedStyle(root.querySelector('.sidebar')).display : '',
      tableWidths: Array.from(document.querySelectorAll('.dashboard-root .table-scroll')).map(e => ({ cw: e.clientWidth, sw: e.scrollWidth })),
    };
  })()`);
}

function pageErrors() {
  return [...pageExceptions, ...consoleErrors, ...logErrors.filter((e) => !e.includes("favicon"))];
}

const viewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet", width: 834, height: 1000 },
  { name: "mobile", width: 390, height: 844 },
];

const pagesByRole = {
  admin: [
    ["overview", "/dashboard/overview?role=admin"],
    ["profile", "/dashboard/profile?role=admin"],
    ["add-scholarship", "/dashboard/add-scholarship?role=admin"],
    ["manage-scholarships", "/dashboard/manage-scholarships?role=admin"],
    ["manage-users", "/dashboard/manage-users?role=admin"],
  ],
  moderator: [
    ["overview", "/dashboard/overview?role=moderator"],
    ["profile", "/dashboard/profile?role=moderator"],
    ["manage-applications", "/dashboard/manage-applications?role=moderator"],
    ["all-reviews", "/dashboard/all-reviews?role=moderator"],
  ],
  student: [
    ["overview", "/dashboard/overview?role=student"],
    ["profile", "/dashboard/profile?role=student"],
    ["my-applications", "/dashboard/my-applications?role=student"],
    ["my-reviews", "/dashboard/my-reviews?role=student"],
  ],
};

await send("Page.enable");
await send("Runtime.enable");
await send("Log.enable");

// Layout / responsive smoke tests
for (const [role, pages] of Object.entries(pagesByRole)) {
  for (const vp of viewports) {
    await setViewport(vp.width, vp.height);
    for (const [name, url] of pages) {
      await goto(`${BASE}${url}`);
      await installHelpers();
      const m = await pageMetrics();
      check(`${role}/${name}/${vp.name} renders view`, m.hasView && m.title.length > 0, JSON.stringify(m));
      check(`${role}/${name}/${vp.name} no horizontal overflow`, m.overflowX <= 1, `overflowX=${m.overflowX}`);
      const errs = pageErrors();
      check(`${role}/${name}/${vp.name} no runtime errors`, errs.length === 0, errs.join(" | "));
      if (vp.name === "desktop" || vp.name === "mobile") {
        await shot(`${role}-${name}-${vp.name}`);
      }
      if (vp.name === "mobile") {
        // open mobile drawer and verify it becomes visible, then close via scrim
        const drawer = await evaluate(`(() => {
          const btn = document.querySelector('.dashboard-root .menu-btn');
          if (!btn) return { error: 'no menu button' };
          const cs = getComputedStyle(btn);
          if (cs.display === 'none') return { error: 'menu btn hidden' };
          btn.click();
          return { clicked: true };
        })()`);
        await sleep(200);
        const opened = await evaluate(`(() => {
          const sb = document.querySelector('.dashboard-root .sidebar');
          const scrim = document.querySelector('.dashboard-root .sidebar-scrim');
          const isOpen = sb?.classList.contains('is-open');
          if (scrim) scrim.click();
          return { isOpen, scrimClass: scrim?.className || '' };
        })()`);
        await sleep(150);
        const closed = await evaluate(`!document.querySelector('.dashboard-root .sidebar')?.classList.contains('is-open')`);
        check(`${role}/${name}/mobile drawer opens/closes`, drawer.clicked && opened.isOpen && closed, JSON.stringify({ drawer, opened, closed }));
      }
    }
  }
}

// Interaction tests (desktop)
await setViewport(1440, 900);

// Admin: manage scholarships
await goto(`${BASE}/dashboard/manage-scholarships?role=admin`);
await installHelpers();
{
  const before = await evaluate(`document.querySelectorAll('.dashboard-root .d-table tbody tr').length`);
  check("admin scholarships initial rows", before === 5, `rows=${before}`);
  await evaluate(`window.__qa.setValue('.dashboard-root .search-field input', 'oxford')`);
  await sleep(150);
  const filtered = await evaluate(`document.querySelectorAll('.dashboard-root .d-table tbody tr').length`);
  check("admin scholarships search filters", filtered === 1, `rows=${filtered}`);
  await evaluate(`window.__qa.setValue('.dashboard-root .search-field input', '')`);
  await evaluate(`window.__qa.setValue('.dashboard-root select[aria-label="Filter by funding category"]', 'Partial')`);
  await sleep(150);
  const catFiltered = await evaluate(`document.querySelectorAll('.dashboard-root .d-table tbody tr').length`);
  check("admin scholarships category filters", catFiltered === 2, `rows=${catFiltered}`);
  await evaluate(`window.__qa.setValue('.dashboard-root select[aria-label="Filter by funding category"]', 'all')`);
  await sleep(150);

  await evaluate(`document.querySelector('.dashboard-root .d-table tbody tr [title="Edit scholarship"]').click()`);
  await sleep(250);
  const editOpen = await evaluate(`!!document.querySelector('.dashboard-root .d-modal.is-open #editScholarshipForm')`);
  check("admin edit scholarship modal opens", editOpen);
  if (editOpen) await shot("admin-edit-scholarship-modal");
  await evaluate(`window.__qa.clickText('.dashboard-root .d-modal.is-open .modal-foot button', 'Cancel')`);
  await sleep(200);

  await evaluate(`document.querySelector('.dashboard-root .d-table tbody tr [title="Delete scholarship"]').click()`);
  await sleep(200);
  const delOpen = await evaluate(`document.querySelector('.dashboard-root .d-modal.is-open h2')?.textContent?.includes('Confirm removal')`);
  check("admin delete scholarship modal opens", delOpen);
  await evaluate(`window.__qa.clickText('.dashboard-root .d-modal.is-open .modal-foot button', 'Yes, remove')`);
  await sleep(500);
  const afterDelete = await evaluate(`document.querySelectorAll('.dashboard-root .d-table tbody tr').length`);
  check("admin delete scholarship removes row", afterDelete === 4, `rows=${afterDelete}`);
  const delCall = await evaluate(`window.__QA_CALLS__.some(c => c.method === 'delete' && c.url.startsWith('/scholarships/'))`);
  check("admin delete scholarship calls API", delCall);
  await dismissSwalToast();
}

// Admin: manage users
await goto(`${BASE}/dashboard/manage-users?role=admin`);
await installHelpers();
{
  const initial = await evaluate(`document.querySelectorAll('.dashboard-root .d-table tbody tr').length`);
  check("admin users initial rows", initial === 5, `rows=${initial}`);
  const selfProtected = await evaluate(`(() => {
    const rows = Array.from(document.querySelectorAll('.dashboard-root .d-table tbody tr'));
    const self = rows.find(r => r.textContent.includes('admin@scholarpoint.demo'));
    return self?.textContent.includes('Protected account') && self?.querySelector('select')?.disabled;
  })()`);
  check("admin users self protected", selfProtected);

  // change role for student row
  const changed = await evaluate(`(() => {
    const rows = Array.from(document.querySelectorAll('.dashboard-root .d-table tbody tr'));
    const row = rows.find(r => r.textContent.includes('refat@scholarpoint.demo'));
    if (!row) return false;
    window.__qa.setValue('.dashboard-root .d-table tbody tr:nth-child(4) select', 'Moderator');
    return true;
  })()`);
  const targetSelect = await evaluate(`(() => {
    const rows = Array.from(document.querySelectorAll('.dashboard-root .d-table tbody tr'));
    const row = rows.find(r => r.textContent.includes('refat@scholarpoint.demo'));
    const sel = row?.querySelector('select');
    if (!sel) return null;
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
    setter.call(sel, 'Moderator');
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  })()`);
  await sleep(300);
  const swalOpen = await evaluate(`document.querySelector('.swal2-title')?.textContent || ''`);
  check("admin role change asks confirmation", swalOpen.includes("Confirm Role Update"), swalOpen);
  await acceptSwal();
  await sleep(450);
  const rolePatched = await evaluate(`window.__QA_CALLS__.some(c => c.method === 'patch' && c.url.startsWith('/users/role/') && c.body?.role === 'Moderator')`);
  check("admin role change calls PATCH", rolePatched);
  const roleUpdated = await evaluate(`(() => {
    const rows = Array.from(document.querySelectorAll('.dashboard-root .d-table tbody tr'));
    const row = rows.find(r => r.textContent.includes('refat@scholarpoint.demo'));
    return row?.querySelector('.pill')?.textContent?.trim() === 'Moderator';
  })()`);
  check("admin role change updates UI", roleUpdated);
  await dismissSwalToast();

  // delete user row refat
  await evaluate(`(() => {
    const rows = Array.from(document.querySelectorAll('.dashboard-root .d-table tbody tr'));
    const row = rows.find(r => r.textContent.includes('refat@scholarpoint.demo'));
    row?.querySelector('[title="Delete account"]')?.click();
  })()`);
  await sleep(200);
  const delUserOpen = await evaluate(`!!document.querySelector('.dashboard-root .d-modal.is-open')`);
  check("admin delete user modal opens", delUserOpen);
  await evaluate(`window.__qa.clickText('.dashboard-root .d-modal.is-open .modal-foot button', 'Yes, remove')`);
  await sleep(450);
  const userRowsAfter = await evaluate(`document.querySelectorAll('.dashboard-root .d-table tbody tr').length`);
  check("admin delete user removes row", userRowsAfter === 4, `rows=${userRowsAfter}`);
  await dismissSwalToast();
}

// Moderator: manage applications
await goto(`${BASE}/dashboard/manage-applications?role=moderator`);
await installHelpers();
{
  const before = await evaluate(`document.querySelectorAll('.dashboard-root .d-table tbody tr').length`);
  check("moderator applications rows", before === 6, `rows=${before}`);
  await evaluate(`window.__qa.setValue('.dashboard-root select[aria-label="Filter applications by status"]', 'pending')`);
  await sleep(150);
  const pendingRows = await evaluate(`document.querySelectorAll('.dashboard-root .d-table tbody tr').length`);
  check("moderator status filter works", pendingRows === 3, `rows=${pendingRows}`);
  await evaluate(`window.__qa.setValue('.dashboard-root select[aria-label="Filter applications by status"]', 'all')`);
  await sleep(150);

  await evaluate(`document.querySelector('.dashboard-root .d-table tbody tr button').click()`);
  await sleep(250);
  const modal = await evaluate(`(() => {
    const m = document.querySelector('.dashboard-root .d-modal.is-open');
    return { open: !!m, title: m?.querySelector('h2')?.textContent || '', fields: m?.querySelectorAll('.detail-block').length || 0 };
  })()`);
  check("moderator app review modal opens with details", modal.open && modal.fields >= 8, JSON.stringify(modal));
  await shot("moderator-app-review-modal");
  await evaluate(`window.__qa.setValue('#appModalStatus', 'processing')`);
  await evaluate(`window.__qa.setValue('#appModalFeedback', 'Documents verified. Interview scheduled.')`);
  await evaluate(`window.__qa.clickText('.dashboard-root .d-modal.is-open .modal-foot button', 'Save changes')`);
  await sleep(500);
  const patchCall = await evaluate(`window.__QA_CALLS__.find(c => c.method === 'patch' && c.url === '/applications/app1')`);
  check("moderator save calls PATCH with status and feedback", patchCall?.body?.applicationStatus === 'processing' && patchCall?.body?.feedback === 'Documents verified. Interview scheduled.', JSON.stringify(patchCall));
  const updatedPill = await evaluate(`(() => {
    const row = document.querySelector('.dashboard-root .d-table tbody tr');
    return { status: row?.querySelector('.pill')?.textContent?.trim(), fee: row?.textContent?.includes('Paid') };
  })()`);
  check("moderator save updates row status", updatedPill.status === 'Processing', JSON.stringify(updatedPill));
  await dismissSwalToast();
}

// Moderator: all reviews
await goto(`${BASE}/dashboard/all-reviews?role=moderator`);
await installHelpers();
{
  const cards = await evaluate(`document.querySelectorAll('.dashboard-root .review-mod-card').length`);
  check("moderator all reviews cards", cards === 6, `cards=${cards}`);
  const avg = await evaluate(`document.querySelector('.dashboard-root .rating-big strong')?.textContent`);
  check("moderator rating summary average", avg === '3.8', `avg=${avg}`);
  await evaluate(`window.__qa.clickText('.dashboard-root .filter-chips .chip', '5 star')`);
  await sleep(150);
  const fiveCards = await evaluate(`Array.from(document.querySelectorAll('.dashboard-root .review-mod-card')).filter(c => getComputedStyle(c).display !== 'none').length`);
  // We filter by removing from DOM, so count cards directly
  const filteredCount = await evaluate(`document.querySelectorAll('.dashboard-root .review-mod-card').length`);
  check("moderator rating chips filter", filteredCount === 2, `cards=${filteredCount}`);
  await evaluate(`window.__qa.clickText('.dashboard-root .filter-chips .chip', 'All ratings')`);
  await sleep(150);
  await evaluate(`document.querySelector('.dashboard-root .review-mod-card [title="Delete review"]').click()`);
  await sleep(200);
  const open = await evaluate(`!!document.querySelector('.dashboard-root .d-modal.is-open')`);
  check("moderator delete review modal opens", open);
  await evaluate(`window.__qa.clickText('.dashboard-root .d-modal.is-open .modal-foot button', 'Delete review')`);
  await sleep(450);
  const after = await evaluate(`document.querySelectorAll('.dashboard-root .review-mod-card').length`);
  check("moderator delete review removes card", after === 5, `cards=${after}`);
  await dismissSwalToast();
}

// Student: my applications
await goto(`${BASE}/dashboard/my-applications?role=student`);
await installHelpers();
{
  const stats = await evaluate(`Array.from(document.querySelectorAll('.dashboard-root .stat-value')).map(e => e.textContent.trim())`);
  check("student applications stats", JSON.stringify(stats) === JSON.stringify(['4', '2', '1', '3']), JSON.stringify(stats));
  const rows = await evaluate(`document.querySelectorAll('.dashboard-root .d-table tbody tr').length`);
  check("student applications rows", rows === 4, `rows=${rows}`);

  // details modal
  await evaluate(`document.querySelector('.dashboard-root .d-table tbody tr [title="View details"]').click()`);
  await sleep(250);
  const details = await evaluate(`(() => {
    const m = document.querySelector('.dashboard-root .d-modal.is-open');
    return { open: !!m, title: m?.querySelector('h2')?.textContent, fields: m?.querySelectorAll('.detail-block').length, buttons: Array.from(m?.querySelectorAll('.modal-foot button') || []).map(b => b.textContent.trim()) };
  })()`);
  check("student details modal opens", details.open && details.title === 'Application overview' && details.fields === 8, JSON.stringify(details));
  await shot("student-app-details-modal");
  await evaluate(`window.__qa.clickText('.dashboard-root .d-modal.is-open .modal-foot button', 'Edit application')`);
  await sleep(250);
  const editOpen = await evaluate(`!!document.querySelector('.dashboard-root .d-modal.is-open #editSubject')`);
  check("student edit modal opens from details", editOpen);
  await evaluate(`window.__qa.setValue('#editSubject', 'Data Science')`);
  await evaluate(`window.__qa.clickText('.dashboard-root .d-modal.is-open .modal-foot button', 'Update record')`);
  await sleep(500);
  const patchApp = await evaluate(`window.__QA_CALLS__.find(c => c.method === 'patch' && c.url === '/applications/app1')`);
  check("student edit calls PATCH subjectCategory", patchApp?.body?.subjectCategory === 'Data Science', JSON.stringify(patchApp));
  const subjectUpdated = await evaluate(`document.querySelector('.dashboard-root .d-table tbody tr')?.textContent?.includes('Data Science')`);
  check("student edit updates table", subjectUpdated);
  await dismissSwalToast();

  // payment modal on unpaid second row
  await evaluate(`(() => {
    const rows = Array.from(document.querySelectorAll('.dashboard-root .d-table tbody tr'));
    const row = rows.find(r => r.textContent.includes('Toronto International Grant'));
    row?.querySelector('[title="Pay application fee"]')?.click();
  })()`);
  await sleep(200);
  const payOpen = await evaluate(`(() => {
    const m = document.querySelector('.dashboard-root .d-modal.is-open');
    return { open: !!m, title: m?.querySelector('h2')?.textContent, hasAmount: m?.textContent?.includes('$70') };
  })()`);
  check("student payment modal opens", payOpen.open && payOpen.title === 'Pay application fee' && payOpen.hasAmount, JSON.stringify(payOpen));
  await evaluate(`window.__qa.clickText('.dashboard-root .d-modal.is-open .modal-foot button', 'Not now')`);
  await sleep(150);

  // write review on approved row
  await evaluate(`(() => {
    const rows = Array.from(document.querySelectorAll('.dashboard-root .d-table tbody tr'));
    const row = rows.find(r => r.textContent.includes('MIT Future Engineers'));
    row?.querySelector('[title="Write a review"]')?.click();
  })()`);
  await sleep(200);
  const reviewOpen = await evaluate(`!!document.querySelector('.dashboard-root .d-modal.is-open #writeStudentReviewForm')`);
  check("student write review modal opens", reviewOpen);
  await evaluate(`window.__qa.click('.dashboard-root .d-modal.is-open .star-btn:nth-child(4)')`);
  await evaluate(`window.__qa.setValue('#writeReviewComment', 'Fantastic engineering program with strong mentorship.')`);
  await evaluate(`window.__qa.clickText('.dashboard-root .d-modal.is-open .modal-foot button', 'Submit review')`);
  await sleep(600);
  const postReview = await evaluate(`window.__QA_CALLS__.find(c => c.method === 'post' && c.url === '/reviews')`);
  check("student review POST payload", postReview?.body?.rating === 4 && postReview?.body?.scholarshipId === 's2' && postReview?.body?.reviewerEmail === 'student@scholarpoint.demo', JSON.stringify(postReview));
  await dismissSwalToast();

  // delete cancel on pending row
  await evaluate(`(() => {
    const rows = Array.from(document.querySelectorAll('.dashboard-root .d-table tbody tr'));
    const row = rows.find(r => r.textContent.includes('Toronto International Grant'));
    row?.querySelector('[title="Remove application"]')?.click();
  })()`);
  await sleep(200);
  const deleteOpen = await evaluate(`!!document.querySelector('.dashboard-root .d-modal.is-open')`);
  check("student delete app modal opens", deleteOpen);
  await evaluate(`window.__qa.clickText('.dashboard-root .d-modal.is-open .modal-foot button', 'Cancel')`);
  await sleep(150);
  const stillRows = await evaluate(`document.querySelectorAll('.dashboard-root .d-table tbody tr').length`);
  check("student delete app cancel keeps row", stillRows === 4, `rows=${stillRows}`);
}

// Student: my reviews
await goto(`${BASE}/dashboard/my-reviews?role=student`);
await installHelpers();
{
  const summary = await evaluate(`Array.from(document.querySelectorAll('.dashboard-root .summary-item strong')).map(e => e.textContent.trim())`);
  check("student my reviews summary", JSON.stringify(summary) === JSON.stringify(['4.7', '3', '1']), JSON.stringify(summary));
  const cards = await evaluate(`document.querySelectorAll('.dashboard-root .student-review-card').length`);
  check("student my reviews cards", cards === 3, `cards=${cards}`);
  await evaluate(`window.__qa.setValue('.dashboard-root .search-field input', 'harvard')`);
  await sleep(150);
  const searchCards = await evaluate(`document.querySelectorAll('.dashboard-root .student-review-card').length`);
  check("student my reviews search", searchCards === 1, `cards=${searchCards}`);
  await evaluate(`window.__qa.setValue('.dashboard-root .search-field input', '')`);
  await sleep(150);

  await evaluate(`window.__qa.clickText('.dashboard-root .student-review-card .btn', 'Edit')`);
  await sleep(200);
  const editOpen = await evaluate(`!!document.querySelector('.dashboard-root .d-modal.is-open #editStudentReviewForm')`);
  check("student edit review modal opens", editOpen);
  await evaluate(`window.__qa.click('.dashboard-root .d-modal.is-open .star-btn:nth-child(2)')`);
  await evaluate(`window.__qa.setValue('#editReviewComment', 'Updated review comment.')`);
  await evaluate(`window.__qa.clickText('.dashboard-root .d-modal.is-open .modal-foot button', 'Save review')`);
  await sleep(500);
  const patchReview = await evaluate(`window.__QA_CALLS__.find(c => c.method === 'patch' && c.url.startsWith('/reviews/'))`);
  check("student edit review PATCH payload", patchReview?.body?.rating === 2 && patchReview?.body?.comment === 'Updated review comment.', JSON.stringify(patchReview));
  await dismissSwalToast();

  await evaluate(`window.__qa.clickText('.dashboard-root .student-review-card .btn', 'Delete')`);
  await sleep(200);
  const delOpen = await evaluate(`!!document.querySelector('.dashboard-root .d-modal.is-open')`);
  check("student delete review modal opens", delOpen);
  await evaluate(`window.__qa.clickText('.dashboard-root .d-modal.is-open .modal-foot button', 'Delete review')`);
  await sleep(500);
  const afterDelete = await evaluate(`document.querySelectorAll('.dashboard-root .student-review-card').length`);
  check("student delete review removes card", afterDelete === 2, `cards=${afterDelete}`);
  await dismissSwalToast();
}

// Profile edit modal (student)
await goto(`${BASE}/dashboard/profile?role=student`);
await installHelpers();
{
  await evaluate(`window.__qa.clickText('.dashboard-root .page-actions button', 'Edit profile')`);
  await sleep(200);
  const open = await evaluate(`!!document.querySelector('.dashboard-root .d-modal.is-open')`);
  check("profile edit modal opens", open);
  await shot("student-edit-profile-modal");
}

// Mobile sidebar navigation smoke
await setViewport(390, 844);
await goto(`${BASE}/dashboard/overview?role=student`);
await installHelpers();
{
  await evaluate(`document.querySelector('.dashboard-root .menu-btn')?.click()`);
  await sleep(200);
  const nav = await evaluate(`(() => {
    const sb = document.querySelector('.dashboard-root .sidebar');
    return { open: sb?.classList.contains('is-open'), items: Array.from(sb?.querySelectorAll('.nav-item') || []).map(a => a.textContent.trim().replace(/\\s+/g,' ')) };
  })()`);
  check("student mobile drawer shows nav", nav.open && nav.items.length === 4 && nav.items.some(i => i.includes('My Applications')), JSON.stringify(nav));
  await evaluate(`(() => {
    const link = Array.from(document.querySelectorAll('.dashboard-root .nav-item')).find(a => a.textContent.includes('My Applications'));
    link?.click();
  })()`);
  await sleep(400);
  const afterNav = await evaluate(`(() => ({ path: location.pathname, open: document.querySelector('.dashboard-root .sidebar')?.classList.contains('is-open'), title: document.querySelector('.dashboard-root .view.is-active h1')?.textContent?.trim() }))()`);
  check("student mobile nav closes drawer and navigates", afterNav.path.includes('my-applications') && !afterNav.open && afterNav.title === 'My applications', JSON.stringify(afterNav));
}

const failed = results.filter((r) => !r.passed);
console.log(`\nQA checks: ${results.length - failed.length}/${results.length} passed`);
if (failed.length) {
  console.log("Failures:");
  for (const f of failed) console.log(`- ${f.name}: ${f.detail}`);
}
fs.writeFileSync(path.join(OUT, "qa-results.json"), JSON.stringify(results, null, 2));

ws.close();
chrome.kill();
process.exit(failed.length ? 1 : 0);
