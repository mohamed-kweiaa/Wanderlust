export default class CurrencyView {
  constructor(api) {
    this.api = api;
    this.amountInput = document.getElementById("currency-amount");
    this.fromSelect = document.getElementById("currency-from");
    this.toSelect = document.getElementById("currency-to");
    this.swapBtn = document.getElementById("swap-currencies-btn");
    this.convertBtn = document.getElementById("convert-btn");
    this.resultContainer = document.getElementById("currency-result");
    this.popularContainer = document.getElementById("popular-currencies");

    this.popularList = [
      { code: "EUR", name: "Euro", flag: "eu" },
      { code: "GBP", name: "British Pound", flag: "gb" },
      { code: "EGP", name: "Egyptian Pound", flag: "eg" },
      { code: "AED", name: "UAE Dirham", flag: "ae" },
      { code: "SAR", name: "Saudi Riyal", flag: "sa" },
      { code: "JPY", name: "Japanese Yen", flag: "jp" },
      { code: "CAD", name: "Canadian Dollar", flag: "ca" },
      { code: "INR", name: "Indian Rupee", flag: "in" }
    ];
    
    this.codesList = [];
    this.fromValue = "USD";
    this.toValue = "EGP";
  }

  async init() {
    //! Fetch currency codes
    const codes = await this.api.getCurrencyCodes();
    if (codes && codes.length > 0) {
      this.codesList = codes;
    }

    this.buildCustomSelect(this.fromSelect, "from");
    this.buildCustomSelect(this.toSelect, "to");

    //! user selecting the currency
    this.swapBtn.addEventListener("click", () => {
      const temp = this.fromValue;
      this.fromValue = this.toValue;
      this.toValue = temp;
      this.updateCustomSelectUI("from", this.fromValue);
      this.updateCustomSelectUI("to", this.toValue);
    });

    this.convertBtn.addEventListener("click", async () => {
      await this.handleConvert();
    });

    //! Closing dropdowns
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".currency-custom-select")) {
        document.querySelectorAll(".currency-custom-dropdown").forEach(el => el.classList.remove("open"));
        document.querySelectorAll(".currency-custom-trigger").forEach(el => el.classList.remove("open"));
      }
    });

    //! initiator
    await this.handleConvert();
  }

  buildCustomSelect(nativeSelect, type) {
    nativeSelect.style.display = 'none';
    
    const wrapper = document.createElement('div');
    wrapper.className = 'currency-custom-select';
    wrapper.id = `custom-${type}-select`;
    
    nativeSelect.parentNode.insertBefore(wrapper, nativeSelect.nextSibling);

    wrapper.innerHTML = `
      <div class="currency-custom-trigger" id="custom-${type}-trigger">
        <div class="currency-code" id="custom-${type}-code"></div>
        <div class="currency-name" id="custom-${type}-name"></div>
        <i class="fa-solid fa-chevron-down arrow"></i>
      </div>
      <div class="currency-custom-dropdown" id="custom-${type}-dropdown">
        <div class="currency-custom-search">
          <i class="fa-solid fa-magnifying-glass"></i>
          <input type="text" placeholder="Search..." id="custom-${type}-search">
        </div>
        <div class="currency-custom-options" id="custom-${type}-options"></div>
      </div>
    `;

    const trigger = wrapper.querySelector(`#custom-${type}-trigger`);
    const dropdown = wrapper.querySelector(`#custom-${type}-dropdown`);
    const optionsContainer = wrapper.querySelector(`#custom-${type}-options`);
    const searchInput = wrapper.querySelector(`#custom-${type}-search`);

    trigger.addEventListener("click", () => {
      const isOpen = dropdown.classList.contains("open");
      document.querySelectorAll(".currency-custom-dropdown").forEach(el => el.classList.remove("open"));
      document.querySelectorAll(".currency-custom-trigger").forEach(el => el.classList.remove("open"));
      
      if (!isOpen) {
        dropdown.classList.add("open");
        trigger.classList.add("open");
        searchInput.value = "";
        this.renderCustomOptions(optionsContainer, this.codesList, type);
        searchInput.focus();
      }
    });

    searchInput.addEventListener("input", (e) => {
      const val = e.target.value.toLowerCase();
      const filtered = this.codesList.filter(c => c[0].toLowerCase().includes(val) || c[1].toLowerCase().includes(val));
      this.renderCustomOptions(optionsContainer, filtered, type);
    });

    this.updateCustomSelectUI(type, type === "from" ? this.fromValue : this.toValue);
  }

  renderCustomOptions(container, list, type) {
    container.innerHTML = "";
    list.forEach(c => {
      const opt = document.createElement("div");
      opt.className = "currency-custom-option";
      opt.innerHTML = `<div class="code">${c[0]}</div><div class="name">${c[1]}</div>`;
      opt.addEventListener("click", () => {
        if (type === "from") this.fromValue = c[0];
        else this.toValue = c[0];
        this.updateCustomSelectUI(type, c[0]);
        document.querySelectorAll(".currency-custom-dropdown").forEach(el => el.classList.remove("open"));
        document.querySelectorAll(".currency-custom-trigger").forEach(el => el.classList.remove("open"));
      });
      container.appendChild(opt);
    });
  }

  updateCustomSelectUI(type, val) {
    const item = this.codesList.find(c => c[0] === val);
    if (!item) return;
    document.getElementById(`custom-${type}-code`).innerText = item[0];
    document.getElementById(`custom-${type}-name`).innerText = item[1];
  }

  async handleConvert() {
    const amount = parseFloat(this.amountInput.value) || 0;
    const from = this.fromValue;
    const to = this.toValue;

    if (amount <= 0) return;

    const ogText = this.convertBtn.innerHTML;
    this.convertBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Converting...`;

    try {
      //! Fetch conversion
      const pairData = await this.api.getCurrencyPair(from, to, amount);
      if (pairData && pairData.result === "success") {
        this.renderResult(pairData, amount, from, to);
      }

      //! Fetch quick convert rates
      const ratesData = await this.api.getCurrencyConversion(from);
      if (ratesData && ratesData.result === "success") {
        this.renderQuickConvert(ratesData.conversion_rates, from);
      }
    } catch (e) {
      console.error(e);
    } finally {
      this.convertBtn.innerHTML = ogText;
    }
  }

  renderResult(pairData, amount, from, to) {
    const rate = pairData.conversion_rate;
    const result = pairData.conversion_result;
    const dateObj = new Date();
    const dateStr = dateObj.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

    this.resultContainer.innerHTML = `
      <div class="conversion-display">
        <div class="conversion-from">
          <span class="amount">${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          <span class="currency-code">${from}</span>
        </div>
        <div class="conversion-equals">
          <i class="fa-solid fa-equals"></i>
        </div>
        <div class="conversion-to">
          <span class="amount">${result.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          <span class="currency-code">${to}</span>
        </div>
      </div>
      <div class="exchange-rate-info">
        <p>1 ${from} = ${rate.toFixed(4)} ${to}</p>
        <small>Last updated: ${dateStr}</small>
      </div>
    `;
  }

  renderQuickConvert(rates, baseCurrency) {
    this.popularContainer.innerHTML = '';
    
    this.popularList.forEach(currency => {
      if (currency.code === baseCurrency) return;
      
      const rate = rates[currency.code] || 0;
      
      const card = document.createElement("div");
      card.className = "popular-currency-card";
      card.innerHTML = `
          <img
            src="https://flagcdn.com/w40/${currency.flag}.png"
            alt="${currency.code}"
            class="flag"
          />
          <div class="info">
            <div class="code">${currency.code}</div>
            <div class="name">${currency.name}</div>
          </div>
          <div class="rate">${rate.toFixed(4)}</div>
      `;
      
      card.addEventListener("click", () => {
        this.toValue = currency.code;
        this.updateCustomSelectUI("to", currency.code);
        this.handleConvert();
      });
      
      this.popularContainer.appendChild(card);
    });
  }
}
