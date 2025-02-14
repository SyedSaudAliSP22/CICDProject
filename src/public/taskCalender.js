const apiUrl = '.'; // Adjust this URL if your API is hosted elsewhere

const d = new Date();

let m = d.getMonth();
let y = d.getFullYear();
// m = 11, y = 2222;

let firstDay = new Date(y, m, 1).getDay(), // getting first day of month
    lastDate = new Date(y, m + 1, 0).getDate(); // getting last date of month

let tasksArray = [];

let months = [
    "January", "Febuary", "March", "April",
    "May", "June", "July", "August",
    "September", "October", "November", "December"
];



let tableCalender = "";

for (let i = 0; i < 6; i++) { // populate calender slots
    tableCalender += "<tr>";
    for (let j = 0; j < 7; j++) {
        tableCalender += "<td id=td-" + (j + (i * 7)) + " onclick='showDeets(-1)'></td>";
    }
    tableCalender += "</tr>";
}

document.querySelector("table").innerHTML += tableCalender;
document.getElementById("dateNoow").innerHTML = months[m] + " ,  " + y;



function changeMonth(value) {

    console.log("function called");

    for (let i = 0; i < 42; i++) {
        document.getElementById("td-" + i).innerHTML = ""; // The great cleansing
    }

    m += value;


    firstDay = new Date(y, m, 1).getDay(), // getting first day of month
        lastDate = new Date(y, m + 1, 0).getDate(); // getting last date of month


    if (m > 11) {
        m = 0;
        y += value;
    }
    else if (m < 0) {
        m = 11;
        y += value;
    }
    document.getElementById("dateNoow").innerHTML = months[m] + " ,  " + y;


    for (let i = firstDay, j = 1; i < lastDate + firstDay; i++, j++) { // populating the table with numbers & stars

        document.getElementById("td-" + i).innerHTML = j;

        for (let k = 0; k < tasksArray.length; k++) {
            if (tasksArray[k].Year === y && tasksArray[k].Month === m && tasksArray[k].Day === j) {
                document.getElementById("td-" + i).innerHTML = "&#9733;" + j + "&#9733;";
                document.getElementById("td-" + i).style.padding = "0 2.1vw 0 0";
                document.getElementById("td-" + i).setAttribute("onClick", `javascript:showDeets(${tasksArray[k].Id})`);
            }
        }
    }
};



// Function to populate the tasks table
function getTaskDates() {

    fetch(`${apiUrl}/tasks`)
        .then((response) => response.json())
        .then((tasks) => {

            tasks.forEach((task) => {
                let date = new Date(task.dueAt);
                tasksArray.push({
                    Year: date.getFullYear(),
                    Month: date.getMonth(),
                    Day: date.getDate(),
                    Id: task.id
                });
            });
            for (let i = firstDay, j = 1; i < lastDate + firstDay; i++, j++) {

                document.getElementById("td-" + i).innerHTML = j; // populating the table

                for (let k = 0; k < tasksArray.length; k++) {
                    if (tasksArray[k].Year === y && tasksArray[k].Month === m && tasksArray[k].Day === j) {
                        document.getElementById("td-" + i).innerHTML = "&#9733;" + j + "&#9733;";
                        document.getElementById("td-" + i).style.padding = "0 2.1vw 0 0";
                        document.getElementById("td-" + i).setAttribute("onClick", `javascript:showDeets(${tasksArray[k].Id})`);
                    }
                }
            }
        })
        .catch((error) => console.error('Error fetching tasks:', error));
} getTaskDates();



function showDeets(taskId) {
    document.getElementById("taskInfo").innerHTML = `
        <h1>Task Information</h1>
        <p>Tasks due this date: </p>
    `;
    if (taskId == -1) {
        console.log("no tasks due on this date");
        document.getElementById("taskInfo").innerHTML += `<p>no tasks due on this date</p>`;
    } else {
        fetch(`${apiUrl}/tasks/${taskId}`)

          .then((response) => response.json())
          .then((task) => {
            localStorage.setItem("selectedTask", task.name)
            localStorage.setItem("selectedTaskDeadline", task.dueAt.split("T")[0])
            document.getElementById("taskInfo").innerHTML += `

            .then((response) => response.json())
            .then((task) => {
                document.getElementById("taskInfo").innerHTML += `

                <p>------------------------------------</p>
                <p>${task.name}</p>
                <p>Created on: ${task.dateCreated.split("T")[0]}</p>
                <p>Due on: ${task.dueAt.split("T")[0]}</p>
                <button onclick="sendTextMessage()">Remind me on WhatsApp</button>
            `;
            })
            .catch((error) => console.error('Error fetching tasks:', error));
    }
}


function datediff(first, second) {        
    return Math.round((second - first) / (1000 * 60 * 60 * 24));
}
function parseDate(str) {
    let mdy = str+"".split('-');
    return new Date(mdy.split('-')[0], mdy.split('-')[1], mdy.split('-')[2]);
}



async function sendTextMessage() {

    const today = new Date();
    const dueDate = localStorage.getItem('selectedTaskDeadline');
    const formattedDate = today.toISOString().split('T')[0];

    if(datediff(parseDate(formattedDate), parseDate(dueDate)) > 3){   
        setTimeout(sendTextMessage, datediff(parseDate(today), parseDate(dueDate))-3 * 24 * 60 * 60 * 1000); // Delay till 3 days before the deadline
    }
    else{
        const token = "EAARKsZCZCGUmsBO3siUcwZBSaqAavoZBe9kqjV2SnVCJxIPpHCEYq9AK6N2ii3T2YTcP7o2v4YAQzLZBZAnWb1qIQG9rg6HZCqKZCjEwNG8pZB1GHZCN95jScV1bX1iR4er5XJvyi54yQ7iMnkuMtMsrG87fcZATdDFTANTz6sns9ZCggNksZCB1EylqZCibIrVtlxW0wJegZDZD"
        const response = await axios({
            url: 'https://graph.facebook.com/v22.0/573751322486275/messages',
            method: 'post',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            data: JSON.stringify({
                messaging_product: 'whatsapp',
                to: 6596993237,
                type: 'text',
                text: {
                    body: `Hey ${localStorage.getItem('username')} 👋, this is a gentle reminder that ${localStorage.getItem("selectedTask")} is due in 3 days or less.`
                }
            })
        })
    }

}
