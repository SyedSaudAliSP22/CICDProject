const apiUrl = ".";

/* 
    Credit to Andrew Chen:
    https://www.youtube.com/watch?v=y2-sgZh49dQ

    https://www.youtube.com/watch?v=1vHjMxe-4kI

    Credit to D3.js: https://d3js.org/d3-force/simulation
*/

/* 
    Data Visualization using (D3.js) library

    If the library does not work, use "npm install d3"

    Then in this file, import * as d3 from "d3";
*/

// Fetch id and name of tasks and task dependencies
function fetchTaskDependencyGraph() {
    fetch(`${apiUrl}/taskDependencies/graph`)
        .then((response) => response.json())
        .then((graphData) => {
            console.log("Task Dependency Graph:", graphData);
            renderDependencyGraph(graphData);
        })
        .catch((error) => console.error("Error fetching task dependency graph:", error));
}

// Display Graph
function renderDependencyGraph(graphData) {
    const nodes = [];
    const links = [];

    // Prepare nodes and links from the graph data
    graphData.forEach((task) => {
        nodes.push({ id: task.taskId, name: task.taskName });
        task.dependencies.forEach((dep) => {
            links.push({ source: task.taskId, target: dep.dependsOnTaskId });
        });
    });

    // Set up the D3.js force-directed graph
    const width = 800;
    const height = 600;

    const svg = d3.select("#dependencyGraph").attr("width", width).attr("height", height);

    // Add background color to the SVG container
    svg.append("rect")
        .attr("width", width)
        .attr("height", height)
        .attr("fill", "#f0f0f0"); // light gray

    // Define an arrow marker
    svg.append("defs").selectAll("marker")
        .data(["arrowhead"])
        .enter().append("marker")
        .attr("id", "arrowhead")
        .attr("viewBox", "0 -5 10 10")
        .attr("refX", 30)  // This defines where the arrow will appear
        .attr("refY", 0)
        .attr("orient", "auto")
        .attr("markerWidth", 12) //size of arrow
        .attr("markerHeight", 12) //size of arrow
        .append("path")
        .attr("d", "M0,-5L10,0L0,5")
        .attr("fill", "#aaa");

    // Initialize the D3 force simulation for the graph layout
    const simulation = d3.forceSimulation(nodes)
        .force("link", d3.forceLink(links).id((d) => d.id).distance(100)) // Link force with a distance of 100px between nodes
        .force("charge", d3.forceManyBody().strength(-100)) // Repulsive force between nodes (negative strength for repulsion)
        .force("center", d3.forceCenter(width / 2, height / 2)); // Center the graph in the SVG container

    // Create links (dependencies) between nodes and apply arrow markers
    const link = svg
        .selectAll("line")
        .data(links)
        .enter()
        .append("line")
        .style("stroke", "#aaa")
        .style("marker-end", "url(#arrowhead)"); // Apply arrow marker

    // Create nodes (tasks) as circles with a radius of 10px
    const node = svg
        .selectAll("circle")
        .data(nodes)
        .enter()
        .append("circle")
        .attr("r", 10)
        .style("fill", "#69b3a2") // Node color (greenish)
        .call(d3.drag() // drag animation of nodes
            .on("start", (event, d) => {
                if (!event.active) simulation.alphaTarget(0.3).restart();
                d.fx = d.x;
                d.fy = d.y;
            })
            .on("drag", (event, d) => {
                d.fx = event.x;
                d.fy = event.y;
            })
            .on("end", (event, d) => {
                if (!event.active) simulation.alphaTarget(0);
                d.fx = null;
                d.fy = null;
            })
        );

    // Create labels for each node (task names)
    const label = svg
        .selectAll("text")
        .data(nodes)
        .enter()
        .append("text")
        .text((d) => d.name)
        .attr("x", 15)
        .attr("y", 8);

    // Update positions of links, nodes, and labels during each tick of the simulation
    simulation.on("tick", () => {
        link
            .attr("x1", (d) => d.source.x)
            .attr("y1", (d) => d.source.y)
            .attr("x2", (d) => d.target.x)
            .attr("y2", (d) => d.target.y);

        node.attr("cx", (d) => d.x).attr("cy", (d) => d.y);
        label.attr("x", (d) => d.x + 15).attr("y", (d) => d.y + 8);
    });
}


document.addEventListener("DOMContentLoaded", () => {

    // Call this function when the page loads
    fetchTaskDependencyGraph();

});