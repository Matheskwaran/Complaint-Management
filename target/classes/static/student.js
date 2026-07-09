// State Management
let session = null;
let complaints = [];
let filteredComplaints = [];

// Initialize Page
document.addEventListener('DOMContentLoaded', () => {
    // Check authentication
    session = JSON.parse(localStorage.getItem('hcms_session'));
    if (!session || session.role !== 'student') {
        window.location.href = 'index.html';
        return;
    }
    
    // Set UI User Info
    document.getElementById('usernameDisplay').innerText = session.user;
    document.getElementById('avatarLetter').innerText = session.user.charAt(0).toUpperCase();
    document.getElementById('welcomeText').innerText = `Logged in as ${session.user}`;
    
    // Set date input to today
    document.getElementById('compDate').value = new Date().toISOString().split('T')[0];
    
    // Load UI items
    lucide.createIcons();
    initTheme();
    loadComplaints();
});

// Theme Management
function initTheme() {
    const savedTheme = localStorage.getItem('hcms_theme') || 'light';
    document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    updateThemeIcon(savedTheme);
}

function toggleTheme() {
    const isDark = document.documentElement.classList.toggle('dark');
    const newTheme = isDark ? 'dark' : 'light';
    localStorage.setItem('hcms_theme', newTheme);
    updateThemeIcon(newTheme);
    showToast('Theme switched to ' + newTheme + ' mode', 'info');
}

function updateThemeIcon(theme) {
    const icon = document.getElementById('themeIcon');
    if (icon) {
        icon.setAttribute('data-lucide', theme === 'dark' ? 'moon' : 'sun');
        lucide.createIcons();
    }
}

// Sidebar toggle for mobile
function toggleSidebarMenu() {
    document.getElementById('sidebar').classList.toggle('open');
}

// Tab navigation switching
function switchTab(tabName) {
    // Update nav classes
    document.getElementById('navDashboard').classList.toggle('active', tabName === 'dashboard');
    document.getElementById('navNew').classList.toggle('active', tabName === 'new');
    document.getElementById('navHistory').classList.toggle('active', tabName === 'history');
    
    // Show/hide sections
    document.getElementById('sectionDashboard').classList.toggle('active', tabName === 'dashboard');
    document.getElementById('sectionNew').classList.toggle('active', tabName === 'new');
    document.getElementById('sectionHistory').classList.toggle('active', tabName === 'history');
    
    // Update top header title
    const titles = {
        dashboard: 'Student Dashboard',
        new: 'Lodge New Complaint',
        history: 'Complaint History'
    };
    document.getElementById('pageTitle').innerText = titles[tabName];
    
    // Close mobile sidebar if open
    document.getElementById('sidebar').classList.remove('open');
}

// Load complaints from Java API
async function loadComplaints() {
    try {
        const response = await fetch(`/api/complaints?user=${encodeURIComponent(session.user)}`);
        if (!response.ok) throw new Error('API request failed');
        complaints = await response.json();
        
        filteredComplaints = [...complaints];
        
        updateStats();
        renderRecentTable();
        renderHistoryTable();
    } catch (err) {
        console.error('Failed to load complaints:', err);
        showToast('Failed to load database content from MongoDB.', 'error');
    }
}

// Update Dashboard Stats Counters
function updateStats() {
    const total = complaints.length;
    const pending = complaints.filter(c => c.status === 'Pending').length;
    const progress = complaints.filter(c => c.status === 'In Progress').length;
    const resolved = complaints.filter(c => c.status === 'Resolved').length;
    
    document.getElementById('statTotal').innerText = total;
    document.getElementById('statPending').innerText = pending;
    document.getElementById('statProgress').innerText = progress;
    document.getElementById('statResolved').innerText = resolved;
}

// Category Dot helper
function getCategoryDot(category) {
    const cat = category ? category.toLowerCase() : 'others';
    return `<span class="category-indicator"><span class="dot dot-${cat}"></span>${category}</span>`;
}

// Status Badge helper
function getStatusBadge(status) {
    let badgeClass = 'badge-pending';
    if (status === 'In Progress') badgeClass = 'badge-progress';
    if (status === 'Resolved') badgeClass = 'badge-resolved';
    
    return `<span class="badge ${badgeClass}">${status}</span>`;
}

// Render Recent Table (Dashboard view, max 5 items)
function renderRecentTable() {
    const tableBody = document.getElementById('recentComplaintsTable');
    const emptyState = document.getElementById('recentEmptyState');
    tableBody.innerHTML = '';
    
    const recent = complaints.slice(0, 5);
    
    if (recent.length === 0) {
        emptyState.style.display = 'block';
        tableBody.parentElement.style.display = 'none';
        return;
    }
    
    emptyState.style.display = 'none';
    tableBody.parentElement.style.display = 'table';
    
    recent.forEach(c => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${getCategoryDot(c.category)}</td>
            <td>${c.room}</td>
            <td>${c.date}</td>
            <td>${getStatusBadge(c.status)}</td>
            <td>
                <div class="btn-action-group">
                    <button class="btn-icon" onclick="openDetailModal('${c.id}')" title="View details">
                        <i data-lucide="eye"></i>
                    </button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
    
    lucide.createIcons();
}

// Render History Table (with filters)
function renderHistoryTable() {
    const tableBody = document.getElementById('historyComplaintsTable');
    const emptyState = document.getElementById('historyEmptyState');
    tableBody.innerHTML = '';
    
    if (filteredComplaints.length === 0) {
        emptyState.style.display = 'block';
        tableBody.parentElement.style.display = 'none';
        return;
    }
    
    emptyState.style.display = 'none';
    tableBody.parentElement.style.display = 'table';
    
    filteredComplaints.forEach(c => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${getCategoryDot(c.category)}</td>
            <td>${c.name}</td>
            <td>${c.room}</td>
            <td>${c.date}</td>
            <td>${getStatusBadge(c.status)}</td>
            <td>
                <div class="btn-action-group">
                    <button class="btn-icon" onclick="openDetailModal('${c.id}')" title="View details">
                        <i data-lucide="eye"></i>
                    </button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
    
    lucide.createIcons();
}

// Client Side Searching and Filtering
function filterHistory() {
    const search = document.getElementById('historySearch').value.toLowerCase();
    const category = document.getElementById('filterCategory').value;
    const status = document.getElementById('filterStatus').value;
    
    filteredComplaints = complaints.filter(c => {
        const matchesSearch = c.description.toLowerCase().includes(search) || 
                              c.name.toLowerCase().includes(search) || 
                              c.room.toLowerCase().includes(search);
        const matchesCategory = category === 'All' || c.category === category;
        const matchesStatus = status === 'All' || c.status === status;
        
        return matchesSearch && matchesCategory && matchesStatus;
    });
    
    renderHistoryTable();
}

// Submit New Complaint via REST API
async function submitNewComplaint(event) {
    event.preventDefault();
    
    const name = document.getElementById('compName').value.trim();
    const room = document.getElementById('compRoom').value.trim();
    const category = document.getElementById('compCategory').value;
    const date = document.getElementById('compDate').value;
    const description = document.getElementById('compDesc').value.trim();
    
    if (!name || !room || !category || !date || !description) {
        showToast('Please fill in all fields', 'error');
        return;
    }
    
    if (description.length < 5) {
        showToast('Description must be at least 5 characters long', 'error');
        return;
    }
    
    try {
        const response = await fetch('/api/complaints', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name,
                room,
                category,
                date,
                description,
                user: session.user,
                status: 'Pending'
            })
        });
        
        const result = await response.json();
        if (result.success) {
            showToast('Complaint submitted to MongoDB successfully!', 'success');
            
            // Reset fields
            document.getElementById('newComplaintForm').reset();
            document.getElementById('compDate').value = new Date().toISOString().split('T')[0];
            
            // Reload list and switch view
            await loadComplaints();
            switchTab('history');
        } else {
            showToast('Failed to save complaint.', 'error');
        }
    } catch (err) {
        console.error(err);
        showToast('Connection to server failed.', 'error');
    }
}

// Detail Dialog Modals
function openDetailModal(complaintId) {
    const comp = complaints.find(c => c.id === complaintId);
    if (!comp) return;
    
    // Status Badge inside Modal
    const statusLabel = document.getElementById('modalStatus');
    statusLabel.innerText = comp.status;
    statusLabel.className = 'badge';
    
    let badgeClass = 'badge-pending';
    if (comp.status === 'In Progress') badgeClass = 'badge-progress';
    if (comp.status === 'Resolved') badgeClass = 'badge-resolved';
    statusLabel.classList.add(badgeClass);
    
    // Set Fields
    document.getElementById('modalStudentName').innerText = comp.name;
    document.getElementById('modalRoom').innerText = comp.room;
    document.getElementById('modalCategory').innerText = comp.category;
    document.getElementById('modalDate').innerText = comp.date;
    document.getElementById('modalDescription').innerText = comp.description;
    
    const timeStr = comp.createdAt ? new Date(comp.createdAt).toLocaleString() : new Date().toLocaleString();
    document.getElementById('modalTimestamp').innerHTML = `ID: ${comp.id} &bull; Lodged at: ${timeStr}`;
    
    document.getElementById('detailModal').classList.add('open');
}

function closeDetailModal() {
    document.getElementById('detailModal').classList.remove('open');
}

// Log Out
function logout() {
    localStorage.removeItem('hcms_session');
    window.location.href = 'index.html';
}

// Toast System
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let iconName = 'info';
    if (type === 'success') iconName = 'check-circle';
    if (type === 'error') iconName = 'alert-circle';
    
    toast.innerHTML = `
        <i data-lucide="${iconName}" class="toast-icon"></i>
        <div class="toast-message">${message}</div>
    `;
    
    container.appendChild(toast);
    lucide.createIcons();
    
    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease forwards';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3500);
}
