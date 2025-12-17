document.addEventListener('DOMContentLoaded', function() {
  fetch('/soft-eng_rpg-v.1/includes/user-navbar.html')
    .then(response => response.text())
    .then(data => document.getElementById('navbar-placeholder').innerHTML = data);

  fetch('/soft-eng_rpg-v.1/includes/footer.html')
    .then(response => response.text())
    .then(data => document.getElementById('footer-placeholder').innerHTML = data);
});
