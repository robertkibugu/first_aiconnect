const REFRESH_MS = 8000;

const ticketList = document.querySelector('#ticket-list');
const categoryList = document.querySelector('#category-list');
const statusList = document.querySelector('#status-list');
const bugList = document.querySelector('#bug-list');
const statusOverall = document.querySelector('#status-overall');
const refreshButton = document.querySelector('#refresh-button');
const refreshMeta = document.querySelector('#refresh-meta');
const frameNotice = document.querySelector('.frame-notice');

if (window.top !== window) {
  frameNotice.hidden = false;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function chip(label, className) {
  return `<span class="chip ${className}">${escapeHtml(label)}</span>`;
}

function renderTickets(tickets) {
  ticketList.innerHTML = tickets
    .map(
      (ticket) => `
        <li>
          <div class="ticket-id">${escapeHtml(ticket.id)}</div>
          <p class="ticket-subject">${escapeHtml(ticket.subject)}</p>
          <div class="meta-row">
            ${chip(ticket.status, `status-${ticket.status}`)}
            ${chip(`${ticket.priority} priority`, `priority-${ticket.priority}`)}
          </div>
        </li>
      `,
    )
    .join('');
}

function renderCategories(categories, articles) {
  categoryList.innerHTML = categories
    .map((category) => {
      const titles = articles
        .filter((article) => article.category === category.id)
        .map((article) => `<div class="muted">${escapeHtml(article.title)}</div>`)
        .join('');
      return `
        <li>
          <strong>${escapeHtml(category.label)}</strong>
          <div class="muted">${category.articleCount} articles</div>
          ${titles}
        </li>
      `;
    })
    .join('');
}

function renderStatus(services) {
  const maintenance = services.find((service) => service.status === 'maintenance');
  const overall = maintenance ? 'maintenance' : 'operational';
  statusOverall.textContent = overall === 'maintenance' ? 'Minor notice' : 'Operational';
  statusOverall.className = `live-pill ${overall}`;

  statusList.innerHTML = services
    .map(
      (service) => `
        <li>
          <strong>${escapeHtml(service.name)}</strong>
          <div class="meta-row">${chip(service.status, service.status === 'operational' ? 'status-resolved' : 'status-open')}</div>
          <div class="muted">${escapeHtml(service.summary)}</div>
        </li>
      `,
    )
    .join('');
}

function renderBugs(reports) {
  if (!reports.length) {
    bugList.innerHTML = '<li class="empty-state">No bug reports yet. Ask the chat to log a Safari issue.</li>';
    return;
  }

  bugList.innerHTML = reports
    .map(
      (report) => `
        <li>
          <div class="bug-id">${escapeHtml(report.id)}</div>
          <p class="bug-title">${escapeHtml(report.title)}</p>
          <div class="meta-row">${chip(report.severity, `severity-${report.severity}`)}</div>
        </li>
      `,
    )
    .join('');
}

async function refreshOverview() {
  const response = await fetch('/api/overview', { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Overview request failed with ${response.status}`);
  }
  const data = await response.json();
  renderTickets(data.tickets ?? []);
  renderCategories(data.categories ?? [], data.articles ?? []);
  renderStatus(data.services ?? []);
  renderBugs(data.bugReports ?? []);
  refreshMeta.textContent = `Updated ${new Date(data.generatedAt).toLocaleTimeString()}. Auto-refreshes every 8 seconds.`;
}

async function safeRefresh() {
  try {
    await refreshOverview();
  } catch (error) {
    refreshMeta.textContent = 'Could not refresh the live desk. Try again.';
    console.error(error);
  }
}

refreshButton.addEventListener('click', () => {
  void safeRefresh();
});

void safeRefresh();
setInterval(() => {
  void safeRefresh();
}, REFRESH_MS);
