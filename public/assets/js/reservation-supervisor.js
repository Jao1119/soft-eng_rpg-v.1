document.addEventListener('DOMContentLoaded', async () => {

    const reservationRes = await fetch("../../app/api/getReservations.php");
    const reservationData = await reservationRes.json();

    console.log(reservationData);

    // Get Elements 
    const grid = document.getElementById('reservation-grid');
    const labNav = document.getElementById('lab-nav');

    // --- Functions ---
    function renderReservations(labId) {
        // Clear existing grid
        grid.innerHTML = '';

        const reservations = reservationData[labId] || [];

        if (reservations.length === 0) {
            grid.innerHTML = '<p>No pending reservations for this lab.</p>';
            return;
        }

        // Create a card for each reservation
        reservations.forEach(res => {
            const card = document.createElement('div');
            card.className = 'reservation-card';
            
            card.innerHTML = `
                <div class="card-header">${res.reservation_id}</div>
                <div class="card-info">
                    <div class="avatar">
                        <i class="fas fa-user"></i>
                    </div>
                    <div class="info-text">
                        <span class="purpose">${res.purpose}</span>
                        <span class="schedule">${Array.isArray(res.schedules) ? res.schedules.join('<br>') : res.schedules}</span>
                        <span class="adviser">${res.adviser || 'No adviser'}</span>
                        <a class="details-link" href="/soft-eng_rpg-v.1/pages/supervisor/reservation-details.html?reservation_id=${res.reservation_id}" data-id="${res.reservation_id}">Details</a>
                <div class="card-actions">
                    <button class="btn btn-accept" data-id="${res.reservation_id}" onclick="acceptReservation(${res.reservation_id}, this)">Accept</button>
                    <button class="btn btn-decline" data-id="${res.reservation_id}" onclick="denyReservation(${res.reservation_id}, this)">Decline</button>
                </div>
            `;
            grid.appendChild(card);
        });
    }

    // Lab Navigation
    labNav.addEventListener('click', (e) => {
        if (e.target.tagName === 'A') {
            e.preventDefault();
            
            labNav.querySelectorAll('a').forEach(link => link.classList.remove('active'));
            e.target.classList.add('active');

            const labId = e.target.dataset.lab;
            renderReservations(labId);
        }
    });

    renderReservations('open-lab');

});

function acceptReservation(reservation_id, buttonElement){
    console.log(reservation_id);
    updateReservation(reservation_id, "Approved", "Approved").then(() => {
       
        const card = buttonElement.closest('.reservation-card');
        card.remove();
        
        if (document.querySelectorAll('.reservation-card').length === 0) {
            window.location.reload();
        }
    });
}

function denyReservation(reservation_id, buttonElement){
    console.log(reservation_id);
    updateReservation(reservation_id, "Denied", "Denied").then(() => {
    
        const card = buttonElement.closest('.reservation-card');
        card.remove();
        
        if (document.querySelectorAll('.reservation-card').length === 0) {
            window.location.reload();
        }
    });
}


async function updateReservation(reservation_id, status, remarks = "") {
    await fetch("/soft-eng_rpg-v.1/app/api/updateApprovalStatus.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            reservation_id: reservation_id,
            status: status,
            remarks: remarks
        })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            alert(`Reservation ${reservation_id} ${status.toLowerCase()} successfully`);
        } else {
            alert("Failed: " + data.message);
        }
    })
    .catch(err => console.error(err));
}

function viewReservationDetails(reservation_id) {
    window.location.href = `reservation-details.html?reservation_id=${reservation_id}`;
}