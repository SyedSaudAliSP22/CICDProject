// Function to populate the audit log table
function populateAuditLogTable() {
  fetch('/auditLogs')
    .then((response) => response.json())
    .then((logs) => {
      const tableBody = document.querySelector('#auditLogTable tbody');
      tableBody.innerHTML = ''; // Clear existing rows

      logs.forEach((log) => {
        const row = document.createElement('tr');

        // Populate table cells
        row.innerHTML = `
          <td>${log.id}</td>
          <td>${log.transactionId}</td>
          <td>${log.tableName}</td>
          <td>${log.recordId}</td>
          <td>${log.operation}</td>
          <td>${JSON.stringify(log.oldData)}</td>
          <td>${JSON.stringify(log.newData)}</td>
          <td>${log.changedBy}</td>
          <td>${log.changedAt}</td>
          <td><button class="undo-button" data-log-id="${log.id}">Undo</button></td>
          <td><button class="redo-button" data-log-id="${log.id}">Redo</button></td>
        `;

        tableBody.appendChild(row);
      });

      // Attach event listeners to Undo buttons
      document.querySelectorAll('.undo-button').forEach((button) => {
        button.addEventListener('click', () => {
          const logId = button.getAttribute('data-log-id');
          undoAuditLog(logId);
        });
      });

      // Attach event listeners to Redo buttons
      document.querySelectorAll('.redo-button').forEach((button) => {
        button.addEventListener('click', () => {
          const logId = button.getAttribute('data-log-id');
          redoAuditLog(logId);
        });
      });
    })
    .catch((error) => console.error('Error fetching audit logs:', error));
}

// Function to send Undo request
function undoAuditLog(logId) {
  fetch(`/auditLogs/undo/${logId}`, {
    method: 'POST',
  })
    .then((response) => {
      if (response.ok) {
        alert('Undo successful!');
        populateAuditLogTable(); // Refresh the audit log table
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
  fetch(`/auditLogs/redo/${logId}`, {
    method: 'POST',
  })
    .then((response) => {
      if (response.ok) {
        alert('Redo successful!');
        populateAuditLogTable(); // Refresh the audit log table
      } else {
        return response.json().then((error) => {
          console.error('Error redoing action:', error);
          alert('Failed to undo action: ' + error.message);
        });
      }
    })
    .catch((error) => console.error('Error sending redo request:', error));
} 

// Load audit logs on page load
document.addEventListener('DOMContentLoaded', populateAuditLogTable);