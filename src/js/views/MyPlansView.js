export default class MyPlansView {
  constructor(plansManager) {
    this.plansManager = plansManager;
    this.currentFilter = "all";
  }

  setFilter(filter) {
    this.currentFilter = filter;
    this.renderPlans();
    this.updateFilterUI();
  }

  updateFilterUI() {
    const filters = document.querySelectorAll(".plan-filter");
    filters.forEach((btn) => {
      if (btn.dataset.filter === this.currentFilter) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });
  }

  updateFilterCounts() {
    const plans = this.plansManager.getPlans();
    const counts = {
      all: plans.length,
      holiday: plans.filter((p) => p.type === "holiday").length,
      event: plans.filter((p) => p.type === "event").length,
      longweekend: plans.filter((p) => p.type === "longweekend").length,
    };

    document.getElementById("filter-all-count").innerText = counts.all;
    document.getElementById("filter-holiday-count").innerText = counts.holiday;
    document.getElementById("filter-event-count").innerText = counts.event;
    document.getElementById("filter-lw-count").innerText = counts.longweekend;
  }

  renderPlans() {
    this.updateFilterCounts();
    const plansContainer = document.getElementById("plans-content");
    let plans = this.plansManager.getPlans();

    if (this.currentFilter !== "all") {
      plans = plans.filter((p) => p.type === this.currentFilter);
    }

    if (plans.length === 0) {
      plansContainer.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">
            <i class="fa-solid fa-heart-crack"></i>
          </div>
          <h3>No Saved Plans Yet</h3>
          <p>Start exploring and save holidays, events, or long weekends you like!</p>
          <button class="btn-primary" id="start-exploring-btn" onclick="document.querySelector('.nav-item[data-view=\\'dashboard\\']').click()">
            <i class="fa-solid fa-compass"></i> Start Exploring
          </button>
        </div>
      `;
      return;
    }

    let html = ``;
    plans.forEach((plan) => {
      let iconHtml = "";
      let badgeLabel = "";
      if (plan.type === "holiday") {
        iconHtml = `<i class="fa-solid fa-info-circle"></i>`;
        badgeLabel = "HOLIDAY";
      }
      if (plan.type === "event") {
        iconHtml = `<i class="fa-solid fa-location-dot"></i>`;
        badgeLabel = "EVENT";
      }
      if (plan.type === "longweekend") {
        iconHtml = `<i class="fa-solid fa-info-circle"></i>`;
        badgeLabel = "LONG WEEKEND";
      }

      html += `
        <div class="plan-card">
          <div class="plan-card-type ${plan.type}">${badgeLabel}</div>
          <div class="plan-card-content">
            <h4>${plan.title}</h4>
            <div class="plan-card-details">
              <div><i class="fa-regular fa-calendar"></i> ${plan.date || ""}</div>
              <div>${iconHtml} ${plan.info || ""}</div>
            </div>
            <div class="plan-card-actions">
              <button class="btn-plan-remove" data-id="${plan.id}">
                <i class="fa-solid fa-trash"></i> Remove
              </button>
            </div>
          </div>
        </div>
      `;
    });

    plansContainer.innerHTML = html;

    //! remove saved plans
    const removeBtns = plansContainer.querySelectorAll(".btn-plan-remove");
    removeBtns.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const id = e.currentTarget.dataset.id;
        this.plansManager.removePlan(id);
        this.renderPlans();

        //! uncheck the like
        document.dispatchEvent(
          new CustomEvent("planUpdated", { detail: { id, saved: false } }),
        );
      });
    });
  }
}
