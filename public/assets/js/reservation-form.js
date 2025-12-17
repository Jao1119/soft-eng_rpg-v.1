// Add a new participant row
function addParticipantRow() {
    const container = document.getElementById('participantsContainer');
    const newRow = document.createElement('div');
    newRow.className = 'participant-row mb-2 d-flex gap-2 align-items-center';
  
    const input = document.createElement('input');
    input.type = 'text';
    input.name = 'participant[]';
    input.className = 'form-control';
    input.placeholder = 'Name';
    input.required = true;
  
    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn btn-outline-danger btn-sm';
    deleteBtn.setAttribute('aria-label', 'Remove participant');
    deleteBtn.innerHTML = '<i class="bi bi-dash-circle"></i>';
    deleteBtn.onclick = function () {
      removeParticipantRow(deleteBtn);
    };
  
    newRow.appendChild(input);
    newRow.appendChild(deleteBtn);
    container.appendChild(newRow);
  }
  
  // Remove a participant row
  function removeParticipantRow(button) {
    const row = button.parentNode;
    row.remove();
  }
  
  // Toggle "other purpose" input visibility
  function toggleOtherPurpose() {
    const purposeSelect = document.getElementById('purpose');
    const otherInput = document.getElementById('otherPurpose');
    if (purposeSelect.value === 'others') {
      otherInput.style.display = 'block';
      otherInput.required = true;
    } else {
      otherInput.style.display = 'none';
      otherInput.required = false;
      otherInput.value = '';
    }
  }

  function reservationData() {
    const reservationDataInput = document.getElementById("reservationData");
    const savedData = sessionStorage.getItem("reservationData") || localStorage.getItem("reservationData");

    console.log(savedData);
  
    if (!savedData) return; // nothing saved yet
  
    let parsed;
    try {
      parsed = JSON.parse(savedData);

      console.log(parsed);
  
      // Make sure it has the expected structure
      if (!parsed || typeof parsed !== "object") return;
      const selectedDates = parsed.dates || parsed;
  
      if (!selectedDates || Object.keys(selectedDates).length === 0) return;
  
      reservationDataInput.value = JSON.stringify(selectedDates);
  
      const displayDiv = document.createElement("div");
      displayDiv.classList.add("mb-3");
      displayDiv.innerHTML = "<strong>Selected Dates and Slots:</strong><br>";
  
      for (const date in selectedDates) {
        let slots = selectedDates[date];
        if (typeof slots === "string") {
          try { slots = JSON.parse(slots); } catch(e) { slots = [slots]; }
        }
        if (Array.isArray(slots) && slots.length > 0) {
          displayDiv.innerHTML += `<div>${date}: ${slots.join(", ")}</div>`;
        }
      }
  
      reservationDataInput.insertAdjacentElement("afterend", displayDiv);
  
    } catch (err) {
      console.warn("Ignoring invalid reservation data:", err);
      // If parsing fails, just clear storage to prevent repeated errors
      sessionStorage.removeItem("reservationData");
      localStorage.removeItem("reservationData");
    }
  }
  
  function proceedBtn() {
    const proceedBtn = document.getElementById("proceed-btn");
    const form = document.getElementById("reservationForm");
    const reservationDataInput = document.getElementById("reservationData");
  
    proceedBtn.addEventListener("click", (e) => {
      e.preventDefault();
  
      if (!reservationDataInput.value || reservationDataInput.value === "{}") {
        alert("Please select at least one date before proceeding.");
        return;
      }
  
      const formData = new FormData(form);
      const formObj = {};
      formData.forEach((value, key) => {
        if (formObj[key]) {
          if (Array.isArray(formObj[key])) formObj[key].push(value);
          else formObj[key] = [formObj[key], value];
        } else {
          formObj[key] = value;
        }
      });
  
      const reservationData = {
        form: formObj,
        dates: JSON.parse(reservationDataInput.value)
      };
  
      sessionStorage.setItem("reservationData", JSON.stringify(reservationData));
  
      window.location.href = "terms-and-conditions.html";
    });
  }
  
  document.addEventListener('DOMContentLoaded', () => {
    const purposeSelect = document.getElementById('purpose');
    if (purposeSelect) {
      purposeSelect.addEventListener('change', toggleOtherPurpose);
    }
  
    const addBtn = document.querySelector('button[onclick="addParticipantRow()"]');
    if (addBtn) {
      addBtn.addEventListener('click', addParticipantRow);
    }

    reservationData();
    proceedBtn();
  });
  
  