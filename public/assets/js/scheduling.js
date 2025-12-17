document.addEventListener("DOMContentLoaded", function () {
  const REAL_TODAY = new Date();
  const MIN_MONTH = REAL_TODAY.getMonth();
  const MIN_YEAR = REAL_TODAY.getFullYear();

  const calendarDays = document.getElementById("calendar-dates");
  const monthYearLabel = document.getElementById("calendar-title");
  const prevMonthBtn = document.getElementById("prev-month");
  const nextMonthBtn = document.getElementById("next-month");
  const selectedSlotsLabel = document.getElementById("slots-availability-count");
  const summaryDates = document.getElementById("summary-dates");
  const totalSessionsLabel = document.getElementById("summary-total");
  const selectedDateLabel = document.getElementById("selected-date-label");
  const cancelBtn = document.getElementById("cancel-btn"); 
  const proceedBtn = document.getElementById("proceed-btn");

  let currentDate = new Date();
  let selectedDates = {}; 
  let reservedSlots = {};
  
  const urlParams = new URLSearchParams(window.location.search);
  const rid = urlParams.get('rid');
  let selectedRoomId = parseInt(rid) || 1;
  
  const ROOM_CAPACITY = { 1: 24, 2: 1, 3: 1, 4: 1 };

  const slotTimes = [
    "8:30 AM - 9:30 AM", "9:30 AM - 10:30 AM", "10:30 AM - 11:30 AM",
    "11:30 AM - 12:30 PM", "12:30 PM - 1:30 PM", "1:30 PM - 2:30 PM",
    "2:30 PM - 3:30 PM", "3:30 PM - 4:30 PM", "4:30 PM - 5:30 PM",
  ];

  
  fetch(`/soft-eng_rpg-v.1/app/api/getRoom.php?rid=${rid}`)
  .then(res => res.json())
  .then(data => {
    if (data && data.name) {
      document.getElementById('laboratory-name-placeholder').textContent = data.name;
    }
  }).catch(err => console.error('Error fetching room:', err));

  fetch(`/soft-eng_rpg-v.1/app/api/getReservationSlots.php?rid=${rid}`)
  .then(res => res.json())
  .then(data => {
    if (data && Array.isArray(data)) processReservedData(data);
    renderCalendar();
    setInitialState();
  });

 
  function getDateKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  function convertApiTimeToDisplay(apiTime) {
    if (!apiTime) return '';
    const timeStr = String(apiTime).trim();
    if (timeStr.includes('AM') || timeStr.includes('PM')) return timeStr;
    const parts = timeStr.split(':');
    let hours = parseInt(parts[0], 10);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `${hours}:${parts[1].padStart(2, '0')} ${ampm}`;
  }

  function processReservedData(data) {
    reservedSlots = {};
    data.forEach((item) => {
      const dateKey = item.slot_date;
      const timeSlotKey = `${convertApiTimeToDisplay(item.time_slot_start)} - ${convertApiTimeToDisplay(item.time_slot_end)}`;
      if (!reservedSlots[dateKey]) reservedSlots[dateKey] = {};
      reservedSlots[dateKey][timeSlotKey] = { count: item.count || 0, status: item.status || 'available' };
    });
  }

  function renderCalendar() {
    calendarDays.innerHTML = "";
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();
    
    monthYearLabel.textContent = `${currentDate.toLocaleString("default", { month: "long" })} ${year}`;

    for (let i = 0; i < 42; i++) {
      const dayCell = document.createElement("div");
      dayCell.classList.add("date-cell");
      
      if (i < firstDay) {
        dayCell.classList.add("inactive");
        dayCell.textContent = prevMonthDays - firstDay + i + 1;
      } else if (i >= firstDay + daysInMonth) {
        dayCell.classList.add("inactive");
        dayCell.textContent = i - (firstDay + daysInMonth) + 1;
      } else {
        const dayNum = i - firstDay + 1;
        dayCell.textContent = dayNum;
        const date = new Date(year, month, dayNum);
        const dateKey = getDateKey(date);

        const compareToday = new Date(REAL_TODAY.getFullYear(), REAL_TODAY.getMonth(), REAL_TODAY.getDate());

        if (date.getDay() === 0) {
          dayCell.classList.add("disabled-sunday");
        } else if (date < compareToday) {
          dayCell.classList.add("inactive"); 
        } else {
          dayCell.addEventListener("click", () => handleDateClick(date));
        }

        // Apply "Currently Selected" highlight only if slots exist
        if (selectedDates[dateKey] && selectedDates[dateKey].length > 0) {
          dayCell.classList.add("selected", "has-slots");
        }
      }
      calendarDays.appendChild(dayCell);
    }
  }

  // --- SELECTION LOGIC ---
  function handleDateClick(date) {
    renderTimeSlots(date);
    renderCalendar(); // Refresh calendar to show highlights
  }

  function toggleSlot(dateKey, slot, date) {
    if (!selectedDates[dateKey]) selectedDates[dateKey] = [];
    const index = selectedDates[dateKey].indexOf(slot);
    
    if (index > -1) {
      selectedDates[dateKey].splice(index, 1);
      // FIX: If no slots left, delete the date entirely so the highlight disappears
      if (selectedDates[dateKey].length === 0) {
        delete selectedDates[dateKey];
      }
    } else {
      selectedDates[dateKey].push(slot);
    }
    
    renderCalendar();
    renderTimeSlots(date);
    renderSummary();
  }

  // --- UI RENDERING ---
  function renderTimeSlots(date) {
    const slotsContainer = document.getElementById("slots-container");
    const dateKey = getDateKey(date);
    slotsContainer.innerHTML = "";
    selectedDateLabel.textContent = date.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
    
    slotTimes.forEach(slot => {
      const card = document.createElement("div");
      card.className = "compact-time-slot";
      const slotInfo = reservedSlots[dateKey]?.[slot];
      let isFull = (selectedRoomId === 1) ? (slotInfo?.status === 'max_capacity') : (slotInfo?.count > 0);
      
      card.innerHTML = `<div class="compact-time-slot-time">${slot}</div>`;
      if (isFull) {
        card.classList.add("slot-disabled");
        card.innerHTML += `<div class="slot-full-badge">Full</div>`;
      } else {
        card.addEventListener("click", () => toggleSlot(dateKey, slot, date));
        if (selectedDates[dateKey]?.includes(slot)) card.classList.add("selected", "selected-green");
      }
      slotsContainer.appendChild(card);
    });
    if(selectedSlotsLabel) selectedSlotsLabel.textContent = `${selectedDates[dateKey]?.length || 0} selected`;
  }

  function renderSummary() {
    summaryDates.innerHTML = "";
    let total = 0;
    Object.keys(selectedDates).forEach(key => {
      total += selectedDates[key].length;
      const div = document.createElement("div");
      div.className = "summary-item";
      div.innerHTML = `<strong>${key}:</strong> ${selectedDates[key].join(", ")}`;
      summaryDates.appendChild(div);
    });
    totalSessionsLabel.textContent = total;
  }

  function setInitialState() {
    document.getElementById("slots-container").innerHTML = "";
    selectedDateLabel.textContent = "Select a date to view time slots";
    renderSummary();
  }

  prevMonthBtn.addEventListener("click", () => {
    if (currentDate.getFullYear() === MIN_YEAR && currentDate.getMonth() === MIN_MONTH) return;
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar();
    setInitialState();
  });

  nextMonthBtn.addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar();
    setInitialState();
  });

  if (cancelBtn) {
    cancelBtn.addEventListener("click", () => {
      if (confirm("Clear all selections and go back?")) {
        sessionStorage.removeItem("reservationData");
        window.location.href = "reserve-a-lab.html";
      }
    });
  }

  if (proceedBtn) {
    proceedBtn.addEventListener("click", () => {
      if (Object.keys(selectedDates).length === 0) {
        alert("Please select at least one time slot.");
        return;
      }
      sessionStorage.setItem("reservationData", JSON.stringify({ room_id: rid, selectedDates }));
      window.location.href = "reservation-form.html";
    });
  }
});