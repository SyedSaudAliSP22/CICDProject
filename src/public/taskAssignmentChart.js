const apiUrl = ".";

// Fetch task count per person
function fetchTaskAssignmentData() {
    fetch(`${apiUrl}/persons/task-counts`)
        .then(response => response.json())
        .then(taskData => {
            console.log("Task Assignment Data:", taskData);
            if (!Array.isArray(taskData)) {
                console.error("Invalid task data format:", taskData);
                return; // Stop execution if data is not an array
            }
            renderTaskAssignmentChart(taskData);
        })
        .catch(error => console.error("Error fetching task assignment data:", error));
}

// Render Bar Chart
function renderTaskAssignmentChart(taskData) {
    const width = 800, height = 500;
    const margin = { top: 40, right: 20, bottom: 100, left: 60 };

    // Select or create SVG
    d3.select("#taskAssignmentChart").select("svg").remove();
    const svg = d3.select("#taskAssignmentChart")
        .append("svg")
        .attr("width", width)
        .attr("height", height);

    // Scales
    const x = d3.scaleBand()
        .domain(taskData.map(d => d.name))
        .range([margin.left, width - margin.right])
        .padding(0.2);

    const y = d3.scaleLinear()
        .domain([0, d3.max(taskData, d => d.taskCount)])
        .nice()
        .range([height - margin.bottom, margin.top]);

    // Bars
    svg.selectAll("rect")
        .data(taskData)
        .enter()
        .append("rect")
        .attr("x", d => x(d.name))
        .attr("y", d => y(d.taskCount))
        .attr("height", d => height - margin.bottom - y(d.taskCount))
        .attr("width", x.bandwidth())
        .attr("fill", "#69b3a2");

    // X-Axis
    svg.append("g")
        .attr("transform", `translate(0,${height - margin.bottom})`)
        .call(d3.axisBottom(x))
        .selectAll("text")
        .attr("transform", "rotate(-45)")
        .style("text-anchor", "end");

    // Y-Axis
    svg.append("g")
        .attr("transform", `translate(${margin.left},0)`)
        .call(d3.axisLeft(y).ticks(d3.max(taskData, d => d.taskCount), 1));

    // Title
    svg.append("text")
        .attr("x", width / 2)
        .attr("y", margin.top / 2)
        .attr("text-anchor", "middle")
        .style("font-size", "20px")
        .text("Number of Tasks Assigned per Person");
}

// Call fetch function on page load
document.addEventListener("DOMContentLoaded", fetchTaskAssignmentData);
