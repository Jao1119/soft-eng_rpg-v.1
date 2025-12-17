document.addEventListener('DOMContentLoaded', () => {

    const signupForm = document.getElementById('signupForm');
  
    if (!signupForm) {
      console.error("signupForm element not found.");
      return;
    }
  
    signupForm.addEventListener('submit', function(event) {
      event.preventDefault();
  
      const formData = new FormData(signupForm);
  
      fetch(signupForm.action, {
        method: 'POST',
        body: formData
      })
      .then(response => response.text())
      .then(data => {
        const messageDiv = document.getElementById('message');
  
        messageDiv.style.display = 'block';
        messageDiv.innerHTML = data;
  
        if (data.toLowerCase().includes('success')) {
          messageDiv.style.color = 'white';
          signupForm.reset();
        } else {
          messageDiv.style.color = 'red';
        }
      })
      .catch(error => {
        const messageDiv = document.getElementById('message');
        messageDiv.style.display = 'block';
        messageDiv.style.color = 'red';
        messageDiv.innerHTML = 'Error submitting form.';
      });
  
    });
  
  });
  