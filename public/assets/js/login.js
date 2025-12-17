document.getElementById("loginForm").addEventListener("submit", function (e) {
    e.preventDefault();

    const formData = new FormData(this);

    console.log(formData);

    fetch("/soft-eng_rpg-v.1/app/api/login.php", {
        method: "POST",
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        if (data.status === "error") {
            document.getElementById("error-message").innerText = data.message;
        }else if (data.status === "success") {
            switch (data.role) {
                case 'student':
                case 'faculty':
                    window.location.href = "/soft-eng_rpg-v.1/index.html";
                    break;
                case 'supervisor':
                    window.location.href = "/soft-eng_rpg-v.1/pages/supervisor/logs.html";
                    break;
                case 'custodian':
                    window.location.href = "/soft-eng_rpg-v.1/pages/custodian/homepage.html";
                    break;
                default:
                    window.location.href = "/soft-eng_rpg-v.1/index.html";
                    break;
            }
        }
    })
    .catch(err => console.error(err));
});