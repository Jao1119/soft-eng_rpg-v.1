document.addEventListener('DOMContentLoaded', async () => {
    // --- ELEMENT SELECTORS ---
    const logsNav = document.getElementById('logs-nav');

    // Laboratories
    const labsContent = document.getElementById('laboratories-content');
    const labList = document.getElementById('lab-list');
    const chartCtx = document.getElementById('lab-chart')?.getContext('2d');
    const chartTitle = document.getElementById('chart-title');
    const chartSubtitle = document.getElementById('chart-subtitle');
    const chartLegend = document.getElementById('chart-legend');
    const chartTotal = document.getElementById('chart-total');

    // Time filter controls for labs
    const timeFilter = document.getElementById('time-filter');
    const monthSelect = document.getElementById('month-select');
    const yearSelect = document.getElementById('year-select');

    if (monthSelect && !monthSelect.querySelector('option[value="all"]')) {
        const opt = document.createElement('option');
        opt.value = 'all';
        opt.textContent = 'All Months';
        monthSelect.insertBefore(opt, monthSelect.firstChild);
    }

    let myLabChart;

    // Users
    const usersContent = document.getElementById('users-content');
    const usersSidebarList = document.getElementById('users-sidebar-list');
    const userGrid = document.getElementById('user-grid');
    let allUsers = [];

    // Feedbacks
    const feedbacksContent = document.getElementById('feedbacks-content');
    const feedbacksLabList = document.getElementById('feedbacks-lab-list');
    const feedbacksTimeList = document.getElementById('feedbacks-time-list');
    const feedbacksMonthSelect = document.getElementById('feedbacks-month-select');
    const feedbackChartCtx = document.getElementById('feedbacks-chart')?.getContext('2d');
    const feedbackPercent = document.getElementById('feedback-percent');
    const feedbackAverage = document.getElementById('feedback-average');
    const commentsGrid = document.getElementById('comments-grid');

    let myFeedbackChart;
    let feedbacksTabInitialized = false;

    // --- HELPERS ---
    function getApiUrl(endpoint) {
        return `/soft-eng_rpg-v.1/app/api/${endpoint}`;
    }

    function getMonthName(monthNumber) {
        const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
        return months[monthNumber - 1] || 'Unknown';
    }

    // --- LABORATORIES TAB LOGIC ---
    if (chartCtx) {
        const colors = {
            open: 'rgba(252, 230, 138, 1)',
            fusion: 'rgba(13, 42, 79, 1)',
            photo: 'rgba(90, 106, 133, 1)',
            sound: 'rgba(60, 94, 145, 1)'
        };

        let currentLabFilter = 'all';

        // Load laboratory statistics from API
        async function loadLabStatistics(labId = 'all', timeFilter = 'all', month = null, year = null) {
            try {
                let apiUrl = getApiUrl(`getLaboratoryStats.php?lab_id=${labId}`);
                
                if (timeFilter === 'monthly') {
                    if (month && year) {
                        apiUrl += `&month=${month}&year=${year}`;
                    }
                } else if (timeFilter === 'all') {
                    apiUrl += '&all_time=true';
                }

                const response = await fetch(apiUrl);
                if (!response.ok) throw new Error(`HTTP status: ${response.status}`);
                const data = await response.json();
                if (data.error) return null;
                return data;
            } catch (error) {
                console.error("Error fetching lab statistics:", error);
                return null;
            }
        }

        function renderOverallChart(labData, timeFilterValue, month, year) {
            if (myLabChart) myLabChart.destroy();

            myLabChart = new Chart(chartCtx, {
                type: 'doughnut',
                data: {
                    labels: labData.labels,
                    datasets: [{
                        label: 'Approved Reservations',
                        data: labData.data,
                        backgroundColor: [colors.open, colors.fusion, colors.photo, colors.sound],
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
                            enabled: true,
                            callbacks: {
                                label: function(context) {
                                    return `${context.label}: ${context.raw} approved reservations`;
                                }
                            }
                        }
                    }
                }
            });

            chartTitle.textContent = 'All Approved Reservations by Laboratory';
            
            if (timeFilterValue === 'monthly') {
                if (month === 'all') {
                    chartSubtitle.textContent = `For the year ${year}`;
                } else {
                    chartSubtitle.textContent = `For the month of ${getMonthName(month)} ${year}`;
                }
            } else {
                chartSubtitle.textContent = 'For all reservations';
            }
            
            chartLegend.classList.remove('hidden');
            chartTotal.classList.remove('hidden');
            chartTotal.textContent = `Total: ${labData.total}`;
        }

        function renderSpecificLabChart(labData, labName, timeFilterValue, month, year) {
            if (myLabChart) myLabChart.destroy();

            let barColor = colors.open;
            if (labName === 'Fusion Lab') barColor = colors.fusion;
            if (labName === 'Photo Lab') barColor = colors.photo;
            if (labName === 'Sound Lab') barColor = colors.sound;

            myLabChart = new Chart(chartCtx, {
                type: 'bar',
                data: {
                    labels: labData.labels,
                    datasets: [{
                        label: 'Approved Reservations',
                        data: labData.data,
                        backgroundColor: barColor,
                        borderRadius: 6,
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    return `${context.label}: ${context.raw} approved reservations`;
                                }
                            }
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: { stepSize: 1 }
                        }
                    }
                }
            });

            if (timeFilterValue === 'monthly') {
                if (month === 'all') {
                    chartTitle.textContent = `Monthly Approved Reservations: ${labName}`;
                    chartSubtitle.textContent = `For the year ${year}`;
                } else {
                    chartTitle.textContent = `Yearly Approved Reservations: ${labName}`;
                    chartSubtitle.textContent = `For the month of ${getMonthName(month)} ${year}`;
                }
            } else {
                chartTitle.textContent = `Yearly Approved Reservations: ${labName}`;
                chartSubtitle.textContent = 'For all reservations';
            }
            
            chartLegend.classList.add('hidden');
            chartTotal.classList.add('hidden');
        }

        function renderSpecificLabChart(labData, labName, timeFilterValue, month, year) {
            if (myLabChart) myLabChart.destroy();

            let barColor = colors.open;
            if (labName === 'Fusion Lab') barColor = colors.fusion;
            if (labName === 'Photo Lab') barColor = colors.photo;
            if (labName === 'Sound Lab') barColor = colors.sound;

            myLabChart = new Chart(chartCtx, {
                type: 'bar',
                data: {
                    labels: labData.labels,
                    datasets: [{
                        label: 'Approved Reservations',
                        data: labData.data,
                        backgroundColor: barColor,
                        borderRadius: 6,
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: false },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    return `${context.label}: ${context.raw} approved reservations`;
                                }
                            }
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: { stepSize: 1 }
                        }
                    }
                }
            });

            chartTitle.textContent = `Yearly Approved Reservations: ${labName}`;
            chartSubtitle.textContent = (timeFilterValue === 'monthly') ? `For the month of ${getMonthName(month)} ${year}` : 'For all reservations';
            chartLegend.classList.add('hidden');
            chartTotal.classList.add('hidden');
        }

        // Reload chart with current filters
        async function reloadLabChart() {
            const timeFilterValue = timeFilter ? timeFilter.value : 'all';
            const monthValue = monthSelect ? monthSelect.value : 'all'; // Get the value as string
            const yearValue = yearSelect ? parseInt(yearSelect.value) : 2025;

            if (timeFilterValue === 'monthly') {
                if (monthSelect) monthSelect.style.display = 'inline-block';
                if (yearSelect) yearSelect.style.display = 'inline-block';
            } else {
                if (monthSelect) monthSelect.style.display = 'none';
                if (yearSelect) yearSelect.style.display = 'none';
            }

            if (currentLabFilter === 'all') {
                const labData = await loadLabStatistics('all', timeFilterValue, monthValue, yearValue);
                if (labData && labData.labels && labData.data) {
                    renderOverallChart(labData, timeFilterValue, monthValue, yearValue);
                } else {
                    const fallbackData = { labels: ['Open/BYOD','Fusion Lab','Photo Lab','Sound Lab'], data: [0,0,0,0], total: 0 };
                    renderOverallChart(fallbackData, timeFilterValue, monthValue, yearValue);
                }
            } else {
                const labData = await loadLabStatistics(currentLabFilter, timeFilterValue, monthValue, yearValue);
                if (labData) {
                    const labNames = { 'open-lab': 'Open/BYOD', 'fusion-lab': 'Fusion Lab', 'photo-lab': 'Photo Lab', 'sound-lab': 'Sound Lab' };
                    renderSpecificLabChart(labData, labNames[currentLabFilter] || labData.lab_name, timeFilterValue, monthValue, yearValue);
                } else {
                    const fallbackData = { labels: ['Week 1','Week 2','Week 3','Week 4'], data: [0,0,0,0], lab_name: 'Open/BYOD' };
                    renderSpecificLabChart(fallbackData, 'Open/BYOD', timeFilterValue, monthValue, yearValue);
                }
            }
        }

        // Initial load
        await reloadLabChart();

        if (labList) {
            labList.addEventListener('click', async (e) => {
                if (e.target.tagName !== 'A') return;
                e.preventDefault();
                labList.querySelectorAll('a').forEach(link => link.classList.remove('active'));
                e.target.classList.add('active');
                currentLabFilter = e.target.dataset.lab;
                await reloadLabChart();
            });
        }

        if (timeFilter) timeFilter.addEventListener('change', reloadLabChart);
        if (monthSelect) monthSelect.addEventListener('change', reloadLabChart);
        if (yearSelect) yearSelect.addEventListener('change', reloadLabChart);
    }

    // --- USERS TAB LOGIC ---
    function renderUsers(filter = 'all') {
        if (!userGrid) return;
        userGrid.innerHTML = '<div class="loading">Loading users...</div>';

        const filteredUsers = allUsers.filter(user => {
            if (filter === 'all') return true;
            if (filter === 'admin') {
                return user.role.toLowerCase() === 'admin' || user.role.toLowerCase() === 'supervisor';
            }
            return user.role.toLowerCase() === filter;
        });

        if (filteredUsers.length === 0) {
            userGrid.innerHTML = '<p>No users found for this filter.</p>';
            return;
        }

        userGrid.innerHTML = '';
        filteredUsers.forEach(user => {
            const cardLink = document.createElement('a');
            cardLink.href = `./supervisor/user-details.html?id=${user.id}`;
            cardLink.className = 'user-card-link';
            cardLink.style.textDecoration = 'none';
            cardLink.style.display = 'block';
            cardLink.style.color = 'inherit';

            cardLink.addEventListener('click', (e) => { e.stopPropagation(); });

            cardLink.innerHTML = `
                <div class="user-card">
                    <div class="user-avatar"><i class="fas fa-user"></i></div>
                    <div class="user-details">
                        <span class="user-name">${user.id}</span>
                        <span class="user-email">${user.email}</span>
                        <span class="user-role">${user.role}</span>
                        <span class="user-description">Click to view details</span>
                    </div>
                </div>
            `;
            userGrid.appendChild(cardLink);
        });
    }

    async function loadUsers() {
        try {
            const apiUrl = getApiUrl('getUsers.php');
            const response = await fetch(apiUrl);
            if (!response.ok) throw new Error(`HTTP status: ${response.status}`);
            const text = await response.text();
            allUsers = JSON.parse(text);
            renderUsers('all');
        } catch (error) {
            console.error("Error loading users:", error);
            if (userGrid) userGrid.innerHTML = '<p>Error loading users. Please check console.</p>';
        }
    }

    if (usersSidebarList) {
        usersSidebarList.addEventListener('click', (e) => {
            if (e.target.tagName !== 'A') return;
            e.preventDefault();
            usersSidebarList.querySelectorAll('a').forEach(link => link.classList.remove('active'));
            e.target.classList.add('active');
            const filter = e.target.dataset.filter;
            renderUsers(filter);
        });

        usersSidebarList.innerHTML = `
            <li><a href="#" class="active" data-filter="all">All Users</a></li>
            <li><a href="#" data-filter="student">Student</a></li>
            <li><a href="#" data-filter="faculty">Faculty</a></li>
            <li><a href="#" data-filter="admin">Admin</a></li>
        `;
    }

    // --- FEEDBACKS TAB LOGIC ---
    // Helpers for academic/year data fetching and formatting
    function getCurrentAcademicYear() {
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth() + 1;
        return (currentMonth >= 8) ? `${currentYear}-${currentYear + 1}` : `${currentYear - 1}-${currentYear}`;
    }

    async function getAvailableYears() {
        try {
            const apiUrl = '/soft-eng_rpg-v.1/app/api/getFeedbackYears.php';
            const response = await fetch(apiUrl);
            if (response.ok) {
                const data = await response.json();
                if (data.status === 'success') return data.years.sort((a,b) => b - a);
            }
            const currentYear = new Date().getFullYear();
            const years = [];
            for (let year = 2022; year <= currentYear; year++) years.push(year);
            return years.sort((a,b) => b - a);
        } catch (error) {
            console.error("Error fetching years:", error);
            const currentYear = new Date().getFullYear();
            return [currentYear, currentYear - 1, currentYear - 2];
        }
    }

    async function getAvailableAcademicYears() {
        try {
            const apiUrl = '/soft-eng_rpg-v.1/app/api/getAcademicYears.php';
            const response = await fetch(apiUrl);
            if (response.ok) {
                const data = await response.json();
                if (data.status === 'success') return data.academic_years.sort((a,b) => b.localeCompare(a));
            }
            const currentYear = new Date().getFullYear();
            const academicYears = [];
            for (let year = 2022; year <= currentYear; year++) academicYears.push(`${year}-${year + 1}`);
            return academicYears.sort((a,b) => b.localeCompare(a));
        } catch (error) {
            console.error("Error fetching academic years:", error);
            return [getCurrentAcademicYear()];
        }
    }

    // Render feedback distribution bar chart
    function renderFeedbackChart(ratings) {
        if (!feedbackChartCtx) {
            console.error("Feedback chart context not found!");
            return;
        }

        if (myFeedbackChart) myFeedbackChart.destroy();

        myFeedbackChart = new Chart(feedbackChartCtx, {
            type: 'bar',
            data: {
                labels: ['1 Star','2 Stars','3 Stars','4 Stars','5 Stars'],
                datasets: [{
                    label: 'Ratings Distribution',
                    data: ratings,
                    backgroundColor: '#FCE68A',
                    borderColor: '#FBC02D',
                    borderWidth: 1,
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.label}: ${context.raw} feedback${context.raw === 1 ? '' : 's'}`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { display: false },
                        ticks: {
                            stepSize: 1,
                            callback: function(value) { return Number.isInteger(value) ? value : ''; }
                        }
                    },
                    x: { grid: { display: false } }
                }
            }
        });
    }

    // Update summary and "view all" navigation
    function renderFeedbackSummary(percent, average, month, lab, academicYear, timeFilter, year) {
        if (feedbackPercent) feedbackPercent.textContent = `${percent.toFixed(1)}%`;

        let ratingText = `${average.toFixed(1)} Star Rating`;
        if (timeFilter === 'overall') {
            ratingText = `${average.toFixed(1)} Star Rating (Overall)`;
        } else if (timeFilter === 'yearly') {
            ratingText = (academicYear === 'all') ? `${average.toFixed(1)} Star Rating (All Academic Years)` : `${average.toFixed(1)} Star Rating (Academic Year ${academicYear})`;
        } else if (timeFilter === 'monthly') {
            const monthNames = { 'january':'January','february':'February','march':'March','april':'April','may':'May','june':'June','july':'July','august':'August','september':'September','october':'October','november':'November','december':'December' };
            ratingText = (year === 'all') ? `${average.toFixed(1)} Star Rating (${monthNames[month]} - All Years)` : `${average.toFixed(1)} Star Rating (${monthNames[month]} ${year})`;
        }

        if (feedbackAverage) feedbackAverage.textContent = ratingText;

        const summaryLink = document.querySelector('.summary-link');
        if (summaryLink) {
            summaryLink.onclick = (e) => {
                e.preventDefault();
                let url = `/soft-eng_rpg-v.1/pages/supervisor/comments.html?lab=${lab}&time=${timeFilter}`; // Added ../
                if (timeFilter === 'monthly') {
                    url += `&month=${month}`;
                    if (year && year !== 'all') url += `&year=${year}`;
                } else if (timeFilter === 'yearly') {
                    url += `&academic_year=${academicYear}`;
                }
                window.location.href = url;
            };
        }
    }

    // Render comment preview cards (up to 5) and "View All" link when applicable
    function renderFeedbackComments(comments, month, lab, academicYear, timeFilter, year) {
        if (!commentsGrid) {
            console.error("commentsGrid element not found");
            return;
        }

        commentsGrid.innerHTML = '';
        if (!comments || comments.length === 0) {
            commentsGrid.innerHTML = '<p class="no-comments">No comments available for this selection.</p>';
            return;
        }

        const previewComments = comments.slice(0, 5);
        previewComments.forEach(comment => {
            const starHtml = Array.from({ length: 5 }, (_, i) => `<i class="fas fa-star ${i < comment.rating ? 'text-warning' : 'text-muted'}"></i>`).join('');
            
            const cardLink = document.createElement('a');
            cardLink.className = 'comment-link';
            let href = `/soft-eng_rpg-v.1/pages/supervisor/comments.html?lab=${lab}&time=${timeFilter}`; // Added ../
            if (timeFilter === 'monthly') {
                href += `&month=${month}`;
                if (year && year !== 'all') href += `&year=${year}`;
            } else if (timeFilter === 'yearly') {
                href += `&academic_year=${academicYear}`;
            }
            cardLink.href = href;
            cardLink.innerHTML = `
                <div class="comment-card">
                    <div class="stars">${starHtml}</div>
                    <div class="comment-title">${comment.title || 'Feedback'}</div>
                    <div class="comment-text">${comment.text || 'No comment text provided.'}</div>
                    <div class="comment-user">
                        <div class="comment-avatar"><i class="fas fa-user"></i></div>
                        ${comment.user || 'Anonymous'}
                    </div>
                </div>
            `;
            commentsGrid.appendChild(cardLink);
        });

        if (comments.length > 5) {
            const viewAllLink = document.createElement('div');
            viewAllLink.className = 'view-all-comments';
            let url = `/soft-eng_rpg-v.1/pages/supervisor/comments.html?lab=${lab}&time=${timeFilter}`;
            if (timeFilter === 'monthly') {
                url += `&month=${month}`;
                if (year && year !== 'all') url += `&year=${year}`;
            } else if (timeFilter === 'yearly') {
                url += `&academic_year=${academicYear}`;
            }
            viewAllLink.innerHTML = `<a href="${url}" class="btn btn-sm btn-outline-primary">View All ${comments.length} Comments →</a>`;
            commentsGrid.appendChild(viewAllLink);
        }
    }

    function displayEmptyFeedbackState() {
        renderFeedbackChart([0,0,0,0,0]);
        if (feedbackPercent) feedbackPercent.textContent = '0%';
        if (feedbackAverage) feedbackAverage.textContent = '0 Star Rating';
        if (commentsGrid) commentsGrid.innerHTML = '<p class="no-comments">No feedback data available for this selection.</p>';
    }

    // Combine data from all labs
    function processAllLabsData(apiData, timeFilter, month, year, academicYear) {
        if (!apiData || typeof apiData !== 'object') {
            return { ratings: [0,0,0,0,0], average: 0, percent: 0, comments: [] };
        }

        const combinedData = { ratings: [0,0,0,0,0], totalRatings: 0, sumRatings: 0, comments: [], average: 0, percent: 0 };
        Object.keys(apiData).forEach(labKey => {
            const labData = apiData[labKey];
            let sourceData;
            if (timeFilter === 'monthly') {
                if (month) sourceData = labData.monthly && labData.monthly[month];
            } else {
                sourceData = labData.overall;
            }
            if (!sourceData) return;
            const ratings = sourceData.ratings || [0,0,0,0,0];
            ratings.forEach((count, index) => {
                combinedData.ratings[index] += count;
                combinedData.totalRatings += count;
                combinedData.sumRatings += count * (index + 1);
            });
            if (sourceData.comments && Array.isArray(sourceData.comments)) combinedData.comments = combinedData.comments.concat(sourceData.comments);
        });

        if (combinedData.totalRatings > 0) {
            combinedData.average = combinedData.sumRatings / combinedData.totalRatings;
            combinedData.percent = (combinedData.average / 5) * 100;
        }

        return combinedData;
    }

    // Process data for a single lab
    function processSingleLabData(apiData, timeFilter, month, year, academicYear) {
        if (!apiData || typeof apiData !== 'object') {
            return { ratings: [0,0,0,0,0], average: 0, percent: 0, comments: [] };
        }

        let sourceData;
        if (timeFilter === 'monthly') {
            if (month) sourceData = apiData.monthly && apiData.monthly[month];
        } else {
            sourceData = apiData.overall;
        }

        if (!sourceData) return { ratings: [0,0,0,0,0], average: 0, percent: 0, comments: [] };

        const ratings = sourceData.ratings || [0,0,0,0,0];
        const totalRatings = ratings.reduce((sum, c) => sum + c, 0);
        const sumRatings = ratings.reduce((sum, count, idx) => sum + count * (idx + 1), 0);
        const average = totalRatings > 0 ? sumRatings / totalRatings : 0;
        const percent = (average / 5) * 100;

        return { ratings, average, percent, comments: sourceData.comments || [] };
    }

    // Fetch feedback data from API with filters
    async function fetchFeedbackData(lab, timeFilter, month, year, academicYear) {
        try {
            let apiUrl = `/soft-eng_rpg-v.1/app/api/getFeedbackData.php?lab=${lab}`;
            if (timeFilter === 'yearly') {
                if (academicYear && academicYear !== 'all') apiUrl += `&academic_year=${academicYear}`;
            } else if (timeFilter === 'monthly') {
                if (month && month !== 'all') apiUrl += `&month=${month}`;
                if (year && year !== 'all') apiUrl += `&year=${year}`;
            }

            const response = await fetch(apiUrl);
            if (!response.ok) throw new Error(`HTTP status: ${response.status}`);
            const responseText = await response.text();
            try {
                const result = JSON.parse(responseText);
                if (result.status !== 'success') throw new Error(result.message || 'Failed to fetch feedback data');
                return result;
            } catch (parseError) {
                console.error("Failed to parse feedback JSON:", parseError);
                console.error("Raw response was:", responseText);
                throw parseError;
            }
        } catch (error) {
            console.error("Error fetching feedback data:", error);
            return null;
        }
    }

    // Show/hide filter groups based on selected time filter
    function updateFiltersVisibility(timeFilter) {
        const yearlyFilterGroup = document.getElementById('yearly-filter-group');
        const monthlyFilterGroup = document.getElementById('monthly-filter-group');
        if (yearlyFilterGroup) yearlyFilterGroup.classList.add('hidden');
        if (monthlyFilterGroup) monthlyFilterGroup.classList.add('hidden');
        if (timeFilter === 'yearly' && yearlyFilterGroup) yearlyFilterGroup.classList.remove('hidden');
        if (timeFilter === 'monthly' && monthlyFilterGroup) monthlyFilterGroup.classList.remove('hidden');
    }

    // Main update for feedbacks view
    async function updateFeedbacksView() {
        if (!feedbacksContent || !feedbackChartCtx || !feedbacksLabList || !feedbacksTimeList) {
            console.error("Required feedback elements missing");
            return;
        }

        try {
            const activeLab = feedbacksLabList.querySelector('.active')?.dataset.lab || 'all';
            const activeTime = feedbacksTimeList.querySelector('.active')?.dataset.time || 'overall';
            const academicYearSelect = document.getElementById('feedbacks-academic-year-select');
            const monthSelect = document.getElementById('feedbacks-month-select');
            const yearSelect = document.getElementById('feedbacks-year-select');

            let activeMonth = null, activeYear = null, activeAcademicYear = null;
            if (activeTime === 'monthly') {
                activeMonth = monthSelect?.value || 'december';
                activeYear = yearSelect?.value || 'all';
            } else if (activeTime === 'yearly') {
                activeAcademicYear = academicYearSelect?.value || 'all';
            }

            updateFiltersVisibility(activeTime);

            const apiResult = await fetchFeedbackData(activeLab, activeTime, activeMonth, activeYear, activeAcademicYear);
            let processedData = null;

            if (apiResult && apiResult.data) {
                processedData = (activeLab === 'all') ?
                    processAllLabsData(apiResult.data, activeTime, activeMonth, activeYear, activeAcademicYear) :
                    processSingleLabData(apiResult.data, activeTime, activeMonth, activeYear, activeAcademicYear);
            }

            if (!processedData) {
                processedData = { ratings: [0,0,0,0,0], average: 0, percent: 0, comments: [] };
            }

            renderFeedbackChart(processedData.ratings);
            renderFeedbackSummary(processedData.percent, processedData.average, activeMonth, activeLab, activeAcademicYear, activeTime, activeYear);
            renderFeedbackComments(processedData.comments, activeMonth, activeLab, activeAcademicYear, activeTime, activeYear);

        } catch (error) {
            console.error("Error in updateFeedbacksView:", error);
            const emptyData = { ratings: [0,0,0,0,0], average: 0, percent: 0, comments: [] };
            const activeLab = feedbacksLabList.querySelector('.active')?.dataset.lab || 'all';
            const activeTime = feedbacksTimeList.querySelector('.active')?.dataset.time || 'overall';
            const monthSelect = document.getElementById('feedbacks-month-select');
            const yearSelect = document.getElementById('feedbacks-year-select');
            const academicYearSelect = document.getElementById('feedbacks-academic-year-select');
            const activeMonth = monthSelect?.value || 'december';
            const activeYear = yearSelect?.value || 'all';
            const activeAcademicYear = academicYearSelect?.value || 'all';
            renderFeedbackChart(emptyData.ratings);
            renderFeedbackSummary(emptyData.percent, emptyData.average, activeMonth, activeLab, activeAcademicYear, activeTime, activeYear);
            renderFeedbackComments(emptyData.comments, activeMonth, activeLab, activeAcademicYear, activeTime, activeYear);
        }
    }

    // Initialize feedbacks tab (populate filters and attach listeners)
    async function initFeedbacksTab() {
        if (!feedbacksLabList || !feedbacksTimeList || !commentsGrid) {
            console.error("Missing required elements for feedbacks tab");
            return;
        }

        feedbacksLabList.innerHTML = `
            <li><a href="#" class="active" data-lab="all">All Labs</a></li>
            <li><a href="#" data-lab="open-lab">Open/BYOD</a></li>
            <li><a href="#" data-lab="fusion-lab">Fusion Lab</a></li>
            <li><a href="#" data-lab="photo-lab">Photo Lab</a></li>
            <li><a href="#" data-lab="sound-lab">Sound Lab</a></li>
        `;

        feedbacksTimeList.innerHTML = `
            <li><a href="#" class="active" data-time="overall">Overall</a></li>
            <li><a href="#" data-time="yearly">Yearly</a></li>
            <li><a href="#" data-time="monthly">Monthly</a></li>
        `;

        const academicYearSelect = document.getElementById('feedbacks-academic-year-select');
        if (academicYearSelect) {
            academicYearSelect.innerHTML = '<option value="all">All Academic Years</option>';
            const academicYears = await getAvailableAcademicYears();
            const currentAcademicYear = getCurrentAcademicYear();
            academicYears.forEach(ay => {
                const option = document.createElement('option');
                option.value = ay;
                option.textContent = ay;
                if (ay === currentAcademicYear) option.selected = true;
                academicYearSelect.appendChild(option);
            });
        }

        const yearSelectElem = document.getElementById('feedbacks-year-select');
        if (yearSelectElem) {
            yearSelectElem.innerHTML = '<option value="all">All Years</option>';
            const years = await getAvailableYears();
            years.forEach(y => {
                const option = document.createElement('option');
                option.value = y;
                option.textContent = y;
                yearSelectElem.appendChild(option);
            });
        }

        feedbacksLabList.addEventListener('click', (e) => {
            const link = e.target.closest('a');
            if (!link) return;
            e.preventDefault(); e.stopPropagation();
            feedbacksLabList.querySelectorAll('a').forEach(a => a.classList.remove('active'));
            link.classList.add('active');
            updateFeedbacksView();
        });

        feedbacksTimeList.addEventListener('click', (e) => {
            const link = e.target.closest('a');
            if (!link) return;
            e.preventDefault(); e.stopPropagation();
            feedbacksTimeList.querySelectorAll('a').forEach(a => a.classList.remove('active'));
            link.classList.add('active');
            updateFeedbacksView();
        });

        const academicYearSelectElem = document.getElementById('feedbacks-academic-year-select');
        if (academicYearSelectElem) academicYearSelectElem.addEventListener('change', updateFeedbacksView);

        const monthSelectElem = document.getElementById('feedbacks-month-select');
        if (monthSelectElem) monthSelectElem.addEventListener('change', updateFeedbacksView);

        if (yearSelectElem) yearSelectElem.addEventListener('change', updateFeedbacksView);

        feedbacksTabInitialized = true;
        await updateFeedbacksView();
    }

    // --- MAIN TAB NAVIGATION LOGIC ---
    if (logsNav) {
        logsNav.addEventListener('click', (e) => {
            if (e.target.tagName !== 'A') return;
            e.preventDefault(); e.stopPropagation();

            const tab = e.target.dataset.tab;
            logsNav.querySelectorAll('a').forEach(link => link.classList.remove('active'));
            e.target.classList.add('active');

            if (labsContent) labsContent.classList.add('hidden');
            if (usersContent) usersContent.classList.add('hidden');
            if (feedbacksContent) feedbacksContent.classList.add('hidden');

            if (tab === 'users') {
                if (usersContent) usersContent.classList.remove('hidden');
            } else if (tab === 'laboratories') {
                if (labsContent) labsContent.classList.remove('hidden');
            } else if (tab === 'feedbacks') {
                if (feedbacksContent) {
                    feedbacksContent.classList.remove('hidden');
                    if (!feedbacksTabInitialized) initFeedbacksTab();
                    else updateFeedbacksView();
                }
            }
        });
    }

    // --- Initial Load ---
    await loadUsers();
});