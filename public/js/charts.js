// Additional chart configurations and helper functions

// Initialize weight progress chart
function initWeightProgressChart() {
    const ctx = document.getElementById('weightProgressChart');
    if (!ctx) return;
    
    // Generate mock weight data for demonstration
    const dates = [];
    const weights = [];
    const targetLine = [];
    
    for (let i = 30; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        dates.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
        
        // Mock weight progression
        const progress = (30 - i) / 30;
        const currentWeight = currentUser.currentWeight;
        const targetWeight = currentUser.targetWeight;
        const weightChange = (targetWeight - currentWeight) * progress * 0.5;
        
        weights.push((currentWeight + weightChange).toFixed(1));
        targetLine.push(targetWeight);
    }
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: dates,
            datasets: [
                {
                    label: 'Current Weight',
                    data: weights,
                    borderColor: '#6366f1',
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    tension: 0.4,
                    fill: true
                },
                {
                    label: 'Target Weight',
                    data: targetLine,
                    borderColor: '#10b981',
                    borderDash: [5, 5],
                    tension: 0,
                    fill: false
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            },
            scales: {
                y: {
                    beginAtZero: false
                }
            }
        }
    });
}

// Initialize calories trend chart
function initCaloriesTrendChart() {
    const ctx = document.getElementById('caloriesTrendChart');
    if (!ctx) return;
    
    const dates = [];
    const consumed = [];
    const burned = [];
    
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        dates.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
        
        const dayMeals = nutritionData.filter(m => {
            const mealDate = new Date(m.date).toDateString();
            return mealDate === date.toDateString();
        });
        
        const dayWorkouts = workoutsData.filter(w => {
            const workoutDate = new Date(w.date).toDateString();
            return workoutDate === date.toDateString();
        });
        
        consumed.push(dayMeals.reduce((sum, m) => sum + m.calories, 0));
        burned.push(dayWorkouts.reduce((sum, w) => sum + w.caloriesBurned, 0));
    }
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: dates,
            datasets: [
                {
                    label: 'Calories Consumed',
                    data: consumed,
                    backgroundColor: '#ec4899'
                },
                {
                    label: 'Calories Burned',
                    data: burned,
                    backgroundColor: '#10b981'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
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

// Initialize milestones
function initMilestones() {
    const milestonesList = document.getElementById('milestonesList');
    if (!milestonesList) return;
    
    const milestones = [];
    
    // Check for workout milestones
    if (workoutsData.length >= 10) {
        milestones.push({
            title: '10 Workouts Completed',
            description: 'Great consistency!',
            date: workoutsData[9].date
        });
    }
    
    if (workoutsData.length >= 50) {
        milestones.push({
            title: '50 Workouts Milestone',
            description: 'You\'re on fire!',
            date: workoutsData[49].date
        });
    }
    
    // Check for calorie burn milestones
    const totalCalories = workoutsData.reduce((sum, w) => sum + w.caloriesBurned, 0);
    if (totalCalories >= 5000) {
        milestones.push({
            title: '5000 Calories Burned',
            description: 'Incredible achievement!',
            date: new Date()
        });
    }
    
    if (milestones.length === 0) {
        milestonesList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-trophy"></i>
                <p>Complete workouts to unlock milestones</p>
            </div>
        `;
        return;
    }
    
    milestonesList.innerHTML = milestones.map(m => `
        <div class="milestone-item">
            <div class="milestone-icon">
                <i class="fas fa-trophy"></i>
            </div>
            <div class="milestone-details">
                <h4>${m.title}</h4>
                <p>${m.description} • ${new Date(m.date).toLocaleDateString()}</p>
            </div>
        </div>
    `).join('');
}

// Initialize all charts when switching to progress section
const progressObserver = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
        if (mutation.target.id === 'progress' && mutation.target.classList.contains('active')) {
            setTimeout(() => {
                initWeightProgressChart();
                initCaloriesTrendChart();
                initMilestones();
            }, 100);
        }
    });
});

// Observe progress section
const progressSection = document.getElementById('progress');
if (progressSection) {
    progressObserver.observe(progressSection, {
        attributes: true,
        attributeFilter: ['class']
    });
}