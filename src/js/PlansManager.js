export default class PlansManager {
  constructor() {
    this.plans = this.loadPlans();
  }

  loadPlans() {
    try {
      const stored = localStorage.getItem("wanderlust_plans");
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error("Local storage error:", e);
      return [];
    }
  }

  savePlans() {
    localStorage.setItem("wanderlust_plans", JSON.stringify(this.plans));
    this.updateBadge();
  }

  isSaved(id) {
    return this.plans.some((plan) => plan.id === id);
  }

  togglePlan(planData) {
    const index = this.plans.findIndex((plan) => plan.id === planData.id);
    if (index === -1) {
      this.plans.push(planData);
      this.savePlans();
      return true;
    } else {
      this.plans.splice(index, 1);
      this.savePlans();
      return false;
    }
  }

  removePlan(id) {
    this.plans = this.plans.filter((plan) => plan.id !== id);
    this.savePlans();
  }

  clearAll() {
    this.plans = [];
    this.savePlans();
  }

  getPlans() {
    return this.plans;
  }

  updateBadge() {
    const count = this.plans.length;
    
    const badge = document.getElementById("plans-count");
    if (badge) {
      badge.innerText = count;
      if (count > 0) {
        badge.classList.remove("hidden");
      } else {
        badge.classList.add("hidden");
      }
    }
    
    // Update Dashboard Stat Card
    const statSaved = document.getElementById("stat-saved");
    if (statSaved) {
      statSaved.innerText = count;
    }
  }
}
