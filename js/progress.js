// Progress Tracking Module
// Handles saving and loading user progress

// ============ SAVE PROGRESS ============

async function saveProgress(chapterId, type, value) {
    const user = getCurrentUser();
    if (!user) {
        console.log('No user logged in');
        return false;
    }

    const progressData = {
        [`progress.${chapterId}.${type}`]: value,
        [`progress.${chapterId}.lastUpdated`]: new Date().toISOString()
    };

    if (!window.isFirebaseConfigured || !window.isFirebaseConfigured()) {
        return saveProgressLocal(chapterId, type, value);
    }

    try {
        await firebase.firestore().collection('users').doc(user.uid).update(progressData);
        
        // Recalculate total progress
        await updateTotalProgress(user.uid);
        
        return true;
    } catch (error) {
        console.error('Save progress error:', error);
        return false;
    }
}

// Save progress to localStorage
function saveProgressLocal(chapterId, type, value) {
    const user = JSON.parse(localStorage.getItem('hoa11_user') || '{}');
    
    if (!user.progress) user.progress = {};
    if (!user.progress[chapterId]) user.progress[chapterId] = {};
    
    user.progress[chapterId][type] = value;
    user.progress[chapterId].lastUpdated = new Date().toISOString();
    
    // Recalculate total
    user.totalProgress = calculateTotalProgress(user.progress);
    
    localStorage.setItem('hoa11_user', JSON.stringify(user));
    
    // Also update in users list
    const users = JSON.parse(localStorage.getItem('hoa11_users') || '{}');
    if (users[user.email]) {
        users[user.email] = user;
        localStorage.setItem('hoa11_users', JSON.stringify(users));
    }
    
    return true;
}

// ============ LOAD PROGRESS ============

async function loadUserProgress(userId) {
    if (!window.isFirebaseConfigured || !window.isFirebaseConfigured()) {
        return loadProgressLocal();
    }

    try {
        const doc = await firebase.firestore().collection('users').doc(userId).get();
        
        if (doc.exists) {
            const data = doc.data();
            updateProgressUI(data.progress || {}, data.totalProgress || 0);
            return data;
        }
        
        return null;
    } catch (error) {
        console.error('Load progress error:', error);
        return null;
    }
}

// Load progress from localStorage
function loadProgressLocal() {
    const user = JSON.parse(localStorage.getItem('hoa11_user') || '{}');
    updateProgressUI(user.progress || {}, user.totalProgress || 0);
    return user;
}

// ============ UPDATE PROGRESS UI ============

function updateProgressUI(progress, totalProgress) {
    // Update chapter progress bars
    const chapters = ['01', '02', '03', '04', '05', '06'];
    
    chapters.forEach(chapterId => {
        const chapterProgress = progress[`chapter-${chapterId}`] || {};
        const percentage = calculateChapterProgress(chapterProgress);
        
        // Update progress text
        const progressText = document.querySelector(`.chapter-progress[data-chapter="${chapterId}"]`);
        if (progressText) {
            progressText.textContent = `${percentage}%`;
        }
        
        // Update progress bar
        const progressBar = progressText?.closest('.mb-4')?.querySelector('.bg-gray-200 > div');
        if (progressBar) {
            progressBar.style.width = `${percentage}%`;
        }
    });
    
    // Update total progress if on dashboard
    const totalProgressBar = document.getElementById('total-progress-bar');
    if (totalProgressBar) {
        totalProgressBar.style.width = `${totalProgress}%`;
    }
    
    const totalProgressText = document.getElementById('total-progress-text');
    if (totalProgressText) {
        totalProgressText.textContent = `${totalProgress}%`;
    }
}

// ============ CALCULATE PROGRESS ============

function calculateChapterProgress(chapterData) {
    if (!chapterData || Object.keys(chapterData).length === 0) return 0;
    
    let score = 0;
    let total = 0;
    
    // Theory read = 30%
    if (chapterData.theory === true) {
        score += 30;
    }
    total += 30;
    
    // Practice completed = 40%
    if (chapterData.practice) {
        const practiceScore = Math.min(chapterData.practice, 100);
        score += (practiceScore / 100) * 40;
    }
    total += 40;
    
    // Quiz score = 30%
    if (chapterData.quiz) {
        const quizScore = Math.min(chapterData.quiz, 100);
        score += (quizScore / 100) * 30;
    }
    total += 30;
    
    return Math.round((score / total) * 100);
}

function calculateTotalProgress(progress) {
    if (!progress || Object.keys(progress).length === 0) return 0;
    
    const chapters = ['chapter-01', 'chapter-02', 'chapter-03', 'chapter-04', 'chapter-05', 'chapter-06'];
    let totalScore = 0;
    
    chapters.forEach(chapter => {
        if (progress[chapter]) {
            totalScore += calculateChapterProgress(progress[chapter]);
        }
    });
    
    return Math.round(totalScore / chapters.length);
}

async function updateTotalProgress(userId) {
    try {
        const doc = await firebase.firestore().collection('users').doc(userId).get();
        
        if (doc.exists) {
            const data = doc.data();
            const totalProgress = calculateTotalProgress(data.progress || {});
            
            await firebase.firestore().collection('users').doc(userId).update({
                totalProgress: totalProgress
            });
        }
    } catch (error) {
        console.error('Update total progress error:', error);
    }
}

// ============ MARK COMPLETE ============

async function markTheoryComplete(chapterId) {
    const success = await saveProgress(chapterId, 'theory', true);
    if (success) {
        showToast('Đã hoàn thành lý thuyết!', 'success');
        // Update UI immediately
        const btn = document.getElementById('mark-complete-btn');
        if (btn) {
            btn.textContent = '✓ Đã hoàn thành';
            btn.disabled = true;
            btn.classList.add('bg-green-500');
            btn.classList.remove('bg-primary');
        }
    }
    return success;
}

async function saveQuizResult(chapterId, score, totalQuestions, correctAnswers, answers) {
    const user = getCurrentUser();
    if (!user) return false;

    // Save to progress
    await saveProgress(chapterId, 'quiz', score);
    
    // Save detailed result
    if (window.isFirebaseConfigured && window.isFirebaseConfigured()) {
        try {
            await firebase.firestore().collection('quizResults').add({
                userId: user.uid,
                chapterId: chapterId,
                score: score,
                totalQuestions: totalQuestions,
                correctAnswers: correctAnswers,
                completedAt: firebase.firestore.FieldValue.serverTimestamp(),
                answers: answers
            });
        } catch (error) {
            console.error('Save quiz result error:', error);
        }
    }
    
    return true;
}

// ============ STREAK TRACKING ============

async function updateStreak() {
    const user = getCurrentUser();
    if (!user) return;

    if (!window.isFirebaseConfigured || !window.isFirebaseConfigured()) {
        updateStreakLocal();
        return;
    }

    try {
        const doc = await firebase.firestore().collection('users').doc(user.uid).get();
        
        if (doc.exists) {
            const data = doc.data();
            const lastLogin = data.lastLogin?.toDate() || new Date(0);
            const now = new Date();
            const diffDays = Math.floor((now - lastLogin) / (1000 * 60 * 60 * 24));
            
            let newStreak = data.streak || 0;
            
            if (diffDays === 0) {
                // Same day, no change
            } else if (diffDays === 1) {
                // Next day, increase streak
                newStreak += 1;
            } else {
                // Missed days, reset streak
                newStreak = 1;
            }
            
            await firebase.firestore().collection('users').doc(user.uid).update({
                streak: newStreak,
                lastLogin: firebase.firestore.FieldValue.serverTimestamp()
            });
            
            // Show streak notification
            if (newStreak > 1) {
                showToast(`🔥 Streak ${newStreak} ngày liên tiếp!`, 'success');
            }
        }
    } catch (error) {
        console.error('Update streak error:', error);
    }
}

function updateStreakLocal() {
    const user = JSON.parse(localStorage.getItem('hoa11_user') || '{}');
    const lastLogin = new Date(user.lastLogin || 0);
    const now = new Date();
    const diffDays = Math.floor((now - lastLogin) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
        // Same day
    } else if (diffDays === 1) {
        user.streak = (user.streak || 0) + 1;
    } else {
        user.streak = 1;
    }
    
    user.lastLogin = now.toISOString();
    localStorage.setItem('hoa11_user', JSON.stringify(user));
    
    if (user.streak > 1) {
        showToast(`🔥 Streak ${user.streak} ngày liên tiếp!`, 'success');
    }
}

// Export functions
window.saveProgress = saveProgress;
window.loadUserProgress = loadUserProgress;
window.markTheoryComplete = markTheoryComplete;
window.saveQuizResult = saveQuizResult;
window.updateStreak = updateStreak;
window.calculateChapterProgress = calculateChapterProgress;
window.calculateTotalProgress = calculateTotalProgress;
