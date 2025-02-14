const apiUrl = '.'; // Adjust this URL if your API is hosted elsewhere

// Function to populate the status options
function populateStatusOptions() {
  fetch(`${apiUrl}/statuses`)
    .then((response) => response.json())
    .then((statuses) => {
      const taskStatus = document.getElementById('taskStatus');
      statuses.forEach((status) => {
        const option = document.createElement('option');
        option.value = status.id;
        option.textContent = status.text;
        taskStatus.appendChild(option);
      });
    })
    .catch((error) => console.error('Error fetching statuses:', error));
}

// Function to populate the assignees options
function populateAssigneesOptions() {
  // Adjusted fetch API to sort the most available person at the top of the select option
  fetch(`${apiUrl}/persons`)
    .then((response) => response.json())
    .then((statuses) => {
      const assignee = document.getElementById('assignees');
      statuses.forEach((status) => {
        const option = document.createElement('option');
        option.value = status.id;
        option.textContent = status.name;
        assignee.appendChild(option);
      });
    })
    .catch((error) => console.error('Error fetching assignees:', error));
}

// Function to populate the tasks table
function populateTasksTable() {
  fetch(`${apiUrl}/tasks`)
    .then((response) => response.json())
    .then((tasks) => {
      const tasksTableBody = document.getElementById('tasksTableBody');
      const rowTemplate = document.getElementById('taskRowTemplate').content;
      const assigneeLiTemplate =
        document.getElementById('assigneeLiTemplate').content;
      tasksTableBody.innerHTML = ''; // Clear existing rows

      tasks.forEach((task) => {
        const row = document.importNode(rowTemplate, true);
        row.querySelector('.task-id').textContent = task.id;
        row.querySelector('.task-name').textContent = task.name;
        row.querySelector('.task-status').textContent = task.status.text;
        if (task.dueAt) {
          row.querySelector('.submit-button').onclick = () => {
            let isAssigneed = false;
            task.persons.forEach((person) => {
              console.log('Person Details: ', person);
              if (
                person.personId === parseInt(localStorage.getItem('member_id'))
              ) {
                isAssigneed = true;
                return;
              }
            });
            if (isAssigneed) {
              alert('You are assigneed to the task');
              //fetch grades
              fetch(
                `${apiUrl}/submit/gradeUser/${localStorage.getItem(
                  'member_id'
                )}/gradeTask/${task.id}`
              )
                .then((response) => {
                  return response.json();
                })
                .then((grade) => {
                  if (grade && grade.grade) {
                    fetch(`${apiUrl}/submit/avgGrade/${task.id}`)
                      .then((response) => {
                        return response.json();
                      })
                      .then((avgGrade) => {
                        if (grade.grade >= avgGrade._avg.grade) {
                          alert(
                            `Your grade is ${
                              grade.grade
                            }. Your grade is not lower than the average grade of ${parseFloat(
                              avgGrade._avg.grade.toFixed(3)
                            )} for this specific assignment. You can no longer submit files.`
                          );
                        } else {
                          alert(
                            `Your grade is ${
                              grade.grade
                            }. Your grade is lower than the average grade of ${parseFloat(
                              avgGrade._avg.grade.toFixed(3)
                            )} for this specific assignment. You can no longer submit files.`
                          );
                        }
                      });
                  } else {
                    //use this to open modal and show task information
                    submitTasksModal(task.id);
                  }
                });
            } else {
              alert('You are not assigneed to the task');
            }
          };
        } else {
          row.querySelector('.submit-button').onclick = () => {
            alert('This task is not assigneed by an assigneer');
          };
        }
        row.querySelector('.delete-button').onclick = function () {
          deleteTask(task.id);
        };
        row.querySelector('.update-button').onclick = function () {
          openUpdateTaskModal(task.id);
        };

        switch (task.status.text) {
          case 'Completed':
            row.querySelector('.task-status').style.background = '#04aa6d17';
            break;

          case 'On Hold':
            row.querySelector('.task-status').style.background = '#ff00350d';
            break;

          case 'Pending':
            row.querySelector('.task-status').style.background = '#ffc6000a';
            break;

          default:
            break;
        }

        const assigneeUl = row.querySelector('.task-assignees');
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
            updateButton.onclick = () =>
              openUpdateDependencyModal(dependency.id, task.id); // Open modal for updating
            dependencyItem.appendChild(updateButton);

            // Add delete button for the dependency
            const deleteButton = document.createElement('button');
            deleteButton.textContent = 'Delete';
            deleteButton.classList.add('delete-dependency-button');
            deleteButton.onclick = () =>
              deleteDependency(task.id, dependency.dependsOnTask.id);
            dependencyItem.appendChild(deleteButton);

            dependencyList.appendChild(dependencyItem);
          });
        }

        tasksTableBody.appendChild(row);
      });
    })
    .catch((error) => console.error('Error fetching tasks:', error));
}

function createAssigneeLi(assigneeLiTemplate, task, assignment) {
  const assigneeLi = document.importNode(assigneeLiTemplate, true);
  assigneeLi.querySelector('.assigneeName').textContent =
    assignment.person.name;
  assigneeLi.querySelector('.unassignButton').onclick = function () {
    fetch(`${apiUrl}/tasks/${task.id}/assignee/${assignment.person.id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    }).then(populateTasksTable);
  };
  return assigneeLi;
}

// Function to add a new task
function addTask(event) {
  event.preventDefault();
  const taskName = document.getElementById('taskName').value;
  const taskStatus = document.getElementById('taskStatus').value;
  const selectedAssigneesOptions = document.querySelectorAll(
    '#assignees option:checked'
  );
  const selectedAssigneeIds = Array.from(selectedAssigneesOptions).map(
    (option) => +option.value
  );

  const selectedDependenciesOptions = document.querySelectorAll(
    '#dependencies option:checked'
  );
  const selectedDependencyIds = Array.from(selectedDependenciesOptions).map(
    (option) => +option.value
  );

  fetch(`${apiUrl}/tasks`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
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
      const dependencyPromises = selectedDependencyIds.map((dependsOnTaskId) =>
        fetch(`${apiUrl}/taskDependencies/${createdTask.id}/dependency`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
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
      document.getElementById('taskForm').reset(); // Reset the form
    })
    .catch((error) => {
      console.error('Error creating task:', error);
      alert(`Error: ${error.message}`); // Show error in an alert
    });
}

// Function to delete a task
function deleteTask(id) {
  fetch(`${apiUrl}/tasks/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
  })
    .then(() => {
      populateTasksTable(); // Refresh the table
    })
    .catch((error) => console.error('Error deleting task:', error));
}

function updateTask(id, name, statusId, assigneeId, addDependsOnTaskId) {
  // Step 1: Update the task
  fetch(`${apiUrl}/tasks/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify({
      statusId: parseInt(statusId),
      name: name,
    }),
  })
    .then((response) => {
      if (!response.ok) {
        return response.json().then((data) => {
          throw new Error(data.error || 'Failed to update task');
        });
      }
      return response.json();
    })
    .then(() => {
      // Step 2: Assign the task (only if update was successful)
      return fetch(`${apiUrl}/tasks/${id}/assignee/${assigneeId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      });
    })
    .then((response) => response.json())
    .then((task) => {
      if (!task || task.error) {
        throw new Error(task.error || 'Error assigning task');
      }

      // Step 3: Conditionally add dependency only if a valid task ID is provided
      if (addDependsOnTaskId && addDependsOnTaskId.trim() !== '') {
        return fetch(`${apiUrl}/taskDependencies/${id}/dependency`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
          body: JSON.stringify({ dependsOnTaskId: addDependsOnTaskId }),
        }).then((response) => {
          if (!response.ok) {
            return response.json().then((data) => {
              throw new Error(data.error || 'Failed to add dependency');
            });
          }
          return response.json();
        });
      }
    })
    .then(() => {
      populateTasksTable(); // Refresh the table after all steps are successful
    })
    .catch((error) => {
      console.error('Error:', error);
      alert(error.message); // Show the first error encountered
    });
}

//flag to know which filter was selected
let statusFlag = false;
let assigneeFlag = false;
let dateFlag = false;
//check if event listener exists
let eventListenerExists = false;
//object variable to save multiple filters
const filters = {};

// function to filter by status
function fetchTasksByFilter(data) {
  //encode the data so that it can be sent to the router function
  const queryData = encodeURIComponent(JSON.stringify(data));
  fetch(`${apiUrl}/tasks/filters/${queryData}`, {
    headers: {
      'Content-Type': 'application/json',
    },
  })
    .then((response) => {
      return response.json();
    })
    .then((body) => {
      const taskList = body.tasks;
      const tasksTableBody = document.getElementById('tasksTableBody');
      const rowTemplate = document.getElementById('taskRowTemplate').content;
      const assigneeLiTemplate =
        document.getElementById('assigneeLiTemplate').content;
      tasksTableBody.innerHTML = ''; // Clear existing rows
      taskList.forEach((taskItem) => {
        const row = document.importNode(rowTemplate, true);
        //assign task properties
        row.querySelector('.task-id').textContent = taskItem.id;
        row.querySelector('.task-name').textContent = taskItem.name;
        row.querySelector('.task-status').textContent = taskItem.status.text;
        row.querySelector('.delete-button').onclick = () => {
          deleteTask(taskItem.id);
        };
        row.querySelector('.update-button').onclick = () => {
          displayUpdateTask(taskItem.id);
        };
        //Ul is unordered list
        const assigneeUl = row.querySelector('.task-assignees');
        const assigneeList = taskItem.persons;
        assigneeList.forEach((person) => {
          //li is listed item
          const assigneeLi = createAssigneeLi(
            assigneeLiTemplate,
            taskItem,
            person
          );
          assigneeUl.appendChild(assigneeLi);
        });
        const dependencyList = row.querySelector('.task-dependencies');
        dependencyList.innerHTML = ''; //clear existing items
        if (taskItem.dependencies.length > 0) {
          taskItem.dependencies.forEach((dependency) => {
            const dependencyItem = document.createElement('li');
            dependencyItem.textContent = dependency.dependsOnTask.name; // show name of dependency task
            dependencyItem.appendChild(dependencyList);
          });
        }
        tasksTableBody.appendChild(row);
      });
    })
    .catch((error) => {
      console.error('Error fetching Tasks By Status: ', error);
    });
}

//create the filter button
function createFilterButton(form) {
  const button = document.createElement('button');
  button.setAttribute('id', 'btnFilter');
  button.setAttribute('type', 'button'); // Ensure it's not a form submit button
  const buttonText = document.createTextNode('Filter');
  button.appendChild(buttonText);
  form.append(button);
  //create new line for specific inputs
  const brElement = document.createElement('br');
  brElement.setAttribute('id', 'btnBr');
  form.append(brElement);
}

//create eventlistener element based on filter options
function listenerEvent() {
  if (!eventListenerExists) {
    document.getElementById('btnFilter').addEventListener('click', () => {
      if (statusFlag) {
        const statusValue = document.getElementById('taskStatusFilter').value;
        filters.status = statusValue;
      } else {
        //remove status value
        delete filters.status;
      }
      if (assigneeFlag) {
        const assigneeValue =
          document.getElementById('taskAssigneeFilter').value;
        filters.assignee = assigneeValue;
      } else {
        //remove assignee value
        delete filters.assignee;
      }
      if (dateFlag) {
        const minDateValue = document.getElementById('taskDateFilterMin').value;
        const maxDateValue = document.getElementById('taskDateFilterMax').value;
        filters.startDate = minDateValue;
        filters.endDate = maxDateValue;
      } else {
        //remove date values
        delete filters.startDate;
        delete filters.endDate;
      }
      fetchTasksByFilter(filters);
    });
    eventListenerExists = true;
  }
}

window.statusSelected = function statusSelected() {
  statusFlag = true;
  document.getElementById('myDropdown').classList.toggle('show');
  const formFilter = document.getElementById('Filter');
  if (!formFilter.querySelector('#btnFilter')) {
    createFilterButton(formFilter);
  }
  //check if taskStatusFilter element exists to prevent duplicates
  if (!formFilter.querySelector('#taskStatusFilter')) {
    const selectStatusLabel = document.createElement('label');
    selectStatusLabel.setAttribute('for', 'taskStatusFilter');
    selectStatusLabel.textContent = 'Task Status: ';
    const selectStatusFilter = document.createElement('select');
    //id of this select statement is taskStatus
    selectStatusFilter.setAttribute('id', 'taskStatusFilter');
    formFilter.appendChild(selectStatusLabel);
    formFilter.appendChild(selectStatusFilter);
    const statusList = [
      'Pending',
      'In Progress',
      'Completed',
      'On Hold',
      'OverDue',
    ];
    for (let i = 0; i < statusList.length; i++) {
      const option = document.createElement('option');
      // value of each options is based on the array value
      option.setAttribute('value', i + 1);
      const output = document.createTextNode(statusList[i].toUpperCase());
      option.appendChild(output);
      selectStatusFilter.appendChild(option);
    }
    const removeFilterBtn = document.createElement('button');
    removeFilterBtn.setAttribute('style', 'font-size:14px;color:red');
    removeFilterBtn.setAttribute('type', 'button');
    removeFilterBtn.setAttribute('id', 'removeStatusFilter');
    const removeFilterIcon = document.createElement('i');
    removeFilterIcon.classList.add('fas', 'fa-ban');
    removeFilterBtn.appendChild(removeFilterIcon);
    removeFilterBtn.addEventListener('click', () => {
      //make status flag false
      statusFlag = false;
      formFilter.removeChild(selectStatusLabel);
      formFilter.removeChild(selectStatusFilter);
      formFilter.removeChild(removeFilterBtn);
      //check if other input exists
      if (!assigneeFlag && !dateFlag) {
        const filterButton = document.getElementById('btnFilter');
        filterButton.remove();
        //remove br element for filter button
        const brFilter = document.getElementById('btnBr');
        brFilter.remove();
        eventListenerExists = false;
      }
      //remove br element for task input
      const br = document.querySelector('#brTaskStatus');
      br.remove();
    });
    formFilter.appendChild(removeFilterBtn);
    const brElement = document.createElement('br');
    brElement.setAttribute('id', 'brTaskStatus');
    formFilter.append(brElement);
    listenerEvent();
  }
};

window.assigneesSelected = function assigneesSelected() {
  assigneeFlag = true;
  document.getElementById('myDropdown').classList.toggle('show');
  const formFilter = document.getElementById('Filter');
  if (!formFilter.querySelector('#btnFilter')) {
    createFilterButton(formFilter);
  }
  if (!formFilter.querySelector('#taskAssigneeFilter')) {
    const inputAssigneeLabel = document.createElement('label');
    inputAssigneeLabel.textContent = 'Assignee Name: ';
    inputAssigneeLabel.setAttribute('for', 'taskAssigneeFilter');
    const inputAssigneeFilter = document.createElement('input');
    inputAssigneeFilter.setAttribute('id', 'taskAssigneeFilter');
    inputAssigneeFilter.setAttribute('type', 'text');
    inputAssigneeFilter.setAttribute('placeholder', 'Enter Assignee Name');
    formFilter.appendChild(inputAssigneeLabel);
    formFilter.appendChild(inputAssigneeFilter);
    const removeFilterBtn = document.createElement('button');
    removeFilterBtn.setAttribute('style', 'font-size:14px;color:red');
    removeFilterBtn.setAttribute('type', 'button');
    removeFilterBtn.setAttribute('id', 'removeAssigneeFilter');
    const removeFilterIcon = document.createElement('i');
    removeFilterIcon.classList.add('fas', 'fa-ban');
    removeFilterBtn.appendChild(removeFilterIcon);
    removeFilterBtn.addEventListener('click', () => {
      //make assignee flag false
      assigneeFlag = false;
      formFilter.removeChild(inputAssigneeLabel);
      formFilter.removeChild(inputAssigneeFilter);
      formFilter.removeChild(removeFilterBtn);
      //check if other input exists
      if (!statusFlag && !dateFlag) {
        const filterButton = document.getElementById('btnFilter');
        filterButton.remove();
        //remove br element for filter button
        const brFilter = document.getElementById('btnBr');
        brFilter.remove();
        eventListenerExists = false;
      }
      //remove br element for assignee input
      const br = document.querySelector('#brTaskAssignee');
      br.remove();
    });
    formFilter.appendChild(removeFilterBtn);
    const brElement = document.createElement('br');
    //create new line for specific inputs
    brElement.setAttribute('id', 'brTaskAssignee');
    formFilter.append(brElement);
    listenerEvent();
  }
};

window.createdDateSelected = function createdDateSelected() {
  dateFlag = true;
  document.getElementById('myDropdown').classList.toggle('show');
  const formFilter = document.getElementById('Filter');
  if (!formFilter.querySelector('#btnFilter')) {
    createFilterButton(formFilter);
  }
  if (
    !formFilter.querySelector('#taskDateFilterMin') &&
    !formFilter.querySelector('#taskDateFilterMax')
  ) {
    const startDateLabel = document.createElement('label');
    startDateLabel.textContent = 'Mininum Task Created Date: ';
    startDateLabel.setAttribute('for', 'taskDateFilterMin');
    const endDateLabel = document.createElement('label');
    endDateLabel.textContent = 'Maximum Task Created Date: ';
    endDateLabel.setAttribute('for', 'taskDateFilterMax');
    const startDateFilter = document.createElement('input');
    startDateFilter.setAttribute('id', 'taskDateFilterMin');
    startDateFilter.setAttribute('type', 'date');
    const endDateFilter = document.createElement('input');
    endDateFilter.setAttribute('id', 'taskDateFilterMax');
    endDateFilter.setAttribute('type', 'date');
    formFilter.appendChild(startDateLabel);
    formFilter.appendChild(startDateFilter);
    //add next input in new line
    const brStartElement = document.createElement('br');
    brStartElement.setAttribute('id', 'brTaskDateStart');
    formFilter.append(brStartElement);
    formFilter.appendChild(endDateLabel);
    formFilter.appendChild(endDateFilter);
    const removeFilterBtn = document.createElement('button');
    removeFilterBtn.setAttribute('style', 'font-size:14px;color:red');
    removeFilterBtn.setAttribute('type', 'button');
    removeFilterBtn.setAttribute('id', 'removeDateFilter');
    const removeFilterIcon = document.createElement('i');
    removeFilterIcon.classList.add('fas', 'fa-ban');
    removeFilterBtn.appendChild(removeFilterIcon);
    removeFilterBtn.addEventListener('click', () => {
      //make date flag false
      dateFlag = false;
      formFilter.removeChild(startDateLabel);
      formFilter.removeChild(startDateFilter);
      formFilter.removeChild(endDateLabel);
      formFilter.removeChild(endDateFilter);
      formFilter.removeChild(removeFilterBtn);
      //check if other input exists
      if (!statusFlag && !assigneeFlag) {
        const filterButton = document.getElementById('btnFilter');
        filterButton.remove();
        //remove br element for filter button
        const brFilter = document.getElementById('btnBr');
        brFilter.remove();
        eventListenerExists = false;
      }
      //remove br element for date input
      const brEnd = document.querySelector('#brTaskDateEnd');
      brEnd.remove();
      const brStart = document.querySelector('#brTaskDateStart');
      brStart.remove();
    });
    formFilter.appendChild(removeFilterBtn);
    const brEndElement = document.createElement('br');
    //create new line for specific inputs
    brEndElement.setAttribute('id', 'brTaskDateEnd');
    formFilter.append(brEndElement);
    listenerEvent();
  }
};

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
    .catch((error) =>
      console.error('Error fetching tasks for dependencies:', error)
    );
}

// Delete dependency for a specific task
function deleteDependency(taskId, dependsOnTaskId) {
  fetch(`${apiUrl}/taskDependencies/${taskId}/dependency/${dependsOnTaskId}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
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
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify({ newDependsOnTaskId }),
  })
    .then((response) => response.json())
    .then(() => {
      populateTasksTable(); // Refresh the table to reflect changes
    })
    .catch((error) => {
      console.error('Error updating dependency:', error);
      alert(error);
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
    .then((response) => response.json())
    .then((tasks) => {
      // Get all dependencies of the current task
      const currentTask = tasks.find((t) => t.id === currentTaskId); // Find the current task
      const existingDependencyIds =
        currentTask?.dependencies.map((dep) => dep.dependsOnTaskId) || []; // Get existing dependencies

      tasks
        .filter(
          (t) => !existingDependencyIds.includes(t.id) && t.id !== currentTaskId
        ) // Exclude the current task & dependencies
        .forEach((task) => {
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
    const newDependsOnTaskId =
      document.getElementById('newDependsOnTaskId').value;
    updateDependency(dependencyId, newDependsOnTaskId);
    modal.style.display = 'none';
  };
}

// Open the update modal for tasks
function openUpdateTaskModal(currentTaskId) {
  const modal = document.getElementById('updateTaskModal');
  modal.style.display = 'block';

  const nam = document.getElementById('newTaskName');
  nam.value = ''; // Clear existing options

  // Populate statuses in the dropdown
  const stat = document.getElementById('newStatuses');
  stat.innerHTML = ''; // Clear existing options

  // Populate assignees in the dropdown
  const assign = document.getElementById('newAssignees');
  assign.innerHTML = ''; // Clear existing options

  // Populate dependencies in the dropdown
  const depDropdown = document.getElementById('addDependsOnTaskId');
  depDropdown.innerHTML = ''; // Clear existing options

  fetch(`${apiUrl}/tasks/${currentTaskId}`)
    .then((response) => response.json())
    .then((task) => {
      console.log(task);
      nam.value = task.name;
    });

  fetch(`${apiUrl}/statuses`)
    .then((response) => response.json())
    .then((statuses) => {
      statuses.forEach((status) => {
        const option = document.createElement('option');
        option.value = status.id;
        option.textContent = status.text; // Display assignee name
        stat.appendChild(option);
      });
    });

  fetch(`${apiUrl}/persons`)
    .then((response) => response.json())
    .then((assignees) => {
      assignees.forEach((assignee) => {
        const option = document.createElement('option');
        option.value = assignee.id;
        option.textContent = assignee.name; // Display assignee name
        assign.appendChild(option);
      });
    });

  fetch(`${apiUrl}/tasks`)
    .then((response) => response.json())
    .then((tasks) => {
      // Find the current task
      const currentTask = tasks.find((t) => t.id === currentTaskId);
      const existingDependencyIds =
        currentTask?.dependencies.map((dep) => dep.dependsOnTaskId) || [];

      // Add an empty first option
      const emptyOption = document.createElement('option');
      emptyOption.value = '';
      emptyOption.textContent = '-- Select a Dependency --';
      depDropdown.appendChild(emptyOption);

      // Filter out the current task and its existing dependencies
      tasks
        .filter(
          (t) => !existingDependencyIds.includes(t.id) && t.id !== currentTaskId
        )
        .forEach((task) => {
          // Populate the other options
          const option = document.createElement('option');
          option.value = task.id;
          option.textContent = task.name; // Display task name
          depDropdown.appendChild(option);
        });
    });

  // Close modal when clicking on the close button
  document.querySelector('.close-task').onclick = () => {
    document.getElementById('updateTaskModal').style.display = 'none';
  };

  // Add event listener for clicks outside the modal to close it
  window.onclick = (event) => {
    const modal = document.getElementById('updateTaskModal');
    if (event.target === modal) {
      modal.style.display = 'none';
    }
  };

  // Handle form submission
  const form = document.getElementById('updateTaskForm');
  form.onsubmit = (e) => {
    e.preventDefault();
    const newName = document.getElementById('newTaskName').value;
    const newStatuses = document.getElementById('newStatuses').value;
    const newAssignees = document.getElementById('newAssignees').value;
    const addDependsOnTaskId =
      document.getElementById('addDependsOnTaskId').value;

    updateTask(
      currentTaskId,
      newName,
      newStatuses,
      newAssignees,
      addDependsOnTaskId
    );
    modal.style.display = 'none';
  };
}

//run the submit assignment modal
function submitTasksModal(taskId) {
  const modal = document.getElementById('submitTaskModal');
  modal.style.display = 'block';

  const dueDate = document.getElementById('dueDate');
  fetch(`${apiUrl}/tasks/${taskId}`)
    .then((response) => response.json())
    .then((task) => {
      dueDate.textContent = `Due Date: ${new Date(
        task.dueAt
      ).toLocaleString()}`;
    });

  // Close modal when clicking on the close button
  document.querySelector('.close-submit').onclick = () => {
    modal.style.display = 'none';
  };

  // Add event listener for clicks outside the modal to close it
  window.onclick = (e) => {
    if (e.target === modal) {
      modal.style.display = 'none';
    }
  };

  // Handle form submission
  const form = document.getElementById('submitTaskForm');
  form.onsubmit = (e) => {
    e.preventDefault();
    const formData = new FormData();
    const file = document.getElementById('submitFile').files[0];
    formData.append('submitFile', file);
    alert('File is submitted');
    fetch(
      `${apiUrl}/submit/${taskId}/assignee/${localStorage.getItem(
        'member_id'
      )}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: formData,
      }
    )
      .then((response) => {
        if (response.ok) {
          modal.style.display = 'none';
          window.location.reload();
        }
      })
      .catch((error) => {
        console.error(`Error sending file: ${error}`);
      });
  };
}

document.addEventListener('DOMContentLoaded', () => {
  // Populate the status options on page load
  populateStatusOptions();

  // Populate the assignees options on page load
  populateAssigneesOptions();

  // Populate the dependencies dropdown with all tasks
  populateDependenciesOptions();

  // Event listener for form submission
  document.getElementById('taskForm').addEventListener('submit', addTask);

  populateTasksTable();
});
