// Fetch audit logs and populate the table
async function fetchAuditLogs() {
    try {
      const response = await fetch('/auditLogs');
      const logs = await response.json();
  
      const tableBody = document.querySelector('#auditLogTable tbody');
      tableBody.innerHTML = ''; // Clear existing rows
  
      logs.forEach(log => {
        const row = document.createElement('tr');
  
        row.innerHTML = `
          <td>${log.id}</td>
          <td>${log.transactionId || '-'}</td>
          <td>${log.tableName}</td>
          <td>${log.recordId || '-'}</td>
          <td>${log.operation}</td>
          <td>${JSON.stringify(log.oldData)}</td>
          <td>${JSON.stringify(log.newData)}</td>
          <td>${log.changedBy || '-'}</td>
          <td>${new Date(log.changedAt).toLocaleString()}</td>
        `;
  
        tableBody.appendChild(row);
      });
    } catch (error) {
      console.error('Error fetching audit logs:', error);
    }
  }
  
  // Load audit logs on page load
  document.addEventListener('DOMContentLoaded', fetchAuditLogs);
  