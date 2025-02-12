const apiUrl = window.location.origin; // Adjust this URL if your API is hosted elsewhere

//function to populate page with submissions made by users
function populateSubmissions() {
  fetch(`${apiUrl}/submit/assignment`)
    .then((response) => {
      return response.json();
    })
    .then((assignmentSubmissions) => {
      const submission = document.getElementById('Submission');
      const row = document.createElement('div');
      row.classList.add('row');
      assignmentSubmissions.forEach((assignmentSubmission) => {
        const token = localStorage.getItem('token');
        const col = document.createElement('div');
        col.classList.add('col-md-4');
        const card = document.createElement('div');
        card.classList.add('card', 'p-3', 'mb-2');
        const dFlex = document.createElement('div');
        dFlex.classList.add('d-flex', 'justify-content-between');
        const flexRow = document.createElement('div');
        flexRow.classList.add('d-flex', 'flex-row', 'align-items-center');
        const ms2 = document.createElement('div');
        ms2.classList.add('ms-2', 'c-details');
        const h6 = document.createElement('h6');
        h6.textContent = `Student: ${assignmentSubmission.person.name}`;
        const assignmentSpan = document.createElement('span');
        assignmentSpan.textContent = `Assignment: ${assignmentSubmission.task.name}`;
        //have grading functionality
        const badge = document.createElement('div');
        badge.classList.add('badge');
        const grade = document.createElement('span');
        grade.textContent = 'Grade';
        grade.onclick = () => {
          while (true) {
            const grade = prompt(
              'On scale of 1 to 10, enter grade value regarding submission quality'
            );
            //if user input is valid
            if (parseInt(grade) >= 1 && parseInt(grade) <= 10) {
              fetch(`${apiUrl}/submit/grade/${assignmentSubmission.id}`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ grade: grade }),
              });
              alert('Grade Submitted');
              break;
            } //if user wants to exit
            else if (!grade) {
              break;
            } else {
              alert('input is invalid');
            }
          }
        };
        badge.append(grade);
        ms2.append(h6);
        ms2.append(assignmentSpan);
        flexRow.append(ms2);
        const mt3 = document.createElement('div');
        mt3.classList.add('mt-3');
        const button = document.createElement('button');
        if (
          new Date(assignmentSubmission.task.dueAt) >=
          new Date(assignmentSubmission.submittedAt)
        ) {
          button.classList.add('btn', 'btn-success');
        } else {
          //If students send incomplete work
          button.classList.add('btn', 'btn-danger');
        }
        button.textContent = 'Download File';
        button.onclick = () => {
          if (
            new Date(assignmentSubmission.task.dueAt) <
            new Date(assignmentSubmission.submittedAt)
          ) {
            alert('Student Submission is OverDue');
          }
          fetch(`${apiUrl}/submit/assignment/${assignmentSubmission.id}`)
            .then((response) => {
              return response.blob();
            })
            .then((blob) => {
              console.log(blob);
              const blobUrl = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = blobUrl;
              link.download = assignmentSubmission.fileName;
              document.body.appendChild(link);
              link.dispatchEvent(
                new MouseEvent('click', {
                  bubbles: true,
                  cancelable: true,
                  view: window,
                })
              );
              document.body.removeChild(link);
            });
        };
        mt3.append(button);
        dFlex.append(flexRow);
        dFlex.append(mt3);
        dFlex.append(badge);
        const mt5 = document.createElement('div');
        mt5.classList.add('mt-5');
        const text1 = document.createElement('span');
        text1.classList.add('text1');
        const calendar = document.createElement('i');
        calendar.classList.add('far', 'fa-calendar');
        const a1 = document.createElement('a');
        a1.textContent = ` Due At: ${new Date(
          assignmentSubmission.task.dueAt
        ).toLocaleString()}`;
        text1.append(calendar);
        text1.append(a1);
        const br = document.createElement('br');
        const text2 = document.createElement('span');
        text2.classList.add('text2');
        const clock = document.createElement('i');
        clock.classList.add('far', 'fa-clock');
        const a2 = document.createElement('a');
        a2.textContent = ` Submitted At: ${new Date(
          assignmentSubmission.submittedAt
        ).toLocaleString()}`;
        text2.append(clock);
        text2.append(a2);
        mt5.append(text1);
        mt5.append(br);
        mt5.append(text2);
        card.append(dFlex);
        card.append(mt5);
        col.append(card);
        row.append(col);
        submission.append(row);
      });
    });
}

document.addEventListener('DOMContentLoaded', () => {
  populateSubmissions();
});
