const apiUrl = "."; // Adjust this URL if your API is hosted elsewhere

// Function to populate the status options
function populateStatusOptions() {
  fetch(`${apiUrl}/statuses`)
    .then((response) => response.json())
    .then((statuses) => {
      const taskStatus = document.getElementById("taskStatus");
      statuses.forEach((status) => {
        const option = document.createElement("option");
        option.value = status.id;
        option.textContent = status.text;
        taskStatus.appendChild(option);
      });
    })
    .catch((error) => console.error("Error fetching statuses:", error));
}

// Function to populate the assignees options
function populateAssigneesOptions() {
  fetch(`${apiUrl}/persons`)
    .then((response) => response.json())
    .then((statuses) => {
      const assignee = document.getElementById("assignees");
      statuses.forEach((status) => {
        const option = document.createElement("option");
        option.value = status.id;
        option.textContent = status.name;
        assignee.appendChild(option);
      });
    })
    .catch((error) => console.error("Error fetching assignees:", error));
}

// Function to populate the tasks table
function populateTasksTable() {
  fetch(`${apiUrl}/tasks`)
    .then((response) => response.json())
    .then((tasks) => {
      const tasksTableBody = document.getElementById("tasksTableBody");
      const rowTemplate = document.getElementById("taskRowTemplate").content;
      const assigneeLiTemplate =
        document.getElementById("assigneeLiTemplate").content;
      tasksTableBody.innerHTML = ""; // Clear existing rows

      tasks.forEach((task) => {
        const row = document.importNode(rowTemplate, true);
        row.querySelector(".task-id").textContent = task.id;
        row.querySelector(".task-name").textContent = task.name;
        row.querySelector(".task-status").textContent = task.status.text;
        row.querySelector(".delete-button").onclick = function () {
          deleteTask(task.id);
        };
        row.querySelector('.update-button').onclick = function () {
          displayUpdateTask(task.id);
        };

        const assigneeUl = row.querySelector(".task-assignees");
        task.persons.forEach((person) => {
          const assigneeLi = createAssigneeLi(assigneeLiTemplate, task, person);
          assigneeUl.appendChild(assigneeLi);
        });

        // Dependency Section
        const dependencyList = row.querySelector('.task-dependencies'); // Get existing list
        dependencyList.innerHTML = ''; // Clear existing list items

        if (task.dependencies.length > 0) {
          task.dependencies.forEach((dependency) => {
            const dependencyItem = document.createElement('li');
            dependencyItem.textContent = dependency.dependsOnTask.name; // Display name of the dependent task

            // Add update button for the dependency
            const updateButton = document.createElement('button');
            updateButton.textContent = 'Update';
            updateButton.classList.add('update-dependency-button');
            updateButton.onclick = () => openUpdateDependencyModal(dependency.id, task.id); // Open modal for updating
            dependencyItem.appendChild(updateButton);

            // Add delete button for the dependency
            const deleteButton = document.createElement('button');
            deleteButton.textContent = 'Delete';
            deleteButton.classList.add('delete-dependency-button');
            deleteButton.onclick = () => deleteDependency(task.id, dependency.dependsOnTask.id);
            dependencyItem.appendChild(deleteButton);


            dependencyList.appendChild(dependencyItem);
          });
        }

        tasksTableBody.appendChild(row);
      });
    })
    .catch((error) => console.error("Error fetching tasks:", error));
}

function createAssigneeLi(assigneeLiTemplate, task, assignment) {
  const assigneeLi = document.importNode(assigneeLiTemplate, true);
  assigneeLi.querySelector(".assigneeName").textContent =
    assignment.person.name;
  assigneeLi.querySelector(".unassignButton").onclick = function () {
    fetch(`${apiUrl}/tasks/${task.id}/assignee/${assignment.person.id}`, {
      method: "DELETE",
    }).then(populateTasksTable);
  };
  return assigneeLi;
}

// Function to add a new task
function addTask(event) {
  event.preventDefault();
  const taskName = document.getElementById("taskName").value;
  const taskStatus = document.getElementById("taskStatus").value;
  const selectedAssigneesOptions = document.querySelectorAll(
    "#assignees option:checked"
  );
  const selectedAssigneeIds = Array.from(selectedAssigneesOptions).map(
    (option) => +option.value
  );

  const selectedDependenciesOptions = document.querySelectorAll('#dependencies option:checked');
  const selectedDependencyIds = Array.from(selectedDependenciesOptions).map((option) => +option.value);

  fetch(`${apiUrl}/tasks`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: taskName,
      statusId: +taskStatus,
      assignedPersonId: selectedAssigneeIds,
    }),
  })
    .then((response) => response.json())
    .then((createdTask) => {
      // Send selected dependencies for the created task
      const dependencyPromises = selectedDependencyIds.map(dependsOnTaskId =>
        fetch(`${apiUrl}/taskDependencies/${createdTask.id}/dependency`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dependsOnTaskId }),
        })
      );

      // Wait for all dependencies to be created, then refresh the table
      return Promise.all(dependencyPromises);
    })
    .then((task) => {
      if (!task || task.error) {
        console.error('Error in response:', task?.error || 'Unknown error');
        return;
      }
      populateTasksTable(); // Refresh the table
      document.getElementById("taskForm").reset(); // Reset the form
    })
    .catch((error) => console.error("Error adding task:", error));
}

// Function to delete a task
function deleteTask(id) {
  fetch(`${apiUrl}/tasks/${id}`, {
    method: "DELETE",
  })
    .then(() => {
      populateTasksTable(); // Refresh the table
    })
    .catch((error) => console.error("Error deleting task:", error));
}

// Function for DISPLAYING update form
function displayUpdateTask(id) {

  fetch(`${apiUrl}/statuses`)
    .then((response) => response.json())
    .then((statuses) => {

      const taskStatus = document.getElementById('taskStatus');
      statuses.forEach((status) => {
        document.getElementById("statusUpdateChoices").innerHTML += `
          <input type="radio" id="status-${status.id}" name="updateTaskStatusChoice" value="${status.text}" onclick="updateTask(${id}, ${status.id})">
          <label for="${status.text}">${status.text}</label><br>
        `;
      });

    })
    .catch((error) => console.error('Error fetching statuses:', error));

  document.getElementById("updateTaskForm").style.opacity = '1';
}

// function to update task
function updateTask(id, statusId) {

  fetch(`${apiUrl}/tasks/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      statusId: parseInt(statusId)
    })
  })
    .then(() => {
      populateTasksTable(); // Refresh the table
    })
    .catch((error) => console.error('Error deleting task:', error));

  document.getElementById("updateTaskForm").style.opacity = '0';
  document.getElementById("statusUpdateChoices").innerHTML = '';
}


// document.addEventListener('DOMContentLoaded', () => {
//Ali's function
//flag to know which filter was selected
let statusFlag = false;
let AssigneeFlag = false;
//check if event listener exists
let eventListenerExists = false;
//object variable to save multiple filters
const filters = {};

  // function to filter by status
  function fetchTasksByFilter(data) {
    console.log(data);
    //encode the data so that it can be sent to the router function
    const queryData = encodeURIComponent(JSON.stringify(data));
    fetch(`${apiUrl}/tasks/filters/${queryData}`, {
      headers: {
        "Content-Type": "application/json",
      },
    })
      .then((response) => {
        return response.json();
      })
      .then((tasks) => {
        console.log("Tasks has been fetched: ", tasks);
      })
      .catch((error) => {
        console.error("Error fetching Tasks By Status: ", error);
      });
  }

  //create the filter button
  function createFilterButton(form) {
    const button = document.createElement("button");
    button.setAttribute("id", "btnFilter");
    button.setAttribute("type", "button"); // Ensure it's not a form submit button
    const buttonText = document.createTextNode("Filter");
    button.appendChild(buttonText);
    form.append(button);
    //create new line for specific inputs
    form.append(document.createElement("br"));
  }

  //create eventlistener element based on filter options
  function listenerEvent() {
    if (!eventListenerExists) {
      document.getElementById("btnFilter").addEventListener("click", () => {
        if (statusFlag) {
          const statusValue = document.getElementById("taskStatusFilter").value;
          alert(`The status selected is ${statusValue}`);
          filters.Status = statusValue;
        }
        if (AssigneeFlag) {
          const assigneeValue =
            document.getElementById("taskAssigneeFilter").value;
          alert(`The assingee selected is ${assigneeValue}`);
          filters.Assignee = assigneeValue;
        }
        console.log("Filter Values are: ", filters);
        fetchTasksByFilter(filters);
      });
      eventListenerExists = true;
    }
  }

  function statusSelected() {
    alert("Status is selected");
    statusFlag = true;
    document.getElementById("myDropdown").classList.toggle("show");
    const formFilter = document.getElementById("Filter");
    if (!formFilter.querySelector("#btnFilter")) {
      createFilterButton(formFilter);
    }
    //check if taskStatusFilter element exists to prevent duplicates
    if (!formFilter.querySelector("#taskStatusFilter")) {
      const selectStatusLabel = document.createElement("label");
      selectStatusLabel.setAttribute("for", "taskStatusFilter");
      selectStatusLabel.textContent = "Task Status: ";
      const selectStatusFilter = document.createElement("select");
      //id of this select statement is taskStatus
      selectStatusFilter.setAttribute("id", "taskStatusFilter");
      formFilter.appendChild(selectStatusLabel);
      formFilter.appendChild(selectStatusFilter);
      const statusList = ["Pending", "In Progress", "Completed", "On Hold"];
      for (let i = 0; i < statusList.length; i++) {
        let option = document.createElement("option");
        // value of each options is based on the array value
        option.setAttribute("value", i + 1);
        let output = document.createTextNode(statusList[i].toUpperCase());
        option.appendChild(output);
        selectStatusFilter.appendChild(option);
      }
      //create new line for specific inputs
      formFilter.append(document.createElement("br"));
      listenerEvent();
    }
  }

function assigneesSelected() {
  alert("Assignees is selected");
  AssigneeFlag = true;
  document.getElementById("myDropdown").classList.toggle("show");
  const formFilter = document.getElementById("Filter");
  if (!formFilter.querySelector("#btnFilter")) {
    createFilterButton(formFilter);
  }
  if (!formFilter.querySelector("#taskAssigneeFilter")) {
    const inputAssigneeLabel = document.createElement("label");
    inputAssigneeLabel.textContent = "Assignee Name: ";
    inputAssigneeLabel.setAttribute("for", "taskAssigneeFilter");
    const inputAssigneeFilter = document.createElement("input");
    inputAssigneeFilter.setAttribute("id", "taskAssigneeFilter");
    inputAssigneeFilter.setAttribute("type", "text");
    inputAssigneeFilter.setAttribute("placeholder", "Enter Assignee Name");
    formFilter.appendChild(inputAssigneeLabel);
    formFilter.appendChild(inputAssigneeFilter);
  }
  //create new line for specific inputs
  formFilter.append(document.createElement("br"));
  listenerEvent();
}

// Populate the dependencies dropdown with all tasks
function populateDependenciesOptions() {
  fetch(`${apiUrl}/tasks`)
    .then((response) => response.json())
    .then((tasks) => {
      const dependenciesSelect = document.getElementById('dependencies');
      tasks.forEach((task) => {
        const option = document.createElement('option');
        option.value = task.id;
        option.textContent = task.name;
        dependenciesSelect.appendChild(option);
      });
    })
    .catch((error) => console.error('Error fetching tasks for dependencies:', error));
}

// Delete dependency for a specific task
function deleteDependency(taskId, dependsOnTaskId) {
  fetch(`${apiUrl}/taskDependencies/${taskId}/dependency/${dependsOnTaskId}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
  })
    .then((response) => response.json())
    .then(() => {
      populateTasksTable(); // Refresh the table to reflect changes
    })
    .catch((error) => console.error('Error deleting dependency:', error));
}

function updateDependency(dependencyId, newDependsOnTaskId) {
  fetch(`${apiUrl}/taskDependencies/${dependencyId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ newDependsOnTaskId }),
  })
    .then((response) => response.json())
    .then(() => {
      populateTasksTable(); // Refresh the table to reflect changes
    })
    .catch((error) => {
      console.error('Error updating dependency:', error)
      alert(error)
    });
}


// Open the update modal
function openUpdateDependencyModal(dependencyId, currentTaskId) {
  const modal = document.getElementById('updateDependencyModal');
  modal.style.display = 'block';

  // Populate task dependencies in the dropdown
  const select = document.getElementById('newDependsOnTaskId');
  select.innerHTML = ''; // Clear existing options

  fetch(`${apiUrl}/tasks`)
    .then(response => response.json())
    .then(tasks => {
      // Get all dependencies of the current task
      const currentTask = tasks.find((t) => t.id === currentTaskId); // Find the current task
      const existingDependencyIds = currentTask?.dependencies.map((dep) => dep.dependsOnTaskId) || []; // Get existing dependencies

      tasks
        .filter((t) => !existingDependencyIds.includes(t.id) && t.id !== currentTaskId) // Exclude the current task & dependencies
        .forEach(task => {
          const option = document.createElement('option');
          option.value = task.id;
          option.textContent = task.name; // Display task name
          select.appendChild(option);
        });
    });

  // Close modal when clicking on the close button
  document.querySelector('.close-dependency').onclick = () => {
    document.getElementById('updateDependencyModal').style.display = 'none';
  };

  // Add event listener for clicks outside the modal to close it
  window.onclick = (event) => {
    const modal = document.getElementById('updateDependencyModal');
    if (event.target === modal) {
      modal.style.display = 'none';
    }
  };

  // Handle form submission
  const form = document.getElementById('updateDependencyForm');
  form.onsubmit = (e) => {
    e.preventDefault();
    const newDependsOnTaskId = document.getElementById('newDependsOnTaskId').value;
    updateDependency(dependencyId, newDependsOnTaskId);
    modal.style.display = 'none';
  };
}


  document.addEventListener("DOMContentLoaded", () => {
    // Populate the status options on page load
    populateStatusOptions();

  // Populate the assignees options on page load
  populateAssigneesOptions();

  // Populate the dependencies dropdown with all tasks
  populateDependenciesOptions();

    // Event listener for form submission
    document.getElementById("taskForm").addEventListener("submit", addTask);

  populateTasksTable();
})
// })
