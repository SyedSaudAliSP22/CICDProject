// Function to populate the audit log table
function populateAuditLogTable() {
  fetch('/auditLogs')
    .then((response) => response.json())
    .then((logs) => {
      const tableBody = document.querySelector('#auditLogTable tbody');
      tableBody.innerHTML = ''; // Clear existing rows

      logs.forEach((log) => {
        const row = document.createElement('tr');

        // Function to handle null values
        const formatData = (data) => (data === null || data === undefined ? 'No relevant data' : JSON.stringify(data));

        // Check if this log is new (never undone before)
        const isNew = !localStorage.getItem(`status-${log.id}`);

        // Get button states from LocalStorage (or default values)
        let undoDisabled = localStorage.getItem(`undo-${log.id}`) === 'true';
        let redoDisabled = localStorage.getItem(`redo-${log.id}`) === 'true';

        // If log is new, set initial states: Undo enabled, Redo disabled
        if (isNew) {
          undoDisabled = false;
          redoDisabled = true;
          localStorage.setItem(`undo-${log.id}`, 'false');  // Enable Undo
          localStorage.setItem(`redo-${log.id}`, 'true');   // Disable Redo
          localStorage.setItem(`status-${log.id}`, 'created'); // Mark as created
        }

        // Populate table row
        row.innerHTML = `
          <td>${log.id}</td>
          <td>${log.transactionId}</td>
          <td>${log.tableName}</td>
          <td>${log.recordId}</td>
          <td>${log.operation}</td>
          <td>${formatData(log.oldData)}</td>
          <td>${formatData(log.newData)}</td>
          <td>${log.changedBy}</td>
          <td>${formatDateToSGT(log.changedAt)}</td>
          <td><button class="undo-button" data-log-id="${log.id}" ${undoDisabled ? 'disabled' : ''}>Undo</button></td>
          <td><button class="redo-button" data-log-id="${log.id}" ${redoDisabled ? 'disabled' : ''}>Redo</button></td>
        `;

        tableBody.appendChild(row);
      });

      attachUndoRedoListeners(); // Attach event listeners AFTER rendering
    })
    .catch((error) => console.error('Error fetching audit logs:', error));
}

// Function to format date in Singapore Time (SGT)
function formatDateToSGT(isoString) {
  if (!isoString) return 'No date available';

  const options = {
    timeZone: 'Asia/Singapore',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true, // Ensures AM/PM format
  };

  return new Intl.DateTimeFormat('en-SG', options).format(new Date(isoString));
}

// Function to attach event listeners
function attachUndoRedoListeners() {
  document.querySelectorAll('.undo-button').forEach((button) => {
    button.addEventListener('click', () => {
      const logId = button.getAttribute('data-log-id');
      undoAuditLog(logId);
    });
  });

  document.querySelectorAll('.redo-button').forEach((button) => {
    button.addEventListener('click', () => {
      const logId = button.getAttribute('data-log-id');
      redoAuditLog(logId);
    });
  });
}

// Function to send Undo request
function undoAuditLog(logId) {
  fetch(`/auditLogs/undo/${logId}`, { method: 'POST' })
    .then((response) => {
      if (response.ok) {
        alert('Undo successful!');

        // Update LocalStorage states
        localStorage.setItem(`undo-${logId}`, 'true');  // Disable Undo
        localStorage.setItem(`redo-${logId}`, 'false'); // Enable Redo

        updateButtonStates(logId);
      } else {
        return response.json().then((error) => {
          console.error('Error undoing action:', error);
          alert('Failed to undo action: ' + error.message);
        });
      }
    })
    .catch((error) => console.error('Error sending undo request:', error));
}

// Function to send Redo request
function redoAuditLog(logId) {
  fetch(`/auditLogs/redo/${logId}`, { method: 'POST' })
    .then((response) => {
      if (response.ok) {
        alert('Redo successful!');

        // Update LocalStorage states
        localStorage.setItem(`undo-${logId}`, 'false'); // Enable Undo
        localStorage.setItem(`redo-${logId}`, 'true');  // Disable Redo

        updateButtonStates(logId);
      } else {
        return response.json().then((error) => {
          console.error('Error redoing action:', error);
          alert('Failed to redo action: ' + error.message);
        });
      }
    })
    .catch((error) => console.error('Error sending redo request:', error));
}

// Function to update button states dynamically
function updateButtonStates(logId) {
  const undoButton = document.querySelector(`.undo-button[data-log-id="${logId}"]`);
  const redoButton = document.querySelector(`.redo-button[data-log-id="${logId}"]`);

  if (undoButton && redoButton) {
    undoButton.disabled = localStorage.getItem(`undo-${logId}`) === 'true';
    redoButton.disabled = localStorage.getItem(`redo-${logId}`) === 'true';
  }
}

// Load audit logs on page load
document.addEventListener('DOMContentLoaded', () => {
  populateAuditLogTable();
});
