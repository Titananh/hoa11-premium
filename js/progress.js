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

// ============ UPDATE CHAPTER STATUS UI ============

function updateChapterStatusUI(progress) {
    const chapters = ['01', '02', '03', '04', '05', '06'];
    let lessonsCompleted = 0;
    let quizzesCompleted = 0;
    
    chapters.forEach(chapterId => {
        const chapterCard = document.querySelector(`[data-chapter="${chapterId}"]`);
        if (!chapterCard) return;
        
        const chapterData = progress[`chapter-${chapterId}`] || {};
        
        // Get status elements
        const theoryStatus = chapterCard.querySelector('.theory-status');
        const practiceStatus = chapterCard.querySelector('.practice-status');
        const quizStatus = chapterCard.querySelector('.quiz-status');
        
        // Get parent divs for styling
        const theoryBox = theoryStatus?.closest('.p-2');
        const practiceBox = practiceStatus?.closest('.p-2');
        const quizBox = quizStatus?.closest('.p-2');
        
        // Update Theory Status
        if (theoryBox) {
            theoryBox.classList.remove('status-complete', 'status-in-progress', 'status-not-started');
            theoryBox.classList.add('status-box');
            
            if (chapterData.theory === true) {
                theoryBox.classList.add('status-complete');
                theoryStatus.innerHTML = '<span class="text-green-600 font-bold">Done</span>';
                lessonsCompleted++;
            } else if (chapterData.theoryStarted) {
                theoryBox.classList.add('status-in-progress');
                theoryStatus.innerHTML = '<span class="text-amber-600">...</span>';
            } else {
                theoryBox.classList.add('status-not-started');
                theoryStatus.innerHTML = '<span class="text-gray-400">-</span>';
            }
        }
        
        // Update Practice Status
        if (practiceBox) {
            practiceBox.classList.remove('status-complete', 'status-in-progress', 'status-not-started');
            practiceBox.classList.add('status-box');
            
            if (chapterData.practice >= 80) {
                practiceBox.classList.add('status-complete');
                practiceStatus.innerHTML = `<span class="text-green-600 font-bold">${chapterData.practice}%</span>`;
            } else if (chapterData.practice > 0) {
                practiceBox.classList.add('status-in-progress');
                practiceStatus.innerHTML = `<span class="text-amber-600">${chapterData.practice}%</span>`;
            } else {
                practiceBox.classList.add('status-not-started');
                practiceStatus.innerHTML = '<span class="text-gray-400">-</span>';
            }
        }
        
        // Update Quiz Status
        if (quizBox) {
            quizBox.classList.remove('status-complete', 'status-in-progress', 'status-not-started');
            quizBox.classList.add('status-box');
            
            if (chapterData.quiz >= 70) {
                quizBox.classList.add('status-complete');
                quizStatus.innerHTML = `<span class="text-green-600 font-bold">${chapterData.quiz}%</span>`;
                quizzesCompleted++;
            } else if (chapterData.quiz > 0) {
                quizBox.classList.add('status-in-progress');
                quizStatus.innerHTML = `<span class="text-amber-600">${chapterData.quiz}%</span>`;
            } else {
                quizBox.classList.add('status-not-started');
                quizStatus.innerHTML = '<span class="text-gray-400">-</span>';
            }
        }
        
        // Update chapter progress bar and text
        const percentage = calculateChapterProgress(chapterData);
        const progressText = chapterCard.querySelector('.progress-text');
        const progressBar = chapterCard.querySelector('.progress-bar');
        
        if (progressText) progressText.textContent = `${percentage}%`;
        if (progressBar) progressBar.style.width = `${percentage}%`;
        
        // Check if all complete - add special styling
        if (chapterData.theory === true && chapterData.practice >= 80 && chapterData.quiz >= 70) {
            chapterCard.classList.add('chapter-card', 'all-complete');
            chapterCard.style.position = 'relative';
        } else {
            chapterCard.classList.remove('all-complete');
        }
        
        // Update button text based on status
        const btn = chapterCard.querySelector('a[href*="theory.html"]');
        if (btn) {
            if (percentage === 100) {
                btn.textContent = 'Ôn lại';
                btn.classList.add('opacity-80');
            } else if (percentage > 0) {
                btn.textContent = 'Tiếp tục học';
            } else {
                btn.textContent = 'Bắt đầu';
            }
        }
    });
    
    // Update summary stats
    const lessonsEl = document.getElementById('lessons-completed');
    if (lessonsEl) lessonsEl.textContent = lessonsCompleted;
    
    const quizzesEl = document.getElementById('quizzes-completed');
    if (quizzesEl) quizzesEl.textContent = quizzesCompleted;
}

// Update the original updateProgressUI to also call updateChapterStatusUI
const originalUpdateProgressUI = updateProgressUI;
function updateProgressUIEnhanced(progress, totalProgress) {
    // Call original function for basic updates
    // Update total progress
    const totalProgressBar = document.getElementById('total-progress-bar');
    if (totalProgressBar) {
        totalProgressBar.style.width = `${totalProgress}%`;
    }
    
    const totalProgressText = document.getElementById('total-progress-text');
    if (totalProgressText) {
        totalProgressText.textContent = `${totalProgress}%`;
    }
    
    // Call enhanced status UI update
    updateChapterStatusUI(progress);
}

// Replace the updateProgressUI function
updateProgressUI = updateProgressUIEnhanced;

// ============ RECENT ACTIVITY ============

function addRecentActivity(action, details) {
    const user = getCurrentUser();
    if (!user) return;
    
    const activity = {
        action: action,
        details: details,
        timestamp: new Date().toISOString()
    };
    
    // Save to localStorage
    const activities = JSON.parse(localStorage.getItem('hoa11_activities') || '[]');
    activities.unshift(activity);
    // Keep only last 10 activities
    if (activities.length > 10) activities.pop();
    localStorage.setItem('hoa11_activities', JSON.stringify(activities));
    
    // Update UI
    renderRecentActivities();
}

function renderRecentActivities() {
    const container = document.getElementById('recent-activity');
    if (!container) return;
    
    const activities = JSON.parse(localStorage.getItem('hoa11_activities') || '[]');
    
    if (activities.length === 0) {
        container.innerHTML = '<p class="text-gray-500">Chua co hoat dong nao</p>';
        return;
    }
    
    container.innerHTML = activities.slice(0, 5).map(act => {
        const time = new Date(act.timestamp);
        const timeStr = time.toLocaleDateString('vi-VN') + ' ' + time.toLocaleTimeString('vi-VN', {hour: '2-digit', minute: '2-digit'});
        
        let icon = '';
        switch(act.action) {
            case 'theory_complete': icon = ''; break;
            case 'quiz_complete': icon = ''; break;
            case 'practice_complete': icon = ''; break;
            default: icon = '';
        }
        
        return `
            <div class="flex items-center space-x-3 py-2 border-b border-gray-100">
                <span class="text-xl">${icon}</span>
                <div class="flex-1">
                    <p class="text-sm text-gray-700">${act.details}</p>
                    <p class="text-xs text-gray-400">${timeStr}</p>
                </div>
            </div>
        `;
    }).join('');
}

// Export functions
window.saveProgress = saveProgress;
window.saveProgressLocal = saveProgressLocal;
window.loadUserProgress = loadUserProgress;
window.loadProgressLocal = loadProgressLocal;
window.markTheoryComplete = markTheoryComplete;
window.saveQuizResult = saveQuizResult;
window.updateStreak = updateStreak;
window.calculateChapterProgress = calculateChapterProgress;
window.calculateTotalProgress = calculateTotalProgress;
window.updateChapterStatusUI = updateChapterStatusUI;
window.addRecentActivity = addRecentActivity;
window.renderRecentActivities = renderRecentActivities;
