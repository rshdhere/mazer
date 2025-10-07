// Fetch data from JSON and initialize charts
async function initializeCharts() {
  let chartData = {
    profileVisitChart: {
      data: [9, 20, 30, 20, 10, 20, 30, 20, 10, 20, 30, 20],
      categories: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    },
    visitorsProfile: {
      series: [70, 30],
      labels: ["Male", "Female"]
    }
  };

  // Try to fetch data from JSON
  try {
    const response = await fetch('/assets/data/data.json');
    const data = await response.json();
    if (data.dashboard.profileVisitChart) {
      chartData.profileVisitChart = data.dashboard.profileVisitChart;
    }
    if (data.dashboard.visitorsProfile) {
      chartData.visitorsProfile = data.dashboard.visitorsProfile;
    }
  } catch (error) {
    console.log('Using default chart data');
  }

  return chartData;
}

var optionsProfileVisit = {
  annotations: {
    position: "back",
  },
  dataLabels: {
    enabled: false,
  },
  chart: {
    type: "bar",
    height: 300,
  },
  fill: {
    opacity: 1,
  },
  plotOptions: {},
  series: [
    {
      name: "visits",
      data: [12, 25, 35, 28, 18, 26, 38, 32, 22, 30, 42, 35],
    },
  ],
  colors: "#435ebe",
  xaxis: {
    categories: [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ],
  },
  yaxis: {
    min: 0,
    max: 30,
  },
}
let optionsVisitorsProfile = {
  series: [65, 35],
  labels: ["Male", "Female"],
  colors: ["#435ebe", "#55c6e8"],
  chart: {
    type: "donut",
    width: "100%",
    height: "350px",
  },
  legend: {
    position: "bottom",
  },
  plotOptions: {
    pie: {
      donut: {
        size: "30%",
      },
    },
  },
}

var optionsEurope = {
  series: [
    {
      name: "series1",
      data: [310, 800, 600, 430, 540, 340, 605, 805, 430, 540, 340, 605],
    },
  ],
  chart: {
    height: 80,
    type: "area",
    toolbar: {
      show: false,
    },
  },
  colors: ["#5350e9"],
  stroke: {
    width: 2,
  },
  grid: {
    show: false,
  },
  dataLabels: {
    enabled: false,
  },
  xaxis: {
    type: "datetime",
    categories: [
      "2018-09-19T00:00:00.000Z",
      "2018-09-19T01:30:00.000Z",
      "2018-09-19T02:30:00.000Z",
      "2018-09-19T03:30:00.000Z",
      "2018-09-19T04:30:00.000Z",
      "2018-09-19T05:30:00.000Z",
      "2018-09-19T06:30:00.000Z",
      "2018-09-19T07:30:00.000Z",
      "2018-09-19T08:30:00.000Z",
      "2018-09-19T09:30:00.000Z",
      "2018-09-19T10:30:00.000Z",
      "2018-09-19T11:30:00.000Z",
    ],
    axisBorder: {
      show: false,
    },
    axisTicks: {
      show: false,
    },
    labels: {
      show: false,
    },
  },
  show: false,
  yaxis: {
    labels: {
      show: false,
    },
  },
  tooltip: {
    x: {
      format: "dd/MM/yy HH:mm",
    },
  },
}

let optionsAmerica = {
  ...optionsEurope,
  colors: ["#008b75"],
}
let optionsIndia = {
  ...optionsEurope,
  colors: ["#ffc434"],
}
let optionsIndonesia = {
  ...optionsEurope,
  colors: ["#dc3545"],
}

var chartProfileVisit = new ApexCharts(
  document.querySelector("#chart-profile-visit"),
  optionsProfileVisit
)
var chartVisitorsProfile = new ApexCharts(
  document.getElementById("chart-visitors-profile"),
  optionsVisitorsProfile
)
var chartEurope = new ApexCharts(
  document.querySelector("#chart-europe"),
  optionsEurope
)
var chartAmerica = new ApexCharts(
  document.querySelector("#chart-america"),
  optionsAmerica
)
var chartIndia = new ApexCharts(
  document.querySelector("#chart-india"),
  optionsIndia
)
var chartIndonesia = new ApexCharts(
  document.querySelector("#chart-indonesia"),
  optionsIndonesia
)

// Initialize charts with data from JSON
initializeCharts().then(chartData => {
  // Update Profile Visit chart with JSON data
  optionsProfileVisit.series = [{
    name: "visits",
    data: chartData.profileVisitChart.data
  }];
  optionsProfileVisit.xaxis.categories = chartData.profileVisitChart.categories;
  
  // Update Visitors Profile chart with JSON data
  optionsVisitorsProfile.series = chartData.visitorsProfile.series;
  optionsVisitorsProfile.labels = chartData.visitorsProfile.labels;
  
  // Recreate charts with updated options
  chartProfileVisit = new ApexCharts(
    document.querySelector("#chart-profile-visit"),
    optionsProfileVisit
  );
  chartVisitorsProfile = new ApexCharts(
    document.getElementById("chart-visitors-profile"),
    optionsVisitorsProfile
  );
  
  // Render all charts
  chartIndonesia.render();
  chartAmerica.render();
  chartIndia.render();
  chartEurope.render();
  chartProfileVisit.render();
  chartVisitorsProfile.render();
  
  // Make charts globally available for data binding (after render)
  window.chartProfileVisit = chartProfileVisit;
  window.chartVisitorsProfile = chartVisitorsProfile;
  
  console.log('Charts initialized with data:', chartData);
});
