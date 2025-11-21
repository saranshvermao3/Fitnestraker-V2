// Calendar management

let currentDate = new Date();
let calendarData = {};

// Initialize calendar
function initCalendar() {
    renderCalendar();
}

// Render calendar
function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    // Update header
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                        'July', 'August', 'September', 'October', 'November', 'December'];
    document.getElementById('calendarMonth').textContent = `${monthNames[month]} ${year}`;
    
    // Get first day of month and number of days
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const calendarGrid = document.getElementById('calendarGrid');
    calendarGrid.innerHTML = '';
    
    // Add day headers
    const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    dayHeaders.forEach(day => {
        const dayHeader = document.createElement('div');
        dayHeader.className = 'calendar-day-header';
        dayHeader.textContent = day;
        calendarGrid.appendChild(dayHeader);
    });
    
    // Add empty cells for days before month starts
    for (let i = 0; i < firstDay; i++) {
        const emptyDay = document.createElement('div');
        emptyDay.className = 'calendar-day empty';
        calendarGrid.appendChild(emptyDay);
    }
    
    // Add days of month
    for (let day = 1; day <= daysInMonth; day++) {
        const dayCell = document.createElement('div');
        dayCell.className = 'calendar-day';
        
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const today = new Date().toDateString();
        const cellDate = new Date(year, month, day).toDateString();
        
        if (cellDate === today) {
            dayCell.classList.add('today');
        }
        
        dayCell.innerHTML = `
            <div class="day-number">${day}</div>
            <div class="day-indicators" id="indicators-${dateStr}"></div>
        `;
        
        dayCell.onclick = () => showDayDetails(dateStr);
        calendarGrid.appendChild(dayCell);
    }
    
    loadCalendarData();
}

// Load calendar data
async function loadCalendarData() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const startDate = new Date(year, month, 1).toISOString();
    const endDate = new Date(year, month + 1, 0).toISOString();
    
    try {
        const token = localStorage.getItem('token');
        
        const [workoutsRes, nutritionRes, waterRes, sleepRes] = await Promise.all([
            fetch(`/api/workout?startDate=${startDate}&endDate=${endDate}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            }),
            fetch(`/api/nutrition?startDate=${startDate}&endDate=${endDate}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            }),
            fetch(`/api/water?startDate=${startDate}&endDate=${endDate}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            }),
            fetch(`/api/sleep?startDate=${startDate}&endDate=${endDate}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            })
        ]);
        
        const workouts = await workoutsRes.json();
        const nutrition = await nutritionRes.json();
        const water = await waterRes.json();
        const sleep = await sleepRes.json();
        
        // Organize data by date
        calendarData = {};
        
        workouts.forEach(w => {
            const date = w.date.split('T')[0];
            if (!calendarData[date]) calendarData[date] = {};
            calendarData[date].workout = true;
        });
        
        nutrition.forEach(n => {
            const date = n.date.split('T')[0];
            if (!calendarData[date]) calendarData[date] = {};
            calendarData[date].meal = true;
        });
        
        water.forEach(w => {
            const date = w.date.split('T')[0];
            if (!calendarData[date]) calendarData[date] = {};
            if (w.amount >= w.goal) {
                calendarData[date].water = true;
            }
        });
        
        sleep.forEach(s => {
            const date = s.date.split('T')[0];
            if (!calendarData[date]) calendarData[date] = {};
            calendarData[date].sleep = true;
        });
        
        updateCalendarIndicators();
    } catch (error) {
        console.error('Error loading calendar data:', error);
    }
}

// Update calendar indicators
function updateCalendarIndicators() {
    Object.keys(calendarData).forEach(date => {
        const indicators = document.getElementById(`indicators-${date}`);
        if (!indicators) return;
        
        indicators.innerHTML = '';
        
        const data = calendarData[date];
        
        if (data.workout) {
            const dot = document.createElement('span');
            dot.className = 'activity-dot workout';
            indicators.appendChild(dot);
        }
        
        if (data.meal) {
            const dot = document.createElement('span');
            dot.className = 'activity-dot meal';
            indicators.appendChild(dot);
        }
        
        if (data.water) {
            const dot = document.createElement('span');
            dot.className = 'activity-dot water';
            indicators.appendChild(dot);
        }
        
        if (data.sleep) {
            const dot = document.createElement('span');
            dot.className = 'activity-dot sleep';
            indicators.appendChild(dot);
        }
    });
}

// Show day details
function showDayDetails(date) {
    const data = calendarData[date] || {};
    const dateObj = new Date(date);
    const formattedDate = dateObj.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    
    let content = `<h3>${formattedDate}</h3>`;
    
    if (Object.keys(data).length === 0) {
        content += '<p>No activity recorded for this day.</p>';
    } else {
        content += '<div class="day-summary">';
        if (data.workout) content += '<div class="summary-item"><i class="fas fa-dumbbell"></i> Workout completed</div>';
        if (data.meal) content += '<div class="summary-item"><i class="fas fa-utensils"></i> Meals logged</div>';
        if (data.water) content += '<div class="summary-item"><i class="fas fa-tint"></i> Water goal met</div>';
        if (data.sleep) content += '<div class="summary-item"><i class="fas fa-bed"></i> Sleep logged</div>';
        content += '</div>';
    }
    
    showModal('Day Details', content);
}

// Previous month
function previousMonth() {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar();
}

// Next month
function nextMonth() {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar();
}
