// Firebase Configuration
// ⚠️ QUAN TRỌNG: Thay thế các giá trị bên dưới bằng config từ Firebase Console của bạn

const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Hướng dẫn lấy Firebase Config:
// 1. Vào https://console.firebase.google.com
// 2. Tạo project mới hoặc chọn project có sẵn
// 3. Vào Project Settings (bánh răng) > General
// 4. Scroll xuống "Your apps" > Click biểu tượng Web (</>)
// 5. Đặt tên app (vd: "hoa11-web") > Register app
// 6. Copy config và paste vào đây

// Initialize Firebase
let app, auth, db;

try {
    app = firebase.initializeApp(firebaseConfig);
    auth = firebase.auth();
    db = firebase.firestore();
    console.log('Firebase initialized successfully');
} catch (error) {
    console.error('Firebase initialization error:', error);
    // Fallback to localStorage if Firebase fails
    console.log('Falling back to localStorage mode');
}

// Check if Firebase is properly configured
function isFirebaseConfigured() {
    return firebaseConfig.apiKey !== "YOUR_API_KEY" && 
           firebaseConfig.projectId !== "YOUR_PROJECT_ID";
}

// Export for use in other files
window.firebaseApp = app;
window.firebaseAuth = auth;
window.firebaseDb = db;
window.isFirebaseConfigured = isFirebaseConfigured;
