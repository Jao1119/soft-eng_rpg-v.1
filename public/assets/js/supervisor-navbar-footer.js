document.addEventListener("DOMContentLoaded", () => {

    const navbarSupervisorPath = "/soft-eng_rpg-v.1/includes/supervisor-navbar.html";
    const footerPath = "/soft-eng_rpg-v.1/includes/footer.html";
    const navbarContainer = document.getElementById("navbar-container");
    const footerContainer = document.getElementById("footer-container");

    if (navbarContainer) {
        fetch(navbarSupervisorPath)
          .then(response => {
            if (!response.ok) throw new Error("Navbar not found");
            return response.text();
          })
          .then(html => {
            navbarContainer.innerHTML = html;
          })
          .catch(err => console.error(err));
      }

      if (footerContainer) {
        fetch(footerPath)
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