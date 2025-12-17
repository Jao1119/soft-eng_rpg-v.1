document.addEventListener('DOMContentLoaded', async () => {
    
    // --- Chart Colors ---
    const chartColors = {
        open: 'rgba(252, 230, 138, 1)',
        fusion: 'rgba(13, 42, 79, 1)',
        photo: 'rgba(90, 106, 133, 1)',
        sound: 'rgba(60, 94, 145, 1)'
    };
    
    // --- 1. Get User ID from URL ---
    const params = new URLSearchParams(window.location.search);
    const userId = params.get('id');
    
    if (!userId) {
        alert("No user ID specified. Redirecting to logs page.");
        window.location.href = './logs.html';
        return;
    }
    
    // --- Helper function for API URL ---
    function getApiUrl(endpoint) {
        return `/soft-eng_rpg-v.1/app/api/${endpoint}`;
    }
    
    // --- Get current date for default values ---
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonthNumber = currentDate.getMonth() + 1;
    
    // Map month numbers to names
    const monthNames = [
        'january', 'february', 'march', 'april', 'may', 'june',
        'july', 'august', 'september', 'october', 'november', 'december'
    ];
    
    const currentMonthName = monthNames[currentMonthNumber - 1];
    
    // --- Current filter state ---
    let currentFilter = 'academic_year'; 
    let currentMonth = currentMonthNumber;
    let currentYearFilter = currentYear;
    let userData = null;
    let userChart = null;
    
    // --- Function to calculate academic year ---
    function getAcademicYearStart(year, month) {
        if (month >= 8) {
            return year;
        } else {
            return year - 1;
        }
    }
    
    // --- Function to fetch user data with filters ---
    async function fetchUserData() {
        try {
            let apiUrl = getApiUrl(`getUserStats.php?id=${userId}`);
            
            let timeFilter = '';
            if (currentFilter === 'academic_year') {
                const academicYearStart = getAcademicYearStart(currentYearFilter, currentMonth);
                apiUrl += `&time_filter=academic_year&academic_year=${academicYearStart}`;
            } else if (currentFilter === 'yearly') {
                apiUrl += `&time_filter=yearly&year=${currentYearFilter}`;
            } else if (currentFilter === 'monthly') {
                apiUrl += `&time_filter=monthly&year=${currentYearFilter}&month=${currentMonth}`;
            }
            
            console.log("Fetching user data from:", apiUrl);
            
            const response = await fetch(apiUrl);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const text = await response.text();
            console.log("Raw response:", text);
            
            const user = JSON.parse(text);
            
            if (user.error) {
                throw new Error(user.error);
            }
            
            return user;
        } catch (error) {
            console.error("Error fetching user data:", error);
            throw error;
        }
    }
    
    // --- Function to update the UI with user data ---
    function updateUserUI(user) {
        document.getElementById('user-id-main').textContent = user.id || userId;
        document.getElementById('user-name-main').textContent = user.name || 'Unknown User';
        document.getElementById('user-role-main').textContent = user.role || 'Unknown Role';
        document.getElementById('user-details-main').textContent = user.details || 'No details available';

        document.getElementById('user-email').textContent = user.email || 'No email';
   
        let lastReservationText = user.lastReservation || 'No reservations yet';
        if (currentFilter === 'academic_year') {
            const academicYearStart = getAcademicYearStart(currentYearFilter, currentMonth);
            const academicYearEnd = academicYearStart + 1;
            lastReservationText += ` (Academic Year ${academicYearStart}-${academicYearEnd})`;
        } else if (currentFilter === 'yearly') {
            lastReservationText += ` (Year ${currentYearFilter})`;
        } else if (currentFilter === 'monthly') {
            const monthName = monthNames[currentMonth - 1];
            lastReservationText += ` (${monthName.charAt(0).toUpperCase() + monthName.slice(1)} ${currentYearFilter})`;
        }
        document.getElementById('user-last-reservation').textContent = lastReservationText;

        // Update reservation status
        document.getElementById('user-status-approved').textContent = `Approved: ${user.status?.approved || 0}`;
        document.getElementById('user-status-declined').textContent = `Declined: ${user.status?.declined || 0}`;
        document.getElementById('user-status-pending').textContent = `Pending: ${user.status?.pending || 0}`;

        // Update chart total with context
        let totalText = `Total: ${user.stats?.total || 0}`;
        if (currentFilter === 'academic_year') {
            const academicYearStart = getAcademicYearStart(currentYearFilter, currentMonth);
            const academicYearEnd = academicYearStart + 1;
            totalText += ` (Academic Year ${academicYearStart}-${academicYearEnd})`;
        } else if (currentFilter === 'yearly') {
            totalText += ` (Year ${currentYearFilter})`;
        } else if (currentFilter === 'monthly') {
            const monthName = monthNames[currentMonth - 1];
            totalText += ` (${monthName.charAt(0).toUpperCase() + monthName.slice(1)} ${currentYearFilter})`;
        }
        document.getElementById('chart-total').textContent = totalText;

        // Update or create chart
        const ctx = document.getElementById('user-stats-chart').getContext('2d');
        
        if (userChart) {
            userChart.destroy();
        }
        
        userChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: user.stats?.labels || ['Open/BYOD', 'Fusion Lab', 'Photo Lab', 'Sound Lab'],
                datasets: [{
                    data: user.stats?.data || [0, 0, 0, 0],
                    backgroundColor: [
                        chartColors.open,
                        chartColors.fusion,
                        chartColors.photo,
                        chartColors.sound
                    ],
                    borderColor: '#ffffff',
                    borderWidth: 2,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '70%',
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.label}: ${context.raw} approved reservations`;
                            }
                        }
                    }
                }
            }
        });

        // Update custom legend
        const legendContainer = document.getElementById('chart-legend');
        legendContainer.innerHTML = ''; 
        
        const labels = user.stats?.labels || ['Open/BYOD', 'Fusion Lab', 'Photo Lab', 'Sound Lab'];
        const data = user.stats?.data || [0, 0, 0, 0];
        
        labels.forEach((label, index) => {
            if (data[index] > 0) {
                const color = Object.values(chartColors)[index];
                const legendItem = document.createElement('div');
                legendItem.className = 'legend-item';
                legendItem.innerHTML = `
                    <span class="legend-color" style="background-color: ${color};"></span>
                    ${label} (${data[index]})
                `;
                legendContainer.appendChild(legendItem);
            }
        });
        
        const statsCard = document.querySelector('.user-stats-card');
        const existingNoStatsMsg = statsCard.querySelector('.no-stats-message');
        if (existingNoStatsMsg) {
            existingNoStatsMsg.remove();
        }
        
        if (!user.stats?.total || user.stats.total === 0) {
            const noStatsMsg = document.createElement('p');
            noStatsMsg.className = 'no-stats-message';
            let periodText = '';
            if (currentFilter === 'academic_year') {
                const academicYearStart = getAcademicYearStart(currentYearFilter, currentMonth);
                const academicYearEnd = academicYearStart + 1;
                periodText = `for Academic Year ${academicYearStart}-${academicYearEnd}`;
            } else if (currentFilter === 'yearly') {
                periodText = `for Year ${currentYearFilter}`;
            } else if (currentFilter === 'monthly') {
                const monthName = monthNames[currentMonth - 1];
                periodText = `for ${monthName.charAt(0).toUpperCase() + monthName.slice(1)} ${currentYearFilter}`;
            }
            noStatsMsg.textContent = `No approved reservations found for this user ${periodText}.`;
            noStatsMsg.style.textAlign = 'center';
            noStatsMsg.style.marginTop = '20px';
            noStatsMsg.style.color = '#666';
            statsCard.appendChild(noStatsMsg);
        }
    }
    
    // --- Function to reload data with current filters ---
    async function reloadUserData() {
        try {
            const user = await fetchUserData();
            userData = user;
            updateUserUI(user);
        } catch (error) {
            console.error("Error loading user details:", error);
            
            const mainContainer = document.querySelector('.main-container');
            const errorDiv = document.createElement('div');
            errorDiv.className = 'error-message';
            errorDiv.innerHTML = `
                <h3>Error Loading User Details</h3>
                <p>${error.message || 'Failed to load user information.'}</p>
                <button id="retry-button" class="btn">Retry</button>
                <button id="back-to-logs" class="btn">Back to Logs</button>
            `;
            errorDiv.style.textAlign = 'center';
            errorDiv.style.padding = '40px';
            errorDiv.style.color = '#dc3545';
            
            mainContainer.innerHTML = '';
            mainContainer.appendChild(errorDiv);
            
            document.getElementById('retry-button').addEventListener('click', reloadUserData);
            document.getElementById('back-to-logs').addEventListener('click', () => {
                window.location.href = './logs.html';
            });
        }
    }
    
    // --- Initial Setup ---
    
    const monthSelect = document.getElementById('month-select');
    if (monthSelect) {
        monthSelect.style.display = 'none';
        
        monthSelect.value = currentMonthName;
    }
    
    // --- Initial data load ---
    console.log("Loading initial user data...");
    await reloadUserData();
    
    // --- 2. Setup Filter Event Listeners ---
    const statsNav = document.querySelector('.stats-nav');
    if (statsNav) {
        statsNav.addEventListener('click', (e) => {
            if (e.target.tagName !== 'A') return;
            e.preventDefault();
            
            statsNav.querySelectorAll('a').forEach(link => link.classList.remove('active'));
            e.target.classList.add('active');
            
            // Set current filter 
            const filterText = e.target.textContent.toLowerCase();
            if (filterText.includes('academic')) {
                currentFilter = 'academic_year';
            } else if (filterText.includes('yearly')) {
                currentFilter = 'yearly';
            } else if (filterText.includes('monthly')) {
                currentFilter = 'monthly';
            }
            
            if (monthSelect) {
                if (currentFilter === 'monthly') {
                    monthSelect.style.display = 'block';
                } else {
                    monthSelect.style.display = 'none';
                }
            }
            
            reloadUserData();
        });
    }
    
    // Month select filter
    if (monthSelect) {
        monthSelect.addEventListener('change', () => {
            const monthMap = {
                'january': 1,
                'february': 2,
                'march': 3,
                'april': 4,
                'may': 5,
                'june': 6,
                'july': 7,
                'august': 8,
                'september': 9,
                'october': 10,
                'november': 11,
                'december': 12
            };
            
            const selectedMonth = monthSelect.value;
            currentMonth = monthMap[selectedMonth] || currentMonthNumber;
            
            if (currentFilter === 'monthly') {
                reloadUserData();
            }
        });
    }
    
    // --- 3. Back Button Event ---
    const backButton = document.getElementById('back-button');
    if (backButton) {
        backButton.addEventListener('click', () => {
            history.back();
        });
    }

});