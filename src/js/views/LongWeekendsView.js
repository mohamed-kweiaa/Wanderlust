export default class LongWeekendsView {
  constructor(plansManager) {
    this.plansManager = plansManager;
  }

  renderLongWeekends(weekends, countryData, year) {
    const lwContainer = document.getElementById("lw-content");
    const viewHeaderSelection = document.querySelector(
      "#long-weekends-view .view-header-selection",
    );
    const viewHeaderTitle = document.querySelector(
      "#long-weekends-view .view-header-content p",
    );

    if (countryData && countryData[0]) {
      const country = countryData[0];
      viewHeaderSelection.innerHTML = `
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
      viewHeaderSelection.style.display = "flex";

      if (viewHeaderTitle) {
        viewHeaderTitle.innerHTML = `Find holidays near weekends - perfect for planning mini-trips in ${country.name.common}!`;
      }
    } else {
      viewHeaderSelection.innerHTML = `
        <div class="current-selection-badge">
          <span>Select a Country</span>
        </div>`;
      viewHeaderSelection.style.display = "flex";
    }

    if (!weekends || weekends.length === 0) {
      lwContainer.innerHTML = `<div class="no-data" style="padding: 2rem; text-align: center; color: #6b7280; font-size: 1.1rem;">No long weekends found for this selection.</div>`;
      return;
    }

    let html = ``;
    weekends.forEach((weekend, index) => {
      const startDate = new Date(weekend.startDate);
      const endDate = new Date(weekend.endDate);

      const startMonth = startDate.toLocaleString("default", {
        month: "short",
      });
      const endMonth = endDate.toLocaleString("default", { month: "short" });
      const dateRangeStr = `${startMonth} ${startDate.getDate()} - ${endMonth} ${endDate.getDate()}, ${startDate.getFullYear()}`;

      let infoBoxObj = weekend.needBridgeDay
        ? {
            class: "warning",
            icon: "fa-info-circle",
            text: "Requires taking a bridge day off",
          }
        : {
            class: "success",
            icon: "fa-check-circle",
            text: "No extra days off needed!",
          };

      let daysVisualHtml = "";
      let currentDate = new Date(weekend.startDate);

      while (currentDate <= endDate) {
        const dayName = currentDate.toLocaleString("default", {
          weekday: "short",
        });
        const dayNum = currentDate.getDate();
        const isWeekend =
          currentDate.getDay() === 0 || currentDate.getDay() === 6;
        const dayClass = isWeekend ? "lw-day weekend" : "lw-day";

        daysVisualHtml += `
          <div class="${dayClass}">
            <span class="name">${dayName}</span><span class="num">${dayNum}</span>
          </div>`;

        currentDate.setDate(currentDate.getDate() + 1);
      }

      const id = `lw_${countryData && countryData[0] ? countryData[0].cca2 : "XX"}_${year}_${index}`;
      const savedClass =
        this.plansManager && this.plansManager.isSaved(id) ? "saved" : "";
      const heartIcon = savedClass ? "fa-solid" : "fa-regular";

      html += `
        <div class="lw-card">
          <div class="lw-card-header">
            <span class="lw-badge"
              ><i class="fa-solid fa-calendar-days"></i> ${weekend.dayCount} Days</span
            >
            <button class="holiday-action-btn plan-toggle-btn ${savedClass}" 
              data-id="${id}" 
              data-type="longweekend" 
              data-title="${weekend.dayCount} Day Long Weekend" 
              data-date="${dateRangeStr}" 
              data-info="${infoBoxObj.text}">
              <i class="${heartIcon} fa-heart"></i>
            </button>
          </div>
          <h3>Long Weekend #${index + 1}</h3>
          <div class="lw-dates">
            <i class="fa-regular fa-calendar"></i> ${dateRangeStr}
          </div>
          <div class="lw-info-box ${infoBoxObj.class}">
            <i class="fa-solid ${infoBoxObj.icon}"></i> ${infoBoxObj.text}
          </div>
          <div class="lw-days-visual">
            ${daysVisualHtml}
          </div>
        </div>
      `;
    });

    lwContainer.innerHTML = html;
  }
}
