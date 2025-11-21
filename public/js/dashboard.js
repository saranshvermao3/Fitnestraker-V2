// Global variables
let currentUser = null;
let workoutsData = [];
let nutritionData = [];
let waterData = [];
let sleepData = [];
let notificationsData = [];
let achievementsData = [];
let challengesData = [];
let journalData = [];
let activityChart = null;
let workoutTypeChart = null;
let waterChart = null;
let socket = null;

// Initialize dashboard
document.addEventListener('DOMContentLoaded', async () => {
    console.log('Dashboard initializing...');
    
    const token = localStorage.getItem('token');
    
    if (!token) {
        window.location.href = '/';
        return;
    }
    
    // Initialize Socket.IO (optional, won't break if fails)
    try {
        socket = io();
        const userId = localStorage.getItem('userId');
        if (userId) {
            socket.emit('join', userId);
        }
        
        socket.on('notification', (notification) => {
            addNotificationToList(notification);
            updateNotificationBadge();
        });
    } catch (error) {
        console.log('Socket.IO not available, continuing without real-time features');
    }
    
    await loadUserProfile();
    await loadDashboardData();
    setupEventListeners();
    setupMoodSelector();
    setupEnergySlider();
    
    // Set default dates
    const today = new Date().toISOString().split('T')[0];
    const elements = ['workoutDate', 'mealDate', 'sleepDate'];
    elements.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = today;
    });
    
    console.log('Dashboard initialized successfully');
});

// Load user profile
async function loadUserProfile() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/auth/profile', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            currentUser = await response.json();
            localStorage.setItem('userId', currentUser._id);
            updateUserInfo();
            populateProfileForm();
        } else {
            logout();
        }
    } catch (error) {
        console.error('Error loading profile:', error);
        showNotification('Error loading profile', 'error');
    }
}

// Update user info in header
function updateUserInfo() {
    const el1 = document.getElementById('userName');
    const el2 = document.getElementById('userGoal');
    
    if (el1) el1.textContent = currentUser.name;
    if (el2) el2.textContent = `Goal: ${currentUser.goal.charAt(0).toUpperCase() + currentUser.goal.slice(1)} Weight`;
}

// Populate profile form
function populateProfileForm() {
    const fields = {
        profileName: currentUser.name,
        profileEmail: currentUser.email,
        profileAge: currentUser.age,
        profileGender: currentUser.gender,
        profileHeight: currentUser.height,
        profileCurrentWeight: currentUser.currentWeight,
        profileTargetWeight: currentUser.targetWeight,
        profileGoal: currentUser.goal,
        profileActivityLevel: currentUser.activityLevel
    };
    
    Object.keys(fields).forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = fields[id] || '';
    });
    
    // Calculate BMI
    const heightInMeters = currentUser.height / 100;
    const bmi = (currentUser.currentWeight / (heightInMeters * heightInMeters)).toFixed(1);
    const bmiEl = document.getElementById('bmiValue');
    if (bmiEl) bmiEl.textContent = bmi;
    
    // Calculate daily calorie requirement
    let bmr;
    if (currentUser.gender === 'male') {
        bmr = 88.362 + (13.397 * currentUser.currentWeight) + (4.799 * currentUser.height) - (5.677 * currentUser.age);
    } else {
        bmr = 447.593 + (9.247 * currentUser.currentWeight) + (3.098 * currentUser.height) - (4.330 * currentUser.age);
    }
    
    const activityMultipliers = {
        sedentary: 1.2,
        light: 1.375,
        moderate: 1.55,
        active: 1.725,
        very_active: 1.9
    };
    
    const dailyCalories = Math.round(bmr * activityMultipliers[currentUser.activityLevel]);
    const calEl = document.getElementById('dailyCalorieReq');
    if (calEl) calEl.textContent = dailyCalories;
    
    // Member since
    const memberSince = new Date(currentUser.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric'
    });
    const memEl = document.getElementById('memberSince');
    if (memEl) memEl.textContent = memberSince;
}

// Load dashboard data
async function loadDashboardData() {
    await Promise.all([
        loadWorkouts(),
        loadNutrition(),
        loadWaterIntake(),
        loadSleep(),
        loadMeasurements(),
        loadStats(),
        loadNotifications(),
        loadAchievements(),
        loadChallenges(),
        loadJournal(),
        loadSocialData(),
        loadPlans()
    ]);
    
    updateOverviewStats();
    updateGoalsSection();
    generateRecommendations();
}

// Load workouts
async function loadWorkouts() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/workout', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            workoutsData = await response.json();
            displayWorkouts();
            displayRecentActivity();
        }
    } catch (error) {
        console.error('Error loading workouts:', error);
    }
}

// Load nutrition
async function loadNutrition() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/nutrition', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            nutritionData = await response.json();
            displayNutrition();
            updateNutritionSummary();
        }
    } catch (error) {
        console.error('Error loading nutrition:', error);
    }
}

// Load water intake (UPDATED WITH HISTORY)
async function loadWaterIntake() {
    try {
        const token = localStorage.getItem('token');
        
        // Load today's water
        const todayResponse = await fetch('/api/water/today', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (todayResponse.ok) {
            const data = await todayResponse.json();
            updateWaterDisplay(data);
        }
        
        // Load water history for chart
        const historyResponse = await fetch('/api/water', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (historyResponse.ok) {
            waterData = await historyResponse.json();
            displayWaterChart();
        }
        
    } catch (error) {
        console.error('Error loading water intake:', error);
    }
}

// Update water display
function updateWaterDisplay(data) {
    const consumed = data.amount || 0;
    const goal = data.goal || 2000;
    const percentage = Math.min(100, (consumed / goal) * 100);
    
    const el1 = document.getElementById('waterConsumed');
    const el2 = document.getElementById('waterGoal');
    const el3 = document.getElementById('waterRemaining');
    const el4 = document.getElementById('waterFill');
    const el5 = document.getElementById('waterPercentage');
    
    if (el1) el1.textContent = consumed + ' ml';
    if (el2) el2.textContent = goal + ' ml';
    if (el3) el3.textContent = Math.max(0, goal - consumed) + ' ml';
    if (el4) el4.style.height = percentage + '%';
    if (el5) el5.textContent = Math.round(percentage) + '%';
}

// Display water chart (NEW)
function displayWaterChart() {
    const ctx = document.getElementById('waterChart');
    if (!ctx || typeof Chart === 'undefined') return;
    
    // Get last 7 days of data
    const last7Days = [];
    const waterAmounts = [];
    const goals = [];
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toLocaleDateString('en-US', { weekday: 'short' });
        last7Days.push(dateStr);
        
        // Find water data for this day
        const dayData = waterData.find(w => {
            const waterDate = new Date(w.date).toDateString();
            return waterDate === date.toDateString();
        });
        
        waterAmounts.push(dayData ? dayData.amount : 0);
        goals.push(dayData ? dayData.goal : 2000);
    }
    
    // Destroy existing chart if it exists
    if (waterChart) {
        waterChart.destroy();
    }
    
    // Create new chart
    waterChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: last7Days,
            datasets: [
                {
                    label: 'Water Consumed (ml)',
                    data: waterAmounts,
                    backgroundColor: 'rgba(59, 130, 246, 0.8)',
                    borderColor: 'rgba(59, 130, 246, 1)',
                    borderWidth: 2
                },
                {
                    label: 'Daily Goal (ml)',
                    data: goals,
                    type: 'line',
                    borderColor: 'rgba(16, 185, 129, 1)',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    borderWidth: 2,
                    borderDash: [5, 5],
                    fill: false
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        usePointStyle: true,
                        padding: 15
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            let label = context.dataset.label || '';
                            if (label) {
                                label += ': ';
                            }
                            label += context.parsed.y + ' ml';
                            return label;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return value + ' ml';
                        }
                    }
                }
            }
        }
    });
}

// Add water (UPDATED TO REFRESH CHART)
async function addWater(amount) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/water', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ amount })
        });
        
        if (response.ok) {
            const data = await response.json();
            updateWaterDisplay(data);
            
            // Reload water data to update chart
            await loadWaterIntake();
            
            showNotification(`Added ${amount}ml of water!`, 'success');
        } else {
            showNotification('Error adding water', 'error');
        }
    } catch (error) {
        console.error('Error adding water:', error);
        showNotification('Error adding water', 'error');
    }
}

// Load stats
async function loadStats() {
    try {
        const token = localStorage.getItem('token');
        
        const [workoutStatsRes, nutritionStatsRes] = await Promise.all([
            fetch('/api/workout/stats?period=week', {
                headers: { 'Authorization': `Bearer ${token}` }
            }),
            fetch('/api/nutrition/stats?period=week', {
                headers: { 'Authorization': `Bearer ${token}` }
            })
        ]);
        
        if (workoutStatsRes.ok && nutritionStatsRes.ok) {
            const workoutStats = await workoutStatsRes.json();
            const nutritionStats = await nutritionStatsRes.json();
            
            updateCharts(workoutStats);
        }
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Update overview stats
function updateOverviewStats() {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    const recentWorkouts = workoutsData.filter(w => new Date(w.date) >= weekAgo);
    const totalCalories = recentWorkouts.reduce((sum, w) => sum + w.caloriesBurned, 0);
    
    const el1 = document.getElementById('totalCaloriesBurned');
    const el2 = document.getElementById('totalWorkouts');
    const el3 = document.getElementById('currentWeight');
    const el4 = document.getElementById('goalProgress');
    const el5 = document.getElementById('totalWorkoutsCount');
    
    if (el1) el1.textContent = totalCalories;
    if (el2) el2.textContent = recentWorkouts.length;
    if (el3) el3.textContent = currentUser.currentWeight;
    if (el5) el5.textContent = workoutsData.length;
    
    // Calculate goal progress
    const startWeight = currentUser.currentWeight;
    const targetWeight = currentUser.targetWeight;
    const progress = Math.abs(((startWeight - targetWeight) / (startWeight - targetWeight)) * 100);
    if (el4) el4.textContent = Math.min(100, Math.round(progress)) + '%';
}

// Display workouts
function displayWorkouts() {
    const workoutsList = document.getElementById('workoutsList');
    
    if (!workoutsList) return;
    
    if (workoutsData.length === 0) {
        workoutsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-running"></i>
                <h3>No Workouts Yet</h3>
                <p>Start tracking your workouts to see your progress</p>
            </div>
        `;
        return;
    }
    
    const tableHTML = `
        <div class="table-header">
            <div>Date</div>
            <div>Exercise</div>
            <div>Type</div>
            <div>Duration</div>
            <div>Calories</div>
            <div>Intensity</div>
            <div>Actions</div>
        </div>
        ${workoutsData.map(workout => `
            <div class="table-row">
                <div>${new Date(workout.date).toLocaleDateString()}</div>
                <div><strong>${workout.exercise}</strong></div>
                <div><span class="badge badge-${workout.type}">${workout.type}</span></div>
                <div>${workout.duration} min</div>
                <div>${workout.caloriesBurned} cal</div>
                <div><span class="badge badge-${workout.intensity}">${workout.intensity}</span></div>
                <div class="action-buttons">
                    <button class="btn-icon btn-delete" onclick="deleteWorkout('${workout._id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('')}
    `;
    
    workoutsList.innerHTML = tableHTML;
}

// Display nutrition data
function displayNutrition() {
    const nutritionList = document.getElementById('nutritionList');
    
    if (!nutritionList) return;
    
    if (nutritionData.length === 0) {
        nutritionList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-utensils"></i>
                <h3>No Meals Tracked</h3>
                <p>Start logging your meals to track your nutrition</p>
            </div>
        `;
        return;
    }
    
    const tableHTML = `
        <div class="table-header">
            <div>Date</div>
            <div>Meal</div>
            <div>Food Item</div>
            <div>Calories</div>
            <div>Protein</div>
            <div>Carbs</div>
            <div>Fats</div>
            <div>Actions</div>
        </div>
        ${nutritionData.map(meal => `
            <div class="table-row">
                <div>${new Date(meal.date).toLocaleDateString()}</div>
                <div><span class="badge badge-${meal.mealType}">${meal.mealType}</span></div>
                <div><strong>${meal.foodItem}</strong></div>
                <div>${meal.calories} cal</div>
                <div>${meal.protein}g</div>
                <div>${meal.carbs}g</div>
                <div>${meal.fats}g</div>
                <div class="action-buttons">
                    <button class="btn-icon btn-delete" onclick="deleteNutrition('${meal._id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('')}
    `;
    
    nutritionList.innerHTML = tableHTML;
}

// Update nutrition summary
function updateNutritionSummary() {
    const today = new Date().toDateString();
    const todayMeals = nutritionData.filter(m => new Date(m.date).toDateString() === today);
    
    const totals = todayMeals.reduce((acc, meal) => ({
        calories: acc.calories + meal.calories,
        protein: acc.protein + meal.protein,
        carbs: acc.carbs + meal.carbs,
        fats: acc.fats + meal.fats
    }), { calories: 0, protein: 0, carbs: 0, fats: 0 });
    
    const el1 = document.getElementById('dailyCalories');
    const el2 = document.getElementById('dailyProtein');
    const el3 = document.getElementById('dailyCarbs');
    const el4 = document.getElementById('dailyFats');
    
    if (el1) el1.textContent = totals.calories;
    if (el2) el2.textContent = totals.protein + 'g';
    if (el3) el3.textContent = totals.carbs + 'g';
    if (el4) el4.textContent = totals.fats + 'g';
}

// Display recent activity
function displayRecentActivity() {
    const recentActivityList = document.getElementById('recentActivityList');
    
    if (!recentActivityList) return;
    
    const recentWorkouts = workoutsData.slice(0, 5);
    
    if (recentWorkouts.length === 0) {
        recentActivityList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-history"></i>
                <p>No recent activity</p>
            </div>
        `;
        return;
    }
    
    const activityHTML = recentWorkouts.map(workout => {
        const iconClass = {
            cardio: 'fa-running',
            strength: 'fa-dumbbell',
            flexibility: 'fa-spa',
            sports: 'fa-basketball-ball',
            other: 'fa-heartbeat'
        }[workout.type];
        
        return `
            <div class="activity-item">
                <div class="activity-icon" style="background: var(--${workout.type === 'cardio' ? 'blue' : workout.type === 'strength' ? 'purple' : 'green'})">
                    <i class="fas ${iconClass}"></i>
                </div>
                <div class="activity-details">
                    <div class="activity-title">${workout.exercise}</div>
                    <div class="activity-meta">${new Date(workout.date).toLocaleDateString()} • ${workout.duration} min</div>
                </div>
                <div class="activity-value">${workout.caloriesBurned} cal</div>
            </div>
        `;
    }).join('');
    
    recentActivityList.innerHTML = activityHTML;
}

// Update charts
function updateCharts(workoutStats) {
    // Activity Chart
    const ctx1 = document.getElementById('activityChart');
    if (ctx1 && typeof Chart !== 'undefined') {
        if (activityChart) {
            activityChart.destroy();
        }
        
        const last7Days = [];
        const caloriesData = [];
        
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            last7Days.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
            
            const dayWorkouts = workoutsData.filter(w => {
                const workoutDate = new Date(w.date).toDateString();
                return workoutDate === date.toDateString();
            });
            
            const totalCalories = dayWorkouts.reduce((sum, w) => sum + w.caloriesBurned, 0);
            caloriesData.push(totalCalories);
        }
        
        activityChart = new Chart(ctx1, {
            type: 'line',
            data: {
                labels: last7Days,
                datasets: [{
                    label: 'Calories Burned',
                    data: caloriesData,
                    borderColor: '#6366f1',
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
    
    // Workout Type Chart
    const ctx2 = document.getElementById('workoutTypeChart');
    if (ctx2 && workoutStats.byType && typeof Chart !== 'undefined') {
        if (workoutTypeChart) {
            workoutTypeChart.destroy();
        }
        
        const types = Object.keys(workoutStats.byType);
        const counts = types.map(type => workoutStats.byType[type].count);
        
        workoutTypeChart = new Chart(ctx2, {
            type: 'doughnut',
            data: {
                labels: types.map(t => t.charAt(0).toUpperCase() + t.slice(1)),
                datasets: [{
                    data: counts,
                    backgroundColor: [
                        '#6366f1',
                        '#ec4899',
                        '#10b981',
                        '#f59e0b',
                        '#8b5cf6'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }
}

// Update goals section
function updateGoalsSection() {
    // Weight goal
    const currentWeight = currentUser.currentWeight;
    const targetWeight = currentUser.targetWeight;
    const weightDiff = Math.abs(currentWeight - targetWeight);
    const weightProgress = weightDiff === 0 ? 100 : Math.min(100, Math.abs(((currentWeight - targetWeight) / weightDiff) * 100));
    
    const el1 = document.getElementById('goalCurrentWeight');
    const el2 = document.getElementById('goalTargetWeight');
    const el3 = document.getElementById('weightProgressBar');
    const el4 = document.getElementById('weightProgressText');
    
    if (el1) el1.textContent = currentWeight + ' kg';
    if (el2) el2.textContent = targetWeight + ' kg';
    if (el3) el3.style.width = weightProgress + '%';
    if (el4) el4.textContent = Math.round(weightProgress) + '% to goal';
    
    // Workout goal
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weeklyWorkouts = workoutsData.filter(w => new Date(w.date) >= weekAgo).length;
    const workoutProgress = Math.min(100, (weeklyWorkouts / 5) * 100);
    
    const el5 = document.getElementById('weeklyWorkoutsCompleted');
    const el6 = document.getElementById('workoutProgressBar');
    const el7 = document.getElementById('workoutProgressText');
    
    if (el5) el5.textContent = weeklyWorkouts;
    if (el6) el6.style.width = workoutProgress + '%';
    if (el7) el7.textContent = Math.round(workoutProgress) + '% completed';
    
    // Calorie goal
    const today = new Date().toDateString();
    const todayMeals = nutritionData.filter(m => new Date(m.date).toDateString() === today);
    const caloriesConsumed = todayMeals.reduce((sum, m) => sum + m.calories, 0);
    const calorieTarget = 2000;
    const calorieProgress = Math.min(100, (caloriesConsumed / calorieTarget) * 100);
    
    const el8 = document.getElementById('caloriesConsumed');
    const el9 = document.getElementById('calorieTarget');
    const el10 = document.getElementById('calorieProgressBar');
    const el11 = document.getElementById('calorieProgressText');
    
    if (el8) el8.textContent = caloriesConsumed;
    if (el9) el9.textContent = calorieTarget;
    if (el10) el10.style.width = calorieProgress + '%';
    if (el11) el11.textContent = Math.round(calorieProgress) + '% of goal';
}

// Generate recommendations
function generateRecommendations() {
    const recommendationsList = document.getElementById('recommendationsList');
    
    if (!recommendationsList) return;
    
    const recommendations = [];
    
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weeklyWorkouts = workoutsData.filter(w => new Date(w.date) >= weekAgo).length;
    
    if (weeklyWorkouts < 3) {
        recommendations.push({
            title: 'Increase Workout Frequency',
            text: 'Try to exercise at least 3-5 times per week for optimal results.'
        });
    }
    
    const workoutTypes = new Set(workoutsData.map(w => w.type));
    if (workoutTypes.size < 2) {
        recommendations.push({
            title: 'Diversify Your Workouts',
            text: 'Include different types of exercises for balanced fitness development.'
        });
    }
    
    if (currentUser.goal === 'lose' && currentUser.currentWeight > currentUser.targetWeight) {
        recommendations.push({
            title: 'Focus on Calorie Deficit',
            text: 'Combine regular cardio with strength training and maintain a slight calorie deficit.'
        });
    }
    
    if (recommendations.length === 0) {
        recommendations.push({
            title: 'Great Work!',
            text: 'Keep up the excellent progress. Stay consistent with your routine.'
        });
    }
    
    recommendationsList.innerHTML = recommendations.map(rec => `
        <div class="recommendation-item">
            <h4>${rec.title}</h4>
            <p>${rec.text}</p>
        </div>
    `).join('');
}

// Setup event listeners
function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const section = item.dataset.section;
            switchSection(section);
        });
    });
    
    // Workout form
    const workoutForm = document.getElementById('workoutForm');
    if (workoutForm) {
        workoutForm.addEventListener('submit', handleWorkoutSubmit);
    }
    
    // Nutrition form
    const nutritionForm = document.getElementById('nutritionForm');
    if (nutritionForm) {
        nutritionForm.addEventListener('submit', handleNutritionSubmit);
    }
    
    // Profile form
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', handleProfileUpdate);
    }
    
    // Water form
    const waterForm = document.getElementById('waterForm');
    if (waterForm) {
        waterForm.addEventListener('submit', handleWaterSubmit);
    }
    
    // Sleep form
    const sleepForm = document.getElementById('sleepForm');
    if (sleepForm) {
        sleepForm.addEventListener('submit', handleSleepSubmit);
    }
    
    // Measurement form
    const measurementForm = document.getElementById('measurementForm');
    if (measurementForm) {
        measurementForm.addEventListener('submit', handleMeasurementSubmit);
    }
    
    // Note form
    const noteForm = document.getElementById('noteForm');
    if (noteForm) {
        noteForm.addEventListener('submit', handleNoteSubmit);
    }
    
    // Add friend form
    const addFriendForm = document.getElementById('addFriendForm');
    if (addFriendForm) {
        addFriendForm.addEventListener('submit', handleAddFriendSubmit);
    }
}

// Switch section (UPDATED TO RELOAD WATER DATA)
function switchSection(sectionName) {
    console.log('Switching to:', sectionName);
    
    // Update navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    const navItem = document.querySelector(`[data-section="${sectionName}"]`);
    if (navItem) navItem.classList.add('active');
    
    // Update content
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    
    const targetSection = document.getElementById(sectionName);
    if (targetSection) {
        targetSection.classList.add('active');
    } else {
        console.warn('Section not found:', sectionName);
    }
    
    // Update page title
    const titles = {
        overview: 'Dashboard Overview',
        workouts: 'Workout Tracker',
        nutrition: 'Nutrition Tracker',
        water: 'Water Intake',
        sleep: 'Sleep Tracker',
        measurements: 'Body Measurements',
        plans: 'Plans & Programs',
        challenges: 'Challenges',
        social: 'Social',
        journal: 'Fitness Journal',
        calendar: 'Activity Calendar',
        progress: 'Progress Tracking',
        goals: 'Fitness Goals',
        profile: 'Profile Settings'
    };
    
    const pageTitleEl = document.getElementById('pageTitle');
    if (pageTitleEl) {
        pageTitleEl.textContent = titles[sectionName] || 'Dashboard';
    }
    
    // Load section-specific data
    if (sectionName === 'calendar' && typeof initCalendar === 'function') {
        initCalendar();
    }
    if (sectionName === 'social' && typeof loadSocialData === 'function') {
        loadSocialData();
    }
    if (sectionName === 'plans' && typeof loadPlans === 'function') {
        loadPlans();
    }
    if (sectionName === 'water') {
        loadWaterIntake();
    }
}

// Workout modal functions
function openWorkoutModal() {
    const modal = document.getElementById('workoutModal');
    if (modal) modal.classList.add('active');
}

function closeWorkoutModal() {
    const modal = document.getElementById('workoutModal');
    if (modal) {
        modal.classList.remove('active');
        const form = document.getElementById('workoutForm');
        if (form) form.reset();
        const dateEl = document.getElementById('workoutDate');
        if (dateEl) dateEl.value = new Date().toISOString().split('T')[0];
    }
}

// Handle workout submit
async function handleWorkoutSubmit(e) {
    e.preventDefault();
    
    const formData = {
        type: document.getElementById('workoutType').value,
        exercise: document.getElementById('workoutExercise').value,
        duration: parseInt(document.getElementById('workoutDuration').value),
        caloriesBurned: parseInt(document.getElementById('workoutCalories').value),
        intensity: document.getElementById('workoutIntensity').value,
        notes: document.getElementById('workoutNotes').value,
        date: document.getElementById('workoutDate').value
    };
    
    try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/workout', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(formData)
        });
        
        if (response.ok) {
            closeWorkoutModal();
            await loadWorkouts();
            await loadStats();
            updateOverviewStats();
            updateGoalsSection();
            showNotification('Workout added successfully!', 'success');
        } else {
            showNotification('Error adding workout', 'error');
        }
    } catch (error) {
        console.error('Error adding workout:', error);
        showNotification('Error adding workout', 'error');
    }
}

// Delete workout
async function deleteWorkout(id) {
    if (!confirm('Are you sure you want to delete this workout?')) return;
    
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/api/workout/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            await loadWorkouts();
            await loadStats();
            updateOverviewStats();
            showNotification('Workout deleted', 'success');
        }
    } catch (error) {
        console.error('Error deleting workout:', error);
        showNotification('Error deleting workout', 'error');
    }
}

// Nutrition modal functions
function openNutritionModal() {
    const modal = document.getElementById('nutritionModal');
    if (modal) modal.classList.add('active');
}

function closeNutritionModal() {
    const modal = document.getElementById('nutritionModal');
    if (modal) {
        modal.classList.remove('active');
        const form = document.getElementById('nutritionForm');
        if (form) form.reset();
        const dateEl = document.getElementById('mealDate');
        if (dateEl) dateEl.value = new Date().toISOString().split('T')[0];
    }
}

// Handle nutrition submit
async function handleNutritionSubmit(e) {
    e.preventDefault();
    
    const formData = {
        mealType: document.getElementById('mealType').value,
        foodItem: document.getElementById('foodItem').value,
        calories: parseInt(document.getElementById('mealCalories').value),
        protein: parseInt(document.getElementById('mealProtein').value) || 0,
        carbs: parseInt(document.getElementById('mealCarbs').value) || 0,
        fats: parseInt(document.getElementById('mealFats').value) || 0,
        water: parseInt(document.getElementById('mealWater').value) || 0,
        date: document.getElementById('mealDate').value
    };
    
    try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/nutrition', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(formData)
        });
        
        if (response.ok) {
            closeNutritionModal();
            await loadNutrition();
            updateGoalsSection();
            showNotification('Meal logged successfully!', 'success');
        } else {
            showNotification('Error logging meal', 'error');
        }
    } catch (error) {
        console.error('Error adding nutrition:', error);
        showNotification('Error logging meal', 'error');
    }
}

// Delete nutrition
async function deleteNutrition(id) {
    if (!confirm('Are you sure you want to delete this meal?')) return;
    
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/api/nutrition/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            await loadNutrition();
            updateGoalsSection();
            showNotification('Meal deleted', 'success');
        }
    } catch (error) {
        console.error('Error deleting nutrition:', error);
        showNotification('Error deleting meal', 'error');
    }
}

// Water modal functions
function openWaterModal() {
    const modal = document.getElementById('waterModal');
    if (modal) modal.classList.add('active');
}

function closeWaterModal() {
    const modal = document.getElementById('waterModal');
    if (modal) {
        modal.classList.remove('active');
        const form = document.getElementById('waterForm');
        if (form) form.reset();
    }
}

// Handle water form submit
function handleWaterSubmit(e) {
    e.preventDefault();
    
    const amount = parseInt(document.getElementById('waterAmount').value);
    
    if (amount && amount > 0) {
        addWater(amount);
        closeWaterModal();
    } else {
        showNotification('Please enter a valid amount', 'error');
    }
}

// Handle profile update
async function handleProfileUpdate(e) {
    e.preventDefault();
    
    const formData = {
        currentWeight: parseFloat(document.getElementById('profileCurrentWeight').value),
        targetWeight: parseFloat(document.getElementById('profileTargetWeight').value),
        goal: document.getElementById('profileGoal').value,
        activityLevel: document.getElementById('profileActivityLevel').value
    };
    
    try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/auth/profile', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(formData)
        });
        
        if (response.ok) {
            currentUser = await response.json();
            updateUserInfo();
            populateProfileForm();
            updateOverviewStats();
            updateGoalsSection();
            showNotification('Profile updated successfully!', 'success');
        }
    } catch (error) {
        console.error('Error updating profile:', error);
        showNotification('Error updating profile', 'error');
    }
}

// Filter workouts
async function filterWorkouts() {
    const startDate = document.getElementById('workoutStartDate').value;
    const endDate = document.getElementById('workoutEndDate').value;
    
    if (!startDate || !endDate) {
        showNotification('Please select both start and end dates', 'error');
        return;
    }
    
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/api/workout?startDate=${startDate}&endDate=${endDate}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            workoutsData = await response.json();
            displayWorkouts();
        }
    } catch (error) {
        console.error('Error filtering workouts:', error);
        showNotification('Error filtering workouts', 'error');
    }
}

// Toggle sidebar
function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    if (sidebar) sidebar.classList.toggle('active');
}

// Toggle notifications
function toggleNotifications() {
    const panel = document.getElementById('notificationsPanel');
    if (panel) {
        panel.classList.toggle('active');
    }
}

// Logout
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('userId');
    if (socket) {
        socket.disconnect();
    }
    window.location.href = '/';
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `toast-notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Stub functions for other features - will be called when sections are accessed
async function loadSleep() { console.log('Sleep tracking loaded'); }
async function loadMeasurements() { console.log('Measurements loaded'); }
async function loadNotifications() { notificationsData = []; }
async function loadAchievements() { 
    achievementsData = []; 
    const el = document.getElementById('totalAchievements');
    if (el) el.textContent = '0';
}
async function loadChallenges() { challengesData = []; }
async function loadJournal() { journalData = []; }
async function loadSocialData() { console.log('Social features loaded'); }
async function loadPlans() { console.log('Plans loaded'); }
function setupMoodSelector() { console.log('Mood selector setup'); }
function setupEnergySlider() { console.log('Energy slider setup'); }
function addNotificationToList() { }
function updateNotificationBadge() { }
function updateActivityChart() { }
function handleSleepSubmit() { }
function handleMeasurementSubmit() { }
function handleNoteSubmit() { }
function handleAddFriendSubmit() { }

// Make functions globally available
window.switchSection = switchSection;
window.openWorkoutModal = openWorkoutModal;
window.closeWorkoutModal = closeWorkoutModal;
window.openNutritionModal = openNutritionModal;
window.closeNutritionModal = closeNutritionModal;
window.deleteWorkout = deleteWorkout;
window.deleteNutrition = deleteNutrition;
window.filterWorkouts = filterWorkouts;
window.toggleSidebar = toggleSidebar;
window.toggleNotifications = toggleNotifications;
window.logout = logout;

// Water functions
window.addWater = addWater;
window.openWaterModal = openWaterModal;
window.closeWaterModal = closeWaterModal;

console.log('Dashboard.js loaded successfully');