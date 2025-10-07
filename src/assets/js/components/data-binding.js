/**
 * Data Binding Component
 * Dynamically populates dashboard components with data from JSON
 */

class DataBinding {
  constructor() {
    this.data = null;
    this.init();
  }

  async init() {
    await this.loadData();
    this.bindDashboardStats();
    this.bindLatestComments();
    this.bindRecentMessages();
    this.bindCurrentUser();
    this.bindProfileVisitsByRegion();
    this.addCommandMenuTrigger();
  }

  async loadData() {
    try {
      const response = await fetch('/assets/data/data.json');
      this.data = await response.json();
      console.log('Dashboard data loaded successfully', this.data);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    }
  }

  bindDashboardStats() {
    if (!this.data || !this.data.dashboard.stats) return;

    const statsContainer = document.querySelector('.page-content .row .col-12.col-lg-9 .row');
    if (!statsContainer) return;

    // Find the first 4 stat cards and update them
    const statCards = statsContainer.querySelectorAll('.col-6.col-lg-3.col-md-6');
    
    this.data.dashboard.stats.forEach((stat, index) => {
      if (statCards[index]) {
        const card = statCards[index];
        const icon = card.querySelector('.stats-icon i');
        const title = card.querySelector('.text-muted.font-semibold');
        const value = card.querySelector('.font-extrabold');
        const iconContainer = card.querySelector('.stats-icon');

        if (icon) icon.className = stat.icon;
        if (title) title.textContent = stat.title;
        if (value) value.textContent = stat.value;
        if (iconContainer) {
          iconContainer.className = `stats-icon ${stat.color} mb-2`;
        }
      }
    });
  }

  bindLatestComments() {
    if (!this.data || !this.data.dashboard.latestComments) return;

    const commentsTable = document.querySelector('.table tbody');
    if (!commentsTable) return;

    commentsTable.innerHTML = this.data.dashboard.latestComments.map(comment => `
      <tr>
        <td class="col-3">
          <div class="d-flex align-items-center">
            <div class="avatar avatar-md">
              <img src="${comment.avatar}" alt="${comment.name}">
            </div>
            <p class="font-bold ms-3 mb-0">${comment.name}</p>
          </div>
        </td>
        <td class="col-auto">
          <p class="mb-0">${comment.comment}</p>
          <small class="text-muted">${comment.timestamp}</small>
        </td>
      </tr>
    `).join('');
  }

  bindRecentMessages() {
    if (!this.data || !this.data.dashboard.recentMessages) return;

    const messagesContainer = document.querySelector('.card-content.pb-4');
    if (!messagesContainer) return;

    // Get the first 3 recent messages
    const messages = this.data.dashboard.recentMessages.slice(0, 3);
    
    const messagesHTML = messages.map(message => `
      <div class="recent-message d-flex px-4 py-3">
        <div class="avatar avatar-lg">
          <img src="${message.avatar}" alt="${message.name}">
        </div>
        <div class="name ms-4">
          <h5 class="mb-1">${message.name}</h5>
          <h6 class="text-muted mb-0">${message.username}</h6>
        </div>
        ${message.unread > 0 ? `<span class="badge bg-primary ms-auto">${message.unread}</span>` : ''}
      </div>
    `).join('');

    const buttonHTML = `
      <div class="px-4">
        <button class='btn btn-block btn-xl btn-outline-primary font-bold mt-3'>Start Conversation</button>
      </div>
    `;

    messagesContainer.innerHTML = messagesHTML + buttonHTML;
  }

  bindCurrentUser() {
    if (!this.data || !this.data.dashboard.currentUser) return;

    const userCard = document.querySelector('.col-12.col-lg-3 .card .card-body.py-4.px-4');
    if (!userCard) return;

    const user = this.data.dashboard.currentUser;
    userCard.innerHTML = `
      <div class="d-flex align-items-center">
        <div class="avatar avatar-xl">
          <img src="${user.avatar}" alt="${user.name}">
        </div>
        <div class="ms-3 name">
          <h5 class="font-bold">${user.name}</h5>
          <h6 class="text-muted mb-0">${user.username}</h6>
        </div>
      </div>
    `;
  }

  bindProfileVisitsByRegion() {
    if (!this.data || !this.data.dashboard.profileVisitsByRegion) return;

    // Find all rows in the profile visits card
    const profileVisitsCard = document.querySelector('.col-12.col-xl-4 .card .card-body');
    if (!profileVisitsCard) return;

    const rows = profileVisitsCard.querySelectorAll('.row');
    
    // Get the regions data (limit to first 4 for the UI)
    const regions = this.data.dashboard.profileVisitsByRegion.slice(0, 4);

    // Update each row with data from JSON
    regions.forEach((region, index) => {
      if (rows[index]) {
        const row = rows[index];
        
        // Update region name
        const regionName = row.querySelector('h5.mb-0.ms-3');
        if (regionName) regionName.textContent = region.region;
        
        // Update visit count
        const visitCount = row.querySelector('.col-5 h5.mb-0.text-end');
        if (visitCount) visitCount.textContent = region.visits;
        
        // Update color indicator
        const colorIcon = row.querySelector('svg.bi');
        if (colorIcon) {
          colorIcon.className = `bi text-${region.color}`;
        }
      }
    });
  }

  addCommandMenuTrigger() {
    // Add command menu trigger button to header
    const header = document.querySelector('#main header');
    if (!header) return;

    // Check if trigger already exists
    if (header.querySelector('.command-menu-trigger')) return;

    const triggerHTML = `
      <button class="btn btn-sm btn-primary command-menu-trigger ms-auto" title="Command Menu (Ctrl+K)">
        <i class="bi bi-command me-1"></i> Commands
      </button>
    `;

    header.querySelector('.burger-btn')?.insertAdjacentHTML('afterend', triggerHTML);

    // Add event listener to trigger
    const trigger = header.querySelector('.command-menu-trigger');
    if (trigger) {
      trigger.addEventListener('click', () => {
        if (window.commandMenu) {
          window.commandMenu.open();
        }
      });
    }
  }
}

// Initialize data binding when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    window.dataBinding = new DataBinding();
  });
} else {
  window.dataBinding = new DataBinding();
}

export default DataBinding;

