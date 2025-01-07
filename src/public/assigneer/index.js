const apiUrl = 'http://localhost:3000'; // Adjust this URL if your API is hosted elsewhere
// Function to populate the assignees options
function populateAssigneesOptions() {
  fetch(`${apiUrl}/persons`)
    .then((response) => response.json())
    .then((assignees) => {
      const assigneeElement = document.getElementById('assignees');
      assignees.forEach((assignee) => {
        const option = document.createElement('option');
        option.value = assignee.id;
        option.textContent = assignee.name;
        assigneeElement.appendChild(option);
      });
    })
    .catch((error) => console.error('Error fetching assignees:', error));
}

function addTask(event) {
  event.preventDefault();
  const taskName = document.getElementById('taskName').value;
  const dueDate = document.getElementById('dueDate').value;
  const selectedAssigneesOptions = document.querySelectorAll(
    '#assignees option:checked'
  );
  const selectedAssigneeIds = Array.from(selectedAssigneesOptions).map(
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
      //set task status to pending
      statusId: 1,
      assignedPersonId: selectedAssigneeIds,
      dueAt: dueDate,
    }),
  })
    .then((response) => response.json())
    .then((createdTask) => {
      console.log('Created Task: ', createdTask);
      document.getElementById('taskForm').reset();
    })
    .catch((error) => console.error('Error adding task:', error));
}

document.addEventListener('DOMContentLoaded', () => {
  populateAssigneesOptions();

  // Event listener for form submission
  document.getElementById('taskForm').addEventListener('submit', addTask);
});
