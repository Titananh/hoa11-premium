# HUONG DAN CAU HINH FIREBASE

Website Hoa 11 su dung Firebase de luu tru tien do hoc tap. Neu ban muon deploy len hosting rieng, hay lam theo huong dan sau.

## Buoc 1: Tao Firebase Project

1. Truy cap https://console.firebase.google.com/
2. Click "Create a project" (Tao du an)
3. Dat ten du an, vi du: "hoa11-web"
4. Tat Google Analytics (khong can thiet)
5. Click "Create project"

## Buoc 2: Bat Authentication

1. Trong Firebase Console, click "Authentication" (Xac thuc)
2. Click "Get started"
3. Tab "Sign-in method", bat "Email/Password"
4. Click "Save"

## Buoc 3: Tao Firestore Database

1. Click "Firestore Database" trong menu
2. Click "Create database"
3. Chon "Start in test mode" (De test, sau nay doi sang production)
4. Chon location gan nhat (asia-southeast1 cho VN)
5. Click "Enable"

## Buoc 4: Lay Firebase Config

1. Click bieu tuong Settings (banh rang) > "Project settings"
2. Keo xuong phan "Your apps"
3. Click bieu tuong Web "</>"
4. Dat ten app: "Hoa 11 Web"
5. Khong can chon Firebase Hosting
6. Click "Register app"
7. Copy phan firebaseConfig:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

## Buoc 5: Cap nhat file firebase-config.js

Mo file `js/firebase-config.js` va thay the cau hinh:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Check if configured
function isFirebaseConfigured() {
    return firebaseConfig.apiKey !== 'YOUR_API_KEY';
}

window.isFirebaseConfigured = isFirebaseConfigured;
```

## Buoc 6: Cau hinh Firestore Rules (Quan trong!)

Trong Firebase Console > Firestore Database > Rules, thay bang:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Quiz results
    match /quizResults/{resultId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

Click "Publish" de ap dung.

## Buoc 7: Deploy len GitHub Pages

1. Tao repository tren GitHub
2. Push code len:
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/hoa11-web.git
git push -u origin main
```

3. Vao Settings > Pages
4. Source: Deploy from a branch
5. Branch: main, folder: / (root)
6. Click Save
7. Doi vai phut, website se o: https://YOUR_USERNAME.github.io/hoa11-web/

## Luu y

- Neu KHONG cau hinh Firebase, website van hoat dong voi localStorage (du lieu luu tren trinh duyet)
- Gemini API key da duoc nhung san, nguoi dung co the dung AI ngay
- Mat khau yeu cau toi thieu 8 ky tu

## Ho tro

Neu can ho tro, hay tao issue tren GitHub repository.
