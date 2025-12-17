// Get lab ID from URL parameter
const urlParams = new URLSearchParams(window.location.search);
const labId = urlParams.get('lab') || urlParams.get('lab_id');

// Load lab details on page load
document.addEventListener('DOMContentLoaded', function() {
  if (labId) {
    loadLabDetails(labId);
  }
});

// Load lab details from database
function loadLabDetails(labId) {
  fetch(`../api/get_labs.php?lab_id=${labId}`)
    .then(response => response.json())
    .then(data => {
      if (data.success && data.laboratory) {
        const lab = data.laboratory;
        
        // Update page content
        document.querySelector('.lab-title').textContent = lab.lab_name;
        document.querySelector('.lab-room').textContent = lab.room_number;
        document.querySelector('.lab-description').textContent = lab.description;
        
        // Update image if available
        if (lab.image_url) {
          document.getElementById('mainImage').src = lab.image_url;
        }
        
        // Update page title
        document.title = `${lab.lab_name} - Lab Hive`;
      } else {
        console.error('Lab not found');
        alert('Laboratory not found');
      }
    })
    .catch(error => {
      console.error('Error loading lab details:', error);
    });
}

// Modal functions
function openAvailabilityModal() {
  document.getElementById('availabilityModal').classList.add('active');
  
  // Load current month calendar
  loadCalendar();
}

function closeAvailabilityModal() {
  document.getElementById('availabilityModal').classList.remove('active');
}

// Close modal when clicking outside
window.onclick = function(event) {
  const modal = document.getElementById('availabilityModal');
  if (event.target === modal) {
    closeAvailabilityModal();
  }
}

// Calendar variables
let currentDate = new Date();
let selectedDateValue = null;

// Load calendar for current month
function loadCalendar() {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  
  // Update month display
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                      'July', 'August', 'September', 'October', 'November', 'December'];
  document.getElementById('currentMonth').textContent = `${monthNames[month]} ${year}`;
  
  // Get first day of month and number of days
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  
  // Clear existing calendar days (except headers)
  const calendarGrid = document.querySelector('.calendar-grid');
  const headers = calendarGrid.querySelectorAll('.calendar-day.header');
  calendarGrid.innerHTML = '';
  headers.forEach(header => calendarGrid.appendChild(header));
  
  // Add empty cells for days before month starts
  for (let i = 0; i < firstDay; i++) {
    const emptyDay = document.createElement('div');
    emptyDay.className = 'calendar-day unavailable';
    calendarGrid.appendChild(emptyDay);
  }
  
  // Add days of the month
  const today = new Date();
  for (let day = 1; day <= daysInMonth; day++) {
    const dayElement = document.createElement('div');
    const currentDayDate = new Date(year, month, day);
    
    // Check if date is in the past
    if (currentDayDate < today.setHours(0, 0, 0, 0)) {
      dayElement.className = 'calendar-day unavailable';
    } else {
      dayElement.className = 'calendar-day available';
      dayElement.onclick = function() {
        const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        selectDate(this, dateString);
      };
    }
    
    dayElement.textContent = day;
    calendarGrid.appendChild(dayElement);
  }
}

// Calendar navigation
function previousMonth() {
  currentDate.setMonth(currentDate.getMonth() - 1);
  loadCalendar();
}

function nextMonth() {
  currentDate.setMonth(currentDate.getMonth() + 1);
  loadCalendar();
}

// Date selection
function selectDate(element, dateString) {
  if (element.classList.contains('unavailable')) return;
  
  // Remove previous selection
  document.querySelectorAll('.calendar-day.selected').forEach(day => {
    day.classList.remove('selected');
  });
  
  // Add selection to clicked date
  element.classList.add('selected');
  selectedDateValue = dateString;
  
  // Load available time slots for this date
  if (labId) {
    loadTimeSlots(labId, dateString);
  }
}

// Load available time slots for selected date
function loadTimeSlots(labId, date) {
  fetch(`../api/get_labs.php?lab_id=${labId}&date=${date}`)
    .then(response => response.json())
    .then(data => {
      if (data.success && data.laboratory.available_slots) {
        const timeGrid = document.querySelector('.time-grid');
        timeGrid.innerHTML = '';
        
        data.laboratory.available_slots.forEach(slot => {
          const timeSlot = document.createElement('div');
          timeSlot.className = slot.available ? 'time-slot' : 'time-slot unavailable';
          timeSlot.textContent = slot.label;
          
          if (slot.available) {
            timeSlot.onclick = function() {
              selectTimeSlot(this, slot.start, slot.end);
            };
          }
          
          timeGrid.appendChild(timeSlot);
        });
      }
    })
    .catch(error => {
      console.error('Error loading time slots:', error);
    });
}

// Time slot selection
let selectedTimeSlot = null;
let selectedStartTime = null;
let selectedEndTime = null;

function selectTimeSlot(element, startTime = null, endTime = null) {
  if (element.classList.contains('unavailable')) return;
  
  // Remove previous selection
  document.querySelectorAll('.time-slot.selected').forEach(slot => {
    slot.classList.remove('selected');
  });
  
  // Add selection to clicked time slot
  element.classList.add('selected');
  selectedTimeSlot = element.textContent;
  selectedStartTime = startTime;
  selectedEndTime = endTime;
}

// Proceed to reservation
function proceedToReservation() {
  if (!selectedDateValue || !selectedTimeSlot) {
    alert('Please select a date and time slot');
    return;
  }
  
  // Redirect to reservation form with parameters
  const params = new URLSearchParams({
    lab_id: labId,
    date: selectedDateValue,
    start_time: selectedStartTime || '',
    end_time: selectedEndTime || '',
    time_slot: selectedTimeSlot
  });
  
  window.location.href = `reservation-form.html?${params.toString()}`;
}