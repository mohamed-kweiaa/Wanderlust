export default class HolidaysView {
  constructor(plansManager) {
    this.plansManager = plansManager;
  }

  renderHolidays(holidays, countryData, year) {
    const holidaysContainer = document.getElementById("holidays-content");
    const selectionBadge = document.getElementById("holidays-selection");
    const viewHeaderTitle = document.querySelector(
      "#holidays-view .view-header-content p",
    );

    if (countryData && countryData[0]) {
      const country = countryData[0];
      selectionBadge.innerHTML = `
        <div class="current-selection-badge">
          <img
            src="${country.flags.png}"
            alt="${country.name.common}"
            class="selection-flag"
          />
          <span>${country.name.common}</span>
          <span class="selection-year">${year}</span>
        </div>
      `;
      selectionBadge.style.display = "flex";

      if (viewHeaderTitle) {
        viewHeaderTitle.innerHTML = `Browse public holidays for ${country.name.common} and plan your trips around them`;
      }
    } else {
      selectionBadge.innerHTML = `
        <div class="current-selection-badge">
          <span>Select a Country</span>
        </div>`;
      selectionBadge.style.display = "flex";
    }

    if (!holidays || holidays.length === 0) {
      holidaysContainer.innerHTML = `<div class="no-data" style="padding: 2rem; text-align: center; color: #6b7280;">No holidays found for this selection.</div>`;
      return;
    }

    let html = ``;
    holidays.forEach((holiday, index) => {
      const date = new Date(holiday.date);
      const day = date.getDate();
      const month = date.toLocaleString("default", { month: "short" });
      const weekday = date.toLocaleString("default", { weekday: "long" });
      const id = `holiday_${countryData && countryData[0] ? countryData[0].cca2 : "XX"}_${year}_${index}`;

      const savedClass =
        this.plansManager && this.plansManager.isSaved(id) ? "saved" : "";
      const heartIcon = savedClass ? "fa-solid" : "fa-regular";

      html += `
        <div class="holiday-card">
          <div class="holiday-card-header">
            <div class="holiday-date-box">
              <span class="day">${day}</span><span class="month">${month}</span>
            </div>
            <button class="holiday-action-btn plan-toggle-btn ${savedClass}" 
              data-id="${id}" 
              data-type="holiday" 
              data-title="${holiday.name}" 
              data-date="${month} ${day}, ${year}" 
              data-info="${holiday.localName || holiday.name}">
              <i class="${heartIcon} fa-heart"></i>
            </button>
          </div>
          <h3>${holiday.name}</h3>
          <p class="holiday-name">${holiday.localName || holiday.name}</p>
          <div class="holiday-card-footer">
            <span class="holiday-day-badge"
              ><i class="fa-regular fa-calendar"></i> ${weekday}</span
            >
            <span class="holiday-type-badge">${holiday.types ? holiday.types[0] : "Public"}</span>
          </div>
        </div>
      `;
    });

    holidaysContainer.innerHTML = html;
  }
}
