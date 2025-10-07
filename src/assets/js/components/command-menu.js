/**
 * Command Menu Component
 * Inspired by shadcn/ui command menu
 * A keyboard-driven command palette for quick navigation and actions
 */

class CommandMenu {
  constructor() {
    this.isOpen = false;
    this.selectedIndex = 0;
    this.filteredActions = [];
    this.data = null;
    this.init();
  }

  async init() {
    await this.loadData();
    this.createMenu();
    this.attachEventListeners();
  }

  async loadData() {
    try {
      const response = await fetch('/assets/data/data.json');
      this.data = await response.json();
      // Combine all pages and quick actions
      this.allItems = [
        ...(this.data.navigation.allPages || []).map(page => ({ ...page, type: 'page' })),
        ...(this.data.navigation.quickActions || []).map(action => ({ ...action, type: 'action' }))
      ];
      this.filteredActions = this.allItems;
    } catch (error) {
      console.error('Failed to load command menu data:', error);
      this.filteredActions = [];
    }
  }

  createMenu() {
    const menuHTML = `
      <div id="command-menu" class="command-menu" style="display: none;">
        <div class="command-menu-backdrop"></div>
        <div class="command-menu-container">
          <div class="command-menu-content">
            <div class="command-menu-header">
              <i class="bi bi-search command-menu-search-icon"></i>
              <input 
                type="text" 
                class="command-menu-input" 
                placeholder="Type a command or search..."
                autocomplete="off"
                id="command-menu-input"
              />
              <button class="command-menu-close" id="command-menu-close">
                <i class="bi bi-x-lg"></i>
              </button>
            </div>
            <div class="command-menu-body">
              <div class="command-menu-section">
                <div class="command-menu-section-title">Quick Actions</div>
                <div class="command-menu-list" id="command-menu-list">
                  <!-- Items will be dynamically inserted here -->
                </div>
              </div>
              <div class="command-menu-section" id="recent-pages-section">
                <div class="command-menu-section-title">Recent Pages</div>
                <div class="command-menu-list" id="recent-pages-list">
                  <!-- Recent pages will be dynamically inserted here -->
                </div>
              </div>
            </div>
            <div class="command-menu-footer">
              <div class="command-menu-footer-item">
                <kbd>↑↓</kbd> Navigate
              </div>
              <div class="command-menu-footer-item">
                <kbd>Enter</kbd> Select
              </div>
              <div class="command-menu-footer-item">
                <kbd>Esc</kbd> Close
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', menuHTML);
    this.menuElement = document.getElementById('command-menu');
    this.inputElement = document.getElementById('command-menu-input');
    this.listElement = document.getElementById('command-menu-list');
    this.recentPagesElement = document.getElementById('recent-pages-list');
    
    this.renderActions();
    this.renderRecentPages();
  }

  renderActions(filter = '') {
    if (!this.allItems) return;

    // Filter items
    this.filteredActions = this.allItems.filter(item => {
      const searchText = filter.toLowerCase();
      return (
        item.name.toLowerCase().includes(searchText) ||
        (item.category && item.category.toLowerCase().includes(searchText)) ||
        (item.action && item.action.toLowerCase().includes(searchText)) ||
        (item.url && item.url.toLowerCase().includes(searchText))
      );
    });

    // Group by category
    const grouped = {};
    this.filteredActions.forEach(item => {
      const category = item.category || (item.type === 'action' ? 'Quick Actions' : 'Other');
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(item);
    });

    // Render grouped items
    let html = '';
    let currentIndex = 0;

    Object.keys(grouped).sort().forEach(category => {
      html += `<div class="command-menu-category">${category}</div>`;
      grouped[category].forEach(item => {
        const isSelected = currentIndex === this.selectedIndex;
        html += `
          <div class="command-menu-item ${isSelected ? 'selected' : ''}" 
               data-index="${currentIndex}" 
               data-type="${item.type}"
               ${item.url ? `data-url="${item.url}"` : ''}
               ${item.action ? `data-action="${item.action}"` : ''}>
            <div class="command-menu-item-content">
              <i class="${item.icon} command-menu-item-icon"></i>
              <span class="command-menu-item-text">${item.name}</span>
            </div>
            ${item.shortcut ? `<kbd class="command-menu-item-shortcut">${item.shortcut}</kbd>` : ''}
          </div>
        `;
        currentIndex++;
      });
    });

    this.listElement.innerHTML = html;

    // Update selected index if out of bounds
    if (this.selectedIndex >= this.filteredActions.length) {
      this.selectedIndex = Math.max(0, this.filteredActions.length - 1);
    }
  }

  renderRecentPages() {
    if (!this.data || !this.data.navigation.recentPages) return;

    const recentPagesSection = document.getElementById('recent-pages-section');
    if (this.data.navigation.recentPages.length === 0) {
      recentPagesSection.style.display = 'none';
      return;
    }

    this.recentPagesElement.innerHTML = this.data.navigation.recentPages.map((page) => `
      <div class="command-menu-item" data-url="${page.url}">
        <div class="command-menu-item-content">
          <i class="${page.icon} command-menu-item-icon"></i>
          <span class="command-menu-item-text">${page.name}</span>
        </div>
      </div>
    `).join('');
  }

  attachEventListeners() {
    // Global keyboard shortcut (Ctrl+K or Cmd+K)
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        this.toggle();
      }

      if (this.isOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          this.close();
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          this.selectNext();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          this.selectPrevious();
        } else if (e.key === 'Enter') {
          e.preventDefault();
          this.executeSelected();
        }
      }

      // Handle individual shortcuts when menu is closed
      if (!this.isOpen && this.data) {
        const action = this.data.navigation.quickActions.find(a => {
          const keys = a.shortcut.split('+');
          const ctrlKey = keys.includes('Ctrl');
          const key = keys[keys.length - 1].toLowerCase();
          
          return (ctrlKey && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === key);
        });

        if (action) {
          e.preventDefault();
          this.executeAction(action.action);
        }
      }
    });

    // Input search
    this.inputElement.addEventListener('input', (e) => {
      this.selectedIndex = 0;
      this.renderActions(e.target.value);
    });

    // Click on backdrop to close
    this.menuElement.querySelector('.command-menu-backdrop').addEventListener('click', () => {
      this.close();
    });

    // Close button
    document.getElementById('command-menu-close').addEventListener('click', () => {
      this.close();
    });

    // Click on items
    this.listElement.addEventListener('click', (e) => {
      const item = e.target.closest('.command-menu-item');
      if (item) {
        const type = item.dataset.type;
        if (type === 'page' && item.dataset.url) {
          window.location.href = item.dataset.url;
          this.close();
        } else if (type === 'action' && item.dataset.action) {
          this.executeAction(item.dataset.action);
        }
      }
    });

    // Click on recent pages
    this.recentPagesElement.addEventListener('click', (e) => {
      const item = e.target.closest('.command-menu-item');
      if (item) {
        const url = item.dataset.url;
        window.location.href = url;
        this.close();
      }
    });

    // Hover on items
    this.listElement.addEventListener('mouseover', (e) => {
      const item = e.target.closest('.command-menu-item');
      if (item) {
        this.selectedIndex = parseInt(item.dataset.index);
        this.updateSelection();
      }
    });
  }

  selectNext() {
    this.selectedIndex = (this.selectedIndex + 1) % this.filteredActions.length;
    this.updateSelection();
  }

  selectPrevious() {
    this.selectedIndex = (this.selectedIndex - 1 + this.filteredActions.length) % this.filteredActions.length;
    this.updateSelection();
  }

  updateSelection() {
    const items = this.listElement.querySelectorAll('.command-menu-item');
    items.forEach((item, index) => {
      item.classList.toggle('selected', index === this.selectedIndex);
    });

    // Scroll selected item into view
    const selectedItem = items[this.selectedIndex];
    if (selectedItem) {
      selectedItem.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  executeSelected() {
    if (this.filteredActions.length > 0) {
      const item = this.filteredActions[this.selectedIndex];
      if (item.type === 'page' && item.url) {
        window.location.href = item.url;
        this.close();
      } else if (item.type === 'action' && item.action) {
        this.executeAction(item.action);
      }
    }
  }

  executeAction(actionName) {
    console.log('Executing action:', actionName);
    
    const actions = {
      createUser: () => {
        alert('Create User action triggered!');
        // Add your logic here
      },
      goToDashboard: () => {
        window.location.href = 'index.html';
      },
      openSettings: () => {
        window.location.href = 'account-profile.html';
      },
      searchPages: () => {
        // Just keep the menu open for searching
        this.inputElement.focus();
      },
      searchUsers: () => {
        alert('Search Users action triggered!');
        // Add your logic here
      },
      viewReports: () => {
        window.location.href = 'table-datatable.html';
      },
      openMessages: () => {
        window.location.href = 'application-chat.html';
      },
      openNotifications: () => {
        alert('Notifications feature - You can integrate this with a modal or other UI component');
        // Add your notification display logic here
      },
      toggleTheme: () => {
        const themeToggle = document.getElementById('toggle-dark');
        if (themeToggle) {
          themeToggle.click();
        }
      }
    };

    if (actions[actionName]) {
      actions[actionName]();
      this.close();
    } else {
      console.warn('Action not found:', actionName);
    }
  }

  open() {
    this.isOpen = true;
    this.menuElement.style.display = 'block';
    setTimeout(() => {
      this.menuElement.classList.add('active');
      this.inputElement.focus();
    }, 10);
  }

  close() {
    this.menuElement.classList.remove('active');
    setTimeout(() => {
      this.isOpen = false;
      this.menuElement.style.display = 'none';
      this.inputElement.value = '';
      this.selectedIndex = 0;
      this.renderActions();
    }, 200);
  }

  toggle() {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }
}

// Initialize command menu when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    window.commandMenu = new CommandMenu();
  });
} else {
  window.commandMenu = new CommandMenu();
}

export default CommandMenu;

