const width = 600;
const height = 400;

const modal = d3.select("#modal");
const closeModalBtn = d3.select(".close");
const backButton = d3.select("#backButton");

closeModalBtn.on("click", () => {
  modal.style("display", "none");
});

backButton.on("click", () => {
  modal.style("display", "none");
});

function showModal(countryName, countryData, selectedYear) {
  modal.style("display", "block");
  
  drawBarChart(countryName, countryData, selectedYear);
}


const mapContainer = d3
  .select("#map")
  .style("width", "50vw")
  .style("height", "100%");

const svg = mapContainer
  .append("svg")
  .attr("preserveAspectRatio", "xMidYMid meet")
  .attr("viewBox", `0 0 ${width} ${height}`)
  .style("width", "100%")
  .style("height", "100%");

const tooltip = d3.select(".tooltip");
let salesData;

function groupByYearForCountry(countryData, selectedYear) {
  let totalRevenue = 0;
  let totalCost = 0;
  let totalProfit = 0;
  if (countryData) {
    countryData.forEach((item) => {
      const orderYear = new Date(item["Order Date"]).getFullYear();
      if (orderYear === selectedYear) {
        totalRevenue += item["Total Revenue"];
        totalCost += item["Total Cost"];
        totalProfit += item["Total Profit"];
      }
    });
  }
  return {totalRevenue, totalCost,totalProfit};
}

function groupByProductTypeForCountry(countryData, selectedYear) {
  const productTypeMap = {};
  countryData.forEach((item) => {
    const orderYear = new Date(item["Order Date"]).getFullYear();
    if (orderYear === selectedYear) {
      const productType = item["Item Type"];
      if (!productTypeMap[productType]) {
        productTypeMap[productType] = 0;
      }
      productTypeMap[productType] += item["Units Sold"];
    }
  });
  return Object.entries(productTypeMap).map(([product, total]) => ({
    product,
    total,
  }));
}
function drawBarChart(countryName, countryData, selectedYear) {
  const modalContent = d3.select(".modal-content");
 
  // Remove any existing charts inside the modal content
  modalContent.selectAll(".chart").remove();

  

  const chartWidth = 300; // Adjust as needed
  const chartHeight = 200; // Adjust as needed
  const margin = { top: 20, right: 20, bottom: 40, left: 60 };

  // Extract all unique product categories from the data
  const uniqueCategories = [...new Set(countryData.map(d => d["Item Type"]))];

  // Filter data based on the selected year
  const filteredData = countryData.filter(d => new Date(d["Order Date"]).getFullYear() === selectedYear);

  // Create a mapping of categories to their values
  const categoryValueMap = {};
  uniqueCategories.forEach(category => {
      const categoryData = filteredData.find(d => d["Item Type"] === category);
      categoryValueMap[category] = categoryData ? categoryData["Units Sold"] : null;
  });

  // Prepare the product data in the format required for the chart
  const productData = uniqueCategories.map(category => ({
      product: category,
      total: categoryValueMap[category]
  }));
  

  // Append SVG to the modal content
  const svg = modalContent
      .append("svg")
      .attr("class", "chart")
      .attr("preserveAspectRatio", "xMidYMid meet")
      .attr("viewBox", `0 0 ${chartWidth} ${chartHeight}`)
      .style("width", "50%")
      .style("height", "50%")
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

  const x = d3
      .scaleBand()
      .domain(uniqueCategories)
      .range([0, chartWidth - margin.left - margin.right])
      .padding(0.1);

  const y = d3
      .scaleLinear()
      .domain([0, d3.max(productData, d => d.total === null ? 0 : d.total)])
      .nice()
      .range([chartHeight - margin.top - margin.bottom, 0]);

  const color = d3.scaleOrdinal(d3.schemeCategory10);

  // Draw the bars
  svg
      .selectAll(".bar")
      .data(productData)
      .enter()
      .append("rect")
      .attr("class", "bar")
      .attr("x", d => x(d.product))
      .attr("y", d => d.total === null ? y(0) : y(d.total))
      .attr("width", x.bandwidth())
      .attr("height", d => d.total === null ? 0 : y(0) - y(d.total))
      .attr("fill", d => color(d.product));

  // Add "No data" text
  svg
      .selectAll(".no-data")
      .data(productData.filter(d => d.total === null))
      .enter()
      .append("text")
      .attr("class", "no-data")
      .attr("x", d => x(d.product) + x.bandwidth() / 2)
      .attr("y", y(0) - 10)
      .attr("text-anchor", "middle")
      .attr("dy", "0.35em");

  // Add X axis
  svg
      .append("g")
      .attr("class", "x-axis")
      .attr("transform", `translate(0,${chartHeight - margin.top - margin.bottom})`)
      .call(d3.axisBottom(x))
      .selectAll("text")
      .attr("transform", "rotate(-45)")
      .style("text-anchor", "end")
      
      

  // Add Y axis
  svg
      .append("g")
      .attr("class", "y-axis")
      .call(d3.axisLeft(y))
      .append("text")
      .attr("fill", "#000")
      .attr("transform", "rotate(-90)")
      .attr("y", -2)
      .attr("dy", "-4em")
      .attr("text-anchor", "end")
      .text("Units Sold");
}



// Load data and draw map
d3.json("grouped_data.json").then(function (data) {
  salesData = data;

  d3.json("europe_geo_filtered.json").then(function (data) {
    const projection = d3.geoMercator().fitSize([width, height], data);
    const path = d3.geoPath().projection(projection);

    // Draw map
    svg
      .selectAll("path")
      .data(data.features)
      .enter()
      .append("path")
      .attr("d", path)
      .attr("fill", function (d) {
        return "lightblue"; // Default color
      })
      .attr("stroke", "white")
      .attr("stroke-width", 0.5)
      .style("cursor", "pointer")
      .on("mouseover", function (event, d) {
        const countryName = d.properties.NAME;
        tooltip

          .style("opacity", 1)
          .style('cursor', 'pointer')
          .html(countryName)
          .style("left", `${event.clientX + 10}px`)
          .style("top", `${event.clientY - 20}px`)
          ;
      })
      .on("mousemove", function (event) {
        tooltip
          .style("left", `${event.clientX + 10}px`)
          .style("top", `${event.clientY - 20}px`);
      })
      .on("mouseout", function () {
        tooltip.style("opacity", 0);
      })
      .on("click", function (event, d) {
        const countryName = d.properties.NAME;
        const selectedYear = parseInt(document.getElementById("slider").value);
        const countrySalesData = salesData[countryName];
        const {totalRevenue} = groupByYearForCountry(
          countrySalesData,
          selectedYear
        );
        document.getElementById(
          "revenue-display"
        ).textContent = `Total Revenue (${selectedYear}) for ${countryName}: $${totalRevenue}`;
        showModal(countryName, countrySalesData, selectedYear);
      });
  });
});

const labels = ['Total Revenue', 'Total Cost', 'Total Profit'];

const slider = d3.select("#slider");
const sliderValue = d3.select("#slider-value").select("span");
const slider2 = d3.select("#slider2");
const slider2Value = document.querySelector('#slider2-value span');

slider.on("input", function () {
  const value = +this.value;
  sliderValue.text(value);
  updateColorScale(value);

  const selectedCountry = d3.select("#revenue-display").text().split(" ")[5];
  if (selectedCountry && salesData[selectedCountry]) {
    drawBarChart(selectedCountry, salesData[selectedCountry], value);
  }
});

slider2.on("input", function() {
  const value = parseInt(this.value, 10);
  console.log("Selected value:", value); // Log the selected value to the console
  const options = document.querySelectorAll('#rangeValues option');
  const selectedOption = Array.from(options).find(option => parseInt(option.value, 10) === value);
  const selectedText = selectedOption.textContent; 
  console.log("Selected text:", selectedText); // Log the selected text to the console
  slider2Value.textContent = selectedText; 
});



const initialValue = 2010;
slider.property("value", initialValue);
sliderValue.text(initialValue);


function updateColorScale(year) {
  const allRevenues = [];
  const allCosts=[];
  const allProfits=[];
  svg.selectAll("path").each(function (d) {
    const countryName = d.properties.NAME;
    const countrySalesData = salesData[countryName];
    const {totalRevenue, totalCost, totalProfit} = groupByYearForCountry(countrySalesData, year);
    allRevenues.push(totalRevenue);
    allCosts.push(totalCost);
    allProfits.push(totalProfit);
  });

  const highestRevenue = Math.max(...allRevenues);
  const lowestRevenue = Math.min(...allRevenues);

  const colorScale = d3
    .scaleLinear()
    .range(["lightblue", "darkblue"])
    .domain([lowestRevenue, highestRevenue]);

  // Update legend text
  d3.select("#legend-min").text(lowestRevenue.toLocaleString());
  d3.select("#legend-max").text(highestRevenue.toLocaleString());

  // Update legend gradient
  const legendGradient = d3.select(".color-gradient");
  legendGradient.style(
    "background",
    `linear-gradient(to right, ${colorScale(lowestRevenue)}, ${colorScale(
      highestRevenue
    )})`
  );

  svg.selectAll("path").attr("fill", function (d) {
    const countryName = d.properties.NAME;
    const countrySalesData = salesData[countryName];
    const {totalRevenue} = groupByYearForCountry(countrySalesData, year);
    return colorScale(totalRevenue); // Update color
  });
}



updateColorScale(initialValue); // Initialize color scale
