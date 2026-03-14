export default class DashboardView {
  // ! Displaying the countries options
  async displayCountriesOptions(list) {
    let select = document.getElementById("global-country");
    let options = `<option value="">Select Country</option>`;
    for (let i = 0; i < list.length; i++) {
      options += `<option value="${list[i].countryCode}">${list[i].countryCode.toLowerCase()} - ${list[i].name}</option>`;
    }
    select.innerHTML = options;
  }

  // ! Displaying the country details
  async displayCountryDetails(data) {
    let countryDetails = document.getElementById("dashboard-country-info");
    let html = ``;

    const currency = Object.values(data[0].currencies)[0];
    const language = Object.values(data[0].languages)[0];

    const borders = data[0].borders
      ? // ! map through the borders and create a span for each border with a data-code attribute
        data[0].borders
          .map(
            (b) =>
              `<span class="extra-tag border-tag clickable-neighbor" data-code="${b.toLowerCase()}" style="cursor: pointer;">${b}</span>`,
          )
          .join("")
      : "No Borders";

    // ! display local time of selected country

    html += `
                          <div class="dashboard-country-header">
                <img src="https://flagcdn.com/w160/${data[0].altSpellings[0].toLowerCase()}.png" alt="${data[0].name.common}" class="dashboard-country-flag">
                <div class="dashboard-country-title">
                  <h3>${data[0].name.common}</h3>
                  <p class="official-name">${data[0].name.official}</p>
                  <span class="region"><i class="fa-solid fa-location-dot"></i>${data[0].region} • ${data[0].subregion}</span>
                </div>
              </div>
              
              <div class="dashboard-local-time">
                <div class="local-time-display">
                  <i class="fa-solid fa-clock"></i>
                  <span class="local-time-value" id="country-local-time"></span>
                  <span class="local-time-zone">UTC${data[0].timezones[0] === "UTC" ? "+00:00" : data[0].timezones[0].replace("UTC", "")}</span>
                </div>
              </div>
              
              <div class="dashboard-country-grid">
                <div class="dashboard-country-detail">
                  <i class="fa-solid fa-building-columns"></i>
                  <span class="label">Capital</span>
                  <span class="value">${data[0].capital ? data[0].capital[0] : "N/A"}</span>
                </div>
                <div class="dashboard-country-detail">
                  <i class="fa-solid fa-users"></i>
                  <span class="label">Population</span>
                  <span class="value">${data[0].population.toLocaleString()}</span>
                </div>
                <div class="dashboard-country-detail">
                  <i class="fa-solid fa-ruler-combined"></i>
                  <span class="label">Area</span>
                  <span class="value">${data[0].area.toLocaleString()} km²</span>
                </div>
                <div class="dashboard-country-detail">
                  <i class="fa-solid fa-globe"></i>
                  <span class="label">Continent</span>
                  <span class="value">${data[0].region}</span>
                </div>
                <div class="dashboard-country-detail">
                  <i class="fa-solid fa-phone"></i>
                  <span class="label">Calling Code</span>
                  <span class="value">${data[0].idd.root}${data[0].idd.suffixes ? data[0].idd.suffixes[0] : ""}</span>
                </div>
                <div class="dashboard-country-detail">
                  <i class="fa-solid fa-car"></i>
                  <span class="label">Driving Side</span>
                  <span class="value">${data[0].car.side}</span>
                </div>
                <div class="dashboard-country-detail">
                  <i class="fa-solid fa-calendar-week"></i>
                  <span class="label">Week Starts</span>
                  <span class="value">${data[0].startOfWeek}</span>
                </div>
              </div>
              
              <div class="dashboard-country-extras">
                <div class="dashboard-country-extra">
                  <h4><i class="fa-solid fa-coins"></i> Currency</h4>
                  <div class="extra-tags">
                    <span class="extra-tag">${currency.name} (${currency.symbol})</span>
                  </div>
                </div>
                <div class="dashboard-country-extra">
                  <h4><i class="fa-solid fa-language"></i> Languages</h4>
                  <div class="extra-tags">
                    <span class="extra-tag">${language}</span>
                  </div>
                </div>
                <div class="dashboard-country-extra">
                  <h4><i class="fa-solid fa-map-location-dot"></i> Neighbors</h4>
                  <div class="extra-tags">
                    ${borders}
                  </div>
                </div>
              </div>
              
              <div class="dashboard-country-actions">
                <a href="https://www.google.com/maps/place/${data[0].name.common}" target="_blank" class="btn-map-link">
                  <i class="fa-solid fa-map"></i> View on Google Maps
                </a>
              </div>
            `;

    countryDetails.innerHTML = html;

    // Start the local clock for the selected country
    if (data[0].timezones && data[0].timezones.length > 0) {
      this.startCountryClock(data[0].timezones[0]);
    }
  }

  // ! Update the City Dropdown with the capital
  updateCityDropdown(capital) {
    const citySelect = document.getElementById("global-city");
    if (capital) {
      citySelect.innerHTML = `<option value="${capital}" selected>${capital}</option>`;
    } else {
      citySelect.innerHTML = `<option value="" selected>No Capital</option>`;
    }
  }

  // ! Update the small box at bottom of search
  updateSelectedDestination(data) {
    const destinationBox = document.getElementById("selected-destination");
    const flagImg = document.getElementById("selected-country-flag");
    const countryNameParams = document.getElementById("selected-country-name");
    const cityNameParams = document.getElementById("selected-city-name");

    if (!data || !data[0]) return;
    const country = data[0];
    const capital = country.capital ? country.capital[0] : "N/A";

    // !
    if (destinationBox) {
      destinationBox.classList.remove("hidden");
      destinationBox.style.display = "flex";
    }

    flagImg.src = country.flags.png;
    flagImg.alt = country.name.common;
    countryNameParams.innerText = country.name.common;
    cityNameParams.innerText = `• ${capital}`;
  }

  // ! default design of Dashboard
  resetDashboard() {
    // Reset Dropdowns
    if (this.countryClockInterval) clearInterval(this.countryClockInterval);
    const countrySelect = document.getElementById("global-country");
    const citySelect = document.getElementById("global-city");
    if (countrySelect) countrySelect.value = "";
    if (citySelect)
      citySelect.innerHTML = `<option value="">Select City</option>`;

    // Hide Selected
    const destinationBox = document.getElementById("selected-destination");
    if (destinationBox) {
      destinationBox.classList.add("hidden");
      destinationBox.style.display = "none";
    }

    // display country details
    const countryDetails = document.getElementById("dashboard-country-info");
    if (countryDetails) {
      countryDetails.innerHTML = `
        <div class="placeholder-content" style="text-align: center; padding: 3rem 1rem;">
          <div class="placeholder-icon" style="background: #f3f4f6; width: 80px; height: 80px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem; color: #9ca3af; font-size: 2rem;">
            <i class="fa-solid fa-globe"></i>
          </div>
          <p style="color: #6b7280; font-size: 1.1rem;">Select a country to view detailed information</p>
        </div>
      `;
    }

    // Reset Stats
    const statHolidays = document.getElementById("stat-holidays");
    if (statHolidays) statHolidays.innerText = "0";

    const statEvents = document.getElementById("stat-events");
    if (statEvents) statEvents.innerText = "0";
  }

  // ! Start the local time clock for the selected country
  startCountryClock(timezone) {
    if (this.countryClockInterval) clearInterval(this.countryClockInterval);

    const updateTime = () => {
      const display = document.getElementById("country-local-time");
      if (!display) return;

      const now = new Date();
      let offset = 0;

      if (timezone && timezone !== "UTC") {
        const sign = timezone.includes("+") ? 1 : -1;
        const parts = timezone
          .replace("UTC", "")
          .replace("+", "")
          .replace("-", "")
          .split(":");
        const h = parseInt(parts[0], 10);
        const m = parts[1] ? parseInt(parts[1], 10) : 0;
        offset = sign * (h * 60 + m) * 60 * 1000;
      }

      // Current UTC time + offset 
      const targetTime = new Date(now.getTime() + offset);

      let hours = targetTime.getUTCHours();
      let minutes = targetTime.getUTCMinutes();
      let seconds = targetTime.getUTCSeconds();
      const ampm = hours >= 12 ? "PM" : "AM";

      hours = hours % 12;
      hours = hours ? hours : 12;

      const pad = (n) => n.toString().padStart(2, "0");
      display.innerText = `${pad(hours)}:${pad(minutes)}:${pad(seconds)} ${ampm}`;
    };

    updateTime();
    this.countryClockInterval = setInterval(updateTime, 1000);
  }

  // ! display real time on header
  async displayRealTime() {
    let date = new Date();
    let hours = date.getHours();
    let minutes = date.getMinutes();

    let dayString = date.getDate();
    let monthString = date
      .toLocaleString("default", { month: "long" })
      .substring(0, 3);
    let weekString = date
      .toLocaleString("default", { weekday: "long" })
      .substring(0, 3);

    let timeAmOrPM = hours >= 12 ? "PM" : "AM";
    hours = hours % 12;
    hours = hours ? hours : 12;
    hours = hours < 10 ? "0" + hours : hours;
    minutes = minutes < 10 ? "0" + minutes : minutes;

    let time = `${weekString}, ${monthString} ${dayString}, ${hours}:${minutes} ${timeAmOrPM}`;
    document.getElementById("current-datetime").innerHTML = time;
  }

}
