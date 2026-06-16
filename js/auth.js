/**
 * DanaKu - Authentication & Session Guard Module
 */

// Fallback notification system matching the premium styling
function showAuthToast(message, type = 'info') {
    if (typeof Toast !== 'undefined' && Toast.show) {
        Toast.show(message, type);
        return;
    }

    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast flex items-center p-4 rounded-xl glass-panel shadow-lg border-l-4 transition-all duration-300`;
    
    let borderClass = 'border-indigo-500';
    let textClass = 'text-indigo-400';
    let icon = 'ℹ️';

    if (type === 'success') {
        borderClass = 'border-emerald-500';
        textClass = 'text-emerald-400';
        icon = '✅';
    } else if (type === 'error') {
        borderClass = 'border-rose-500';
        textClass = 'text-rose-400';
        icon = '❌';
    } else if (type === 'warning') {
        borderClass = 'border-amber-500';
        textClass = 'text-amber-400';
        icon = '⚠️';
    }

    toast.classList.add(borderClass);
    toast.innerHTML = `
        <div class="flex-shrink-0 ${textClass} mr-3 text-base">${icon}</div>
        <div class="text-sm font-medium text-slate-100">${message}</div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'scale(0.9)';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3500);
}

const Auth = {
    // REGISTER NEW USER
    register: function(name, email, password) {
        name = name.trim();
        email = email.trim().toLowerCase();

        if (!name || !email || !password) {
            showAuthToast('Semua kolom formulir pendaftaran wajib diisi!', 'error');
            return false;
        }

        // Email validation regex
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showAuthToast('Format email tidak valid!', 'error');
            return false;
        }

        if (password.length < 6) {
            showAuthToast('Kata sandi harus minimal 6 karakter!', 'error');
            return false;
        }

        // Retrieve existing users database
        const users = JSON.parse(localStorage.getItem('danaku_users') || '[]');
        
        // Check if email already registered
        const userExists = users.some(u => u.email === email);
        if (userExists) {
            showAuthToast('Email ini sudah terdaftar! Silakan login.', 'error');
            return false;
        }

        // Create new user profile
        const newUser = { name, email, password };
        users.push(newUser);
        localStorage.setItem('danaku_users', JSON.stringify(users));

        // CRITICAL REQUIREMENT: Initialize new account with Rp 0 balance (NO mock/dummy transactions)
        localStorage.setItem(`danaku_transactions_${email}`, JSON.stringify([]));
        localStorage.setItem(`danaku_budget_${email}`, '2000000'); // Default Rp 2.000.000 limit
        localStorage.setItem(`danaku_category_budgets_${email}`, JSON.stringify({}));
        localStorage.setItem(`danaku_goals_${email}`, JSON.stringify([]));
        localStorage.setItem(`danaku_theme_${email}`, 'midnight');

        // Create user session immediately
        localStorage.setItem('danaku_session', JSON.stringify({ name, email }));

        showAuthToast('Akun berhasil dibuat! Mengalihkan ke dashboard...', 'success');
        return true;
    },

    // LOGIN REGISTERED USER
    login: function(email, password) {
        email = email.trim().toLowerCase();

        if (!email || !password) {
            showAuthToast('Email dan Kata Sandi wajib diisi!', 'error');
            return false;
        }

        const users = JSON.parse(localStorage.getItem('danaku_users') || '[]');
        const user = users.find(u => u.email === email && u.password === password);

        if (!user) {
            showAuthToast('Email atau Kata Sandi salah!', 'error');
            return false;
        }

        // Create user session
        localStorage.setItem('danaku_session', JSON.stringify({ name: user.name, email: user.email }));

        showAuthToast('Login berhasil! Mengalihkan...', 'success');
        return true;
    },

    // LOGOUT SESSION
    logout: function() {
        localStorage.removeItem('danaku_session');
        showAuthToast('Logout berhasil! Mengalihkan...', 'success');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 800);
    },

    // RESET USER PASSWORD
    resetPassword: function(email, newPassword) {
        email = email.trim().toLowerCase();

        if (!email || !newPassword) {
            showAuthToast('Email dan Kata Sandi Baru wajib diisi!', 'error');
            return false;
        }

        if (newPassword.length < 6) {
            showAuthToast('Kata sandi baru harus minimal 6 karakter!', 'error');
            return false;
        }

        const users = JSON.parse(localStorage.getItem('danaku_users') || '[]');
        const userIndex = users.findIndex(u => u.email === email);

        if (userIndex === -1) {
            showAuthToast('Email tidak terdaftar!', 'error');
            return false;
        }

        // Update password
        users[userIndex].password = newPassword;
        localStorage.setItem('danaku_users', JSON.stringify(users));

        showAuthToast('Kata sandi berhasil diubah! Silakan login.', 'success');
        return true;
    }
};

// RUN SESSION GUARDS & BOOT EVENT BINDINGS
document.addEventListener('DOMContentLoaded', () => {
    const currentPath = window.location.pathname;
    const session = localStorage.getItem('danaku_session');

    // Page: Dashboard Guard
    if (currentPath.includes('dashboard.html')) {
        if (!session) {
            // Unauthenticated user -> Bounce back to login
            window.location.replace('login.html');
        } else {
            // Bind logout button click
            const logoutBtn = document.getElementById('logout-btn');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    Auth.logout();
                });
            }
        }
    } 
    // Page: Login Guard
    else if (currentPath.includes('login.html')) {
        if (session) {
            // Authenticated user -> Skip login screen
            window.location.replace('dashboard.html');
        }
    }
});
