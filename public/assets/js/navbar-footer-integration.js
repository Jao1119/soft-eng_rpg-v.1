function loadNavbarFooter(navbarPath){
  document.addEventListener("DOMContentLoaded", () => {
    const navbarContainer = document.getElementById("navbar-container");
    const footerContainer = document.getElementById("footer-container");

    // Load Navbar
    if (navbarContainer) {
      fetch(navbarPath)
        .then(response => {
          if (!response.ok) throw new Error("Navbar not found");
          return response.text();
        })
        .then(html => {
          navbarContainer.innerHTML = html;
        })
        .catch(err => console.error(err));
    }

    // Load Footer
    if (footerContainer) {
      fetch("../../includes/footer.html")
        .then(response => {
          if (!response.ok) throw new Error("Footer not found");
          return response.text();
        })
        .then(html => {
          footerContainer.innerHTML = html;
        })
        .catch(err => console.error("Footer load error:", err));
    }

  });
}

// Sample Implementation for having the right navbar to a user-role
user = "custodian"

switch (user){
  case "custodian":
    loadNavbarFooter("../../includes/custodian_navbar.html");
    break;
  case "supervisor":  
    loadNavbarFooter(); // Put the directory of the navbar for supervisor
    break;
  default:
    loadNavbarFooter(); // Put the direcctory of the navbar for student 
}


  