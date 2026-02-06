// Authentication Module
// Handles user registration, login, logout

// ============ AUTH STATE ============

// Listen for auth state changes
function initAuthListener() {
    if (!window.isFirebaseConfigured || !window.isFirebaseConfigured()) {
        console.log('Firebase not configured, using localStorage');
        checkLocalAuth();
        return;
    }

    firebase.auth().onAuthStateChanged((user) => {
        if (user) {
            // User is signed in
            updateUIForUser(user);
            loadUserProgress(user.uid);
        } else {
            // User is signed out
            updateUIForGuest();
        }
    });
}

// Check localStorage auth (fallback)
function checkLocalAuth() {
    const user = localStorage.getItem('hoa11_user');
    if (user) {
        const userData = JSON.parse(user);
        updateUIForUser(userData);
    } else {
        updateUIForGuest();
    }
}

// ============ UI UPDATES ============

function updateUIForUser(user) {
    const guestButtons = document.getElementById('guest-buttons');
    const userButtons = document.getElementById('user-buttons');
    const userName = document.getElementById('user-name');
    
    if (guestButtons) guestButtons.classList.add('hidden');
    if (userButtons) userButtons.classList.remove('hidden');
    if (userName) userName.textContent = user.displayName || user.email || 'Tễ';
}

function updateUIForGuest() {
    const guestButtons = document.getElementById('guest-buttons');
    const userButtons = document.getElementById('user-buttons');
    
    if (guestButtons) guestButtons.classList.remove('hidden');
    if (userButtons) userButtons.classList.add('hidden');
}

// ============ REGISTER ============

async function register(email, password, displayName) {
    // Validate
    if (!email || !password) {
        showToast('Vui lòng nhập email và mật khẩu', 'error');
        return false;
    }
    
    if (password.length < 8) {
        showToast('Mat khau phai co it nhat 8 ky tu', 'error');
        return false;
    }

    // Check if Firebase is configured
    if (!window.isFirebaseConfigured || !window.isFirebaseConfigured()) {
        // Fallback to localStorage
        return registerLocal(email, password, displayName);
    }

    try {
        showLoading(true);
        
        // Create user with Firebase
        const userCredential = await firebase.auth().createUserWithEmailAndPassword(email, password);
        const user = userCredential.user;
        
        // Update display name
        await user.updateProfile({ displayName: displayName || email.split('@')[0] });
        
        // Create user document in Firestore
        await firebase.firestore().collection('users').doc(user.uid).set({
            email: email,
            displayName: displayName || email.split('@')[0],
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            progress: {},
            totalProgress: 0,
            streak: 0,
            achievements: ['first-login']
        });
        
        showToast('Đăng ký thành công! Chào mừng ' + (displayName || 'bạn'), 'success');
        
        // Redirect to dashboard
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1000);
        
        return true;
    } catch (error) {
        console.error('Register error:', error);
        let message = 'Đăng ký thất bại';
        
        switch (error.code) {
            case 'auth/email-already-in-use':
                message = 'Email đã được sử dụng';
                break;
            case 'auth/invalid-email':
                message = 'Email không hợp lệ';
                break;
            case 'auth/weak-password':
                message = 'Mật khẩu quá yếu';
                break;
        }
        
        showToast(message, 'error');
        return false;
    } finally {
        showLoading(false);
    }
}

// Fallback register with localStorage
function registerLocal(email, password, displayName) {
    const users = JSON.parse(localStorage.getItem('hoa11_users') || '{}');
    
    if (users[email]) {
        showToast('Email đã được sử dụng', 'error');
        return false;
    }
    
    const user = {
        email: email,
        password: btoa(password), // Simple encoding (NOT secure, just for demo)
        displayName: displayName || email.split('@')[0],
        createdAt: new Date().toISOString(),
        progress: {},
        totalProgress: 0
    };
    
    users[email] = user;
    localStorage.setItem('hoa11_users', JSON.stringify(users));
    localStorage.setItem('hoa11_user', JSON.stringify(user));
    
    showToast('Đăng ký thành công!', 'success');
    
    setTimeout(() => {
        window.location.href = 'dashboard.html';
    }, 1000);
    
    return true;
}

// ============ LOGIN ============

async function login(email, password) {
    if (!email || !password) {
        showToast('Vui lòng nhập email và mật khẩu', 'error');
        return false;
    }

    if (!window.isFirebaseConfigured || !window.isFirebaseConfigured()) {
        return loginLocal(email, password);
    }

    try {
        showLoading(true);
        
        await firebase.auth().signInWithEmailAndPassword(email, password);
        
        // Update last login
        const user = firebase.auth().currentUser;
        await firebase.firestore().collection('users').doc(user.uid).update({
            lastLogin: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        showToast('Đăng nhập thành công!', 'success');
        
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1000);
        
        return true;
    } catch (error) {
        console.error('Login error:', error);
        let message = 'Đăng nhập thất bại';
        
        switch (error.code) {
            case 'auth/user-not-found':
                message = 'Không tìm thấy tài khoản';
                break;
            case 'auth/wrong-password':
                message = 'Mật khẩu không đúng';
                break;
            case 'auth/invalid-email':
                message = 'Email không hợp lệ';
                break;
        }
        
        showToast(message, 'error');
        return false;
    } finally {
        showLoading(false);
    }
}

// Fallback login with localStorage
function loginLocal(email, password) {
    const users = JSON.parse(localStorage.getItem('hoa11_users') || '{}');
    const user = users[email];
    
    if (!user) {
        showToast('Không tìm thấy tài khoản', 'error');
        return false;
    }
    
    if (user.password !== btoa(password)) {
        showToast('Mật khẩu không đúng', 'error');
        return false;
    }
    
    localStorage.setItem('hoa11_user', JSON.stringify(user));
    showToast('Đăng nhập thành công!', 'success');
    
    setTimeout(() => {
        window.location.href = 'dashboard.html';
    }, 1000);
    
    return true;
}

// ============ LOGOUT ============

async function logout() {
    if (!window.isFirebaseConfigured || !window.isFirebaseConfigured()) {
        localStorage.removeItem('hoa11_user');
        showToast('Đã đăng xuất', 'info');
        window.location.href = 'index.html';
        return;
    }

    try {
        await firebase.auth().signOut();
        showToast('Đã đăng xuất', 'info');
        window.location.href = 'index.html';
    } catch (error) {
        console.error('Logout error:', error);
        showToast('Đăng xuất thất bại', 'error');
    }
}

// ============ GOOGLE LOGIN ============

async function loginWithGoogle() {
    if (!window.isFirebaseConfigured || !window.isFirebaseConfigured()) {
        showToast('Đăng nhập Google cần cấu hình Firebase', 'error');
        return false;
    }

    try {
        showLoading(true);
        
        const provider = new firebase.auth.GoogleAuthProvider();
        const result = await firebase.auth().signInWithPopup(provider);
        const user = result.user;
        
        // Check if user exists in Firestore
        const userDoc = await firebase.firestore().collection('users').doc(user.uid).get();
        
        if (!userDoc.exists) {
            // Create new user document
            await firebase.firestore().collection('users').doc(user.uid).set({
                email: user.email,
                displayName: user.displayName,
                photoURL: user.photoURL,
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                provider: 'google',
                progress: {},
                totalProgress: 0,
                streak: 0,
                achievements: ['first-login', 'google-user']
            });
        } else {
            // Update last login
            await firebase.firestore().collection('users').doc(user.uid).update({
                lastLogin: firebase.firestore.FieldValue.serverTimestamp()
            });
        }
        
        showToast('Đăng nhập Google thành công! Chào ' + user.displayName, 'success');
        
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1000);
        
        return true;
    } catch (error) {
        console.error('Google login error:', error);
        
        let message = 'Đăng nhập Google thất bại';
        if (error.code === 'auth/popup-closed-by-user') {
            message = 'Đã hủy đăng nhập';
        } else if (error.code === 'auth/popup-blocked') {
            message = 'Popup bị chặn. Vui lòng cho phép popup.';
        }
        
        showToast(message, 'error');
        return false;
    } finally {
        showLoading(false);
    }
}

// ============ PASSWORD RESET ============

async function resetPassword(email) {
    if (!email) {
        showToast('Vui lòng nhập email', 'error');
        return false;
    }

    if (!window.isFirebaseConfigured || !window.isFirebaseConfigured()) {
        showToast('Tính năng này cần Firebase', 'error');
        return false;
    }

    try {
        await firebase.auth().sendPasswordResetEmail(email);
        showToast('Email đặt lại mật khẩu đã được gửi', 'success');
        return true;
    } catch (error) {
        console.error('Reset password error:', error);
        showToast('Không thể gửi email đặt lại mật khẩu', 'error');
        return false;
    }
}

// ============ GET CURRENT USER ============

function getCurrentUser() {
    if (!window.isFirebaseConfigured || !window.isFirebaseConfigured()) {
        const user = localStorage.getItem('hoa11_user');
        return user ? JSON.parse(user) : null;
    }
    
    return firebase.auth().currentUser;
}

// ============ HELPER FUNCTIONS ============

function showToast(message, type = 'info') {
    // Remove existing toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) existingToast.remove();
    
    // Create toast
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    // Remove after 3 seconds
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

function showLoading(show) {
    let loader = document.getElementById('global-loader');
    
    if (show) {
        if (!loader) {
            loader = document.createElement('div');
            loader.id = 'global-loader';
            loader.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
            loader.innerHTML = '<div class="spinner"></div>';
            document.body.appendChild(loader);
        }
        loader.classList.remove('hidden');
    } else if (loader) {
        loader.classList.add('hidden');
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', initAuthListener);

// Export functions
window.register = register;
window.login = login;
window.loginWithGoogle = loginWithGoogle;
window.logout = logout;
window.resetPassword = resetPassword;
window.getCurrentUser = getCurrentUser;
window.showToast = showToast;
