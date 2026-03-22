// ! importing the API
import API from "./API.JS";
import DashboardView from "./views/DashboardView.js";
import HolidaysView from "./views/HolidaysView.js";
import LongWeekendsView from "./views/LongWeekendsView.js";
import EventsView from "./views/EventsView.js";
import SunTimesView from "./views/SunTimesView.js";
import PlansManager from "./PlansManager.js";
import MyPlansView from "./views/MyPlansView.js";
import WeatherView from "./views/WeatherView.js";
import CurrencyView from "./views/CurrencyView.js";

const plansManager = new PlansManager();
const displayMyPlansView = new MyPlansView(plansManager);
const api = new API();
const displayDashboardView = new DashboardView();
const displayHolidaysView = new HolidaysView(plansManager);
const displayLongWeekendsView = new LongWeekendsView(plansManager);
const displayEventsView = new EventsView(plansManager);
const displaySunTimesView = new SunTimesView();
const displayWeatherView = new WeatherView();
const displayCurrencyView = new CurrencyView(api);

// ! getting the countries data
async function initiate() {
  const countriesData = await api.getCountries();
  const currencyRates = await api.getCurrencyConversion("USD");
  console.log(currencyRates);
  // ! looping through the countriesData and push the countryCode to the countryCodes Array
  let countryCodes = [];

  for (let country = 0; country < countriesData.length; country++) {
    countryCodes.push(countriesData[country].countryCode);
  }

  // ! Update Countries Stat
  const statCountries = document.getElementById("stat-countries");
  if (statCountries && countriesData) {
    statCountries.innerText = countriesData.length + "+";
  }

  // ! Displaying the countries options
  displayDashboardView.displayCountriesOptions(countriesData);
  
  // ! Initialize the Currency Converter
  displayCurrencyView.init();
}

// ! displaying time on the header
let displayDate = displayDashboardView.displayRealTime;
setInterval(displayDate, 1000);

// ! getting the country flags
// const getCountryFlagsData = new API();
// let countryFlags = [];
// for (let i = 0; i < countriesData.length; i++) {
//   countryFlags.push(await getCountryFlagsData.getCountryFlags(countriesData[i].countryCode));
// }
// console.log(countryFlags);

// ! Displaying the country details
const countryDetailsHtml = document.getElementById("global-country");
const searchBtn = document.getElementById("global-search-btn");
let currentCountryDetails = null;

// ! Displaying the Country's Capital and city;
countryDetailsHtml.addEventListener("change", async (countryCode) => {
  const coCode = countryCode.target.value;

  if (coCode) {
    currentCountryDetails = await api.getCountryDetails(coCode);

    if (currentCountryDetails && currentCountryDetails[0].capital) {
      displayDashboardView.updateCityDropdown(
        currentCountryDetails[0].capital[0],
      );
    } else {
      displayDashboardView.updateCityDropdown(null);
    }
  }
});

// ! Handle Explore Button
searchBtn.addEventListener("click", () => {
  if (currentCountryDetails) {
    displayDashboardView.displayCountryDetails(currentCountryDetails);
    displayDashboardView.updateSelectedDestination(currentCountryDetails);

    // ! Fetch and Display Holidays
    const yearSelect = document.getElementById("global-year");
    const year = yearSelect ? yearSelect.value : new Date().getFullYear();
    const countryCode = countryDetailsHtml.value;

    //! Fetch and Display Events
    const city = document.getElementById("global-city").value;
    if (countryCode) {
      (async () => {
        const holidays = await api.getPublicHolidays(year, countryCode);
        displayHolidaysView.renderHolidays(
          holidays,
          currentCountryDetails,
          year,
        );

        //! Fetch and Display Long Weekends
        const longWeekends = await api.getLongWeekends(year, countryCode);
        displayLongWeekendsView.renderLongWeekends(
          longWeekends,
          currentCountryDetails,
          year,
        );

        //! Fetch and Display Events
        const events = await api.getEvents(countryCode, city);
        displayEventsView.renderEvents(events, currentCountryDetails, city);

        // ! Update Dashboard Stats
        const statHolidays = document.getElementById("stat-holidays");
        if (statHolidays) statHolidays.innerText = holidays ? holidays.length : 0;
        
        const statEvents = document.getElementById("stat-events");
        if (statEvents) statEvents.innerText = events ? events.length : 0;

        //! Fetch and Display Sun Times
        const latlng =
          currentCountryDetails[0].capitalInfo?.latlng ||
          currentCountryDetails[0].latlng;
        if (latlng) {
          const dateStr = new Date().toISOString().split("T")[0];
          const sunTimes = await api.getSunTimes(latlng[0], latlng[1], dateStr);
          displaySunTimesView.renderSunTimes(
            sunTimes,
            currentCountryDetails,
            city,
            dateStr,
          );
          
          //! Fetch and Display Weather
          const forecast = await api.getForecast(latlng);
          displayWeatherView.renderWeather(forecast, currentCountryDetails, city);
        }
      })();
    }
  } else {
    const coCode = countryDetailsHtml.value;
    if (coCode) {
      (async () => {
        currentCountryDetails = await api.getCountryDetails(coCode);
        displayDashboardView.displayCountryDetails(currentCountryDetails);
        displayDashboardView.updateSelectedDestination(currentCountryDetails);
        if (currentCountryDetails && currentCountryDetails[0].capital) {
          displayDashboardView.updateCityDropdown(
            currentCountryDetails[0].capital[0],
          );
        }

        const yearSelect = document.getElementById("global-year");
        const year = yearSelect ? yearSelect.value : new Date().getFullYear();
        const countryCode = countryDetailsHtml.value;
        //! Fetch and Display Events
        const city = document.getElementById("global-city").value;

        if (countryCode) {
          const holidays = await api.getPublicHolidays(year, countryCode);
          displayHolidaysView.renderHolidays(
            holidays,
            currentCountryDetails,
            year,
          );

          //! Fetch and Display Long Weekends
          const longWeekends = await api.getLongWeekends(year, countryCode);
          displayLongWeekendsView.renderLongWeekends(
            longWeekends,
            currentCountryDetails,
            year,
          );

          //! Fetch and Display Events
          const events = await api.getEvents(countryCode, city);
          displayEventsView.renderEvents(events, currentCountryDetails, city);

          // ! Update Dashboard Stats
          const statHolidays = document.getElementById("stat-holidays");
          if (statHolidays) statHolidays.innerText = holidays ? holidays.length : 0;
          
          const statEvents = document.getElementById("stat-events");
          if (statEvents) statEvents.innerText = events ? events.length : 0;

          //! Fetch and Display Sun Times
          const latlng =
            currentCountryDetails[0].capitalInfo?.latlng ||
            currentCountryDetails[0].latlng;
          if (latlng) {
            const dateStr = new Date().toISOString().split("T")[0];
            const sunTimes = await api.getSunTimes(
              latlng[0],
              latlng[1],
              dateStr,
            );
            displaySunTimesView.renderSunTimes(
              sunTimes,
              currentCountryDetails,
              city,
              dateStr,
            );
            
            //! Fetch and Display Weather
            const forecast = await api.getForecast(latlng);
            displayWeatherView.renderWeather(forecast, currentCountryDetails, city);
          }
        }
      })();
    }
  }
});

// ! Handle Clear Selection Button
const clearBtn = document.getElementById("clear-selection-btn");
if (clearBtn) {
  clearBtn.addEventListener("click", () => {
    displayDashboardView.resetDashboard();
    currentCountryDetails = null;
  });
}

// ! handling clicks on border countries
const countryInfoContainer = document.getElementById("dashboard-country-info");
countryInfoContainer.addEventListener("click", async (e) => {
  if (e.target.classList.contains("clickable-neighbor")) {
    const code = e.target.dataset.code;
    console.log(`Neighbor clicked: ${code}`);

    let countryDetails = await api.getCountryDetails(code);
    displayDashboardView.displayCountryDetails(countryDetails);
    displayDashboardView.updateSelectedDestination(countryDetails);

    if (countryDetails && countryDetails[0].cca2) {
      countryDetailsHtml.value = countryDetails[0].cca2;

      if (countryDetails[0].capital) {
        displayDashboardView.updateCityDropdown(countryDetails[0].capital[0]);
      }

      currentCountryDetails = countryDetails;
    }
  }
});

// ! Mobile Menu Toggle
const mobileMenuBtn = document.getElementById("mobile-menu-btn");
const sidebar = document.getElementById("sidebar");
const sidebarOverlay = document.getElementById("sidebar-overlay");

if (mobileMenuBtn && sidebar && sidebarOverlay) {
  mobileMenuBtn.addEventListener("click", () => {
    sidebar.classList.add("open");
    sidebarOverlay.classList.remove("hidden");
    
    setTimeout(() => {
        sidebarOverlay.classList.add("active");
    }, 10);
  });

  sidebarOverlay.addEventListener("click", () => {
    sidebar.classList.remove("open");
    sidebarOverlay.classList.remove("active");
    
    setTimeout(() => {
        sidebarOverlay.classList.add("hidden");
    }, 300);
  });
}

// ! Sidebar Navigation
const sidebarLinks = document.querySelectorAll(".nav-item");
const sections = document.querySelectorAll(".view");

sidebarLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();

    const viewId = link.dataset.view;
    if (!viewId) return;

    // Update Sidebar Active State
    sidebarLinks.forEach((l) => l.classList.remove("active"));
    link.classList.add("active");

    // Update View Active State
    sections.forEach((s) => s.classList.remove("active"));
    const targetSection = document.getElementById(`${viewId}-view`);
    if (targetSection) {
      targetSection.classList.add("active");
    }

    // Update Header Title
    const pageTitle = document.getElementById("page-title");
    if (pageTitle) {
      const titleText = link.querySelector("span")?.innerText || "Dashboard";
      pageTitle.innerText = titleText;
    }
    
    // Close sidebar on mobile after clicking a link
    if (sidebar && sidebarOverlay && sidebar.classList.contains("open")) {
      sidebar.classList.remove("open");
      sidebarOverlay.classList.remove("active");
      setTimeout(() => {
          sidebarOverlay.classList.add("hidden");
      }, 300);
    }
  });
});

// ! Setup Plans Events
document.addEventListener("click", (e) => {
  const toggleBtn = e.target.closest(".plan-toggle-btn");
  if (toggleBtn) {
    const { id, type, title, date, info } = toggleBtn.dataset;
    const added = plansManager.togglePlan({ id, type, title, date, info });

    if (added) {
      toggleBtn.classList.add("saved");
      const icon = toggleBtn.querySelector("i");
      if (icon) {
        icon.classList.remove("fa-regular");
        icon.classList.add("fa-solid");
      }
    } else {
      toggleBtn.classList.remove("saved");
      const icon = toggleBtn.querySelector("i");
      if (icon) {
        icon.classList.remove("fa-solid");
        icon.classList.add("fa-regular");
      }
    }

    displayMyPlansView.renderPlans();
  }
});

document.addEventListener("planUpdated", (e) => {
  const { id } = e.detail;
  const buttons = document.querySelectorAll(
    `.plan-toggle-btn[data-id="${id}"]`,
  );
  buttons.forEach((btn) => {
    btn.classList.remove("saved");
    const icon = btn.querySelector("i");
    if (icon) {
      icon.classList.remove("fa-solid");
      icon.classList.add("fa-regular");
    }
  });
});

const plansFilters = document.querySelectorAll(".plan-filter");
plansFilters.forEach((btn) => {
  btn.addEventListener("click", (e) => {
    const filter = e.currentTarget.dataset.filter;
    displayMyPlansView.setFilter(filter);
  });
});

const clearAllBtn = document.getElementById("clear-all-plans-btn");
if (clearAllBtn) {
  clearAllBtn.addEventListener("click", () => {
    plansManager.clearAll();
    displayMyPlansView.renderPlans();

    const allToggleBtns = document.querySelectorAll(".plan-toggle-btn");
    allToggleBtns.forEach((btn) => {
      btn.classList.remove("saved");
      const icon = btn.querySelector("i");
      if (icon) {
        icon.classList.remove("fa-solid");
        icon.classList.add("fa-regular");
      }
    });
  });
}

//! Initial Setup
plansManager.updateBadge();
displayMyPlansView.renderPlans();

initiate();
