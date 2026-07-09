// State Management
let session = null;
let complaints = [];
let filteredComplaints = [];
let registeredStudents = [];
let selectedComplaintId = null;

// Initialize Page
document.addEventListener('DOMContentLoaded', () => {
    // Check authentication
    session = JSON.parse(localStorage.getItem('hcms_session'));
    if (!session || session.role !== 'admin') {
        window.location.href = 'index.html';
        return;
    }
    
    // Load UI items
    lucide.createIcons();
    initTheme();
    loadDashboardData();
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
    document.getElementById('navAll').classList.toggle('active', tabName === 'all');
    document.getElementById('navStudents').classList.toggle('active', tabName === 'students');
    
    // Show/hide sections
    document.getElementById('sectionDashboard').classList.toggle('active', tabName === 'dashboard');
    document.getElementById('sectionAll').classList.toggle('active', tabName === 'all');
    document.getElementById('sectionStudents').classList.toggle('active', tabName === 'students');
    
    // Update top header title
    const titles = {
        dashboard: 'Admin Dashboard',
        all: 'All Hostel Complaints',
        students: 'Registered Students'
    };
    document.getElementById('pageTitle').innerText = titles[tabName];
    
    // Close mobile sidebar if open
    document.getElementById('sidebar').classList.remove('open');
}

// Load data from Java API
async function loadDashboardData() {
    try {
        // Fetch complaints
        const complaintsRes = await fetch('/api/complaints');
        if (!complaintsRes.ok) throw new Error('Complaints fetch failed');
        complaints = await complaintsRes.json();
        filteredComplaints = [...complaints];
        
        // Fetch students
        const studentsRes = await fetch('/api/students');
        if (!studentsRes.ok) throw new Error('Students fetch failed');
        registeredStudents = await studentsRes.json();
        
        updateStats();
        renderRecentTable();
        renderAllComplaintsTable();
        renderStudentsTable();
    } catch (err) {
        console.error('Failed to load data:', err);
        showToast('Failed to connect to MongoDB backend.', 'error');
    }
}

// Update Stats Counters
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
            <td>${c.name}</td>
            <td>${c.room}</td>
            <td>${c.date}</td>
            <td>${getStatusBadge(c.status)}</td>
            <td>
                <div class="btn-action-group">
                    <button class="btn-icon" onclick="openDetailModal('${c.id}')" title="Manage Complaint">
                        <i data-lucide="eye"></i>
                    </button>
                    <button class="btn-icon btn-icon-delete" onclick="deleteComplaint('${c.id}')" title="Delete">
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
    
    lucide.createIcons();
}

// Render All Complaints Table (with search and filters)
function renderAllComplaintsTable() {
    const tableBody = document.getElementById('allComplaintsTable');
    const emptyState = document.getElementById('allEmptyState');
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
                    <button class="btn-icon" onclick="openDetailModal('${c.id}')" title="Manage Complaint">
                        <i data-lucide="eye"></i>
                    </button>
                    <button class="btn-icon btn-icon-delete" onclick="deleteComplaint('${c.id}')" title="Delete">
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
    
    lucide.createIcons();
}

// Render Registered Students Table
function renderStudentsTable() {
    const tableBody = document.getElementById('studentsTable');
    const emptyState = document.getElementById('studentsEmptyState');
    tableBody.innerHTML = '';
    
    if (registeredStudents.length === 0) {
        emptyState.style.display = 'block';
        tableBody.parentElement.style.display = 'none';
        return;
    }
    
    emptyState.style.display = 'none';
    tableBody.parentElement.style.display = 'table';
    
    registeredStudents.forEach(s => {
        const row = document.createElement('tr');
        const formattedDate = s.createdAt ? new Date(s.createdAt).toLocaleDateString() : 'N/A';
        row.innerHTML = `
            <td><strong>${s.username}</strong></td>
            <td>${s.fullName || '<span style="color: var(--muted-foreground)">Not provided</span>'}</td>
            <td>${s.email || '<span style="color: var(--muted-foreground)">Not provided</span>'}</td>
            <td>${formattedDate}</td>
        `;
        tableBody.appendChild(row);
    });
}

// Client Side Searching and Filtering
function filterAllComplaints() {
    const search = document.getElementById('allSearch').value.toLowerCase();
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
    
    renderAllComplaintsTable();
}

// Detail Modal
function openDetailModal(complaintId) {
    const comp = complaints.find(c => c.id === complaintId);
    if (!comp) return;
    
    selectedComplaintId = comp.id;
    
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
    
    // Set active status select option
    document.getElementById('changeStatusSelect').value = comp.status;
    
    document.getElementById('detailModal').classList.add('open');
}

function closeDetailModal() {
    document.getElementById('detailModal').classList.remove('open');
    selectedComplaintId = null;
}

// Update Complaint Status in MongoDB
async function submitStatusUpdate() {
    if (!selectedComplaintId) return;
    
    const newStatus = document.getElementById('changeStatusSelect').value;
    
    try {
        const response = await fetch('/api/complaints/update-status', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                id: selectedComplaintId,
                status: newStatus
            })
        });
        
        const result = await response.json();
        if (result.success) {
            showToast(`Complaint status updated to ${newStatus}!`, 'success');
            closeDetailModal();
            loadDashboardData();
        } else {
            showToast('Failed to update complaint status.', 'error');
        }
    } catch (err) {
        console.error(err);
        showToast('Connection to server failed.', 'error');
    }
}

// Delete Complaint from MongoDB
async function deleteComplaint(complaintId) {
    if (!confirm('Are you sure you want to delete this complaint? This cannot be undone.')) {
        return;
    }
    
    try {
        const response = await fetch('/api/complaints/delete', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ id: complaintId })
        });
        
        const result = await response.json();
        if (result.success) {
            showToast('Complaint deleted successfully.', 'success');
            loadDashboardData();
        } else {
            showToast('Failed to delete complaint.', 'error');
        }
    } catch (err) {
        console.error(err);
        showToast('Connection to server failed.', 'error');
    }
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
