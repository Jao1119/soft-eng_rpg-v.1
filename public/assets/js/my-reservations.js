// Tab switching
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    // Remove active class from all tabs
    tabBtns.forEach(b => b.classList.remove('active'));
    tabContents.forEach(c => c.classList.remove('active'));
    
    // Add active class to clicked tab
    btn.classList.add('active');
    const tabId = btn.getAttribute('data-tab');
    document.getElementById(tabId).classList.add('active');
  });
});

function createReservationCard(data) {
    // Create main card div
    const card = document.createElement("div");
    card.className = "reservation-card";

    // Card header
    const header = document.createElement("div");
    header.className = "card-header";

    const labName = document.createElement("h3");
    labName.className = "lab-name";
    labName.textContent = data.labName;

    const status = document.createElement("span");
    status.className = `status-badge status-${data.status.toLowerCase()}`;
    status.textContent = data.status;

    header.appendChild(labName);
    header.appendChild(status);

    // Card info
    const info = document.createElement("div");
    info.className = "card-info";

    const infoItems = [
      {label: "Purpose:", value: data.purpose},
      { label: "Adviser:", value: data.adviser },
      { label: "Utilization:", value: data.utilization },
      { label: "Participants:", value: data.participants },
      { label: "Remarks:", value: data.remarks },
    ];

    infoItems.forEach(item => {
      const infoItem = document.createElement("div");
      infoItem.className = "info-item";

      const label = document.createElement("span");
      label.className = "info-label";
      label.textContent = item.label;

      const value = document.createElement("span");
      value.className = "info-value";
      value.textContent = item.value;

      infoItem.appendChild(label);
      infoItem.appendChild(value);
      info.appendChild(infoItem);
    });

    // Card footer
    const footer = document.createElement("div");
    footer.className = "card-footer";

    const submittedDate = document.createElement("span");
    submittedDate.className = "submitted-date";
    submittedDate.textContent = `Submitted: ${data.submittedDate}`;

    const button = document.createElement("button");
    button.className = "details-btn";
    button.textContent = "Details";

    // When clicked, open the modal
    button.onclick = () => showReservationModal(data);

    footer.appendChild(submittedDate);
    footer.appendChild(button);

    // Append all sections to card
    card.appendChild(header);
    card.appendChild(info);
    card.appendChild(footer);

    return card;
  }

async function loadReservations() {
    try {
      // Fetch data from your backend endpoint (should return JSON)
      const response = await fetch("/soft-eng_rpg-v.1/app/api/getMyReservations.php"); 
      const reservations = await response.json(); // Expecting an array of reservations

      if(reservations.status == 'redirect'){
        window.location.href = reservations.url;
        return;
      }
  
      // Loop through each reservation
      reservations.forEach(reservation => {
        // Map the database fields to the structure your card function expects
        const cardData = {
          labName: reservation.room_name || "Unknown Lab",  // if room_name is available
          status: reservation.approval_status || "Pending", // Approved, Denied, Pending
          adviser: reservation.name_adviser || "N/A",
          utilization: formatUtilization(reservation.slots), // Helper function to format slots
          participants: reservation.participants || "N/A",
          remarks: reservation.remarks || "N/A",
          submittedDate: reservation.date_reserved || "N/A",
          purpose: reservation.purpose || "N/A",
          id: `reservation-${reservation.reservation_id}`
        };
  
        // Call your existing function to create and append the card
        const card = createReservationCard(cardData);

        // When clicked, show the modal
        // card.onclick = () => showReservationModal(id);

      // Append to "all" tab
      document.getElementById("all").appendChild(card);

      // Append to specific status tab
      const statusTabId = cardData.status.toLowerCase(); // pending, approved, denied
      const statusTab = document.getElementById(statusTabId);
      if (statusTab) {
        statusTab.appendChild(createReservationCard(cardData)); // clone so it appears in both tabs
      }
      });
  
    } catch (error) {
      console.error("Error fetching reservations:", error);
    }
}

// Modal creation function
function showReservationModal(reservation) {

  console.log(reservation);

  const existingModal = document.getElementById("reservationModal");
  if (existingModal) existingModal.remove();

  const modal = document.createElement("div");
  modal.id = "reservationModal";
  modal.className = "modal";
  modal.style.display = "block";
  modal.style.position = "fixed";
  modal.style.top = "0";
  modal.style.left = "0";
  modal.style.width = "100%";
  modal.style.height = "100%";
  modal.style.backgroundColor = "rgba(0,0,0,0.5)";
  modal.style.zIndex = "9999";
  modal.style.overflow = "auto";

  const modalContent = document.createElement("div");
  modalContent.className = "modal-content";
  modalContent.style.backgroundColor = "#fff";
  modalContent.style.margin = "5% auto";
  modalContent.style.padding = "20px";
  modalContent.style.width = "80%";
  modalContent.style.borderRadius = "8px";

  // Header
  const modalHeader = document.createElement("div");
  modalHeader.className = "modal-header";

  const title = document.createElement("h2");
  title.textContent = reservation.labName || "Unknown Lab";

  const closeBtn = document.createElement("span");
  closeBtn.innerHTML = "&times;";
  closeBtn.style.float = "right";
  closeBtn.style.cursor = "pointer";
  closeBtn.onclick = () => modal.remove();

  modalHeader.appendChild(title);
  modalHeader.appendChild(closeBtn);

  // Body
  const modalBody = document.createElement("div");
  modalBody.className = "modal-body";

  modalBody.appendChild(createModalInfo("Purpose:", reservation.purpose || "N/A"));
  modalBody.appendChild(createModalInfo("Adviser:", reservation.adviser || "N/A"));

  const participantsText = reservation.participants;
  modalBody.appendChild(createModalInfo("Participants:", participantsText));

  const slotsText = reservation.utilization;
  modalBody.appendChild(createModalInfo("Schedule:", slotsText, true));

  modalContent.appendChild(modalHeader);
  modalContent.appendChild(modalBody);
  modal.appendChild(modalContent);
  document.body.appendChild(modal);
}

// Helper to create modal sections
function createModalInfo(label, value, isHTML = false) {
  const div = document.createElement("div");
  div.className = "modal-info";
  const span = document.createElement("span");
  span.className = "modal-label";
  span.textContent = label;
  const p = document.createElement("p");
  p.className = "modal-value";
  if (isHTML) {
      p.innerHTML = value;
  } else {
      p.textContent = value;
  }
  div.appendChild(span);
  div.appendChild(p);
  return div;
}
  
// Helper function to format utilization from slots
function formatUtilization(slots) {
  if (!slots || slots.length === 0) return "N/A";

  return slots.map(slot => {
      const startDateTime = new Date(slot.date + "T" + slot.time_slot_start);
      const endDateTime = new Date(slot.date + "T" + slot.time_slot_end);

      const dateStr = startDateTime.toLocaleDateString();
      const startTime = startDateTime.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      const endTime = endDateTime.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

      return `${dateStr}, ${startTime} - ${endTime}`;
  }).join("\n");
}

document.addEventListener("DOMContentLoaded", loadReservations);