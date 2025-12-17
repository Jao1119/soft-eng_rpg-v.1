document.addEventListener('DOMContentLoaded', () => {
  const calendarDays = document.getElementById("calendar-dates");
  const monthYearLabel = document.getElementById("calendar-title");
  const prevMonthBtn = document.getElementById("prev-month");
  const nextMonthBtn = document.getElementById("next-month");
  const labNav = document.getElementById('lab-nav');

  const reservationDetailsTitle = document.getElementById("reservation-details-title");
  const reservationDetailsSubtitle = document.getElementById("reservation-details-subtitle");
  const reservationGrid = document.getElementById("reservation-grid");

  const slotsRow = document.getElementById("supervisor-slots-row");
  const slotsDateLabel = document.getElementById("slots-date-label");

  const slotTimes = [
    "08:30 - 09:30",
    "09:30 - 10:30",
    "10:30 - 11:30",
    "11:30 - 12:30", 
    "12:30 - 13:30",
    "13:30 - 14:30",
    "14:30 - 15:30",
    "15:30 - 16:30",
    "16:30 - 17:30"
  ];

const ROOM_CAPACITY = {
  1: 24,
  2: 1,
  3: 1,
  4: 1 
};


  let currentDate = new Date();
  let selectedRoomId = 1;
  let reservationsByDate = {};
  let selectedDateKey = null;

  let isRenderingSlots = false;
  let renderTimeout = null;

  function getDateKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
  }

  // NEW: helper to find DB slot that matches "HH:MM - HH:MM" label
  function findMatchingSlot(dbSlots, label) {
    const [startLabel, endLabel] = label.split(" - ");
    return dbSlots.find(
      s => s.time_slot_start === startLabel && s.time_slot_end === endLabel
    );
  }

  async function fetchReservationsForMonth() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth() + 1;

    reservationsByDate = {};

    try {
      const res = await fetch(`/soft-eng_rpg-v.1/app/api/get_supervisor_reservations.php?room_id=${selectedRoomId}&year=${year}&month=${month}`);
      const data = await res.json();
      if (!data.success) {
        console.error('Failed to load reservations', data.message);
        return;
      }
      (data.reservations || []).forEach(r => {
        const key = r.date;
        if (!reservationsByDate[key]) reservationsByDate[key] = [];
        reservationsByDate[key].push(r);
      });
    } catch (err) {
      console.error('Error fetching reservations:', err);
    }
  }

 function renderCalendar() {
  calendarDays.innerHTML = "";

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();

  monthYearLabel.textContent = `${currentDate.toLocaleString("default", {
    month: "long",
  })} ${year}`;

  const totalCells = 42;

  for (let i = 0; i < totalCells; i++) {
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
      dayCell.dataset.dateKey = dateKey;

      const dayReservations = reservationsByDate[dateKey] || [];

      if (dayReservations.length > 0) {
        const approvedReservations = dayReservations.filter(r =>
          r.approval_status && r.approval_status.toLowerCase() === "approved"
        );

        const hasPending = dayReservations.some(r =>
          r.approval_status && r.approval_status.toLowerCase() === "pending"
        );

        const pendingOnly = approvedReservations.length === 0 && hasPending;

        if (selectedRoomId === 1) {
          // BYOD / Open Lab
          const capacity = ROOM_CAPACITY[1] || 24;
          const usedSeatsBySlot = {};

          approvedReservations.forEach(r => {
            const slotKey = `${r.time_slot_start} - ${r.time_slot_end}`;
            let count = 0;
            try {
              if (r.participants) {
                const arr = JSON.parse(r.participants);
                if (Array.isArray(arr)) {
                  count = arr.filter(p => p && p.trim() !== "").length;
                }
              }
            } catch (e) {
              console.error("Error parsing participants JSON in calendar:", r.participants, e);
            }
            if (!usedSeatsBySlot[slotKey]) usedSeatsBySlot[slotKey] = 0;
            usedSeatsBySlot[slotKey] += count;
          });

          const allSlotsFull = slotTimes.every(label => {
            const used = usedSeatsBySlot[label] || 0;
            return used >= capacity;
          });

          if (pendingOnly) {
            dayCell.classList.add("pending-day");
          } else if (approvedReservations.length > 0) {
            if (allSlotsFull) {
              dayCell.classList.add("full-day");
            } else {
              dayCell.classList.add("reserved-day");
            }
          }
        } else {
          // Rooms 2–4
          if (pendingOnly) {
            dayCell.classList.add("pending-day");
          } else if (approvedReservations.length > 0) {
            const totalSlots = 9;
            const uniqueApprovedSlots = new Set();
            approvedReservations.forEach(r => {
              uniqueApprovedSlots.add(`${r.time_slot_start}-${r.time_slot_end}`);
            });

            if (uniqueApprovedSlots.size >= totalSlots) {
              dayCell.classList.add("full-day");
            } else {
              dayCell.classList.add("reserved-day");
            }
          }
        }
      }

      if (selectedDateKey === dateKey) {
        dayCell.classList.add("selected");
      }

      dayCell.addEventListener("click", () => handleDateClick(date));
    }

    calendarDays.appendChild(dayCell);
  }
}


async function renderDaySlots(dateKey) {
  if (isRenderingSlots) return;
  isRenderingSlots = true;
  
  try {
    if (!slotsRow || !slotsDateLabel) return;

    const niceDate = new Date(dateKey);
    slotsDateLabel.textContent = niceDate.toLocaleDateString("en-US", {
      weekday: "long", month: "short", day: "numeric", year: "numeric"
    });

    slotsRow.innerHTML = "";

    const dayReservations = reservationsByDate[dateKey] || [];
    const slotInfo = document.getElementById('slot-info');
    if (slotInfo) {
      slotInfo.innerHTML = `Click a time slot to see remaining PCs.`;
    }

    if (selectedRoomId === 1) {
      const capacity = ROOM_CAPACITY[1] || 24;

      const usedSeatsBySlot = {};

      dayReservations.forEach(r => {
        if (!r.approval_status || r.approval_status.toLowerCase() !== 'approved') {
          return;
        }

        const slotKey = `${r.time_slot_start} - ${r.time_slot_end}`;
        let count = 0;
        try {
          if (r.participants) {
            const arr = JSON.parse(r.participants);
            if (Array.isArray(arr)) {
              count = arr.filter(p => p && p.trim() !== "").length;
            }
          }
        } catch (e) {
          console.error('Error parsing participants JSON:', r.participants, e);
        }

        if (!usedSeatsBySlot[slotKey]) usedSeatsBySlot[slotKey] = 0;
        usedSeatsBySlot[slotKey] += count;
      });

      slotTimes.forEach(label => {
        const chip = document.createElement("div");
        chip.className = "slot-chip";

        const used = usedSeatsBySlot[label] || 0;
        const remaining = Math.max(capacity - used, 0);

        if (used === 0) {
          chip.classList.add("available");
        } else if (remaining > 0) {
          chip.classList.add("partial");
        } else {
          chip.classList.add("full-slot");
        }

        chip.textContent = label;

        chip.addEventListener("click", () => {
          if (!slotInfo) return;

          if (used === 0) {
            slotInfo.innerHTML = `
              <strong>${label}</strong><br>
              <span>${capacity} / ${capacity} PCs available (no approved reservations).</span>
            `;
          } else if (remaining > 0) {
            slotInfo.innerHTML = `
              <strong>${label}</strong><br>
              <span>${remaining} / ${capacity} PCs still available</span><br>
              <span class="text-muted">${used} in use</span>
            `;
          } else {
            slotInfo.innerHTML = `
              <strong>${label}</strong><br>
              <span class="text-danger fw-semibold">FULL (${used} / ${capacity} PCs in use)</span>
            `;
          }
        });

        slotsRow.appendChild(chip);
      });

      return; 
    }


    const approvedSlots = new Set();
    dayReservations.forEach(r => {
      if (r.approval_status && r.approval_status.toLowerCase() === 'approved') {
        approvedSlots.add(`${r.time_slot_start} - ${r.time_slot_end}`);
      }
    });

    slotTimes.forEach(label => {
      const chip = document.createElement("div");
      chip.className = "slot-chip";

      if (approvedSlots.has(label)) {
        chip.classList.add("partial");
      } else {
        chip.classList.add("available");
      }

      chip.textContent = label;

      chip.addEventListener("click", () => {
        if (!slotInfo) return;
        if (approvedSlots.has(label)) {
          slotInfo.textContent = `${label}: Reserved (approved).`;
        } else {
          slotInfo.textContent = `${label}: Available (no approved reservations).`;
        }
      });

      slotsRow.appendChild(chip);
    });
  } finally {
    isRenderingSlots = false;
  }
}




  function handleDateClick(date) {
    const dateKey = getDateKey(date);
    
    // Cancel previous timeout
    if (renderTimeout) {
      clearTimeout(renderTimeout);
    }
    
    // Debounce rapid clicks (200ms)
    renderTimeout = setTimeout(async () => {
      if (selectedDateKey === dateKey && isRenderingSlots) return;
      
      selectedDateKey = dateKey;
      renderCalendar();
      renderStudents(dateKey);
      await renderDaySlots(dateKey);
    }, 200);
  }

 function renderStudents(dateKey) {
  const reservations = reservationsByDate[dateKey] || [];
  const niceDate = new Date(dateKey);
  const studentsContainer = document.getElementById('students-container');
  const studentsTitle = document.getElementById('students-title');
  const studentsSubtitle = document.getElementById('students-subtitle');

  studentsTitle.textContent = `Students for ${niceDate.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric"
  })}`;

  if (reservations.length === 0) {
    studentsSubtitle.textContent = "No students reserved for this date.";
    studentsContainer.innerHTML = `
      <div class="empty-state text-center py-5">
        <i class="fas fa-calendar-times fa-3x text-muted mb-3"></i>
        <p class="text-muted">No reservations found</p>
      </div>
    `;
    return;
  }

  studentsSubtitle.textContent = `${reservations.length} reservation(s) - ${getUniqueStudents(reservations).length} unique student(s)`;

  // Group by time slot
  const slotsByTime = {};
  reservations.forEach(r => {
    const slotKey = `${r.time_slot_start} - ${r.time_slot_end}`;
    if (!slotsByTime[slotKey]) slotsByTime[slotKey] = [];
    slotsByTime[slotKey].push(r);
  });

  studentsContainer.innerHTML = Object.entries(slotsByTime).map(([timeSlot, resList]) => `
    <div class="time-slot-section mb-4">
      <div class="time-slot-header">
        <h6 class="time-slot-title">${timeSlot}</h6>
        <span class="badge bg-primary">${resList.length} reservation(s)</span>
      </div>
      <div class="students-grid">
        ${resList.map(r => `
          <div class="student-card" title="Reservation ID: ${r.reservation_id}">
            <div class="student-id">${r.id_number}</div>
            <div class="student-name">${r.student_name || 'Unknown Student'}</div>
            <div class="student-purpose">${r.purpose || 'N/A'}</div>
            <div class="student-status ${r.approval_status?.toLowerCase() || 'pending'}">
              ${r.approval_status || 'Pending'}
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');
}

// Helper function to count unique students
function getUniqueStudents(reservations) {
  const studentIds = new Set();
  reservations.forEach(r => studentIds.add(r.id_number));
  return studentIds.size;
}


function showStudentsModal(dateKey, reservations) {
  const modalTitle = document.getElementById('modal-date-title');
  const studentsList = document.getElementById('students-list');
  const modal = new bootstrap.Modal(document.getElementById('studentsModal'));

  const niceDate = new Date(dateKey);
  modalTitle.textContent = niceDate.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  });

  // Group by time slot
  const slotsByTime = {};
  reservations.forEach(r => {
    const slotKey = `${r.time_slot_start} - ${r.time_slot_end}`;
    if (!slotsByTime[slotKey]) slotsByTime[slotKey] = [];
    slotsByTime[slotKey].push(r);
  });

  studentsList.innerHTML = Object.entries(slotsByTime).map(([timeSlot, resList]) => `
    <div class="mb-4 p-3 border rounded">
      <h6 class="fw-bold text-primary mb-2">${timeSlot}</h6>
      <div class="row g-2">
        ${resList.map(r => `
          <div class="col-md-6">
            <div class="card student-card">
              <div class="card-body p-2">
                <strong>${r.id_number}</strong><br>
                <small>${r.student_name || 'Unknown'}</small><br>
                <span class="badge bg-secondary">${r.purpose || 'N/A'}</span>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');

  modal.show();
}



prevMonthBtn.addEventListener("click", async () => {
  currentDate.setMonth(currentDate.getMonth() - 1);
  selectedDateKey = null;
  await fetchReservationsForMonth();
  renderCalendar();

  const studentsTitle = document.getElementById('students-title');
  const studentsSubtitle = document.getElementById('students-subtitle');
  const studentsContainer = document.getElementById('students-container');
  const slotInfo = document.getElementById('slot-info');

  if (studentsTitle) studentsTitle.textContent = "Students";
  if (studentsSubtitle) studentsSubtitle.textContent = "Select a date to view students and their reservations.";
  if (studentsContainer) studentsContainer.innerHTML = "";
  if (slotsRow) slotsRow.innerHTML = "";
  if (slotsDateLabel) slotsDateLabel.textContent = "Select a date to view slots.";
  if (slotInfo) slotInfo.textContent = "Click a time slot to see remaining PCs.";
});

nextMonthBtn.addEventListener("click", async () => {
  currentDate.setMonth(currentDate.getMonth() + 1);
  selectedDateKey = null;
  await fetchReservationsForMonth();
  renderCalendar();

  const studentsTitle = document.getElementById('students-title');
  const studentsSubtitle = document.getElementById('students-subtitle');
  const studentsContainer = document.getElementById('students-container');
  const slotInfo = document.getElementById('slot-info');

  if (studentsTitle) studentsTitle.textContent = "Students";
  if (studentsSubtitle) studentsSubtitle.textContent = "Select a date to view students and their reservations.";
  if (studentsContainer) studentsContainer.innerHTML = "";
  if (slotsRow) slotsRow.innerHTML = "";
  if (slotsDateLabel) slotsDateLabel.textContent = "Select a date to view slots.";
  if (slotInfo) slotInfo.textContent = "Click a time slot to see remaining PCs.";
});


labNav.addEventListener('click', async (e) => {
  const link = e.target.closest('a');
  if (!link) return;
  e.preventDefault();

  labNav.querySelectorAll('a').forEach(a => a.classList.remove('active'));
  link.classList.add('active');

  selectedRoomId = parseInt(link.dataset.roomId, 10) || 1;
  selectedDateKey = null;

  await fetchReservationsForMonth();
  renderCalendar();

  const studentsTitle = document.getElementById('students-title');
  const studentsSubtitle = document.getElementById('students-subtitle');
  const studentsContainer = document.getElementById('students-container');
  const slotInfo = document.getElementById('slot-info');

  if (studentsTitle) studentsTitle.textContent = "Students";
  if (studentsSubtitle) studentsSubtitle.textContent = "Select a date to view students and their reservations.";
  if (studentsContainer) studentsContainer.innerHTML = "";
  if (slotsRow) slotsRow.innerHTML = "";
  if (slotsDateLabel) slotsDateLabel.textContent = "Select a date to view slots.";
  if (slotInfo) slotInfo.textContent = "Click a time slot to see remaining PCs.";
});


  (async function init() {
    await fetchReservationsForMonth();
    renderCalendar();
  })();
});
