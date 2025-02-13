const auditLogApiUrl = ".";

// Fetch audit log data for visualization
function fetchAuditLogGraph() {
    fetch(`${auditLogApiUrl}/auditLogs`) // Use the correct API URL
        .then((response) => response.json())
        .then((graphData) => {
            console.log("Audit Log Graph Data:", graphData);
            renderAuditLogGraph(graphData);
        })
        .catch((error) => console.error("Error fetching audit log graph:", error));
}

// Render the audit log graph
function renderAuditLogGraph(graphData) {
    const width = 800;
    const height = 400;
    const margin = { top: 40, right: 30, bottom: 60, left: 60 };

    // Step 1: Aggregate operations for each date
    const aggregatedData = graphData.reduce((acc, d) => {
        const date = new Date(d.changedAt).setHours(0, 0, 0, 0); // Group by day (ignore time part)
        const operation = d.operation;

        // Initialize entry for the date if it doesn't exist
        if (!acc[date]) {
            acc[date] = { date: new Date(date), total: 0 };
        }

        // Increment the total operations for this date
        acc[date].total += 1;

        return acc;
    }, {});

    // Convert the aggregated data into an array
    const finalData = Object.values(aggregatedData);

    // Set up scales
    const xScale = d3.scaleTime()
        .domain(d3.extent(finalData, d => d.date))
        .range([margin.left, width - margin.right]);

    const yScale = d3.scaleLinear()
        .domain([0, d3.max(finalData, d => d.total)]) // Max of total operations
        .nice()
        .range([height - margin.bottom, margin.top]);

    // Select the SVG container
    const svg = d3.select("#auditLogGraph")
        .attr("width", width)
        .attr("height", height);

    // Clear previous content
    svg.selectAll("*").remove();

    // Add x-axis with angled date labels and smaller font size
    svg.append("g")
        .attr("transform", `translate(0,${height - margin.bottom})`)
        .call(d3.axisBottom(xScale).tickFormat(d3.timeFormat("%Y-%m-%d")))
        .selectAll("text")
        .style("text-anchor", "middle") // Center the text horizontally
        .attr("transform", "rotate(-45)") // Angle the labels
        .style("font-size", "10px") // Smaller font size
        .attr("dx", "-10px") // Adjust label positioning (horizontal shift)
        .attr("dy", "10px"); // Adjust label positioning (vertical shift)

    // Add y-axis
    svg.append("g")
        .attr("transform", `translate(${margin.left},0)`)
        .call(d3.axisLeft(yScale));

    // Line generator
    const line = d3.line()
        .x(d => xScale(d.date))
        .y(d => yScale(d.total)) // Use the aggregated total for each day
        .curve(d3.curveMonotoneX);

    // Draw the line
    svg.append("path")
        .datum(finalData)
        .attr("fill", "none")
        .attr("stroke", "#007bff") // Blue line
        .attr("stroke-width", 2)
        .attr("d", line);

    // Add points to the graph
    svg.selectAll("circle")
        .data(finalData)
        .enter()
        .append("circle")
        .attr("cx", d => xScale(d.date))
        .attr("cy", d => yScale(d.total))
        .attr("r", 5)
        .attr("fill", "#007bff")
        .append("title")
        .text(d => `Date: ${d3.timeFormat("%Y-%m-%d")(d.date)}\nTotal Operations: ${d.total}`);

    // Axis labels
    svg.append("text")
        .attr("x", width / 2)
        .attr("y", height - 10)
        .attr("text-anchor", "middle")
        .style("font-size", "14px")
        .text("Date");

    svg.append("text")
        .attr("x", -height / 2)
        .attr("y", 15)
        .attr("text-anchor", "middle")
        .attr("transform", "rotate(-90)")
        .style("font-size", "14px")
        .text("Number of Operations");
}

// Fetch audit log data when the page loads
document.addEventListener("DOMContentLoaded", () => {
    fetchAuditLogGraph();
});