document.getElementById("loginForm").addEventListener("submit", function (event) {
    event.preventDefault(); // Prevent form submission

    // Get email and password values
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    // Send the request with the email and password as JSON data using fetch
    fetch("http://localhost:3000/persons/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ email: email, password: password })
    })
        .then(function (response) {
            if (response.status === 200) {
                response.json().then(function (data) {

                    localStorage.setItem('token', data.token);
                    localStorage.setItem('username', data.username);
                    localStorage.setItem('member_id', data.user_id);
                    localStorage.setItem('role', data.role);

                    if (data.role === 1) {    // 1 is admin role
                        // Redirect to admin page
                        window.location.href = "/admin/index.html";
                    }
                    if (data.role === 2) {    // 2 is user role
                        // Redirect to non-admin home page
                        window.location.href = "/index.html";
                    }

                });

            } else {
                // If fail, show the error message
                response.json().then(function (data) {
                    alert(data.message);
                    console.log(data.message);
                });
            }
        })
        .catch(function (error) {
            console.log(error);
        });
});
