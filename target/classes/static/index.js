// State Management
let currentRole = 'student'; // 'student' or 'admin'
let isRegistering = false;

// Initialize Lucide Icons
document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    initTheme();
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

// Role Tab Switching
function switchRole(role) {
    if (currentRole === role) return;
    
    currentRole = role;
    isRegistering = false;
    
    // Update Tab UI
    document.getElementById('tabStudent').classList.toggle('active', role === 'student');
    document.getElementById('tabAdmin').classList.toggle('active', role === 'admin');
    
    // Reset and show/hide fields
    document.getElementById('loginForm').reset();
    document.getElementById('registerForm').reset();
    
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('registerForm').style.display = 'none';
    
    const footer = document.getElementById('authFooter');
    if (role === 'admin') {
        footer.style.display = 'none';
    } else {
        footer.style.display = 'block';
        document.getElementById('footerText').innerText = "Don't have an account? ";
        document.getElementById('footerLink').innerText = "Register here";
        document.getElementById('footerLink').setAttribute('onclick', 'toggleRegister(true)');
    }
}

// Register vs Login Toggle
function toggleRegister(register) {
    isRegistering = register;
    
    document.getElementById('loginForm').reset();
    document.getElementById('registerForm').reset();
    
    if (register) {
        document.getElementById('loginForm').style.display = 'none';
        document.getElementById('registerForm').style.display = 'block';
        
        document.getElementById('footerText').innerText = "Already have an account? ";
        document.getElementById('footerLink').innerText = "Sign in here";
        document.getElementById('footerLink').setAttribute('onclick', 'toggleRegister(false)');
    } else {
        document.getElementById('loginForm').style.display = 'block';
        document.getElementById('registerForm').style.display = 'none';
        
        document.getElementById('footerText').innerText = "Don't have an account? ";
        document.getElementById('footerLink').innerText = "Register here";
        document.getElementById('footerLink').setAttribute('onclick', 'toggleRegister(true)');
    }
}

// REST API calls
async function handleLoginSubmit(event) {
    event.preventDefault();
    
    const usernameInput = document.getElementById('loginUsername').value.trim();
    const passwordInput = document.getElementById('loginPassword').value;
    
    if (!usernameInput || !passwordInput) {
        showToast('Please fill in all fields', 'error');
        return;
    }
    
    const loginBtn = document.getElementById('loginBtn');
    loginBtn.disabled = true;
    loginBtn.innerHTML = 'Signing In... <div class="spinner" style="width: 14px; height: 14px; display: inline-block;"></div>';
    
    try {
        if (currentRole === 'admin') {
            // Admin authentication
            if (usernameInput === 'admin' && passwordInput === 'admin') {
                const session = { role: 'admin', user: 'admin' };
                localStorage.setItem('hcms_session', JSON.stringify(session));
                showToast('Welcome back, Admin!', 'success');
                setTimeout(() => {
                    window.location.href = 'admin.html';
                }, 800);
            } else {
                showToast('Invalid admin credentials.', 'error');
                loginBtn.disabled = false;
                loginBtn.innerHTML = 'Sign In <i data-lucide="key-round" style="width: 16px; height: 16px;"></i>';
                lucide.createIcons();
            }
        } else {
            // Student authentication via API
            const response = await fetch('/api/students/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username: usernameInput, password: passwordInput })
            });
            
            const result = await response.json();
            if (result.success) {
                const session = { role: 'student', user: usernameInput };
                localStorage.setItem('hcms_session', JSON.stringify(session));
                showToast(`Welcome back, ${usernameInput}!`, 'success');
                setTimeout(() => {
                    window.location.href = 'student.html';
                }, 800);
            } else {
                showToast('Invalid credentials or student not registered.', 'error');
                loginBtn.disabled = false;
                loginBtn.innerHTML = 'Sign In <i data-lucide="key-round" style="width: 16px; height: 16px;"></i>';
                lucide.createIcons();
            }
        }
    } catch (err) {
        console.error('Login error:', err);
        showToast('Connection to server failed.', 'error');
        loginBtn.disabled = false;
        loginBtn.innerHTML = 'Sign In <i data-lucide="key-round" style="width: 16px; height: 16px;"></i>';
        lucide.createIcons();
    }
}

async function handleRegisterSubmit(event) {
    event.preventDefault();
    
    const fullName = document.getElementById('regFullName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const username = document.getElementById('regUsername').value.trim();
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    
    if (!username || !password) {
        showToast('Username and password are required', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showToast('Passwords do not match', 'error');
        return;
    }
    
    if (password.length < 4) {
        showToast('Password must be at least 4 characters long', 'error');
        return;
    }
    
    const registerBtn = document.getElementById('registerBtn');
    registerBtn.disabled = true;
    registerBtn.innerHTML = 'Registering... <div class="spinner" style="width: 14px; height: 14px; display: inline-block;"></div>';
    
    try {
        const response = await fetch('/api/students/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: username,
                password: password,
                email: email || undefined,
                fullName: fullName || undefined
            })
        });
        
        const result = await response.json();
        if (result.success) {
            showToast(result.message, 'success');
            setTimeout(() => {
                toggleRegister(false);
                document.getElementById('loginUsername').value = username;
            }, 1000);
        } else {
            showToast(result.message, 'error');
            registerBtn.disabled = false;
            registerBtn.innerHTML = 'Create Account <i data-lucide="user-plus" style="width: 16px; height: 16px;"></i>';
            lucide.createIcons();
        }
    } catch (err) {
        console.error('Registration error:', err);
        showToast('Connection to server failed.', 'error');
        registerBtn.disabled = false;
        registerBtn.innerHTML = 'Create Account <i data-lucide="user-plus" style="width: 16px; height: 16px;"></i>';
        lucide.createIcons();
    }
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
    
    // Auto remove after 3.5 seconds
    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease forwards';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3500);
}
