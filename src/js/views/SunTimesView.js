export default class SunTimesView {
  renderSunTimes(sunData, countryData, city, dateStr) {
    const sunContainer = document.getElementById("sun-times-content");
    const viewHeaderSelection = document.querySelector(
      "#sun-times-view .view-header-selection",
    );

    if (countryData && countryData[0]) {
      const country = countryData[0];
      const cityText = city
        ? `<span class="selection-city">• ${city}</span>`
        : "";
      viewHeaderSelection.innerHTML = `
        <div class="current-selection-badge">
          <img
            src="${country.flags.png}"
            alt="${country.name.common}"
            class="selection-flag"
          />
          <span>${country.name.common}</span>
          ${cityText}
        </div>
      `;
      viewHeaderSelection.style.display = "flex";
    } else {
      viewHeaderSelection.innerHTML = `
        <div class="current-selection-badge">
          <span>Select a Location</span>
        </div>`;
      viewHeaderSelection.style.display = "flex";
    }

    if (!sunData) {
      sunContainer.innerHTML = `<div class="no-data" style="padding: 2rem; text-align: center; color: #6b7280;">No sun times found for this location.</div>`;
      return;
    }

    //! display on the country selected 
    const dt = new Date(dateStr);
    const dateDisplay = dt.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    const dayDisplay = dt.toLocaleDateString("en-US", { weekday: "long" });
    const displayLocation = city
      ? city
      : countryData && countryData[0]
        ? countryData[0].name.common
        : "Unknown Location";

    let timezone = "UTC";
    if (countryData && countryData[0] && countryData[0].timezones) {
      timezone = countryData[0].timezones[0];
    }

    //! country timezone
    const formatTime = (isoString) => {
      if (!isoString) return "--:--";
      const d = new Date(isoString);
      let offset = 0;
      if (timezone && timezone !== "UTC") {
        const sign = timezone.includes("+") ? 1 : -1;
        const parts = timezone
          .replace("UTC", "")
          .replace("+", "")
          .replace("-", "")
          .split(":");
        const h = parseInt(parts[0], 10) || 0;
        const m = parseInt(parts[1], 10) || 0;
        offset = sign * (h * 60 + m) * 60 * 1000;
      }

      const localTime = new Date(d.getTime() + offset);
      let hours = localTime.getUTCHours();
      let minutes = localTime.getUTCMinutes();
      const ampm = hours >= 12 ? "PM" : "AM";
      hours = hours % 12;
      hours = hours ? hours : 12;
      const pad = (n) => n.toString().padStart(2, "0");
      return `${pad(hours)}:${pad(minutes)} ${ampm}`;
    };

    const dayLengthSeconds = sunData.day_length;
    const hours = Math.floor(dayLengthSeconds / 3600);
    const mins = Math.floor((dayLengthSeconds % 3600) / 60);
    const dayLengthStr = `${hours}h ${mins}m`;

    const daylightPercent = ((dayLengthSeconds / 86400) * 100).toFixed(1);

    const darkSeconds = 86400 - dayLengthSeconds;
    const darkHours = Math.floor(darkSeconds / 3600);
    const darkMins = Math.floor((darkSeconds % 3600) / 60);
    const darkLengthStr = `${darkHours}h ${darkMins}m`;

    const html = `
      <div class="sun-main-card">
        <div class="sun-main-header">
          <div class="sun-location">
            <h2><i class="fa-solid fa-location-dot"></i> ${displayLocation}</h2>
            <p>Sun times for your selected location</p>
          </div>
          <div class="sun-date-display">
            <div class="date">${dateDisplay}</div>
            <div class="day">${dayDisplay}</div>
          </div>
        </div>

        <div class="sun-times-grid">
          <div class="sun-time-card dawn">
            <div class="icon"><i class="fa-solid fa-moon"></i></div>
            <div class="label">Dawn</div>
            <div class="time">${formatTime(sunData.civil_twilight_begin)}</div>
            <div class="sub-label">Civil Twilight</div>
          </div>
          <div class="sun-time-card sunrise">
            <div class="icon"><i class="fa-solid fa-sun"></i></div>
            <div class="label">Sunrise</div>
            <div class="time">${formatTime(sunData.sunrise)}</div>
            <div class="sub-label">Golden Hour Start</div>
          </div>
          <div class="sun-time-card noon">
            <div class="icon"><i class="fa-solid fa-sun"></i></div>
            <div class="label">Solar Noon</div>
            <div class="time">${formatTime(sunData.solar_noon)}</div>
            <div class="sub-label">Sun at Highest</div>
          </div>
          <div class="sun-time-card sunset">
            <div class="icon"><i class="fa-solid fa-sun"></i></div>
            <div class="label">Sunset</div>
            <div class="time">${formatTime(sunData.sunset)}</div>
            <div class="sub-label">Golden Hour End</div>
          </div>
          <div class="sun-time-card dusk">
            <div class="icon"><i class="fa-solid fa-moon"></i></div>
            <div class="label">Dusk</div>
            <div class="time">${formatTime(sunData.civil_twilight_end)}</div>
            <div class="sub-label">Civil Twilight</div>
          </div>
          <div class="sun-time-card daylight">
            <div class="icon">
              <i class="fa-solid fa-hourglass-half"></i>
            </div>
            <div class="label">Day Length</div>
            <div class="time">${dayLengthStr}</div>
            <div class="sub-label">Total Daylight</div>
          </div>
        </div>
      </div>

      <div class="day-length-card">
        <h3>
          <i class="fa-solid fa-chart-pie"></i> Daylight Distribution
        </h3>
        <div class="day-progress">
          <div class="day-progress-bar">
            <div class="day-progress-fill" style="width: ${daylightPercent}%"></div>
          </div>
        </div>
        <div class="day-length-stats">
          <div class="day-stat">
            <div class="value">${dayLengthStr}</div>
            <div class="label">Daylight</div>
          </div>
          <div class="day-stat">
            <div class="value">${daylightPercent}%</div>
            <div class="label">of 24 Hours</div>
          </div>
          <div class="day-stat">
            <div class="value">${darkLengthStr}</div>
            <div class="label">Darkness</div>
          </div>
        </div>
      </div>
    `;

    sunContainer.innerHTML = html;
  }
}
