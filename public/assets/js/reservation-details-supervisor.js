document.addEventListener('DOMContentLoaded', async () => {
    console.log('DOM loaded - starting script');
    
    // Get reservation_id from URL
    const urlParams = new URLSearchParams(window.location.search);
    const reservation_id = urlParams.get('reservation_id');
    console.log('Reservation ID from URL:', reservation_id);
    
    if (!reservation_id) {
        alert('No reservation ID provided');
        window.location.href = '/soft-eng_rpg-v.1/pages/supervisor/reservation.html';
        return;
    }
    
    // Store reservation_id globally for onclick functions
    window.currentReservationId = reservation_id;
    
    // Fetch reservation details
    try {
        console.log('Fetching reservation details...');
        const response = await fetch(`/soft-eng_rpg-v.1/app/api/getReservationDetails.php?reservation_id=${reservation_id}`);
        console.log('Response status:', response.status);
        
        const result = await response.json();
        console.log('API result:', result);
        
        if (!result.success) {
            throw new Error(result.message);
        }
        
        const data = result.data;
        console.log('Reservation data:', data);
        
        // Populate the page with data
        document.querySelector('.lab-name').textContent = data.room_name;
        document.querySelector('.reservation-id').textContent = data.reservation_id;
        
        // Participants list
        const participantsList = document.querySelector('.participants-list');
        participantsList.innerHTML = '';
        if (data.participants && Array.isArray(data.participants)) {
            data.participants.forEach(participant => {
                if (participant && participant.trim() !== '') {
                    const li = document.createElement('li');
                    li.textContent = participant;
                    participantsList.appendChild(li);
                }
            });
        }
        
        // Get all details cards
        const detailsCards = document.querySelectorAll('.details-card');
        console.log('Found details cards:', detailsCards.length);
    
        if (detailsCards[1]) {
            detailsCards[1].querySelector('.card-content').textContent = data.email || 'No email';
        }
        
        if (detailsCards[2]) {
            detailsCards[2].querySelector('.card-content').textContent = 
                data.formatted_slots && data.formatted_slots.length > 0 
                ? data.formatted_slots.join('\n') 
                : 'No schedule';
        }
        
        if (detailsCards[3]) {
            const purposeElement = detailsCards[3].querySelector('.card-content');
            let purposeText = data.purpose || '';
            if (data.purpose_other && data.purpose_other.trim() !== '') {
                purposeText += purposeText ? `: ${data.purpose_other}` : data.purpose_other;
            }
            purposeElement.textContent = purposeText || 'Not specified';
        }
        
        if (detailsCards[4]) {
            detailsCards[4].querySelector('.card-content').textContent = 
                data.name_adviser || 'Not specified';
        }
        
        const approveBtn = document.querySelector('.btn-approve');
        const declineBtn = document.querySelector('.btn-decline');

        // Set onclick directly on buttons
        if (approveBtn) {
            approveBtn.onclick = function() {
                console.log('Approve button clicked');
                approveReservationDetails();
            };
        }
        
        if (declineBtn) {
            declineBtn.onclick = function() {
                console.log('Decline button clicked');
                declineReservationDetails();
            };
        }
        
        console.log('Page setup complete');
        
    } catch (error) {
        console.error('Error fetching reservation details:', error);
        alert('Failed to load reservation details: ' + error.message);
    }
});

// Global functions for onclick handlers
window.approveReservationDetails = function() {
    console.log('approveReservationDetails called');
    const reservation_id = window.currentReservationId;
    console.log('Using reservation ID:', reservation_id);
    
    if (reservation_id && confirm(`Approve reservation ${reservation_id}?`)) {
        console.log('Calling updateReservation...');
        updateReservation(reservation_id, "Approved", "Approved")
            .then(() => {
                alert(`Reservation ${reservation_id} has been Approved.`);
                window.location.href = '/soft-eng_rpg-v.1/pages/supervisor/reservation.html';
            })
            .catch(err => {
                console.error('Approval error:', err);
                alert('Failed to approve reservation');
            });
    } else {
        console.error('Cancelled');
    }
}

window.declineReservationDetails = function() {
    console.log('declineReservationDetails called');
    const reservation_id = window.currentReservationId;
    console.log('Using reservation ID:', reservation_id);
    
    if (reservation_id && confirm(`Decline reservation ${reservation_id}?`)) {
        console.log('Calling updateReservation...');
        updateReservation(reservation_id, "Denied", "Declined")
            .then(() => {
                alert(`Reservation ${reservation_id} has been Declined.`);
                window.location.href = '/soft-eng_rpg-v.1/pages/supervisor/reservation.html';
            })
            .catch(err => {
                console.error('Decline error:', err);
                alert('Failed to decline reservation');
            });
    } else {
        console.error('No reservation ID available');
    }
}

async function updateReservation(reservation_id, status, remarks = "") {
    console.log('updateReservation called with:', { reservation_id, status, remarks });
    
    try {
        const response = await fetch("/soft-eng_rpg-v.1/app/api/updateApprovalStatus.php", {
            method: "POST",
            headers: { 
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                reservation_id: parseInt(reservation_id),
                status: status,
                remarks: remarks
            })
        });
        
        console.log('Update API response status:', response.status);
        const data = await response.json();
        console.log('Update API response data:', data);
        
        if (data.success) {
            return data;
        } else {
            alert("Failed: " + (data.message || 'Unknown error'));
            throw new Error(data.message || 'Update failed');
        }
    } catch (err) {
        console.error('Update reservation error:', err);
        alert("An error occurred while updating the reservation.");
        throw err;
    }
}

// logs to be deleted