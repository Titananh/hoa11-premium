// ============================================================
// PREMIUM FEATURES - Hoa 11 Website
// Version 1.0 - Premium Edition
// ============================================================

// ============ DARK MODE ============

const DarkMode = {
    KEY: 'hoa11_darkMode',
    
    init() {
        // Check saved preference
        const saved = localStorage.getItem(this.KEY);
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        if (saved === 'true' || (saved === null && prefersDark)) {
            this.enable(false);
        }
        
        // Listen for system preference changes
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
            if (localStorage.getItem(this.KEY) === null) {
                e.matches ? this.enable(false) : this.disable(false);
            }
        });
    },
    
    enable(save = true) {
        document.documentElement.classList.add('dark');
        document.body.classList.add('dark-mode');
        if (save) localStorage.setItem(this.KEY, 'true');
        this.updateToggleButton(true);
    },
    
    disable(save = true) {
        document.documentElement.classList.remove('dark');
        document.body.classList.remove('dark-mode');
        if (save) localStorage.setItem(this.KEY, 'false');
        this.updateToggleButton(false);
    },
    
    toggle() {
        if (document.documentElement.classList.contains('dark')) {
            this.disable();
            SoundEffects.play('click');
        } else {
            this.enable();
            SoundEffects.play('click');
        }
    },
    
    updateToggleButton(isDark) {
        const btn = document.getElementById('dark-mode-toggle');
        if (btn) {
            btn.innerHTML = isDark ? '☀️' : '🌙';
            btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
        }
    }
};

// ============ SOUND EFFECTS ============

const SoundEffects = {
    enabled: true,
    KEY: 'hoa11_soundEnabled',
    
    // Sound URLs (using Web Audio API for simple sounds)
    sounds: {
        correct: null,
        incorrect: null,
        complete: null,
        levelUp: null,
        click: null,
        achievement: null
    },
    
    init() {
        this.enabled = localStorage.getItem(this.KEY) !== 'false';
        this.audioContext = null;
    },
    
    getAudioContext() {
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
        return this.audioContext;
    },
    
    play(type) {
        if (!this.enabled) return;
        
        try {
            const ctx = this.getAudioContext();
            const oscillator = ctx.createOscillator();
            const gainNode = ctx.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(ctx.destination);
            
            switch(type) {
                case 'correct':
                    // Happy ascending tone
                    oscillator.type = 'sine';
                    oscillator.frequency.setValueAtTime(523, ctx.currentTime); // C5
                    oscillator.frequency.setValueAtTime(659, ctx.currentTime + 0.1); // E5
                    oscillator.frequency.setValueAtTime(784, ctx.currentTime + 0.2); // G5
                    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
                    oscillator.start(ctx.currentTime);
                    oscillator.stop(ctx.currentTime + 0.4);
                    break;
                    
                case 'incorrect':
                    // Sad descending tone
                    oscillator.type = 'sine';
                    oscillator.frequency.setValueAtTime(400, ctx.currentTime);
                    oscillator.frequency.setValueAtTime(300, ctx.currentTime + 0.15);
                    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
                    oscillator.start(ctx.currentTime);
                    oscillator.stop(ctx.currentTime + 0.3);
                    break;
                    
                case 'complete':
                    // Victory fanfare
                    oscillator.type = 'square';
                    oscillator.frequency.setValueAtTime(523, ctx.currentTime);
                    oscillator.frequency.setValueAtTime(659, ctx.currentTime + 0.1);
                    oscillator.frequency.setValueAtTime(784, ctx.currentTime + 0.2);
                    oscillator.frequency.setValueAtTime(1047, ctx.currentTime + 0.3);
                    gainNode.gain.setValueAtTime(0.2, ctx.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
                    oscillator.start(ctx.currentTime);
                    oscillator.stop(ctx.currentTime + 0.5);
                    break;
                    
                case 'levelUp':
                    // Epic level up
                    oscillator.type = 'triangle';
                    oscillator.frequency.setValueAtTime(440, ctx.currentTime);
                    oscillator.frequency.setValueAtTime(554, ctx.currentTime + 0.1);
                    oscillator.frequency.setValueAtTime(659, ctx.currentTime + 0.2);
                    oscillator.frequency.setValueAtTime(880, ctx.currentTime + 0.3);
                    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
                    oscillator.start(ctx.currentTime);
                    oscillator.stop(ctx.currentTime + 0.6);
                    break;
                    
                case 'click':
                    // Soft click
                    oscillator.type = 'sine';
                    oscillator.frequency.setValueAtTime(800, ctx.currentTime);
                    gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
                    oscillator.start(ctx.currentTime);
                    oscillator.stop(ctx.currentTime + 0.05);
                    break;
                    
                case 'achievement':
                    // Achievement unlock
                    oscillator.type = 'sine';
                    const notes = [523, 659, 784, 1047, 784, 1047];
                    notes.forEach((freq, i) => {
                        oscillator.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.1);
                    });
                    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.7);
                    oscillator.start(ctx.currentTime);
                    oscillator.stop(ctx.currentTime + 0.7);
                    break;
            }
        } catch (e) {
            console.log('Sound not available:', e);
        }
    },
    
    toggle() {
        this.enabled = !this.enabled;
        localStorage.setItem(this.KEY, this.enabled);
        this.updateToggleButton();
        if (this.enabled) this.play('click');
    },
    
    updateToggleButton() {
        const btn = document.getElementById('sound-toggle');
        if (btn) {
            btn.innerHTML = this.enabled ? '🔊' : '🔇';
        }
    }
};

// ============ CONFETTI ============

const Confetti = {
    colors: ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'],
    
    create(count = 50) {
        const container = document.createElement('div');
        container.className = 'confetti-container';
        container.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9999;overflow:hidden;';
        
        for (let i = 0; i < count; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti-piece';
            confetti.style.cssText = `
                position: absolute;
                width: ${Math.random() * 10 + 5}px;
                height: ${Math.random() * 10 + 5}px;
                background: ${this.colors[Math.floor(Math.random() * this.colors.length)]};
                left: ${Math.random() * 100}%;
                top: -20px;
                opacity: ${Math.random() * 0.5 + 0.5};
                transform: rotate(${Math.random() * 360}deg);
                animation: confetti-fall ${Math.random() * 2 + 2}s linear forwards;
            `;
            container.appendChild(confetti);
        }
        
        document.body.appendChild(container);
        
        // Remove after animation
        setTimeout(() => container.remove(), 4000);
    },
    
    burst(x, y, count = 30) {
        const container = document.createElement('div');
        container.className = 'confetti-container';
        container.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9999;overflow:hidden;';
        
        for (let i = 0; i < count; i++) {
            const confetti = document.createElement('div');
            const angle = (Math.PI * 2 * i) / count;
            const velocity = Math.random() * 200 + 100;
            const size = Math.random() * 8 + 4;
            
            confetti.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                background: ${this.colors[Math.floor(Math.random() * this.colors.length)]};
                border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
                left: ${x}px;
                top: ${y}px;
                animation: confetti-burst 1s ease-out forwards;
                --dx: ${Math.cos(angle) * velocity}px;
                --dy: ${Math.sin(angle) * velocity}px;
            `;
            container.appendChild(confetti);
        }
        
        document.body.appendChild(container);
        setTimeout(() => container.remove(), 1500);
    }
};

// ============ XP & LEVEL SYSTEM ============

const XPSystem = {
    KEY: 'hoa11_xp',
    LEVEL_KEY: 'hoa11_level',
    
    // XP required for each level (exponential growth)
    xpForLevel(level) {
        return Math.floor(100 * Math.pow(1.5, level - 1));
    },
    
    // XP rewards
    REWARDS: {
        correctAnswer: 10,
        incorrectAnswer: 2, // Still get some XP for trying
        completeTheory: 50,
        completeQuiz: 100,
        perfectQuiz: 200,
        dailyLogin: 25,
        streakBonus: 10, // per day of streak
        firstTry: 20 // bonus for getting it right first try
    },
    
    init() {
        this.loadData();
    },
    
    loadData() {
        const saved = localStorage.getItem('hoa11_user');
        if (saved) {
            const user = JSON.parse(saved);
            this.xp = user.xp || 0;
            this.level = user.level || 1;
        } else {
            this.xp = 0;
            this.level = 1;
        }
    },
    
    saveData() {
        const saved = localStorage.getItem('hoa11_user');
        const user = saved ? JSON.parse(saved) : {};
        user.xp = this.xp;
        user.level = this.level;
        user.totalXP = this.xp; // Track total XP earned
        localStorage.setItem('hoa11_user', JSON.stringify(user));
    },
    
    addXP(amount, reason = '') {
        const oldLevel = this.level;
        this.xp += amount;
        
        // Check for level up
        while (this.xp >= this.xpForLevel(this.level)) {
            this.xp -= this.xpForLevel(this.level);
            this.level++;
        }
        
        this.saveData();
        this.updateUI();
        
        // Show XP gain notification
        this.showXPGain(amount, reason);
        
        // Check for level up
        if (this.level > oldLevel) {
            this.showLevelUp(this.level);
            SoundEffects.play('levelUp');
            Confetti.create(100);
            Achievements.check('level', this.level);
        }
        
        return { xp: this.xp, level: this.level, leveledUp: this.level > oldLevel };
    },
    
    showXPGain(amount, reason) {
        const notification = document.createElement('div');
        notification.className = 'xp-notification';
        notification.innerHTML = `
            <span class="xp-amount">+${amount} XP</span>
            ${reason ? `<span class="xp-reason">${reason}</span>` : ''}
        `;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('fade-out');
            setTimeout(() => notification.remove(), 300);
        }, 2000);
    },
    
    showLevelUp(newLevel) {
        const modal = document.createElement('div');
        modal.className = 'level-up-modal';
        modal.innerHTML = `
            <div class="level-up-content">
                <div class="level-up-icon">🎉</div>
                <h2>LEVEL UP!</h2>
                <div class="level-up-number">${newLevel}</div>
                <p>Chuc mung! Ban da len level ${newLevel}</p>
                <button onclick="this.parentElement.parentElement.remove()">Tuyet voi!</button>
            </div>
        `;
        document.body.appendChild(modal);
        
        // Auto close after 5 seconds
        setTimeout(() => {
            if (modal.parentElement) modal.remove();
        }, 5000);
    },
    
    updateUI() {
        // Update XP bar
        const xpBar = document.getElementById('xp-progress-bar');
        const xpText = document.getElementById('xp-text');
        const levelText = document.getElementById('level-text');
        
        if (xpBar) {
            const progress = (this.xp / this.xpForLevel(this.level)) * 100;
            xpBar.style.width = `${progress}%`;
        }
        
        if (xpText) {
            xpText.textContent = `${this.xp} / ${this.xpForLevel(this.level)} XP`;
        }
        
        if (levelText) {
            levelText.textContent = `Level ${this.level}`;
        }
    },
    
    getProgress() {
        return {
            xp: this.xp,
            level: this.level,
            xpForNextLevel: this.xpForLevel(this.level),
            progress: (this.xp / this.xpForLevel(this.level)) * 100
        };
    }
};

// ============ ACHIEVEMENTS SYSTEM ============

const Achievements = {
    KEY: 'hoa11_achievements',
    
    // All available achievements
    list: {
        // Learning achievements
        'first-login': { 
            icon: '🎉', 
            name: 'Khoi dau', 
            desc: 'Dang nhap lan dau',
            xp: 50
        },
        'first-correct': { 
            icon: '✨', 
            name: 'Buoc dau', 
            desc: 'Tra loi dung cau hoi dau tien',
            xp: 25
        },
        'theory-master-1': { 
            icon: '📖', 
            name: 'Doc gia', 
            desc: 'Hoan thanh ly thuyet chuong 1',
            xp: 100
        },
        'quiz-complete-1': { 
            icon: '📝', 
            name: 'Luyen tap vien', 
            desc: 'Hoan thanh quiz dau tien',
            xp: 100
        },
        
        // Streak achievements
        'streak-3': { 
            icon: '🔥', 
            name: 'Lua nho', 
            desc: 'Hoc 3 ngay lien tiep',
            xp: 75
        },
        'streak-7': { 
            icon: '🔥', 
            name: 'Lua lon', 
            desc: 'Hoc 7 ngay lien tiep',
            xp: 150
        },
        'streak-14': { 
            icon: '🌟', 
            name: 'Sieu sao', 
            desc: 'Hoc 14 ngay lien tiep',
            xp: 300
        },
        'streak-30': { 
            icon: '👑', 
            name: 'Huyen thoai', 
            desc: 'Hoc 30 ngay lien tiep',
            xp: 500
        },
        
        // Score achievements
        'perfect-quiz': { 
            icon: '💯', 
            name: 'Hoan hao', 
            desc: 'Dat 100% mot quiz',
            xp: 200
        },
        'score-90': { 
            icon: '🏆', 
            name: 'Xuat sac', 
            desc: 'Dat 90%+ mot quiz',
            xp: 100
        },
        'no-mistakes-5': { 
            icon: '🎯', 
            name: 'Chinh xac', 
            desc: 'Tra loi dung 5 cau lien tiep',
            xp: 75
        },
        'no-mistakes-10': { 
            icon: '🎯', 
            name: 'Sieu chinh xac', 
            desc: 'Tra loi dung 10 cau lien tiep',
            xp: 150
        },
        
        // Level achievements
        'level-5': { 
            icon: '⭐', 
            name: 'Hoc sinh kha', 
            desc: 'Dat Level 5',
            xp: 100
        },
        'level-10': { 
            icon: '⭐', 
            name: 'Hoc sinh gioi', 
            desc: 'Dat Level 10',
            xp: 200
        },
        'level-25': { 
            icon: '🌟', 
            name: 'Hoc sinh xuat sac', 
            desc: 'Dat Level 25',
            xp: 500
        },
        'level-50': { 
            icon: '👑', 
            name: 'Cao thu Hoa hoc', 
            desc: 'Dat Level 50',
            xp: 1000
        },
        
        // Chapter completion
        'chapter-all-theory': { 
            icon: '📚', 
            name: 'Doc tat ca', 
            desc: 'Hoan thanh ly thuyet 6 chuong',
            xp: 300
        },
        'chapter-all-quiz': { 
            icon: '🏅', 
            name: 'Luyen tap day du', 
            desc: 'Hoan thanh quiz 6 chuong',
            xp: 400
        },
        'all-complete': { 
            icon: '🎓', 
            name: 'Tot nghiep', 
            desc: 'Hoan thanh toan bo khoa hoc',
            xp: 1000
        },
        
        // Special achievements
        'night-owl': { 
            icon: '🦉', 
            name: 'Cu dem', 
            desc: 'Hoc luc 11PM - 3AM',
            xp: 50
        },
        'early-bird': { 
            icon: '🐦', 
            name: 'Chim som', 
            desc: 'Hoc luc 5AM - 7AM',
            xp: 50
        },
        'speed-demon': { 
            icon: '⚡', 
            name: 'Toc do', 
            desc: 'Hoan thanh quiz trong 2 phut',
            xp: 100
        },
        'ai-friend': { 
            icon: '🤖', 
            name: 'Ban cua AI', 
            desc: 'Hoi AI 10 cau hoi',
            xp: 75
        }
    },
    
    init() {
        this.earned = this.loadEarned();
    },
    
    loadEarned() {
        const saved = localStorage.getItem('hoa11_user');
        if (saved) {
            const user = JSON.parse(saved);
            return user.achievements || [];
        }
        return [];
    },
    
    saveEarned() {
        const saved = localStorage.getItem('hoa11_user');
        const user = saved ? JSON.parse(saved) : {};
        user.achievements = this.earned;
        localStorage.setItem('hoa11_user', JSON.stringify(user));
    },
    
    unlock(id) {
        if (this.earned.includes(id)) return false;
        
        const achievement = this.list[id];
        if (!achievement) return false;
        
        this.earned.push(id);
        this.saveEarned();
        
        // Show notification
        this.showUnlockNotification(id, achievement);
        
        // Play sound
        SoundEffects.play('achievement');
        
        // Award XP
        if (achievement.xp) {
            XPSystem.addXP(achievement.xp, `Achievement: ${achievement.name}`);
        }
        
        return true;
    },
    
    showUnlockNotification(id, achievement) {
        const notification = document.createElement('div');
        notification.className = 'achievement-notification';
        notification.innerHTML = `
            <div class="achievement-icon">${achievement.icon}</div>
            <div class="achievement-info">
                <div class="achievement-title">Thanh tuu moi!</div>
                <div class="achievement-name">${achievement.name}</div>
                <div class="achievement-desc">${achievement.desc}</div>
            </div>
        `;
        document.body.appendChild(notification);
        
        // Confetti burst
        Confetti.burst(window.innerWidth / 2, window.innerHeight / 2, 50);
        
        setTimeout(() => {
            notification.classList.add('fade-out');
            setTimeout(() => notification.remove(), 500);
        }, 4000);
    },
    
    check(type, value) {
        switch(type) {
            case 'streak':
                if (value >= 3 && !this.earned.includes('streak-3')) this.unlock('streak-3');
                if (value >= 7 && !this.earned.includes('streak-7')) this.unlock('streak-7');
                if (value >= 14 && !this.earned.includes('streak-14')) this.unlock('streak-14');
                if (value >= 30 && !this.earned.includes('streak-30')) this.unlock('streak-30');
                break;
                
            case 'level':
                if (value >= 5 && !this.earned.includes('level-5')) this.unlock('level-5');
                if (value >= 10 && !this.earned.includes('level-10')) this.unlock('level-10');
                if (value >= 25 && !this.earned.includes('level-25')) this.unlock('level-25');
                if (value >= 50 && !this.earned.includes('level-50')) this.unlock('level-50');
                break;
                
            case 'quizScore':
                if (value === 100 && !this.earned.includes('perfect-quiz')) this.unlock('perfect-quiz');
                if (value >= 90 && !this.earned.includes('score-90')) this.unlock('score-90');
                break;
                
            case 'correctStreak':
                if (value >= 5 && !this.earned.includes('no-mistakes-5')) this.unlock('no-mistakes-5');
                if (value >= 10 && !this.earned.includes('no-mistakes-10')) this.unlock('no-mistakes-10');
                break;
                
            case 'time':
                const hour = new Date().getHours();
                if ((hour >= 23 || hour < 3) && !this.earned.includes('night-owl')) this.unlock('night-owl');
                if (hour >= 5 && hour < 7 && !this.earned.includes('early-bird')) this.unlock('early-bird');
                break;
        }
    },
    
    getEarned() {
        return this.earned.map(id => ({
            id,
            ...this.list[id]
        }));
    },
    
    getAll() {
        return Object.entries(this.list).map(([id, data]) => ({
            id,
            ...data,
            earned: this.earned.includes(id)
        }));
    }
};

// ============ DAILY CHALLENGES ============

const DailyChallenges = {
    KEY: 'hoa11_dailyChallenges',
    
    challenges: [
        { id: 'answer-5', name: 'Tra loi 5 cau hoi', target: 5, xp: 50, icon: '📝' },
        { id: 'answer-10', name: 'Tra loi 10 cau hoi', target: 10, xp: 100, icon: '📝' },
        { id: 'correct-5', name: 'Tra loi dung 5 cau', target: 5, xp: 75, icon: '✓' },
        { id: 'complete-theory', name: 'Hoan thanh 1 bai ly thuyet', target: 1, xp: 50, icon: '📖' },
        { id: 'complete-quiz', name: 'Hoan thanh 1 quiz', target: 1, xp: 75, icon: '📋' },
        { id: 'score-80', name: 'Dat 80%+ trong quiz', target: 80, xp: 100, icon: '🎯' },
        { id: 'ask-ai', name: 'Hoi AI 3 cau hoi', target: 3, xp: 50, icon: '🤖' },
        { id: 'study-time-30', name: 'Hoc 30 phut', target: 30, xp: 100, icon: '⏰' }
    ],
    
    init() {
        this.loadToday();
    },
    
    loadToday() {
        const saved = localStorage.getItem(this.KEY);
        const today = new Date().toDateString();
        
        if (saved) {
            const data = JSON.parse(saved);
            if (data.date === today) {
                this.todayChallenges = data.challenges;
                this.progress = data.progress || {};
                return;
            }
        }
        
        // Generate new challenges for today
        this.generateNew();
    },
    
    generateNew() {
        const today = new Date().toDateString();
        
        // Pick 3 random challenges
        const shuffled = [...this.challenges].sort(() => Math.random() - 0.5);
        this.todayChallenges = shuffled.slice(0, 3);
        this.progress = {};
        
        this.todayChallenges.forEach(c => {
            this.progress[c.id] = 0;
        });
        
        this.save();
    },
    
    save() {
        localStorage.setItem(this.KEY, JSON.stringify({
            date: new Date().toDateString(),
            challenges: this.todayChallenges,
            progress: this.progress
        }));
    },
    
    updateProgress(challengeId, value) {
        if (this.progress[challengeId] === undefined) return;
        
        const challenge = this.todayChallenges.find(c => c.id === challengeId);
        if (!challenge) return;
        
        const wasComplete = this.progress[challengeId] >= challenge.target;
        this.progress[challengeId] = Math.min(value, challenge.target);
        
        if (!wasComplete && this.progress[challengeId] >= challenge.target) {
            // Challenge completed!
            XPSystem.addXP(challenge.xp, `Daily: ${challenge.name}`);
            SoundEffects.play('complete');
            
            if (typeof showToast === 'function') {
                showToast(`Daily Challenge hoan thanh: ${challenge.name}!`, 'success');
            }
        }
        
        this.save();
        this.updateUI();
    },
    
    incrementProgress(challengeId, amount = 1) {
        if (this.progress[challengeId] === undefined) return;
        this.updateProgress(challengeId, this.progress[challengeId] + amount);
    },
    
    getChallenges() {
        return this.todayChallenges.map(c => ({
            ...c,
            progress: this.progress[c.id] || 0,
            complete: (this.progress[c.id] || 0) >= c.target
        }));
    },
    
    updateUI() {
        const container = document.getElementById('daily-challenges');
        if (!container) return;
        
        const challenges = this.getChallenges();
        container.innerHTML = challenges.map(c => `
            <div class="daily-challenge ${c.complete ? 'complete' : ''}">
                <div class="challenge-icon">${c.icon}</div>
                <div class="challenge-info">
                    <div class="challenge-name">${c.name}</div>
                    <div class="challenge-progress-bar">
                        <div class="challenge-progress-fill" style="width: ${(c.progress / c.target) * 100}%"></div>
                    </div>
                    <div class="challenge-progress-text">${c.progress}/${c.target}</div>
                </div>
                <div class="challenge-xp">+${c.xp} XP</div>
            </div>
        `).join('');
    }
};

// ============ BOOKMARKS & WRONG ANSWERS ============

const Bookmarks = {
    KEY: 'hoa11_bookmarks',
    WRONG_KEY: 'hoa11_wrongAnswers',
    
    init() {
        this.bookmarks = JSON.parse(localStorage.getItem(this.KEY) || '[]');
        this.wrongAnswers = JSON.parse(localStorage.getItem(this.WRONG_KEY) || '[]');
    },

    ensure() {
        if (!this.bookmarks || !this.wrongAnswers) {
            this.init();
        }
    },
    
    addBookmark(question) {
        this.ensure();
        if (!this.bookmarks.find(b => b.id === question.id)) {
            this.bookmarks.push({
                ...question,
                bookmarkedAt: new Date().toISOString()
            });
            localStorage.setItem(this.KEY, JSON.stringify(this.bookmarks));
            
            if (typeof showToast === 'function') {
                showToast('Da luu cau hoi!', 'success');
            }
        }
    },
    
    removeBookmark(questionId) {
        this.ensure();
        this.bookmarks = this.bookmarks.filter(b => b.id !== questionId);
        localStorage.setItem(this.KEY, JSON.stringify(this.bookmarks));
    },
    
    isBookmarked(questionId) {
        this.ensure();
        return this.bookmarks.some(b => b.id === questionId);
    },
    
    addWrongAnswer(question, selectedAnswer, chapter) {
        this.ensure();
        // Remove if already exists (to update)
        this.wrongAnswers = this.wrongAnswers.filter(w => w.id !== question.id);
        
        this.wrongAnswers.push({
            ...question,
            selectedAnswer,
            chapter,
            addedAt: new Date().toISOString(),
            reviewCount: 0
        });
        
        // Keep only last 100
        if (this.wrongAnswers.length > 100) {
            this.wrongAnswers = this.wrongAnswers.slice(-100);
        }
        
        localStorage.setItem(this.WRONG_KEY, JSON.stringify(this.wrongAnswers));
    },
    
    markReviewed(questionId) {
        this.ensure();
        const wrong = this.wrongAnswers.find(w => w.id === questionId);
        if (wrong) {
            wrong.reviewCount = (wrong.reviewCount || 0) + 1;
            wrong.lastReviewed = new Date().toISOString();
            localStorage.setItem(this.WRONG_KEY, JSON.stringify(this.wrongAnswers));
        }
    },
    
    removeWrongAnswer(questionId) {
        this.ensure();
        this.wrongAnswers = this.wrongAnswers.filter(w => w.id !== questionId);
        localStorage.setItem(this.WRONG_KEY, JSON.stringify(this.wrongAnswers));
    },
    
    getBookmarks() {
        this.ensure();
        return this.bookmarks;
    },
    
    getWrongAnswers() {
        this.ensure();
        return this.wrongAnswers;
    },
    
    getNeedReview() {
        this.ensure();
        // Get wrong answers that haven't been reviewed in 24 hours
        const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
        return this.wrongAnswers.filter(w => 
            !w.lastReviewed || w.lastReviewed < dayAgo
        );
    }
};

// ============ NOTES SYSTEM ============

const Notes = {
    KEY: 'hoa11_notes',
    
    init() {
        this.notes = JSON.parse(localStorage.getItem(this.KEY) || '{}');
    },
    
    save(chapter, content) {
        if (!this.notes) {
            this.init();
        }
        this.notes[chapter] = {
            content,
            updatedAt: new Date().toISOString()
        };
        localStorage.setItem(this.KEY, JSON.stringify(this.notes));
    },
    
    get(chapter) {
        if (!this.notes) {
            this.init();
        }
        return this.notes[chapter]?.content || '';
    },
    
    getAll() {
        if (!this.notes) {
            this.init();
        }
        return this.notes;
    },
    
    delete(chapter) {
        if (!this.notes) {
            this.init();
        }
        delete this.notes[chapter];
        localStorage.setItem(this.KEY, JSON.stringify(this.notes));
    }
};

// ============ LEADERBOARD ============

const Leaderboard = {
    // For local demo, we'll simulate a leaderboard
    // In production, this would sync with Firebase
    
    getDemoData() {
        const user = JSON.parse(localStorage.getItem('hoa11_user') || '{}');
        
        return [
            { name: 'Minh Anh', level: 35, xp: 12500, avatar: '👨‍🎓' },
            { name: 'Hoang Nam', level: 28, xp: 9800, avatar: '👩‍🎓' },
            { name: 'Thu Ha', level: 22, xp: 7200, avatar: '👨‍💻' },
            { 
                name: user.name || 'Te', 
                level: XPSystem.level || 1, 
                xp: XPSystem.xp || 0, 
                avatar: '🧪',
                isUser: true 
            },
            { name: 'Duc Huy', level: 15, xp: 4500, avatar: '👩‍💻' },
            { name: 'Lan Anh', level: 12, xp: 3200, avatar: '👨‍🔬' },
            { name: 'Quoc Bao', level: 8, xp: 1800, avatar: '👩‍🔬' }
        ].sort((a, b) => b.xp - a.xp);
    },
    
    render(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const data = this.getDemoData();
        
        container.innerHTML = `
            <div class="leaderboard">
                ${data.map((player, i) => `
                    <div class="leaderboard-item ${player.isUser ? 'is-user' : ''}">
                        <div class="rank">${i + 1}</div>
                        <div class="avatar">${player.avatar}</div>
                        <div class="info">
                            <div class="name">${player.name}</div>
                            <div class="stats">Level ${player.level} - ${player.xp} XP</div>
                        </div>
                        ${i < 3 ? `<div class="medal">${['🥇', '🥈', '🥉'][i]}</div>` : ''}
                    </div>
                `).join('')}
            </div>
        `;
    }
};

// ============ FLASHCARDS ============

const Flashcards = {
    KEY: 'hoa11_flashcards',
    
    // Chemistry 11 flashcards data
    defaultCards: {
        '01': [
            { front: 'Cong thuc tong quat ancol no, don chuc, mach ho?', back: 'CnH2n+2O (tuong tu ankan them O)' },
            { front: 'Phenol co phan ung voi NaOH khong?', back: 'CO! Phenol co tinh axit yeu, phan ung voi NaOH tao phenolat' },
            { front: '170°C + H2SO4 dac → ?', back: 'Tach nuoc tao ANKEN (E1)' },
            { front: '140°C + H2SO4 dac → ?', back: 'Tach nuoc tao ETE (SN2)' },
            { front: 'Ancol no bac 1 bi oxi hoa tao?', back: 'Andehit (RCHO)' },
            { front: 'Ancol no bac 2 bi oxi hoa tao?', back: 'Xeton (RCOR\')' }
        ],
        '02': [
            { front: 'CO la oxit gi?', back: 'Oxit TRUNG TINH (khong tac dung axit, bazo)' },
            { front: 'CO2 la oxit gi?', back: 'Oxit AXIT (phan ung voi bazo, tao muoi)' },
            { front: 'Na2CO3 bi nhiet phan khong?', back: 'KHONG! Chi muoi cacbonat kim loai yeu moi bi nhiet phan' },
            { front: 'NaHCO3 bi nhiet phan khong?', back: 'CO! 2NaHCO3 → Na2CO3 + H2O + CO2' },
            { front: 'SiO2 tan trong axit nao?', back: 'Chi tan trong HF: SiO2 + 4HF → SiF4 + 2H2O' }
        ],
        '03': [
            { front: 'pH cua dung dich NaOH 0.001M?', back: 'pH = 14 - pOH = 14 - 3 = 11' },
            { front: 'NH4Cl co moi truong gi?', back: 'MOI TRUONG AXIT (pH < 7)' },
            { front: 'Na2CO3 co moi truong gi?', back: 'MOI TRUONG BAZO (pH > 7)' },
            { front: 'NaCl co moi truong gi?', back: 'TRUNG TINH (pH = 7)' },
            { front: 'Cong thuc tinh pH dung dich axit manh?', back: 'pH = -log[H+]' }
        ],
        '04': [
            { front: 'HNO3 loang tac dung voi kim loai tao khi gi?', back: 'NO (khi khong mau, hoa nau trong khong khi)' },
            { front: 'HNO3 dac tac dung voi kim loai tao khi gi?', back: 'NO2 (khi mau nau do)' },
            { front: 'Fe + HNO3 dac nguoi → ?', back: 'KHONG PHAN UNG! Fe bi THU DONG' },
            { front: 'Al + HNO3 dac nguoi → ?', back: 'KHONG PHAN UNG! Al bi THU DONG' },
            { front: 'NH3 lam quy tim chuyen mau gi?', back: 'Xanh (NH3 la bazo)' }
        ],
        '05': [
            { front: 'Cong thuc tong quat ankan?', back: 'CnH2n+2' },
            { front: 'Cong thuc tong quat anken?', back: 'CnH2n' },
            { front: 'Cong thuc tong quat ankin?', back: 'CnH2n-2' },
            { front: 'Cong thuc tong quat xicloankan?', back: 'CnH2n (giong anken)' },
            { front: 'Aren (benzen) lam mat mau Br2 khong?', back: 'KHONG! Benzen can xuc tac Fe de phan ung' }
        ]
    },
    
    init() {
        this.userCards = JSON.parse(localStorage.getItem(this.KEY) || '{}');
    },
    
    getCards(chapter) {
        const defaultForChapter = this.defaultCards[chapter] || [];
        const userForChapter = this.userCards[chapter] || [];
        return [...defaultForChapter, ...userForChapter];
    },
    
    addCard(chapter, front, back) {
        if (!this.userCards[chapter]) {
            this.userCards[chapter] = [];
        }
        this.userCards[chapter].push({
            front,
            back,
            id: Date.now(),
            createdAt: new Date().toISOString()
        });
        localStorage.setItem(this.KEY, JSON.stringify(this.userCards));
    },
    
    deleteCard(chapter, cardId) {
        if (this.userCards[chapter]) {
            this.userCards[chapter] = this.userCards[chapter].filter(c => c.id !== cardId);
            localStorage.setItem(this.KEY, JSON.stringify(this.userCards));
        }
    }
};

// ============ LOADING SKELETONS ============

const Skeleton = {
    create(type = 'card') {
        const templates = {
            card: `
                <div class="skeleton-card animate-pulse">
                    <div class="skeleton-line h-4 w-3/4 mb-2"></div>
                    <div class="skeleton-line h-3 w-1/2"></div>
                </div>
            `,
            text: `<div class="skeleton-line h-4 w-full animate-pulse"></div>`,
            avatar: `<div class="skeleton-avatar w-12 h-12 rounded-full animate-pulse"></div>`,
            button: `<div class="skeleton-button h-10 w-24 rounded-lg animate-pulse"></div>`
        };
        return templates[type] || templates.card;
    },
    
    show(container, type = 'card', count = 3) {
        if (typeof container === 'string') {
            container = document.getElementById(container);
        }
        if (!container) return;
        
        let html = '';
        for (let i = 0; i < count; i++) {
            html += this.create(type);
        }
        container.innerHTML = html;
    },
    
    hide(container) {
        if (typeof container === 'string') {
            container = document.getElementById(container);
        }
        if (container) {
            container.innerHTML = '';
        }
    }
};

// ============ STUDY TIMER ============

const StudyTimer = {
    KEY: 'hoa11_studyTime',
    
    init() {
        this.startTime = Date.now();
        this.totalTime = parseInt(localStorage.getItem(this.KEY) || '0');
        
        // Save every minute
        setInterval(() => this.save(), 60000);
        
        // Save on page unload
        window.addEventListener('beforeunload', () => this.save());
    },
    
    save() {
        const sessionTime = Math.floor((Date.now() - this.startTime) / 1000);
        const newTotal = this.totalTime + sessionTime;
        localStorage.setItem(this.KEY, newTotal.toString());
        
        // Update daily challenge
        DailyChallenges.updateProgress('study-time-30', Math.floor(newTotal / 60));
    },
    
    getSessionTime() {
        return Math.floor((Date.now() - this.startTime) / 1000);
    },
    
    getTotalTime() {
        return this.totalTime + this.getSessionTime();
    },
    
    formatTime(seconds) {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        
        if (hours > 0) {
            return `${hours}h ${minutes}m`;
        }
        return `${minutes} phut`;
    }
};

// ============ CORRECT ANSWER STREAK ============

let premiumCorrectStreak = 0;

function handleCorrectAnswer(question, chapter) {
    premiumCorrectStreak++;
    
    // XP for correct answer
    XPSystem.addXP(XPSystem.REWARDS.correctAnswer, 'Tra loi dung');
    
    // Play sound
    SoundEffects.play('correct');
    
    // Confetti for streaks
    if (premiumCorrectStreak >= 3) {
        Confetti.burst(window.innerWidth / 2, window.innerHeight / 3, premiumCorrectStreak * 10);
    }
    
    // Check achievements
    Achievements.check('correctStreak', premiumCorrectStreak);
    Achievements.check('time');
    
    // Update daily challenges
    DailyChallenges.incrementProgress('answer-5');
    DailyChallenges.incrementProgress('answer-10');
    DailyChallenges.incrementProgress('correct-5');
    
    // First correct answer achievement
    if (!Achievements.earned.includes('first-correct')) {
        Achievements.unlock('first-correct');
    }
}

function handleIncorrectAnswer(question, selectedAnswer, chapter) {
    premiumCorrectStreak = 0;
    
    // Still get some XP for trying
    XPSystem.addXP(XPSystem.REWARDS.incorrectAnswer, 'Tiep tuc co gang!');
    
    // Play sound
    SoundEffects.play('incorrect');
    
    // Save wrong answer for review
    Bookmarks.addWrongAnswer(question, selectedAnswer, chapter);
    
    // Update daily challenges
    DailyChallenges.incrementProgress('answer-5');
    DailyChallenges.incrementProgress('answer-10');
}

// ============ SHARE FEATURE ============

const Share = {
    toFacebook(score, chapter) {
        const text = encodeURIComponent(`Toi vua dat ${score}% trong quiz Hoa 11 - Chuong ${chapter}! 🧪 Cung hoc Hoa voi toi nao!`);
        const url = encodeURIComponent(window.location.origin);
        window.open(`https://www.facebook.com/sharer/sharer.php?quote=${text}&u=${url}`, '_blank');
    },
    
    copyResult(score, chapter) {
        const text = `Toi vua dat ${score}% trong quiz Hoa 11 - Chuong ${chapter}! 🧪`;
        navigator.clipboard.writeText(text).then(() => {
            if (typeof showToast === 'function') {
                showToast('Da copy ket qua!', 'success');
            }
        });
    }
};

// ============ PREMIUM UI COMPONENTS ============

function createPremiumHeader() {
    return `
        <div class="premium-header">
            <div class="xp-container">
                <div class="level-badge" id="level-text">Level 1</div>
                <div class="xp-bar-container">
                    <div class="xp-bar" id="xp-progress-bar"></div>
                </div>
                <span class="xp-text" id="xp-text">0 / 100 XP</span>
            </div>
            <div class="premium-controls">
                <button id="sound-toggle" onclick="SoundEffects.toggle()" class="control-btn">🔊</button>
                <button id="dark-mode-toggle" onclick="DarkMode.toggle()" class="control-btn">🌙</button>
            </div>
        </div>
    `;
}

function injectPremiumUI() {
    // Inject header XP bar
    const nav = document.querySelector('nav .max-w-7xl');
    if (nav && !document.querySelector('.premium-header')) {
        const premiumDiv = document.createElement('div');
        premiumDiv.innerHTML = createPremiumHeader();
        nav.querySelector('.flex.justify-between').after(premiumDiv.firstElementChild);
    }
    
    // Update XP display
    XPSystem.updateUI();
    
    // Update sound button
    SoundEffects.updateToggleButton();
    
    // Update dark mode button
    DarkMode.updateToggleButton(document.documentElement.classList.contains('dark'));
}

// ============ INITIALIZE ALL PREMIUM FEATURES ============

function initPremium() {
    console.log('🎨 Initializing Premium Features...');
    
    // Initialize all modules
    DarkMode.init();
    SoundEffects.init();
    XPSystem.init();
    Achievements.init();
    DailyChallenges.init();
    Bookmarks.init();
    Notes.init();
    Flashcards.init();
    StudyTimer.init();
    
    // Inject Premium UI
    injectPremiumUI();
    
    // Check for first login achievement
    if (!Achievements.earned.includes('first-login')) {
        setTimeout(() => Achievements.unlock('first-login'), 1000);
    }
    
    // Check streak achievements
    const user = JSON.parse(localStorage.getItem('hoa11_user') || '{}');
    if (user.streak) {
        Achievements.check('streak', user.streak);
    }
    
    console.log('✨ Premium Features Loaded!');
}

// Auto-initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    // Small delay to let other scripts load
    setTimeout(initPremium, 100);
});

// ============ GLOBAL EXPORTS ============

window.Premium = {
    DarkMode,
    SoundEffects,
    Confetti,
    XPSystem,
    Achievements,
    DailyChallenges,
    Bookmarks,
    Notes,
    Leaderboard,
    Flashcards,
    Skeleton,
    StudyTimer,
    Share,
    handleCorrectAnswer,
    handleIncorrectAnswer
};
