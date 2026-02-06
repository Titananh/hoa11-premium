// Main Application Logic

// ============ INITIALIZE ============

document.addEventListener('DOMContentLoaded', function() {
    initApp();
});

function initApp() {
    console.log('🧪 Hóa 11 App initialized');
    
    // Check auth state
    const user = getCurrentUser();
    if (user) {
        console.log('User logged in:', user.email || user.displayName);
        updateStreak();
    }
    
    // Initialize page-specific features
    initPageFeatures();
}

function initPageFeatures() {
    const page = window.location.pathname.split('/').pop() || 'index.html';
    
    switch (page) {
        case 'index.html':
            initHomePage();
            break;
        case 'dashboard.html':
            initDashboard();
            break;
        case 'theory.html':
            initTheoryPage();
            break;
        case 'practice.html':
            initPracticePage();
            break;
        case 'quiz.html':
            initQuizPage();
            break;
    }
}

// ============ HOME PAGE ============

function initHomePage() {
    // Load progress if user is logged in
    const user = getCurrentUser();
    if (user) {
        if (user.uid) {
            loadUserProgress(user.uid);
        } else {
            loadProgressLocal();
        }
    }
}

// ============ DASHBOARD ============

function initDashboard() {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = 'login.html';
        return;
    }
    
    // Load full progress data
    loadDashboardData();
}

async function loadDashboardData() {
    const user = getCurrentUser();
    if (!user) return;
    
    let userData;
    
    if (window.isFirebaseConfigured && window.isFirebaseConfigured()) {
        try {
            const doc = await firebase.firestore().collection('users').doc(user.uid).get();
            if (doc.exists) {
                userData = doc.data();
            }
        } catch (error) {
            console.error('Load dashboard error:', error);
        }
    } else {
        userData = JSON.parse(localStorage.getItem('hoa11_user') || '{}');
    }
    
    if (userData) {
        renderDashboard(userData);
    }
}

function renderDashboard(userData) {
    // Update user name
    const nameEl = document.getElementById('dashboard-user-name');
    if (nameEl) {
        nameEl.textContent = userData.displayName || userData.email || 'Tễ';
    }
    
    // Update streak
    const streakEl = document.getElementById('dashboard-streak');
    if (streakEl) {
        streakEl.textContent = userData.streak || 0;
    }
    
    // Update total progress
    const totalProgress = userData.totalProgress || 0;
    const totalProgressBar = document.getElementById('total-progress-bar');
    const totalProgressText = document.getElementById('total-progress-text');
    
    if (totalProgressBar) {
        totalProgressBar.style.width = `${totalProgress}%`;
    }
    if (totalProgressText) {
        totalProgressText.textContent = `${totalProgress}%`;
    }
    
    // Update chapter cards
    const progress = userData.progress || {};
    const chapters = ['01', '02', '03', '04', '05', '06'];
    
    chapters.forEach(chapterId => {
        const chapterKey = `chapter-${chapterId}`;
        const chapterProgress = calculateChapterProgress(progress[chapterKey] || {});
        
        const card = document.querySelector(`[data-chapter="${chapterId}"]`);
        if (card) {
            const progressBar = card.querySelector('.progress-bar');
            const progressText = card.querySelector('.progress-text');
            
            if (progressBar) progressBar.style.width = `${chapterProgress}%`;
            if (progressText) progressText.textContent = `${chapterProgress}%`;
        }
    });
    
    // Render recent activity
    renderRecentActivity(progress);
    
    // Render achievements
    renderAchievements(userData.achievements || []);
}

function renderRecentActivity(progress) {
    const container = document.getElementById('recent-activity');
    if (!container) return;
    
    const activities = [];
    
    // Collect all activities with timestamps
    Object.entries(progress).forEach(([chapter, data]) => {
        if (data.lastUpdated) {
            activities.push({
                chapter: chapter.replace('chapter-', 'Chương '),
                date: new Date(data.lastUpdated),
                data: data
            });
        }
    });
    
    // Sort by date
    activities.sort((a, b) => b.date - a.date);
    
    // Render
    if (activities.length === 0) {
        container.innerHTML = '<p class="text-gray-500">Chưa có hoạt động nào</p>';
        return;
    }
    
    container.innerHTML = activities.slice(0, 5).map(activity => `
        <div class="flex items-center justify-between py-2 border-b">
            <div>
                <span class="font-medium">${activity.chapter}</span>
                <span class="text-gray-500 text-sm ml-2">${formatDate(activity.date)}</span>
            </div>
            <div class="text-sm">
                ${activity.data.theory ? '<span class="text-green-500">✓ Lý thuyết</span>' : ''}
                ${activity.data.quiz ? `<span class="text-blue-500 ml-2">${activity.data.quiz}% Quiz</span>` : ''}
            </div>
        </div>
    `).join('');
}

function renderAchievements(achievements) {
    const container = document.getElementById('achievements');
    if (!container) return;
    
    const achievementsList = {
        'first-login': { icon: '🎉', name: 'Khởi đầu', desc: 'Đăng nhập lần đầu' },
        'chapter-1-complete': { icon: '🏆', name: 'Ch.1 Master', desc: 'Hoàn thành Chương 1' },
        'chapter-2-complete': { icon: '🏆', name: 'Ch.2 Master', desc: 'Hoàn thành Chương 2' },
        'streak-7': { icon: '🔥', name: '7 ngày streak', desc: 'Học 7 ngày liên tiếp' },
        'quiz-perfect': { icon: '💯', name: 'Perfect Score', desc: 'Đạt 100% quiz' }
    };
    
    if (achievements.length === 0) {
        container.innerHTML = '<p class="text-gray-500">Chưa có thành tựu</p>';
        return;
    }
    
    container.innerHTML = achievements.map(id => {
        const a = achievementsList[id];
        if (!a) return '';
        return `
            <div class="achievement-badge">
                <span>${a.icon}</span>
                <span>${a.name}</span>
            </div>
        `;
    }).join('');
}

// ============ THEORY PAGE ============

function initTheoryPage() {
    const user = getCurrentUser();
    
    // Check if already completed
    const chapterId = getChapterIdFromUrl();
    if (user && chapterId) {
        checkTheoryCompletion(chapterId);
    }
    
    // Track reading progress
    trackReadingProgress();
}

function getChapterIdFromUrl() {
    const path = window.location.pathname;
    const match = path.match(/(\d{2})-/);
    return match ? `chapter-${match[1]}` : null;
}

async function checkTheoryCompletion(chapterId) {
    const user = getCurrentUser();
    if (!user) return;
    
    let progress;
    
    if (window.isFirebaseConfigured && window.isFirebaseConfigured()) {
        const doc = await firebase.firestore().collection('users').doc(user.uid).get();
        if (doc.exists) {
            progress = doc.data().progress || {};
        }
    } else {
        const userData = JSON.parse(localStorage.getItem('hoa11_user') || '{}');
        progress = userData.progress || {};
    }
    
    const chapterProgress = progress[chapterId] || {};
    
    if (chapterProgress.theory) {
        const btn = document.getElementById('mark-complete-btn');
        if (btn) {
            btn.textContent = '✓ Đã hoàn thành';
            btn.disabled = true;
            btn.classList.add('bg-green-500');
            btn.classList.remove('bg-primary');
        }
    }
}

function trackReadingProgress() {
    let maxScroll = 0;
    
    window.addEventListener('scroll', function() {
        const scrollPercent = (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100;
        
        if (scrollPercent > maxScroll) {
            maxScroll = scrollPercent;
        }
        
        // Update reading progress bar if exists
        const progressBar = document.getElementById('reading-progress');
        if (progressBar) {
            progressBar.style.width = `${scrollPercent}%`;
        }
    });
}

// ============ QUIZ PAGE ============

let currentQuiz = {
    questions: [],
    currentIndex: 0,
    answers: [],
    startTime: null
};

function initQuizPage() {
    // Load quiz data
    const chapterId = getChapterIdFromUrl();
    if (chapterId) {
        loadQuiz(chapterId);
    }
}

async function loadQuiz(chapterId) {
    // For now, use sample data
    // In production, load from JSON file or Firestore
    currentQuiz = {
        questions: getSampleQuestions(chapterId),
        currentIndex: 0,
        answers: [],
        startTime: new Date()
    };
    
    renderQuestion();
}

function getSampleQuestions(chapterId) {
    // Sample questions - replace with actual data
    return [
        {
            id: 1,
            question: 'Công thức tổng quát của ancol no, đơn chức, mạch hở là:',
            options: ['CₙH₂ₙO', 'CₙH₂ₙ₊₂O', 'CₙH₂ₙ₋₂O', 'CₙH₂ₙ₊₁O'],
            correct: 1,
            explanation: 'Ancol no = bão hòa H → công thức giống ankan + O → CₙH₂ₙ₊₂O'
        },
        {
            id: 2,
            question: 'Chất nào sau đây tác dụng được với NaOH?',
            options: ['CH₃OH', 'C₂H₅OH', 'C₆H₅OH', 'C₃H₇OH'],
            correct: 2,
            explanation: 'Phenol có tính axit yếu nên phản ứng được với NaOH. Ancol không phản ứng với NaOH.'
        }
        // Add more questions...
    ];
}

function renderQuestion() {
    const container = document.getElementById('quiz-container');
    if (!container) return;
    
    const q = currentQuiz.questions[currentQuiz.currentIndex];
    if (!q) {
        showQuizResults();
        return;
    }
    
    container.innerHTML = `
        <div class="mb-4">
            <span class="text-gray-500">Câu ${currentQuiz.currentIndex + 1}/${currentQuiz.questions.length}</span>
            <div class="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div class="bg-primary h-2 rounded-full" style="width: ${((currentQuiz.currentIndex + 1) / currentQuiz.questions.length) * 100}%"></div>
            </div>
        </div>
        
        <h3 class="text-xl font-medium mb-6">${q.question}</h3>
        
        <div class="space-y-3">
            ${q.options.map((opt, i) => `
                <button onclick="selectAnswer(${i})" class="quiz-option w-full text-left p-4 border-2 rounded-lg" data-index="${i}">
                    <span class="font-medium mr-2">${String.fromCharCode(65 + i)}.</span>
                    ${opt}
                </button>
            `).join('')}
        </div>
        
        <div id="explanation" class="hidden mt-6 p-4 rounded-lg"></div>
        
        <div class="mt-6 flex justify-between">
            <button onclick="prevQuestion()" class="px-4 py-2 text-gray-500" ${currentQuiz.currentIndex === 0 ? 'disabled' : ''}>
                ← Câu trước
            </button>
            <button id="next-btn" onclick="nextQuestion()" class="px-6 py-2 bg-primary text-white rounded-lg hidden">
                Câu tiếp →
            </button>
        </div>
    `;
}

function selectAnswer(index) {
    const q = currentQuiz.questions[currentQuiz.currentIndex];
    const options = document.querySelectorAll('.quiz-option');
    
    // Remove previous selection
    options.forEach(opt => opt.classList.remove('selected', 'correct', 'incorrect'));
    
    // Mark selected
    options[index].classList.add('selected');
    
    // Check answer
    const isCorrect = index === q.correct;
    
    // Show result
    setTimeout(() => {
        options[index].classList.remove('selected');
        options[index].classList.add(isCorrect ? 'correct' : 'incorrect');
        
        if (!isCorrect) {
            options[q.correct].classList.add('correct');
        }
        
        // Show explanation
        const explanation = document.getElementById('explanation');
        explanation.classList.remove('hidden');
        explanation.className = `mt-6 p-4 rounded-lg ${isCorrect ? 'success-box' : 'error-box'}`;
        explanation.innerHTML = `
            <p class="font-medium mb-2">${isCorrect ? '✓ Chính xác!' : '✗ Chưa đúng'}</p>
            <p>${q.explanation}</p>
        `;
        
        // Save answer
        currentQuiz.answers[currentQuiz.currentIndex] = {
            questionId: q.id,
            selected: index,
            correct: isCorrect
        };
        
        // Show next button
        document.getElementById('next-btn').classList.remove('hidden');
    }, 300);
}

function nextQuestion() {
    currentQuiz.currentIndex++;
    renderQuestion();
}

function prevQuestion() {
    if (currentQuiz.currentIndex > 0) {
        currentQuiz.currentIndex--;
        renderQuestion();
    }
}

function showQuizResults() {
    const container = document.getElementById('quiz-container');
    if (!container) return;
    
    const correctCount = currentQuiz.answers.filter(a => a && a.correct).length;
    const totalQuestions = currentQuiz.questions.length;
    const score = Math.round((correctCount / totalQuestions) * 100);
    const timeSpent = Math.round((new Date() - currentQuiz.startTime) / 1000);
    
    // Save result
    const chapterId = getChapterIdFromUrl();
    if (chapterId) {
        saveQuizResult(chapterId, score, totalQuestions, correctCount, currentQuiz.answers);
    }
    
    container.innerHTML = `
        <div class="text-center py-8">
            <div class="text-6xl mb-4">${score >= 80 ? '🎉' : score >= 60 ? '👍' : '💪'}</div>
            <h2 class="text-2xl font-bold mb-2">Kết quả Quiz</h2>
            
            <div class="text-5xl font-bold ${score >= 80 ? 'text-green-500' : score >= 60 ? 'text-yellow-500' : 'text-red-500'} my-6">
                ${score}%
            </div>
            
            <div class="grid grid-cols-3 gap-4 mb-8">
                <div class="p-4 bg-gray-100 rounded-lg">
                    <div class="text-2xl font-bold text-green-500">${correctCount}</div>
                    <div class="text-gray-500">Đúng</div>
                </div>
                <div class="p-4 bg-gray-100 rounded-lg">
                    <div class="text-2xl font-bold text-red-500">${totalQuestions - correctCount}</div>
                    <div class="text-gray-500">Sai</div>
                </div>
                <div class="p-4 bg-gray-100 rounded-lg">
                    <div class="text-2xl font-bold text-blue-500">${formatTime(timeSpent)}</div>
                    <div class="text-gray-500">Thời gian</div>
                </div>
            </div>
            
            <div class="flex justify-center space-x-4">
                <button onclick="location.reload()" class="px-6 py-3 border border-primary text-primary rounded-lg hover:bg-primary hover:text-white transition">
                    Làm lại
                </button>
                <a href="../../dashboard.html" class="px-6 py-3 bg-primary text-white rounded-lg hover:bg-indigo-700 transition">
                    Về Dashboard
                </a>
            </div>
        </div>
    `;
}

// ============ PRACTICE PAGE ============

function initPracticePage() {
    const user = getCurrentUser();
    if (user) {
        console.log('Practice page initialized for:', user.email);
    }
    // Quiz logic is handled inline in each practice.html file
}

// ============ TOAST NOTIFICATION ============

function showToast(message, type = 'info') {
    // Remove existing toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }
    
    // Create new toast
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    document.body.appendChild(toast);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease-out reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Export showToast globally
window.showToast = showToast;

// ============ UTILITY FUNCTIONS ============

function formatDate(date) {
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return 'Vừa xong';
    if (diff < 3600000) return `${Math.floor(diff / 60000)} phút trước`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} giờ trước`;
    if (diff < 604800000) return `${Math.floor(diff / 86400000)} ngày trước`;
    
    return date.toLocaleDateString('vi-VN');
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Export functions
window.selectAnswer = selectAnswer;
window.nextQuestion = nextQuestion;
window.prevQuestion = prevQuestion;
