export default class WeatherView {
  renderWeather(foreCast, countryDetails, city) {
    const weatherContainer = document.getElementById("weather-content");
    const viewHeaderSelection = document.querySelector("#weather-view .view-header-selection");

    if (countryDetails && countryDetails[0]) {
      const country = countryDetails[0];
      const cityText = city ? `<span class="selection-city">• ${city}</span>` : '';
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
      viewHeaderSelection.style.display = 'flex';
    } else {
      viewHeaderSelection.innerHTML = `
        <div class="current-selection-badge">
          <span>Select a Location</span>
        </div>`;
      viewHeaderSelection.style.display = 'flex';
    }

    if (!foreCast || !foreCast.current) {
      weatherContainer.innerHTML = `<div class="no-data" style="padding: 2rem; text-align: center; color: #6b7280;">No weather data found for this selection.</div>`;
      weatherContainer.classList.remove("d-none");
      return;
    }

    const displayLocation = city ? city : (countryDetails && countryDetails[0] ? countryDetails[0].name.common : 'Unknown Location');
    
    let cartona = `
    <!-- Current Weather Hero -->
      <div class="weather-hero-card weather-sunny">
        <div class="weather-location">
          <i class="fa-solid fa-location-dot"></i>
          <span>${displayLocation}</span>
          <span class="weather-time">${this.getDate(foreCast.current.time)}</span>
        </div>
        <div class="weather-hero-main">
          <div class="weather-hero-left">
            <div class="weather-hero-icon">
              <i class="fa-solid ${this.getWeatherClass(foreCast.current.weather_code)}"></i>
            </div>
            <div class="weather-hero-temp">
              <span class="temp-value">${Math.round(foreCast.current.temperature_2m)}</span>
              <span class="temp-unit">${foreCast.current_units.temperature_2m}</span>
            </div>
          </div>
          <div class="weather-hero-right">
            <div class="weather-condition">${this.getWeatherCondition(foreCast.current.weather_code)}</div>
            <div class="weather-feels">Feels like ${Math.round(foreCast.current.apparent_temperature)}°C</div>
            <div class="weather-high-low">
              <span class="high"
                ><i class="fa-solid fa-arrow-up"></i> ${this.getMax(foreCast.hourly, foreCast.current.time)}°</span
              >
              <span class="low"
                ><i class="fa-solid fa-arrow-down"></i> ${this.getMin(foreCast.hourly, foreCast.current.time)}°</span
              >
            </div>
          </div>
        </div>
      </div>

      <!-- Weather Details Grid -->
      <div class="weather-details-grid">
        <div class="weather-detail-card">
          <div class="detail-icon humidity">
            <i class="fa-solid fa-droplet"></i>
          </div>
          <div class="detail-info">
            <span class="detail-label">Humidity</span>
            <span class="detail-value">${foreCast.current.relative_humidity_2m}%</span>
          </div>
        </div>
        <div class="weather-detail-card">
          <div class="detail-icon wind">
            <i class="fa-solid fa-wind"></i>
          </div>
          <div class="detail-info">
            <span class="detail-label">Wind</span>
            <span class="detail-value">${Math.round(foreCast.current.wind_speed_10m)} km/h</span>
          </div>
        </div>
        <div class="weather-detail-card">
          <div class="detail-icon uv">
            <i class="fa-solid fa-sun"></i>
          </div>
          <div class="detail-info">
            <span class="detail-label">UV Index</span>
            <span class="detail-value">${Math.round(foreCast.current.uv_index)}</span>
          </div>
        </div>
        <div class="weather-detail-card">
          <div class="detail-icon precip">
            <i class="fa-solid fa-cloud-rain"></i>
          </div>
          <div class="detail-info">
            <span class="detail-label">Precipitation</span>
            <span class="detail-value">${this.getPrec(foreCast.daily.precipitation_probability_max, foreCast.daily.time, foreCast.current.time)}%</span>
          </div>
        </div>
      </div>

      <!-- Hourly Forecast -->
      <div class="weather-section">
        <h3 class="weather-section-title">
          <i class="fa-solid fa-clock"></i> Hourly Forecast
        </h3>
        <div class="hourly-scroll">
          ${this.getHours(foreCast.hourly, foreCast.current.time)}
        </div>
      </div>

      <!-- 7-Day Forecast -->
      <div class="weather-section">
        <h3 class="weather-section-title">
          <i class="fa-solid fa-calendar-week"></i> 7-Day Forecast
        </h3>
        <div class="forecast-list">
          ${this.getDays(foreCast.daily)}
        </div>
      </div>
    `;

    weatherContainer.classList.remove("d-none");
    weatherContainer.innerHTML = cartona;
  }

  getWeatherCondition(code) {
    if (code === 0) {
      return "Clear Sky";
    } else if (code >= 1 && code <= 3) {
      return "Partly Cloudy";
    } else if (code === 45 || code === 48) {
      return "Fog";
    } else if (code >= 51 && code <= 57) {
      return "Drizzle";
    } else if (code >= 61 && code <= 67) {
      return "Rain";
    } else if (code >= 71 && code <= 77) {
      return "Snow";
    } else if (code >= 80 && code <= 82) {
      return "Rain Showers";
    } else if (code >= 85 && code <= 86) {
      return "Snow Showers";
    } else if (code >= 95 && code <= 99) {
      return "Thunderstorm";
    } else {
      return "Unknown";
    }
  }

  getDate(dateStr) {
    const date = new Date(dateStr);
    const formattedDate = date.toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
    });
    return formattedDate;
  }

  getMax(hourlyArr, dateStr) {
    let currentTime = dateStr.split(":")[0] + ":00";
    let times = hourlyArr.time;
    let temps = hourlyArr.temperature_2m;
    let max = Math.round(parseFloat(temps[0]));
    for (let num = 0; num < times.length; num++) {
      let current = Math.round(parseFloat(temps[num]));
      if (current > max) {
        max = current;
      }
      if (currentTime === times[num]) {
        break;
      }
    }
    return max;
  }

  getMin(hourlyArr, dateStr) {
    let currentTime = dateStr.split(":")[0] + ":00";
    let times = hourlyArr.time;
    let temps = hourlyArr.temperature_2m;
    let min = Math.round(parseFloat(temps[0]));
    for (let num = 0; num < times.length; num++) {
      let current = Math.round(parseFloat(temps[num]));
      if (current < min) {
        min = current;
      }
      if (currentTime === times[num]) {
        break;
      }
    }
    return min;
  }

  getPrec(precs, times, dateStr) {
    let currentTime = dateStr.split("T")[0];
    let prec = "0";
    for (let i = 0; i < times.length; i++) {
      if (times[i] == currentTime) {
        prec = precs[i];
      }
    }
    return prec;
  }

  getHours(hourly, currentTimeStr) {
    let cartona = ``;
    const currentTime = currentTimeStr.split(":")[0] + ":00";
    const hours = hourly.time;
    const temps = hourly.temperature_2m;
    const codes = hourly.weather_code;
    let finalHours = [];
    let finalTemps = [];
    let finalCodes = [];
    for (let i = 0; i < hours.length; i++) {
      if (hours[i] === currentTime) {
        const startHours = hours.slice(i, hours.length);
        const endHours = hours.slice(0, i);
        finalHours = [...startHours, ...endHours];

        const startTemps = temps.slice(i, temps.length);
        const endTemps = temps.slice(0, i);
        finalTemps = [...startTemps, ...endTemps];

        const startCodes = codes.slice(i, codes.length);
        const endCodes = codes.slice(0, i);
        finalCodes = [...startCodes, ...endCodes];
        break;
      }
    }

    let first = true;
    for (let i = 0; i < finalHours.length; i++) {
      if (finalHours[i].startsWith(currentTime.split("T")[0])) {
        if (first) {
          cartona += `
                <div class="hourly-item now">
                  <span class="hourly-time">Now</span>
                  <div class="hourly-icon">
                    <i class="fa-solid ${this.getWeatherClass(finalCodes[i])}"></i>
                  </div>
                  <span class="hourly-temp">${Math.round(parseFloat(finalTemps[i]))}°</span>
                </div>
        `;
          first = false;
        } else {
          cartona += `
                <div class="hourly-item">
                  <span class="hourly-time">${this.getHour(finalHours[i])}</span>
                  <div class="hourly-icon">
                    <i class="fa-solid ${this.getWeatherClass(finalCodes[i])}"></i>
                  </div>
                  <span class="hourly-temp">${Math.round(parseFloat(finalTemps[i]))}°</span>
                </div>
          `;
        }
      }
    }
    return cartona;
  }

  getWeatherClass(code) {
    if (code === 0) {
      return "fa-sun"; // Clear Sky
    } else if (code >= 1 && code <= 3) {
      return "fa-cloud-sun"; // Partly Cloudy to Overcast
    } else if (code === 45 || code === 48) {
      return "fa-smog"; // Fog
    } else if (code >= 51 && code <= 57) {
      return "fa-cloud-rain"; // Drizzle (Light, Moderate, Dense)
    } else if (code >= 61 && code <= 67) {
      // 66, 67 are Freezing Rain
      return "fa-cloud-showers-heavy"; // Rain
    } else if (code >= 71 && code <= 77) {
      return "fa-snowflake"; // Snow fall and Snow grains
    } else if (code >= 80 && code <= 82) {
      return "fa-cloud-showers-water"; // Rain showers
    } else if (code >= 85 && code <= 86) {
      return "fa-cloud-meatball"; // Snow showers
    } else if (code >= 95 && code <= 99) {
      return "fa-bolt-lightning"; // Thunderstorm
    } else {
      return "fa-cloud"; // Default fallback
    }
  }

  getHour(time) {
    const date = new Date(time);
    const formatted = date.toLocaleTimeString("en-US", {
      hour: "numeric",
      hour12: true,
    });
    return formatted;
  }

  getDays(daily) {
    let cartona = ``;
    let first = true;
    const times = daily.time;
    const codes = daily.weather_code;
    const maxTemps = daily.temperature_2m_max;
    const minTemps = daily.temperature_2m_min;
    const precs = daily.precipitation_probability_max;
    for (let i = 0; i < times.length; i++) {
      if (first) {
        cartona += `
                <div class="forecast-day today">
                  <div class="forecast-day-name">
                    <span class="day-label">Today</span
                    ><span class="day-date">${this.getDayAndMonth(times[i])}</span>
                  </div>
                  <div class="forecast-icon">
                    <i class="fa-solid ${this.getWeatherClass(codes[i])}"></i>
                  </div>
                  <div class="forecast-temps">
                    <span class="temp-max">${Math.round(maxTemps[i])}°</span
                    ><span class="temp-min">${Math.round(minTemps[i])}°</span>
                  </div>
                  <div class="forecast-precip">
                    ${precs[i] > 0 ? `<i class="fa-solid fa-droplet"></i><span>${precs[i]}%</span>` : ''}
                  </div>
                </div>
        `;
        first = false;
      } else {
        cartona += `
                <div class="forecast-day">
                  <div class="forecast-day-name">
                    <span class="day-label">${this.getDayName(times[i])}</span
                    ><span class="day-date">${this.getDayAndMonth(times[i])}</span>
                  </div>
                  <div class="forecast-icon">
                    <i class="fa-solid ${this.getWeatherClass(codes[i])}"></i>
                  </div>
                  <div class="forecast-temps">
                    <span class="temp-max">${Math.round(maxTemps[i])}°</span
                    ><span class="temp-min">${Math.round(minTemps[i])}°</span>
                  </div>
                  <div class="forecast-precip">
                    ${precs[i] > 0 ? `<i class="fa-solid fa-droplet"></i><span>${precs[i]}%</span>` : ''}
                  </div>
                </div>
        `;
      }
    }
    return cartona;
  }

  getDayAndMonth(timeStr) {
    let date = new Date(timeStr);
    let formatted = date.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
    });
    return formatted;
  }

  getDayName(timeStr) {
    let date = new Date(timeStr);
    let formatted = date.toLocaleDateString("en-US", {
      weekday: "short",
    });
    return formatted.toUpperCase();
  }
}
