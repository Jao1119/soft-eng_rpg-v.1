document.addEventListener("DOMContentLoaded", () => {
  /*FOR RESERVATION DATA*/
  const reservationData = sessionStorage.getItem("reservationData");
  if (reservationData) {
    const hiddenInput = document.getElementById("reservationData");
    hiddenInput.value = reservationData;
  }

  const acceptBtn = document.getElementById("acceptContinueBtn");

  acceptBtn.addEventListener("click", async (e) => {
    e.preventDefault();

    // Get reservation data from sessionStorage
    let reservationData = sessionStorage.getItem("reservationData");
    if (!reservationData) {
      // alert("No reservation data found. Redirecting to Reservations Page.");
      showAlert("No reservation data found. Redirecting to Reservations Page.", "danger", "../../pages/user/reserve-a-lab.html");
      window.location.href = "../../pages/user/reserve-a-lab.html";
      return;
    }

    // Parse it so we can modify
    let reservationObj;
    try {
      reservationObj = JSON.parse(reservationData);
    } catch (err) {
      showAlert(`Failed to parse reservation data: ${err}. Please Try Again`, "danger", "../../pages/user/reserve-a-lab.html");
      // alert("Invalid reservation data.");
      return;
    }

    delete reservationObj.form.reservationData;
    reservationObj.form.room_id = reservationObj.dates.room_id;
    delete reservationObj.dates.room_id;

    const cleanedData = JSON.stringify(reservationObj);
    console.log("Cleaned data to send:", cleanedData);

    try {
      const response = await fetch("../../app/api/process-reservation.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: cleanedData,
      });

      const result = await response.json();
      console.log(result);

        if (result.success) {
            sessionStorage.removeItem("reservationData");
            window.location.href = "../../pages/user/success.html";
        } else {
            sessionStorage.removeItem("reservationData");

            if(result.message == "Not logged in"){
              showAlert(result.message, "danger", "../login.html");
              // window.location.href = "../login.html";
            } else {
              showAlert(result.message, "danger", "../index.html");
              // window.location.href = "../../index.html";
            }
            // showAlert(result.message, "danger");
            // alert("Reservation failed: " + (result.message || "Please try again."));
        }
    } catch (error) {
      console.error(error);
      sessionStorage.removeItem("reservationData");
      alert("An error occurred while processing your reservation.");
      // showAlert(error, "danger", "../index.html");
      // window.location.href = "../index.html";
    }
  });
});

async function showAlert(message, type, redirectURL) {
  // Example types: primary, success, danger, warning, info

  const container = document.getElementById("alert-container");

  if (!container) {
      console.error(`Container #${containerId} not found`);
      return;
  }

  // Create alert
  const alertDiv = document.createElement("div");
  alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
  alertDiv.role = "alert";
  alertDiv.innerHTML = `
      ${message}. Redirecting.
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
  `;

  // Append alert to container
  container.appendChild(alertDiv);

  window.location.href = redirectURL;
}