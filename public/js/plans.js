// Plans management

let workoutPlans = [];
let mealPlans = [];

// Load plans
async function loadPlans() {
    await Promise.all([
        loadWorkoutPlans(),
        loadMealPlans()
    ]);
}

// Load workout plans
async function loadWorkoutPlans() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/plans/workout', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            workoutPlans = await response.json();
            displayWorkoutPlans();
        }
    } catch (error) {
        console.error('Error loading workout plans:', error);
    }
}

// Display workout plans
function displayWorkoutPlans() {
    const plansList = document.getElementById('workoutPlansList');
    
    if (workoutPlans.length === 0) {
        plansList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-clipboard-list"></i>
                <h3>No Workout Plans</h3>
                <p>Create or browse public workout plans</p>
            </div>
        `;
        return;
    }
    
    plansList.innerHTML = workoutPlans.map(plan => `
        <div class="plan-card">
            <div class="plan-header">
                <h3>${plan.name}</h3>
                <span class="plan-badge ${plan.difficulty}">${plan.difficulty}</span>
            </div>
            <p class="plan-description">${plan.description || 'No description'}</p>
            <div class="plan-meta">
                <span><i class="fas fa-calendar"></i> ${plan.duration} weeks</span>
                <span><i class="fas fa-sync"></i> ${plan.daysPerWeek} days/week</span>
                <span><i class="fas fa-bullseye"></i> ${plan.goal}</span>
            </div>
            <div class="plan-stats">
                <span><i class="fas fa-dumbbell"></i> ${plan.exercises.length} exercises</span>
                <span><i class="fas fa-heart"></i> ${plan.likes ? plan.likes.length : 0} likes</span>
            </div>
            <div class="plan-actions">
                <button class="btn btn-primary" onclick="viewWorkoutPlan('${plan._id}')">
                    <i class="fas fa-eye"></i>
                    View Plan
                </button>
                ${plan.createdBy && plan.createdBy._id === currentUser._id ? `
                    <button class="btn btn-secondary" onclick="deleteWorkoutPlan('${plan._id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                ` : `
                    <button class="btn btn-secondary" onclick="likeWorkoutPlan('${plan._id}')">
                        <i class="fas fa-heart"></i>
                    </button>
                `}
            </div>
        </div>
    `).join('');
}

// Load meal plans
async function loadMealPlans() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/plans/meal', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            mealPlans = await response.json();
            displayMealPlans();
        }
    } catch (error) {
        console.error('Error loading meal plans:', error);
    }
}

// Display meal plans
function displayMealPlans() {
    const plansList = document.getElementById('mealPlansList');
    
    if (mealPlans.length === 0) {
        plansList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-utensils"></i>
                <h3>No Meal Plans</h3>
                <p>Create or browse public meal plans</p>
            </div>
        `;
        return;
    }
    
    plansList.innerHTML = mealPlans.map(plan => `
        <div class="plan-card">
            <div class="plan-header">
                <h3>${plan.name}</h3>
                <span class="plan-badge">${plan.goal}</span>
            </div>
            <p class="plan-description">${plan.description || 'No description'}</p>
            <div class="plan-meta">
                <span><i class="fas fa-fire"></i> ${plan.calorieTarget} cal</span>
                <span><i class="fas fa-drumstick-bite"></i> ${plan.proteinTarget}g protein</span>
            </div>
            <div class="plan-stats">
                <span><i class="fas fa-utensils"></i> ${plan.meals.length} meals</span>
                <span><i class="fas fa-heart"></i> ${plan.likes ? plan.likes.length : 0} likes</span>
            </div>
            <div class="plan-actions">
                <button class="btn btn-primary" onclick="viewMealPlan('${plan._id}')">
                    <i class="fas fa-eye"></i>
                    View Plan
                </button>
                ${plan.createdBy && plan.createdBy._id === currentUser._id ? `
                    <button class="btn btn-secondary" onclick="deleteMealPlan('${plan._id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                ` : `
                    <button class="btn btn-secondary" onclick="likeMealPlan('${plan._id}')">
                        <i class="fas fa-heart"></i>
                    </button>
                `}
            </div>
        </div>
    `).join('');
}

// Switch plan tabs
function switchPlanTab(tab) {
    document.querySelectorAll('#plans .tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    document.querySelectorAll('#plans .tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    if (tab === 'workout') {
        document.getElementById('workoutPlans').classList.add('active');
    } else {
        document.getElementById('mealPlans').classList.add('active');
    }
}

// View workout plan
function viewWorkoutPlan(planId) {
    const plan = workoutPlans.find(p => p._id === planId);
    if (!plan) return;
    
    let exercisesList = plan.exercises.map((ex, index) => `
        <tr>
            <td>${index + 1}</td>
            <td><strong>${ex.name}</strong></td>
            <td>${ex.sets} sets</td>
            <td>${ex.reps} reps</td>
            <td>${ex.duration || '-'} min</td>
            <td>${ex.rest}s rest</td>
            <td>${ex.day}</td>
        </tr>
    `).join('');
    
    showModal('Workout Plan Details', `
        <div class="plan-details">
            <h2>${plan.name}</h2>
            <p>${plan.description}</p>
            <div class="plan-info">
                <span><strong>Goal:</strong> ${plan.goal}</span>
                <span><strong>Difficulty:</strong> ${plan.difficulty}</span>
                <span><strong>Duration:</strong> ${plan.duration} weeks</span>
                <span><strong>Days per week:</strong> ${plan.daysPerWeek}</span>
            </div>
            <h3>Exercises</h3>
            <table class="exercises-table">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Exercise</th>
                        <th>Sets</th>
                        <th>Reps</th>
                        <th>Duration</th>
                        <th>Rest</th>
                        <th>Day</th>
                    </tr>
                </thead>
                <tbody>
                    ${exercisesList}
                </tbody>
            </table>
        </div>
    `);
}

// View meal plan
function viewMealPlan(planId) {
    const plan = mealPlans.find(p => p._id === planId);
    if (!plan) return;
    
    let mealsList = plan.meals.map((meal, index) => `
        <div class="meal-item">
            <h4>${meal.day} - ${meal.mealType}</h4>
            <p><strong>${meal.name}</strong></p>
            <p>${meal.ingredients.join(', ')}</p>
            <div class="meal-macros">
                <span>${meal.calories} cal</span>
                <span>${meal.protein}g protein</span>
                <span>${meal.carbs}g carbs</span>
                <span>${meal.fats}g fats</span>
            </div>
            ${meal.recipe ? `<p class="recipe">${meal.recipe}</p>` : ''}
        </div>
    `).join('');
    
    showModal('Meal Plan Details', `
        <div class="plan-details">
            <h2>${plan.name}</h2>
            <p>${plan.description}</p>
            <div class="plan-info">
                <span><strong>Goal:</strong> ${plan.goal}</span>
                <span><strong>Target Calories:</strong> ${plan.calorieTarget}</span>
                <span><strong>Protein:</strong> ${plan.proteinTarget}g</span>
            </div>
            <h3>Meals</h3>
            <div class="meals-list">
                ${mealsList}
            </div>
        </div>
    `);
}

// Like workout plan
async function likeWorkoutPlan(planId) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/api/plans/workout/${planId}/like`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            await loadWorkoutPlans();
        }
    } catch (error) {
        console.error('Error liking plan:', error);
    }
}

// Generic modal display function
function showModal(title, content) {
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content large">
            <div class="modal-header">
                <h2>${title}</h2>
                <button class="close-modal" onclick="this.closest('.modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                ${content}
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

// Open workout plan modal
function openWorkoutPlanModal() {
    showNotification('Feature coming soon!', 'info');
}

// Open meal plan modal
function openMealPlanModal() {
    showNotification('Feature coming soon!', 'info');
}