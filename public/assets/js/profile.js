document.addEventListener("DOMContentLoaded", () => {
  loadProfile();
});

async function loadProfile() {
  try {
    fetch(`/soft-eng_rpg-v.1/app/api/getMyProfile.php`)
    .then(res => res.json())
    .then(userData => {

      if (userData.status === "redirect") {
        window.location.href = userData.url;
        return;
      }
      
      document.getElementById('profileName').textContent = userData.name;
      document.getElementById('profileEmail').textContent = userData.email;
      document.getElementById('program').value = userData.program;
      document.getElementById('yearLevel').value = userData.year_level;
      document.getElementById('birthDate').value = userData.birthdate;

    });
    
  } catch (err) {
    console.error("Error loading user data:", err);
  }
}

// // Toggle edit mode
// document.addEventListener("click", e => {
//   if (e.target.id === "editBtn") toggleEdit(true);
//   if (e.target.id === "cancelBtn") {
//     toggleEdit(false);
//     loadProfile();
//   }
//   if (e.target.id === "updateBtn") updateProfile();
// });

// function toggleEdit(enable) {
//   document.querySelectorAll('.profile-input').forEach(input => {
//     input.disabled = !enable;
//     input.classList.toggle('editable', enable);
//   });
//   document.getElementById('editActions').classList.toggle('d-none', !enable);
//   document.getElementById('editBtn').classList.toggle('d-none', enable);
// }

// function updateProfile() {
//   userData.course = document.getElementById('course').value;
//   userData.yearLevel = document.getElementById('yearLevel').value;
//   userData.gender = document.getElementById('gender').value;
//   userData.birthDate = document.getElementById('birthDate').value;
//   userData.registrationDate = document.getElementById('registrationDate').value;

//   // store data -> to be deleted block 
//    localStorage.setItem("userProfileData", JSON.stringify(userData));
//   toggleEdit(false);
//   loadProfile();

// }
