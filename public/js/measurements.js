// Measurements management

let measurements = [];

// Load measurements
async function loadMeasurements() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/measurements', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            measurements = await response.json();
            displayMeasurements();
            displayLatestMeasurement();
            initMeasurementChart();
        }
    } catch (error) {
        console.error('Error loading measurements:', error);
    }
}

// Display latest measurement
function displayLatestMeasurement() {
    if (measurements.length === 0) {
        document.getElementById('latestWeight').textContent = '--';
        document.getElementById('latestBodyFat').textContent = '--';
        document.getElementById('latestMuscleMass').textContent = '--';
        return;
    }
    
    const latest = measurements[0];
    document.getElementById('latestWeight').textContent = latest.weight ? `${latest.weight} kg` : '--';
    document.getElementById('latestBodyFat').textContent = latest.bodyFat ? `${latest.bodyFat}%` : '--';
    document.getElementById('latestMuscleMass').textContent = latest.muscleMass ? `${latest.muscleMass} kg` : '--';
}

// Display measurements table
function displayMeasurements() {
    const measurementsList = document.getElementById('measurementsList');
    
    if (measurements.length === 0) {
        measurementsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-ruler"></i>
                <h3>No Measurements Yet</h3>
                <p>Start tracking your body measurements</p>
            </div>
        `;
        return;
    }
    
    const tableHTML = `
        <div class="table-header">
            <div>Date</div>
            <div>Weight</div>
            <div>Body Fat</div>
            <div>Muscle</div>
            <div>Chest</div>
            <div>Waist</div>
            <div>Hips</div>
            <div>Actions</div>
        </div>
        ${measurements.map(m => `
            <div class="table-row">
                <div>${new Date(m.date).toLocaleDateString()}</div>
                <div>${m.weight || '-'} kg</div>
                <div>${m.bodyFat || '-'}%</div>
                <div>${m.muscleMass || '-'} kg</div>
                <div>${m.chest || '-'} cm</div>
                <div>${m.waist || '-'} cm</div>
                <div>${m.hips || '-'} cm</div>
                <div class="action-buttons">
                    <button class="btn-icon btn-delete" onclick="deleteMeasurement('${m._id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('')}
    `;
    
    measurementsList.innerHTML = tableHTML;
}

// Initialize measurement chart
function initMeasurementChart() {
    const ctx = document.getElementById('measurementChart');
    if (!ctx || measurements.length === 0) return;
    
    const dates = measurements.reverse().map(m => 
        new Date(m.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    );
    
    const weightData = measurements.map(m => m.weight || null);
    const bodyFatData = measurements.map(m => m.bodyFat || null);
    const muscleMassData = measurements.map(m => m.muscleMass || null);
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: dates,
            datasets: [
                {
                    label: 'Weight (kg)',
                    data: weightData,
                    borderColor: '#6366f1',
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    tension: 0.4,
                    fill: false
                },
                {
                    label: 'Body Fat (%)',
                    data: bodyFatData,
                    borderColor: '#ec4899',
                    backgroundColor: 'rgba(236, 72, 153, 0.1)',
                    tension: 0.4,
                    fill: false
                },
                {
                    label: 'Muscle Mass (kg)',
                    data: muscleMassData,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    tension: 0.4,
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

// Open measurement modal
function openMeasurementModal() {
    document.getElementById('measurementModal').classList.add('active');
}

// Close measurement modal
function closeMeasurementModal() {
    document.getElementById('measurementModal').classList.remove('active');
    document.getElementById('measurementForm').reset();
}

// Handle measurement form
document.addEventListener('DOMContentLoaded', () => {
    const measurementForm = document.getElementById('measurementForm');
    if (measurementForm) {
        measurementForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const formData = {
                weight: parseFloat(document.getElementById('measureWeight').value) || undefined,
                bodyFat: parseFloat(document.getElementById('measureBodyFat').value) || undefined,
                muscleMass: parseFloat(document.getElementById('measureMuscleMass').value) || undefined,
                chest: parseFloat(document.getElementById('measureChest').value) || undefined,
                waist: parseFloat(document.getElementById('measureWaist').value) || undefined,
                hips: parseFloat(document.getElementById('measureHips').value) || undefined,
                thighs: parseFloat(document.getElementById('measureThighs').value) || undefined,
                arms: parseFloat(document.getElementById('measureArms').value) || undefined,
                notes: document.getElementById('measureNotes').value
            };
            
            try {
                const token = localStorage.getItem('token');
                const response = await fetch('/api/measurements', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(formData)
                });
                
                if (response.ok) {
                    closeMeasurementModal();
                    await loadMeasurements();
                    showNotification('Measurement added successfully!', 'success');
                }
            } catch (error) {
                console.error('Error adding measurement:', error);
                showNotification('Error adding measurement', 'error');
            }
        });
    }
});

// Delete measurement
async function deleteMeasurement(id) {
    if (!confirm('Are you sure you want to delete this measurement?')) return;
    
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/api/measurements/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            await loadMeasurements();
            showNotification('Measurement deleted', 'success');
        }
    } catch (error) {
        console.error('Error deleting measurement:', error);
    }
}