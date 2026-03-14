export default class EventsView {
  constructor(plansManager) {
    this.plansManager = plansManager;
  }

  renderEvents(events, countryData, city) {
    const eventsContainer = document.getElementById("events-content");
    const viewHeaderSelection = document.querySelector(
      "#events-view .view-header-selection",
    );
    const viewHeaderTitle = document.querySelector(
      "#events-view .view-header-content p",
    );

    if (countryData && countryData[0]) {
      const country = countryData[0];
      const cityText = city
        ? `<span class="selection-city">• ${city}</span>`
        : "";
      const displayLocation = city ? city : country.name.common;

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

      if (viewHeaderTitle) {
        viewHeaderTitle.innerHTML = `Discover concerts, sports, theatre and more in ${displayLocation}`;
      }
    } else {
      viewHeaderSelection.innerHTML = `
        <div class="current-selection-badge">
          <span>Select a Location</span>
        </div>`;
      viewHeaderSelection.style.display = "flex";
    }

    if (!events || events.length === 0) {
      eventsContainer.innerHTML = `
        <div class="no-data" style="display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 4rem 2rem; width: 100%; grid-column: 1 / -1;">
          <div style="width: 100px; height: 100px; background-color: #f1f5f9; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-bottom: 1.5rem;">
            <i class="fa-solid fa-ticket" style="font-size: 2.5rem; color: #94a3b8;"></i>
          </div>
          <h3 style="color: #1e293b; font-size: 1.5rem; margin-bottom: 0.5rem; font-weight: 700;">No Events Found</h3>
          <p style="color: #64748b; margin: 0;">No events found for this location</p>
        </div>
      `;
      return;
    }

    let html = ``;
    events.forEach((event) => {
      //! Extract image
      const image =
        event.images && event.images.length > 0
          ? event.images[0].url
          : "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=200&fit=crop";

      //! Extract category
      const category =
        event.classifications &&
        event.classifications[0] &&
        event.classifications[0].segment
          ? event.classifications[0].segment.name
          : "Event";

      //! Extract date and time
      let dateString = "Date TBA";
      if (event.dates && event.dates.start) {
        if (event.dates.start.dateTime) {
          const dt = new Date(event.dates.start.dateTime);
          const month = dt.toLocaleString("default", { month: "short" });
          const day = dt.getDate();
          const year = dt.getFullYear();
          const time = dt.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          });
          dateString = `${month} ${day}, ${year} at ${time}`;
        } else if (event.dates.start.localDate) {
          const dt = new Date(event.dates.start.localDate);
          const month = dt.toLocaleString("default", { month: "short" });
          const day = dt.getDate();
          const year = dt.getFullYear();
          dateString = `${month} ${day}, ${year}`;
        }
      }

      //! Extract location
      let venueString = "Venue TBA";
      if (
        event._embedded &&
        event._embedded.venues &&
        event._embedded.venues.length > 0
      ) {
        const venue = event._embedded.venues[0];
        const vName = venue.name || "";
        const vCity = venue.city ? venue.city.name : "";
        venueString = vCity ? `${vName}, ${vCity}` : vName;
      }
      if (!venueString && city) venueString = city;
      if (!venueString && countryData && countryData[0])
        venueString = countryData[0].name.common;

      //! Extract Ticket URL
      const ticketUrl = event.url || "#";

      const id = `event_${event.id}`;
      const savedClass =
        this.plansManager && this.plansManager.isSaved(id) ? "saved" : "";
      const heartIcon = savedClass ? "fa-solid" : "fa-regular";

      html += `
        <div class="event-card">
          <div class="event-card-image">
            <img src="${image}" alt="${event.name}" />
            <span class="event-card-category">${category}</span>
            <button class="event-card-save plan-toggle-btn ${savedClass}" 
              data-id="${id}" 
              data-type="event" 
              data-title="${event.name}" 
              data-date="${dateString}" 
              data-info="${venueString}">
              <i class="${heartIcon} fa-heart"></i>
            </button>
          </div>
          <div class="event-card-body">
            <h3>${event.name}</h3>
            <div class="event-card-info">
              <div>
                <i class="fa-regular fa-calendar"></i>${dateString}
              </div>
              <div>
                <i class="fa-solid fa-location-dot"></i>${venueString}
              </div>
            </div>
            <div class="event-card-footer">
              <button class="btn-event plan-toggle-btn ${savedClass}" 
                data-id="${id}" 
                data-type="event" 
                data-title="${event.name}" 
                data-date="${dateString}" 
                data-info="${venueString}">
                <i class="${heartIcon} fa-heart"></i> Save
              </button>
              <a href="${ticketUrl}" target="_blank" class="btn-buy-ticket"
                ><i class="fa-solid fa-ticket"></i> Buy Tickets</a
              >
            </div>
          </div>
        </div>
      `;
    });

    eventsContainer.innerHTML = html;
  }
}
