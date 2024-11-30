export const apiUrl = "http://localhost:3000";

export const roles = {
    ADMIN: 1,
    USER: 2,
};

// Function to handle login
export function handleLogin(event) {
    event.preventDefault(); // Prevent form submission

    // Get email and password values
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    // Send the request with the email and password as JSON data using fetch
    fetch(`${apiUrl}/persons/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ email: email, password: password })
    })
        .then(function (response) {
            if (response.status === 200) {
                response.json().then(function (data) {
                    console.log(data.role);
                    localStorage.setItem('token', data.token);
                    localStorage.setItem('email', data.email);
                    localStorage.setItem('member_id', data.person_id);
                    localStorage.setItem('role', data.role);

                    if (data.role === roles.ADMIN) {
                        // Redirect to admin page
                        window.location.href = "/admin/index.html";
                    }
                    if (data.role === roles.USER) {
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
}

// Function to check if user has logged in
export function checkLogin() {
    // Check if user is logged in and not an admin
    if (!localStorage.getItem('token')) {
        console.log('User is not logged in')
        window.location.href = '/login.html'; // Redirect to login page
    }
}

// Function to check if user is logged in and not an admin
export function checkIsAdmin() {
    if (localStorage.getItem('token')) {
        if (parseInt(localStorage.getItem('role')) !== roles.ADMIN) {
            window.location.href = '/index.html'; // Redirect to non-admin home page
        }
    } else {
        window.location.href = '/login.html'; // Redirect to login page
    }
}

// Function to handle logout
export function logout() {
    // Clear the authentication token from localStorage
    localStorage.clear();

    // Redirect the user to the login page or any other desired page
    window.location.href = '/login.html';
}

// Function to fetch roles and permissions
export function fetchRolesAndPermissions(token, existingRoleSelect, permissionsSelect) {
    fetch(`${apiUrl}/roles`, {
        headers: {
            Authorization: `Bearer ${token}`,
        }
    })
        .then(response => response.json())
        .then(roles => {
            existingRoleSelect.innerHTML = '<option value="">Select a Role</option>';
            roles.forEach(role => {
                const option = document.createElement('option');
                option.value = role.id;
                option.textContent = role.name;
                existingRoleSelect.appendChild(option);
            });
        });

    fetch(`${apiUrl}/permissions`, {
        headers: {
            Authorization: `Bearer ${token}`,
        }
    })
        .then(response => response.json())
        .then(permissions => {
            permissionsSelect.innerHTML = '';
            permissions.forEach(permission => {
                const option = document.createElement('option');
                option.value = permission.id;
                option.textContent = permission.name;
                permissionsSelect.append(option);
            });
        });
};

// Functions to handle action selection
export function handleActionSelection(actionSelect, createRoleSection, updateRoleSection, permissionSection) {
    actionSelect.addEventListener('change', () => {
        const action = actionSelect.value;

        if (action === 'create') {
            createRoleSection.style.display = 'block';
            updateRoleSection.style.display = 'none';
            permissionSection.style.display = 'block';
        } else if (action === 'update') {
            createRoleSection.style.display = 'none';
            updateRoleSection.style.display = 'block';
            permissionSection.style.display = 'block';
        } else {
            createRoleSection.style.display = 'none';
            updateRoleSection.style.display = 'none';
            permissionSection.style.display = 'none';
        };
    });
};

// Function to handle role selection
export function handleRoleSelection(token, existingRoleSelect, permissionsSelect) {
    existingRoleSelect.addEventListener('change', () => {
        const selectRoleId = existingRoleSelect.value;

        if (selectRoleId) {
            fetch(`${apiUrl}/rolePermissions/${selectRoleId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            })
                .then(response => response.json())
                .then(rolePermissions => {
                    for (let i = 0; i < permissionsSelect.options.length; i++) {
                        permissionsSelect.options[i].selected = false;
                    };

                    for (let i = 0; i < permissionsSelect.options.length; i++) {
                        const option = permissionsSelect.options[i];

                        // Check if the permissionId exists in the rolePermissions array
                        const permissionId = parseInt(option.value);
                        const isSelected = rolePermissions.some(permission => permission.permissionId === permissionId);

                        if (isSelected) {
                            option.selected = true;
                        };
                    };
                });
        };
    });
};

// Function to handle role form submission
export function handleRoleFormSubmit(event, actionSelect, existingRoleSelect, newRoleNameInput, permissionsSelect, token) {
    event.preventDefault();

    const action = actionSelect.value
    const selectedPermissions = [];
    for (let i = 0; i < permissionsSelect.options.length; i++) {
        const option = permissionsSelect.options[i];
        if (option.selected) {
            selectedPermissions.push(option.value);
        };
    };

    const allInputs = [actionSelect, existingRoleSelect, newRoleNameInput, permissionsSelect];

    allInputs.forEach((input) => {
        if (input.type !== 'submit') {
            input.disabled = true;
        }
    })

    if (action === 'create') {
        const newRoleName = newRoleNameInput.value.trim();

        if (!newRoleName) {
            action('Please enter a role name!');
            allInputs.forEach((input) => {
                input.disabled = false;
            });
            return;
        };

        fetch(`${apiUrl}/roles`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                roleName: newRoleName,
                permissions: selectedPermissions
            }),
        })
            .then((response) => response.json().then((data) => {
                if (!response.ok) {
                    alert(data.error);
                } else {
                    alert(data.message);
                    location.reload();
                };
            }))
            .catch((error) => {
                console.error('Error creating role:', error);
                alert(error);
            })
            .finally(() => {
                allInputs.forEach((input) => {
                    input.disabled = false;
                });
            });
    } else if (action === 'update') {
        const selectedRoleId = existingRoleSelect.value;

        if (!selectedRoleId) {
            alert('Please select a role to update!');
            allInputs.forEach((input) => {
                input.disabled = false;
            });
            return;
        };

        fetch(`${apiUrl}/roles/${selectedRoleId}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                newPermissions: selectedPermissions
            }),
        })
            .then((response) => response.json().then((data) => {
                if (!response.ok) {
                    alert(data.error);
                } else {
                    alert(data.message);
                    location.reload();
                };
            }))
            .catch((error) => {
                console.error('Error updating role:', error);
                alert(error);
            })
            .finally(() => {
                allInputs.forEach((input) => {
                    input.disabled = false;
                });
            });
    };
};