document.addEventListener('DOMContentLoaded', () => {
    // --- Get Elements ---
    const monthSelect = document.getElementById('month-select');
    const labSelect = document.getElementById('lab-select');
    const commentsGrid = document.getElementById('comments-grid');
    const backButton = document.getElementById('back-button');

    // --- Helper Functions ---
    function getApiUrl(endpoint) {
        return `/soft-eng_rpg-v.1/app/api/${endpoint}`;
    }

    // --- Parse URL Parameters from logs.html ---
    const params = new URLSearchParams(window.location.search);
    const paramLab = params.get('lab') || 'all';
    const paramTime = params.get('time') || 'overall';
    const paramMonth = params.get('month') || 'december';
    const paramYear = params.get('year') || 'all';
    const paramAcademicYear = params.get('academic_year') || 'all';

    console.log('URL Parameters:', {
        lab: paramLab,
        time: paramTime,
        month: paramMonth,
        year: paramYear,
        academic_year: paramAcademicYear
    });

    // --- Update Header with Filters ---
    function updateFilterHeader() {
        const header = document.querySelector('.comments-header');
        
        // Create header HTML based on time filter
        let headerHTML = '';
        
        if (paramTime === 'monthly') {
            // For monthly view, show month and year filters
            headerHTML = `
                <div class="filter-group">
                    <label>Month:</label>
                    <select id="month-select">
                        <option value="january" ${paramMonth === 'january' ? 'selected' : ''}>January</option>
                        <option value="february" ${paramMonth === 'february' ? 'selected' : ''}>February</option>
                        <option value="march" ${paramMonth === 'march' ? 'selected' : ''}>March</option>
                        <option value="april" ${paramMonth === 'april' ? 'selected' : ''}>April</option>
                        <option value="may" ${paramMonth === 'may' ? 'selected' : ''}>May</option>
                        <option value="june" ${paramMonth === 'june' ? 'selected' : ''}>June</option>
                        <option value="july" ${paramMonth === 'july' ? 'selected' : ''}>July</option>
                        <option value="august" ${paramMonth === 'august' ? 'selected' : ''}>August</option>
                        <option value="september" ${paramMonth === 'september' ? 'selected' : ''}>September</option>
                        <option value="october" ${paramMonth === 'october' ? 'selected' : ''}>October</option>
                        <option value="november" ${paramMonth === 'november' ? 'selected' : ''}>November</option>
                        <option value="december" ${paramMonth === 'december' ? 'selected' : ''}>December</option>
                    </select>
                </div>
                
                <div class="filter-group">
                    <label>Year:</label>
                    <select id="year-select">
                        <option value="all" ${paramYear === 'all' ? 'selected' : ''}>All Years</option>
                        <option value="2022" ${paramYear === '2022' ? 'selected' : ''}>2022</option>
                        <option value="2023" ${paramYear === '2023' ? 'selected' : ''}>2023</option>
                        <option value="2024" ${paramYear === '2024' ? 'selected' : ''}>2024</option>
                        <option value="2025" ${paramYear === '2025' ? 'selected' : ''}>2025</option>
                    </select>
                </div>
            `;
        } else if (paramTime === 'yearly') {
            // For yearly view, show academic year filter
            headerHTML = `
                <div class="filter-group">
                    <label>Academic Year:</label>
                    <select id="academic-year-select">
                        <option value="all" ${paramAcademicYear === 'all' ? 'selected' : ''}>All Academic Years</option>
                        <option value="2022-2023" ${paramAcademicYear === '2022-2023' ? 'selected' : ''}>2022-2023</option>
                        <option value="2023-2024" ${paramAcademicYear === '2023-2024' ? 'selected' : ''}>2023-2024</option>
                        <option value="2024-2025" ${paramAcademicYear === '2024-2025' ? 'selected' : ''}>2024-2025</option>
                        <option value="2025-2026" ${paramAcademicYear === '2025-2026' ? 'selected' : ''}>2025-2026</option>
                    </select>
                </div>
            `;
        }
        
        // Always show lab filter
        headerHTML += `
            <div class="filter-group">
                <label>Laboratory:</label>
                <select id="lab-select">
                    <option value="all" ${paramLab === 'all' ? 'selected' : ''}>All Laboratories</option>
                    <option value="open-lab" ${paramLab === 'open-lab' ? 'selected' : ''}>Open Lab/BYOD</option>
                    <option value="fusion-lab" ${paramLab === 'fusion-lab' ? 'selected' : ''}>Fusion Lab</option>
                    <option value="photo-lab" ${paramLab === 'photo-lab' ? 'selected' : ''}>Photo Lab</option>
                    <option value="sound-lab" ${paramLab === 'sound-lab' ? 'selected' : ''}>Sound Lab</option>
                </select>
            </div>
        `;
        
        header.innerHTML = headerHTML;
    }

    // --- Fetch and Render Comments from API ---
    async function fetchAndRenderComments() {
        // Show loading state
        commentsGrid.innerHTML = '<div class="loading">Loading comments...</div>';

        try {
            // Get current filter values from the page
            const currentLab = document.getElementById('lab-select')?.value || paramLab;
            let apiUrl = getApiUrl(`getFeedbackData.php?lab=${currentLab}`);
            
            // Add time filter parameters based on the time filter from logs
            if (paramTime === 'monthly') {
                const currentMonth = document.getElementById('month-select')?.value || paramMonth;
                const currentYear = document.getElementById('year-select')?.value || paramYear;
                
                apiUrl += `&month=${currentMonth}`;
                if (currentYear && currentYear !== 'all') {
                    apiUrl += `&year=${currentYear}`;
                }
                console.log('Fetching monthly comments:', apiUrl);
                
            } else if (paramTime === 'yearly') {
                const currentAcademicYear = document.getElementById('academic-year-select')?.value || paramAcademicYear;
                if (currentAcademicYear && currentAcademicYear !== 'all') {
                    apiUrl += `&academic_year=${currentAcademicYear}`;
                }
                console.log('Fetching yearly comments:', apiUrl);
                
            } else if (paramTime === 'overall') {
                // For overall, just use the lab filter
                console.log('Fetching overall comments:', apiUrl);
            }

            // Fetch data from API
            const response = await fetch(apiUrl);
            if (!response.ok) throw new Error(`HTTP status: ${response.status}`);
            
            const result = await response.json();
            
            if (result.status !== 'success') {
                throw new Error(result.message || 'Failed to fetch comments');
            }

            console.log('API Response:', result);

            // Extract comments based on lab selection and time filter
            let comments = [];
            
            if (currentLab === 'all') {
                // Combine comments from all labs
                Object.values(result.data).forEach(labData => {
                    if (paramTime === 'monthly') {
                        const currentMonth = document.getElementById('month-select')?.value || paramMonth;
                        if (labData.monthly && labData.monthly[currentMonth] && labData.monthly[currentMonth].comments) {
                            comments = comments.concat(labData.monthly[currentMonth].comments);
                        }
                    } else if (paramTime === 'yearly') {
                        if (labData.overall && labData.overall.comments) {
                            comments = comments.concat(labData.overall.comments);
                        }
                    } else {
                        // overall
                        if (labData.overall && labData.overall.comments) {
                            comments = comments.concat(labData.overall.comments);
                        }
                    }
                });
            } else {
                // Get comments for specific lab
                const labData = result.data;
                if (paramTime === 'monthly') {
                    const currentMonth = document.getElementById('month-select')?.value || paramMonth;
                    if (labData.monthly && labData.monthly[currentMonth] && labData.monthly[currentMonth].comments) {
                        comments = labData.monthly[currentMonth].comments;
                    }
                } else if (paramTime === 'yearly') {
                    if (labData.overall && labData.overall.comments) {
                        comments = labData.overall.comments;
                    }
                } else {
                    // overall
                    if (labData.overall && labData.overall.comments) {
                        comments = labData.overall.comments;
                    }
                }
            }

            console.log('Extracted comments:', comments);
            // Render comments
            renderComments(comments);

        } catch (error) {
            console.error("Error fetching comments:", error);
            commentsGrid.innerHTML = `
                <div class="error-message">
                    <p>Failed to load comments. Please try again.</p>
                    <p><small>Error: ${error.message}</small></p>
                </div>
            `;
        }
    }

    // --- Render Comment Cards ---
    function renderComments(comments) {
        // Clear existing grid
        commentsGrid.innerHTML = '';

        if (!comments || comments.length === 0) {
            commentsGrid.innerHTML = '<p class="no-comments">No comments found for this selection.</p>';
            return;
        }

        // Sort comments by date (newest first)
        comments.sort((a, b) => new Date(b.date) - new Date(a.date));

        // Create and append cards
        comments.forEach(comment => {
            const card = document.createElement('div');
            card.className = 'comment-card-full';
            
            // Generate star rating
            const stars = Array(5).fill(0).map((_, i) => 
                `<i class="fas fa-star ${i < comment.rating ? 'text-warning' : 'text-muted'}"></i>`
            ).join('');
            
            // Format date
            const date = comment.date ? new Date(comment.date).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            }) : '';
            
            card.innerHTML = `
                <div class="comment-rating">${stars}</div>
                <div class="comment-icon">
                    <i class="fas fa-comment"></i>
                </div>
                <div class="comment-title">${comment.title || 'Feedback'}</div>
                <div class="comment-text">${comment.text || 'No comment text provided.'}</div>
                <div class="comment-meta">
                    <span class="comment-user">${comment.user || 'Anonymous'}</span>
                    <span class="comment-date">${date}</span>
                </div>
            `;
            commentsGrid.appendChild(card);
        });

        // Add comment count
        const countElement = document.createElement('div');
        countElement.className = 'comment-count';
        countElement.innerHTML = `<p>Showing ${comments.length} comment${comments.length !== 1 ? 's' : ''} 
        (Filter: ${paramTime === 'monthly' ? paramMonth + (paramYear !== 'all' ? ' ' + paramYear : '') : 
                  paramTime === 'yearly' ? paramAcademicYear + ' Academic Year' : 
                  'Overall'} - ${paramLab === 'all' ? 'All Labs' : paramLab})</p>`;
        commentsGrid.appendChild(countElement);
    }

    // --- Update View ---
    async function updateView() {
        await fetchAndRenderComments();
    }

    // --- Setup Event Listeners ---
    function setupEventListeners() {
        // Month filter change
        const monthElem = document.getElementById('month-select');
        if (monthElem) {
            monthElem.addEventListener('change', updateView);
        }
        
        // Lab filter change
        const labElem = document.getElementById('lab-select');
        if (labElem) {
            labElem.addEventListener('change', updateView);
        }
        
        // Year filter change (if exists)
        const yearElem = document.getElementById('year-select');
        if (yearElem) {
            yearElem.addEventListener('change', updateView);
        }
        
        // Academic year filter change (if exists)
        const academicYearElem = document.getElementById('academic-year-select');
        if (academicYearElem) {
            academicYearElem.addEventListener('change', updateView);
        }
        
        // Back button
        backButton.addEventListener('click', () => {
            history.back(); // Go to the previous page (logs.html)
        });
    }

    // --- Initialize Page ---
    function initialize() {
        console.log('Initializing comments page with time filter:', paramTime);
        // Update filter header based on time filter
        updateFilterHeader();
        
        // Setup event listeners
        setupEventListeners();
        
        // Fetch and render initial data
        updateView();
    }

    // Start initialization
    initialize();
});