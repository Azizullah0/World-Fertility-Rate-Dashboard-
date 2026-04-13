// Chart dimensions
const margin = { top: 40, right: 10, bottom: 210, left: 250 },
      margin2 = { top: 450, right: 10, bottom: 40, left: 250 },
      width = 1200 - margin.left - margin.right,
      height = 600 - margin.top - margin.bottom,
      height2 = 600 - margin2.top - margin2.bottom;

// Creating SVG container
const svg = d3.select("#chart")
  .attr("width", width + margin.left + margin.right)
  .attr("height", height + margin.top + margin.bottom);

const focus = svg.append("g")
  .attr("transform", `translate(${margin.left},${margin.top})`);

const context = svg.append("g")
  .attr("transform", `translate(${margin2.left},${margin2.top})`);

// Loading and process the CSV file
d3.csv("world_fertility_rate_1960_2020.csv").then(rawData => {
  const data = [];
  rawData.forEach(row => {
    const country = row["Country Name"];
    for (const [key, value] of Object.entries(row)) {
      if (!isNaN(+key)) { 
        data.push({
          Country: country,
          Year: +key,
          FertilityRate: +value || null
        });
      }
    }
  });

  
  const cleanData = data.filter(d => d.FertilityRate);

  // Scaleing
  const x = d3.scaleLinear()
    .domain(d3.extent(cleanData, d => d.Year))
    .range([0, width]);

  const y = d3.scaleLinear()
    .domain([0, d3.max(cleanData, d => d.FertilityRate)]).nice()
    .range([height, 0]);

  const x2 = d3.scaleLinear().domain(x.domain()).range([0, width]);
  const y2 = d3.scaleLinear().domain(y.domain()).range([height2, 0]);

  const color = d3.scaleOrdinal(d3.schemeTableau10);

  //  Axes
  const xAxis = d3.axisBottom(x).tickFormat(d3.format("d"));
  const yAxis = d3.axisLeft(y);
  const xAxis2 = d3.axisBottom(x2).tickFormat(d3.format("d"));

// X-axis with ticks
focus.append("g")
  .attr("transform", `translate(0,${height})`)
  .attr("class", "x axis")
  .call(xAxis);

// X-axis label positioned with margin
focus.append("text")
  .attr("x", width / 2)
  .attr("y", height + margin.bottom) 
  .attr("fill", "#eaeaea")
  .attr("text-anchor", "middle")
  .style("font-size", "14px")
  .text("Years");


  focus.append("g")
    .attr("class", "y axis")
    .call(yAxis)
    .append("text")
    .attr("x", -30)
    .attr("y", -10)
    .attr("fill", "#eaeaea")
    .text("Fertility Rate (Births per Woman)")
    .style("font-size", "14px")

  // Grouping data by country
  const countries = Array.from(d3.group(cleanData, d => d.Country));

  // Line generator
  const line = d3.line()
    .defined(d => !isNaN(d.FertilityRate))
    .x(d => x(d.Year))
    .y(d => y(d.FertilityRate));

  //  Draw main chart lines
  const paths = focus.selectAll(".line")
    .data(countries)
    .enter()
    .append("path")
    .attr("class", "line")
    .attr("stroke", (d, i) => color(i))
    .attr("d", d => line(d[1]));

  //  Tooltip text
  const tooltip = focus.append("text")
    .attr("class", "tooltip")
    .style("display", "none");

  // Hover and click interactions
  paths
    .on("mouseover", function (event, d) {
      d3.selectAll(".line").classed("highlighted", false);
      d3.select(this).classed("highlighted", true);
      tooltip
        .style("display", null)
        .attr("x", width - 150)
        .attr("y", y(d[1][d[1].length - 1].FertilityRate))
        .text(d[0]);
    })
    .on("mouseout", function () {
      if (!d3.select(this).classed("locked"))
        d3.select(this).classed("highlighted", false);
      tooltip.style("display", "none");
    })
    .on("click", function (event, d) {
      const isLocked = d3.select(this).classed("locked");
      d3.selectAll(".line").classed("locked", false);
      if (!isLocked) {
        d3.select(this).classed("locked", true)
          .classed("highlighted", true);
        tooltip
          .style("display", null)
          .attr("x", width - 150)
          .attr("y", y(d[1][d[1].length - 1].FertilityRate))
          .text(d[0]);
      }
    });

  //  Context area (for brushing)
  const line2 = d3.line()
    .x(d => x2(d.Year))
    .y(d => y2(d.FertilityRate));

  context.selectAll(".line")
    .data(countries)
    .enter()
    .append("path")
    .attr("class", "line")
    .attr("stroke", (d, i) => color(i))
    .attr("d", d => line2(d[1]));

  context.append("g")
    .attr("transform", `translate(0,${height2})`)
    .attr("class", "x axis")
    .call(xAxis2);

  //  Brush for zooming
  const brush = d3.brushX()
    .extent([[0, 0], [width, height2]])
    .on("brush end", brushed);

  context.append("g")
    .attr("class", "brush")
    .call(brush);

  function brushed(event) {
    if (event.selection) {
      const [x0, x1] = event.selection.map(x2.invert);
      x.domain([x0, x1]);
      focus.selectAll(".line").attr("d", d => line(d[1]));
      focus.select(".x.axis").call(xAxis);
    }
  }
});
