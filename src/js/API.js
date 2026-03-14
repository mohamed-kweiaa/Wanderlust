export default class API {
  async getCountries() {
    let response = await fetch(
      `https://date.nager.at/api/v3/AvailableCountries`,
    );
    if (response.ok) {
      const data = await response.json();
      let allCountries = data;
      return allCountries;
    } else {
      console.log(`No Country Found`);
    }
  }

  async getCountryFlags(code) {
    let response = await fetch(
      `https://flagcdn.com/w40/${code.toLowerCase()}.png`,
    );
    if (response.ok) {
      return response.url;
    } else {
      console.log(`No Flag Found`);
    }
  }

  async getCountryDetails(code) {
    let response = await fetch(
      `https://restcountries.com/v3.1/alpha/${code.toLowerCase()}`,
    );
    if (response.ok) {
      const data = await response.json();
      let countryDetails = data;
      return countryDetails;
    } else {
      console.log(`No Country Details Found`);
    }
  }
  async getPublicHolidays(year, countryCode) {
    let response = await fetch(
      `https://date.nager.at/api/v3/PublicHolidays/${year}/${countryCode}`,
    );
    if (response.ok) {
      const data = await response.json();
      return data;
    } else {
      console.log(`No Holidays Found`);
      return [];
    }
  }

  async getCurrencyConversion(currency) {
    let response = await fetch(
      `https://v6.exchangerate-api.com/v6/05692ecfc31e7fedbb86dd31/latest/${currency}`,
    );
    if (response.ok) {
      const data = await response.json();
      return data;
    } else {
      console.log(`No Currency Rates Found`);
    }
  }

  async getCurrencyPair(from, to, amount) {
    let response = await fetch(
      `https://v6.exchangerate-api.com/v6/05692ecfc31e7fedbb86dd31/pair/${from}/${to}/${amount}`,
    );
    if (response.ok) {
      const data = await response.json();
      return data;
    } else {
      console.log(`No Currency Pair Found`);
    }
  }

  async getCurrencyCodes() {
    let response = await fetch(
      `https://v6.exchangerate-api.com/v6/05692ecfc31e7fedbb86dd31/codes`,
    );
    if (response.ok) {
      const data = await response.json();
      return data.supported_codes;
    } else {
      console.log(`No Currency Codes Found`);
      return [];
    }
  }
  async getLongWeekends(year, countryCode) {
    let response = await fetch(
      `https://date.nager.at/api/v3/LongWeekend/${year}/${countryCode}`,
    );
    if (response.ok) {
      const data = await response.json();
      return data;
    } else {
      console.log(`No Long Weekends Found`);
      return [];
    }
  }
  async getEvents(countryCode, city) {
    let url = `https://app.ticketmaster.com/discovery/v2/events.json?apikey=WBPQHrQyOmqG4NW5fFAboOoNVn0ECKH5&city=${city}&countryCode=${countryCode}&size=20`;

    let response = await fetch(url);
    if (response.ok) {
      const data = await response.json();
      if (data._embedded && data._embedded.events) {
        return data._embedded.events;
      }
      return [];
    } else {
      console.log(`No Events Found`);
      return [];
    }
  }

  async getSunTimes(lat, lng, date = "today") {
    let response = await fetch(
      `https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lng}&date=${date}&formatted=0`,
    );
    if (response.ok) {
      const data = await response.json();
      return data.results;
    } else {
      console.log(`No Sun Times Found`);
      return null;
    }
  }

  async getForecast(latlng) {
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latlng[0]}&longitude=${latlng[1]}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,uv_index&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_direction_10m_dominant&timezone=auto`,
    );
    if (response.ok) {
      const forecast = await response.json();
      return forecast;
    } else {
      console.log("error in getForecast()");
    }
  }
}
