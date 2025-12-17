document.addEventListener('DOMContentLoaded', () => {

    // --- Accordion Functionality ---
    const accordionHeaders = document.querySelectorAll('.accordion-header');

    accordionHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const accordionItem = header.parentElement;
            
            // Toggle the 'is-open' class
            accordionItem.classList.toggle('is-open');

            // Optional: Close other accordions
            accordionHeaders.forEach(otherHeader => {
                if (otherHeader !== header) {
                    otherHeader.parentElement.classList.remove('is-open');
                }
            });
        });
    });


    // --- Placeholder Button Functionality ---

    // Recent Reservation Buttons
    const acceptBtn = document.querySelector('.btn-accept');
    const declineBtn = document.querySelector('.btn-decline');

    if (acceptBtn) {
        acceptBtn.addEventListener('click', () => {
            alert('Reservation 2240302 Accepted');
        });
    }

    if (declineBtn) {
        declineBtn.addEventListener('click', () => {
            alert('Reservation 2240302 Declined');
        });
    }

    // Carousel Arrows
    const leftArrow = document.querySelector('.left-arrow');
    const rightArrow = document.querySelector('.right-arrow');

    if (leftArrow) {
        leftArrow.addEventListener('click', () => {
            alert('Previous reservation (carousel functionality not fully implemented)');
        });
    }

    if (rightArrow) {
        rightArrow.addEventListener('click', () => {
            alert('Next reservation (carousel functionality not fully implemented)');
        });
    }

});