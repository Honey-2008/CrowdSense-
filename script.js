const searchForm = document.getElementById("searchForm");
const locationInput = document.getElementById("locationInput");
const searchStatus = document.getElementById("searchStatus");
const resultsBox = document.getElementById("results");
const selectedLocation = document.getElementById("selectedLocation");
const crowdLevel = document.getElementById("crowdLevel");
const reportTime = document.getElementById("reportTime");
const reportStatus = document.getElementById("reportStatus");

let selectedPlace = null;

// A location's coordinates create a consistent key for its saved report.
function getReportKey(place) {
  return "crowdsense_" +
    Number(place.lat).toFixed(3) + "_" +
    Number(place.lon).toFixed(3);
}

function refreshCrowdReport() {
  if (!selectedPlace) return;

  const savedReport = localStorage.getItem(getReportKey(selectedPlace));
  const report = savedReport ? JSON.parse(savedReport) : null;

  if (!report) {
    crowdLevel.textContent = "No recent report";
    reportTime.textContent = "No report is saved for this location in this browser.";
    return;
  }

  crowdLevel.textContent = report.level + " crowd (community report)";
  reportTime.textContent = "Reported: " + new Date(report.time).toLocaleString();
}

function selectLocation(place) {
  selectedPlace = place;
  selectedLocation.textContent = place.display_name;
  resultsBox.innerHTML = "";
  searchStatus.textContent = "Location selected successfully.";
  reportStatus.textContent = "";
  refreshCrowdReport();
}

searchForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  const query = locationInput.value.trim();
  if (!query) return;

  searchStatus.textContent = "Searching locations...";
  resultsBox.innerHTML = "";

  try {
    const searchUrl =
      "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&q=" +
      encodeURIComponent(query);

    const response = await fetch(searchUrl, {
      headers: { "Accept": "application/json" }
    });

    if (!response.ok) {
      throw new Error("Location search service is unavailable.");
    }

    const places = await response.json();

    if (places.length === 0) {
      searchStatus.textContent = "No locations found. Try a more specific name.";
      return;
    }

    searchStatus.textContent = "Select the correct location from the results:";

    places.forEach(function(place) {
      const resultButton = document.createElement("button");
      resultButton.type = "button";
      resultButton.className = "result-item";
      resultButton.textContent = place.display_name;
      resultButton.addEventListener("click", function() {
        selectLocation(place);
      });
      resultsBox.appendChild(resultButton);
    });
  } catch (error) {
    searchStatus.textContent =
      "Could not search now. Check your internet connection and try again.";
  }
});

document.querySelectorAll(".level-buttons button").forEach(function(button) {
  button.addEventListener("click", function() {
    if (!selectedPlace) {
      reportStatus.textContent = "Please search and select a location first.";
      return;
    }

    const report = {
      level: button.dataset.level,
      time: Date.now()
    };

    localStorage.setItem(getReportKey(selectedPlace), JSON.stringify(report));
    refreshCrowdReport();
    reportStatus.textContent = "Your report was saved on this device.";
  });
});
