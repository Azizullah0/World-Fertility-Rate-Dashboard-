
# Fertility Rate Visualization (1960-2020)

An interactive D3.js line chart exploring global fertility trends across countries over six decades.


##  Features

- Multi-Country Trends Simultaneously display fertility rates for multiple nations
- Interactive Highlighting: Hover over lines to temporarily highlight countries
- persistent Selectio: Click lines to lock country highlights and labels
- Temporal Zooming: Brushable context area for examining specific decades
- Responsive Design: Dark-themed visualization optimized for data exploration



### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Local web server (for CSV loading)

### Installation
1. Clone or download the project files
2. Ensure all files are in the same directory:
   - index.html
   - style.css 
   - vis.js
   - world_fertility_rate_1960_2020.csv
   - d3.min.js
3. Serve via local web server:
   # Using Python
   python -m http.server 9000
   # Using Node.js
   npx http-server