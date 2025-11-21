// Social features management

let friendsData = [];
let friendRequests = [];
let leaderboardData = [];

// Load social data
async function loadSocialData() {
    await Promise.all([
        loadFriends(),
        loadFriendRequests(),
        loadLeaderboard()
    ]);
}

// Load friends list
async function loadFriends() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/social/friends', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            friendsData = await response.json();
            displayFriends();
        }
    } catch (error) {
        console.error('Error loading friends:', error);
    }
}

// Display friends
function displayFriends() {
    const friendsList = document.getElementById('friendsList');
    
    if (friendsData.length === 0) {
        friendsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-user-friends"></i>
                <h3>No Friends Yet</h3>
                <p>Add friends to compare progress and stay motivated</p>
            </div>
        `;
        return;
    }
    
    friendsList.innerHTML = friendsData.map(friend => `
        <div class="friend-card">
            <div class="friend-avatar">
                <i class="fas fa-user"></i>
            </div>
            <div class="friend-info">
                <h4>${friend.name}</h4>
                <p>${friend.email}</p>
            </div>
            <button class="btn-icon" onclick="removeFriend('${friend._id}')">
                <i class="fas fa-user-minus"></i>
            </button>
        </div>
    `).join('');
}

// Load friend requests
async function loadFriendRequests() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/social/friends/requests', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            friendRequests = await response.json();
            displayFriendRequests();
            updateRequestsBadge();
        }
    } catch (error) {
        console.error('Error loading friend requests:', error);
    }
}

// Display friend requests
function displayFriendRequests() {
    const requestsList = document.getElementById('requestsList');
    
    if (friendRequests.length === 0) {
        requestsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-inbox"></i>
                <h3>No Pending Requests</h3>
                <p>Friend requests will appear here</p>
            </div>
        `;
        return;
    }
    
    requestsList.innerHTML = friendRequests.map(request => `
        <div class="request-card">
            <div class="friend-avatar">
                <i class="fas fa-user"></i>
            </div>
            <div class="friend-info">
                <h4>${request.userId.name}</h4>
                <p>${request.userId.email}</p>
            </div>
            <div class="request-actions">
                <button class="btn btn-primary" onclick="acceptFriendRequest('${request._id}')">
                    <i class="fas fa-check"></i>
                    Accept
                </button>
                <button class="btn btn-secondary" onclick="rejectFriendRequest('${request._id}')">
                    <i class="fas fa-times"></i>
                    Reject
                </button>
            </div>
        </div>
    `).join('');
}

// Update requests badge
function updateRequestsBadge() {
    const badge = document.getElementById('requestsCount');
    const navBadge = document.getElementById('friendRequestBadge');
    
    if (friendRequests.length > 0) {
        badge.textContent = friendRequests.length;
        badge.style.display = 'inline';
        navBadge.textContent = friendRequests.length;
        navBadge.style.display = 'inline-block';
    } else {
        badge.style.display = 'none';
        navBadge.style.display = 'none';
    }
}

// Load leaderboard
async function loadLeaderboard() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/social/leaderboard', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            leaderboardData = await response.json();
            displayLeaderboard();
        }
    } catch (error) {
        console.error('Error loading leaderboard:', error);
    }
}

// Display leaderboard
function displayLeaderboard() {
    const leaderboardList = document.getElementById('leaderboardList');
    
    if (leaderboardData.length === 0) {
        leaderboardList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-trophy"></i>
                <h3>No Data Available</h3>
                <p>Add friends to see weekly rankings</p>
            </div>
        `;
        return;
    }
    
    leaderboardList.innerHTML = leaderboardData.map((user, index) => `
        <div class="leaderboard-item ${user.isCurrentUser ? 'current-user' : ''}">
            <div class="rank-badge ${index < 3 ? 'top-three' : ''}">
                ${index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
            </div>
            <div class="leaderboard-info">
                <h4>${user.name} ${user.isCurrentUser ? '(You)' : ''}</h4>
                <div class="leaderboard-stats">
                    <span><i class="fas fa-fire"></i> ${user.totalCalories} cal</span>
                    <span><i class="fas fa-dumbbell"></i> ${user.totalWorkouts} workouts</span>
                </div>
            </div>
        </div>
    `).join('');
}

// Switch social tabs
function switchSocialTab(tab) {
    // Update tab buttons
    document.querySelectorAll('#social .tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Update tab content
    document.querySelectorAll('#social .tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    const tabMap = {
        friends: 'friendsTab',
        leaderboard: 'leaderboardTab',
        requests: 'requestsTab'
    };
    
    document.getElementById(tabMap[tab]).classList.add('active');
}

// Open add friend modal
function openAddFriendModal() {
    document.getElementById('addFriendModal').classList.add('active');
}

// Close add friend modal
function closeAddFriendModal() {
    document.getElementById('addFriendModal').classList.remove('active');
    document.getElementById('addFriendForm').reset();
}

// Handle add friend form
document.addEventListener('DOMContentLoaded', () => {
    const addFriendForm = document.getElementById('addFriendForm');
    if (addFriendForm) {
        addFriendForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const friendEmail = document.getElementById('friendEmail').value;
            
            try {
                const token = localStorage.getItem('token');
                const response = await fetch('/api/social/friends/request', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ friendEmail })
                });
                
                const data = await response.json();
                
                if (response.ok) {
                    closeAddFriendModal();
                    showNotification('Friend request sent!', 'success');
                } else {
                    showNotification(data.message || 'Error sending request', 'error');
                }
            } catch (error) {
                console.error('Error sending friend request:', error);
                showNotification('Error sending request', 'error');
            }
        });
    }
});

// Accept friend request
async function acceptFriendRequest(requestId) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`/api/social/friends/accept/${requestId}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            await loadFriendRequests();
            await loadFriends();
            await loadLeaderboard();
            showNotification('Friend request accepted!', 'success');
        }
    } catch (error) {
        console.error('Error accepting friend request:', error);
    }
}

// Reject friend request
async function rejectFriendRequest(requestId) {
    // You can implement delete functionality in the backend
    console.log('Reject request:', requestId);
}

// Remove friend
async function removeFriend(friendId) {
    if (!confirm('Are you sure you want to remove this friend?')) return;
    
    // Implement remove friend functionality
    console.log('Remove friend:', friendId);
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `toast-notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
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