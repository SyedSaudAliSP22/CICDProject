const apiUrl = '.'; // Adjust this URL if your API is hosted elsewhere

const d = new Date();

let m = d.getMonth();
let y = d.getFullYear();
// let m = 11, y = 2012;

let firstDay = new Date(y, m, 1).getDay(), // getting first day of month
lastDate = new Date(y, m+1, 0).getDate() // getting last date of month

let tasksArray = [];

let months = [
    "January", "Febuary", "March", "April", 
    "May", "June", "July", "August", 
    "September", "October", "November", "December"
];



let tableCalender = "";

for(let i = 0; i < 6; i++){ // populate calender slots
    tableCalender += "<tr>";
    for(let j = 0; j < 7; j++){
        tableCalender += "<td id=td-"+(j+(i*7))+" onclick='showDeets(-1)'></td>";
    }
    tableCalender += "</tr>";
}

document.querySelector("table").innerHTML += tableCalender;
document.getElementById("dateNoow").innerHTML = months[m] + " ,  " + y; 



function changeMonth(value){

    console.log("function called");

    for(let i = 0; i < 42; i++){
        document.getElementById("td-" + i).innerHTML = ""; // The great cleansing
    }

    m += value;


    firstDay = new Date(y, m, 1).getDay(), // getting first day of month
    lastDate = new Date(y, m+1, 0).getDate() // getting last date of month


    if(m > 11)
    {
        m = 0;
        y += value;
    }
    else if(m < 0)
    {
        m = 11;
        y += value;
    }
    document.getElementById("dateNoow").innerHTML = months[m] + " ,  " + y

    
    for(let i = firstDay, j = 1; i < lastDate+firstDay; i++, j++){ // populating the table with numbers & stars

        document.getElementById("td-" + i).innerHTML = j;

        for (let k = 0; k < tasksArray.length; k++) {
            if (tasksArray[k].Year === y && tasksArray[k].Month === m && tasksArray[k].Day === j) {
                document.getElementById("td-" + i).innerHTML = "&#9733;"+j+"&#9733;"; 
                document.getElementById("td-" + i).setAttribute( "onClick", `javascript:showDeets(${tasksArray[k].Id})`); 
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
        for(let i = firstDay, j = 1; i < lastDate+firstDay; i++, j++){

            document.getElementById("td-" + i).innerHTML = j; // populating the table
        
            for (let k = 0; k < tasksArray.length; k++) {
                if (tasksArray[k].Year === y && tasksArray[k].Month === m && tasksArray[k].Day === j) {
                    document.getElementById("td-" + i).innerHTML = "&#9733;"+j+"&#9733;"; 
                    document.getElementById("td-" + i).setAttribute( "onClick", `javascript:showDeets(${tasksArray[k].Id})`);
                    console.log(`Comparing: j=${j}, tasksArray[k].Day=${tasksArray[k].Day}`);
                }
            }
        }
      })
      .catch((error) => console.error('Error fetching tasks:', error));
}getTaskDates();



function showDeets(taskId){
    if(taskId == -1){
        console.log("no tasks due on this date");
    }else{
        fetch(`${apiUrl}/tasks/${taskId}`)
          .then((response) => response.json())
          .then((task) => {
            console.log(task.name)
          })
          .catch((error) => console.error('Error fetching tasks:', error));
    }
}