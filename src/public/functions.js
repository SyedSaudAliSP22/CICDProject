export const apiUrl = window.location.origin;

export const roles = {
  ADMIN: 1,
  USER: 2,
  ASSIGNEER: 3,
};

export function loadHeader() {
  const headerHTML = `
    <header class="custom-header">
      <div class="container">
        <nav class="nav">
          <a href="index.html" class="nav-link">Home</a>
          <a href="temporaryRoleRequest.html" class="nav-link">Temporary Role Request</a>
          <a href="auditLog.html" class="nav-link">Audit Log</a>
          <a href="dataVisualization.html" class="nav-link">View Graphs</a>
          <a href="taskCalender.html" class="nav-link">Task Calendar</a>
          <button id="logout-btn" class="logout-btn">Logout</button>
        </nav>
      </div>
    </header>
  `;

  document.body.insertAdjacentHTML("afterbegin", headerHTML);

  import("./functions.js").then(({ logout }) => {
    document.getElementById("logout-btn").addEventListener("click", logout);
  });
};

// Function to handle login
export function handleLogin(event) {
  event.preventDefault(); // Prevent form submission

  // Get email and password values
  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  // Send the request with the email and password as JSON data using fetch
  fetch(`${apiUrl}/persons/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email: email, password: password }),
  })
    // eslint-disable-next-line no-unused-vars
    .then(function (response) {
      // eslint-disable-next-line no-unused-vars
      if (response.status === 200) {
        response.json().then(function (data) {
          console.log(data.role);
          localStorage.setItem('token', data.token);
          localStorage.setItem('username', data.username);
          localStorage.setItem('email', data.email);
          localStorage.setItem('member_id', data.person_id);
          localStorage.setItem('role', data.role);
          localStorage.setItem('phone_no', data.phone_number);
          localStorage.setItem('data', JSON.stringify(data));

          if (data.role === roles.ADMIN) {
            // Redirect to admin page
            window.location.href = '/admin/index.html';
          }
          if (data.role === roles.USER) {
            // Redirect to non-admin home page
            window.location.href = '/index.html';
          }
          if (data.role === roles.ASSIGNEER) {
            window.location.href = '/assigneer/index.html';
          }
        });
      } else {
        // If fail, show the error message
        // eslint-disable-next-line no-unused-vars
        response.json().then(function (data) {
          alert(data.message);
          console.log(data.message);
        });
      }
    })
    // eslint-disable-next-line no-unused-vars
    .catch(function (error) {
      console.log(error);
    });
};

// Function to check if user has logged in
export function checkLogin() {
  // Check if user is logged in and not an admin
  if (!localStorage.getItem('token')) {
    console.log('User is not logged in');
    window.location.href = '/login.html'; // Redirect to login page
  }
};

// Function to check if user is logged in and not an admin
export function checkIsAdmin() {
  if (localStorage.getItem('token')) {
    if (parseInt(localStorage.getItem('role')) !== roles.ADMIN) {
      window.location.href = '/index.html'; // Redirect to non-admin home page
    }
  } else {
    window.location.href = '/login.html'; // Redirect to login page
  }
};

// Function to handle logout
export function logout() {
  // Clear the authentication token from localStorage
  localStorage.clear();

  // Redirect the user to the login page or any other desired page
  window.location.href = '/login.html';
};

// Function to fetch roles
export function fetchRoles(token, existingRoleSelect, filterCallback = null) {
  fetch(`${apiUrl}/roles`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
    .then((response) => response.json())
    .then((roles) => {
      existingRoleSelect.innerHTML =
        '<option value="" selected disabled>Select a Role</option>';

      let filteredRoles = roles;
      if (filterCallback) {
        filteredRoles = roles.filter(filterCallback);
      }

      filteredRoles.forEach((role) => {
        const option = document.createElement('option');
        option.value = role.id;
        option.textContent = role.name;
        existingRoleSelect.appendChild(option);
      });
    });
};

// Function to fetch permissions
export function fetchPermissions(token, permissionsSelect) {
  fetch(`${apiUrl}/permissions`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
    .then((response) => response.json())
    .then((permissions) => {
      permissionsSelect.innerHTML = '';
      permissions.forEach((permission) => {
        const option = document.createElement('option');
        option.value = permission.id;
        option.textContent = permission.name;
        permissionsSelect.append(option);
      });
    });
};

// Functions to handle action selection
export function handleActionSelection(
  actionSelect,
  createRoleSection,
  existingRoleSelect,
  newRoleNameInput,
  updateRoleSection,
  permissionSection,
  permissionsSelect
) {
  actionSelect.addEventListener('change', () => {
    const action = actionSelect.value;

    if (action === 'create') {
      createRoleSection.style.display = 'block';
      updateRoleSection.style.display = 'none';
      permissionSection.style.display = 'block';
      newRoleNameInput.required = true;
      existingRoleSelect.required = false;
      permissionsSelect.required = true;
    } else if (action === 'update') {
      createRoleSection.style.display = 'none';
      updateRoleSection.style.display = 'block';
      permissionSection.style.display = 'block';
      newRoleNameInput.required = false;
      existingRoleSelect.required = true;
      permissionsSelect.required = true;
    } else {
      createRoleSection.style.display = 'none';
      updateRoleSection.style.display = 'none';
      permissionSection.style.display = 'none';
      newRoleNameInput.required = false;
      existingRoleSelect.required = false;
      permissionsSelect.required = false;
    }
  });
};

// Function to handle role selection
export function handleRoleSelection(
  token,
  existingRoleSelect,
  permissionsSelect
) {
  existingRoleSelect.addEventListener('change', () => {
    const selectRoleId = existingRoleSelect.value;

    if (selectRoleId) {
      fetch(`${apiUrl}/rolePermissions/${selectRoleId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
        .then((response) => response.json())
        .then((rolePermissions) => {
          for (let i = 0; i < permissionsSelect.options.length; i++) {
            permissionsSelect.options[i].selected = false;
          }

          for (let i = 0; i < permissionsSelect.options.length; i++) {
            const option = permissionsSelect.options[i];

            // Check if the permissionId exists in the rolePermissions array
            const permissionId = parseInt(option.value);
            const isSelected = rolePermissions.some(
              (permission) => permission.permissionId === permissionId
            );

            if (isSelected) {
              option.selected = true;
            }
          }
        });
    }
  });
};

// Function to handle role form submission
export function handleRoleFormSubmit(
  event,
  actionSelect,
  existingRoleSelect,
  newRoleNameInput,
  permissionsSelect,
  token
) {
  event.preventDefault();

  const action = actionSelect.value;
  const selectedPermissions = [];
  for (let i = 0; i < permissionsSelect.options.length; i++) {
    const option = permissionsSelect.options[i];
    if (option.selected) {
      selectedPermissions.push(option.value);
    }
  }

  const allInputs = [
    actionSelect,
    existingRoleSelect,
    newRoleNameInput,
    permissionsSelect,
  ];

  allInputs.forEach((input) => {
    if (input.type !== 'submit') {
      input.disabled = true;
    }
  });

  if (action === 'create') {
    const newRoleName = newRoleNameInput.value.trim();

    if (!newRoleName) {
      action('Please enter a role name!');
      allInputs.forEach((input) => {
        input.disabled = false;
      });
      return;
    }

    fetch(`${apiUrl}/roles`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        roleName: newRoleName,
        permissions: selectedPermissions,
      }),
    })
      .then((response) =>
        response.json().then((data) => {
          if (!response.ok) {
            alert(data.error);
          } else {
            alert(data.message);
            location.reload();
          }
        })
      )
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
    }

    fetch(`${apiUrl}/roles/${selectedRoleId}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        newPermissions: selectedPermissions,
      }),
    })
      .then((response) =>
        response.json().then((data) => {
          if (!response.ok) {
            alert(data.error);
          } else {
            alert(data.message);
            location.reload();
          }
        })
      )
      .catch((error) => {
        console.error('Error updating role:', error);
        alert(error);
      })
      .finally(() => {
        allInputs.forEach((input) => {
          input.disabled = false;
        });
      });
  }
};

// Function to handle role request form submission
export function handleRoleRequestFormSubmit(
  event,
  existingRoleSelect,
  reason,
  token
) {
  event.preventDefault();

  const selectedRoleId = existingRoleSelect.value;
  const reasonValue = reason.value;

  const allInputs = [existingRoleSelect, reason];

  allInputs.forEach((input) => {
    if (input.type !== 'submit') {
      input.disabled = true;
    }
  });

  if (!selectedRoleId) {
    alert('Please select a role that you want to request for!');
    allInputs.forEach((input) => {
      input.disabled = false;
    });
    return;
  }

  fetch(`${apiUrl}/temporaryRoleRequest`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      requestedRole: selectedRoleId,
      reason: reasonValue,
    }),
  })
    .then((response) =>
      response.json().then((data) => {
        if (!response.ok) {
          alert(data.error);
        } else if (response.status === 400) {
          alert(data.error);
        } else {
          alert(data.message);
          location.reload();
        }
      })
    )
    .catch((error) => {
      console.error('Error creating role request:', error);
      alert(error);
    })
    .finally(() => {
      allInputs.forEach((input) => {
        input.disabled = false;
      });
    });
};

// Function to fetch role requests
export function fetchRoleRequests(token, queryParams = '') {
  console.log(queryParams);
  fetch(`/temporaryRoleRequest?${queryParams}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
    .then((response) => response.json())
    .then((body) => {
      const requests = body.roleRequests;

      if (requests.length === 0) {
        alert('No role requests found!');
        return;
      }

      const tbody = document.querySelector('#requests-list');
      tbody.innerHTML = '';

      requests.forEach((roleRequest) => {
        const row = document.createElement('tr');

        row.innerHTML = `
                    <td>${roleRequest.id}</td>
                    <td>${roleRequest.requestedRole.name}</td>
                    <td>${roleRequest.requester.name}</td>
                    <td>${roleRequest.reason}</td>
                    <td>${roleRequest.status}</td>
                    <td>
                        <button class="btn btn-success btn-sm" onclick="handleRequestAction('${roleRequest.requester.name}', '${roleRequest.requester.email}', ${roleRequest.id}, 'APPROVED')">Approve</button>
                        <button class="btn btn-danger btn-sm" onclick="handleRequestAction('${roleRequest.requester.name}', '${roleRequest.requester.email}', ${roleRequest.id}, 'REJECTED')">Reject</button>
                    </td>
                `;
        tbody.appendChild(row);
      });
    })
    .catch((error) => {
      console.error(error);
      alert(error.message);
      location.reload();
    });
};

// Handle filter form submission
export function handleFilterFormSubmission(token, event) {
  event.preventDefault();

  const formData = new FormData(document.getElementById('review-filter-form'));
  const status = Array.from(formData.getAll('status'));
  const requestor = formData.get('requestor');
  const requestedRoleId = formData.get('existing-role-select');

  const queryParams = new URLSearchParams({
    status: status.join(','),
    requestorName: requestor,
    requestedRoleId: requestedRoleId,
  }).toString();

  fetchRoleRequests(token, queryParams);
}

export function handleRequestAction(username, email, requestId, action, token) {
  if (!['APPROVED', 'REJECTED'].includes(action)) {
    alert('Invalid action!');
    return;
  }

  let adminResponse = null;

  // If rejecting, prompt for a reason
  if (action === 'REJECTED') {
    adminResponse = prompt('Please provide a reason for rejection:');
    if (!adminResponse) {
      alert('Rejection reason is required.');
      return;
    }
  }

  fetch(`${apiUrl}/temporaryRoleRequest/${requestId}/review`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      username: username,
      email: email,
      status: action,
      adminResponse: adminResponse,
    }),
  })
    .then((response) =>
      response.json().then((data) => {
        if (!response.ok) {
          alert(data.error || 'Failed to process the request.');
        } else {
          alert(data.message || `Request ${action} successfully!`);
          location.reload();
        }
      })
    )
    .catch((error) => {
      console.error('Error processing the request:', error);
      alert('An error occurred. Please try again.');
    });
};

export async function fetchAnalytics() {
  const token = localStorage.getItem('token');
  const response = await fetch(`${apiUrl}/roleAnalytics/dashboard`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  return await response.json();
};

export function renderRoleUsageChart(analytics) {
  const ctx = document.getElementById('roleUsageChart').getContext('2d');
  // eslint-disable-next-line no-undef
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: analytics.map(a => a.roleName),
      datasets: [{
        label: 'Requests',
        data: analytics.map(a => a._count.id)
      }]
    }
  });
};

export function renderProgressionPaths(paths) {
  const container = document.getElementById('progressionPaths');
  container.innerHTML = `
    <div class="progression-paths-container">
      ${paths.map((path, index) => `
        <div class="progression-path card mb-2">
          <div class="card-body">
            <div class="d-flex align-items-center justify-content-between" 
                 role="button" 
                 onclick="toggleTransitionDetails(${index})"
                 style="cursor: pointer;">
              <div class="path-labels">
                <span class="role-from">${path.from_role_name}</span>
                <span class="arrow mx-2">&rarr;</span>
                <span class="role-to">${path.to_role_name}</span>
              </div>
              <span class="badge bg-primary">${path.transition_count} transitions</span>
            </div>
            <div id="transition-details-${index}" class="transition-details mt-3" style="display: none;">
              <hr>
              <h6 class="mb-3">Transition Details:</h6>
              <div class="table-responsive">
                <table class="table table-sm">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>From Date</th>
                      <th>To Date</th>
                      <th>Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${path.person_names.map((name, i) => `
                      <tr>
                        <td>${name}</td>
                        <td>${new Date(path.start_dates[i]).toLocaleDateString()}</td>
                        <td>${new Date(path.end_dates[i]).toLocaleDateString()}</td>
                        <td>${path.durations[i]} days</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  `;

  // Toggle transition details for each path
  window.toggleTransitionDetails = function (index) {
    const detailsElement = document.getElementById(`transition-details-${index}`);
    if (detailsElement) {
      const isCurrentlyHidden = detailsElement.style.display === 'none';
      detailsElement.style.display = isCurrentlyHidden ? 'block' : 'none';
    }
  };
};
