document.addEventListener('DOMContentLoaded', () => {
    // Rating star functionality
    const stars = document.querySelectorAll('.star');
    const starContainer = document.getElementById('starContainer');
    let currentRating = 0;

    stars.forEach((star) => {
    star.addEventListener('click', () => {
        currentRating = star.getAttribute('data-value');
        updateStars(currentRating);
    });

    star.addEventListener('mouseover', () => {
        updateStars(star.getAttribute('data-value'));
    });

    star.addEventListener('mouseout', () => {
        updateStars(currentRating);
    });
    });

    function updateStars(rating) {
    stars.forEach((s) => {
        if (s.getAttribute('data-value') <= rating) {
        s.classList.add('active');
        } else {
        s.classList.remove('active');
        }
    });
    }

    // Optional: handle submission
    document.getElementById('feedbackForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const feedbackText = document.getElementById('feedback-text').value;
    console.log('Feedback submitted:', feedbackText);
    console.log('Rating:', currentRating);
    alert(`Thanks for your feedback!\nRating: ${currentRating} stars`);
    });

});