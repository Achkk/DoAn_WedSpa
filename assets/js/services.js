/**
 * Xử lý logic hiển thị và lọc danh mục dịch vụ (Services Page)
 * Tuân thủ quy định PROJECT_RULES.md
 */

document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("services-list-container");
  const filterTabsWrap = document.getElementById("service-filter-tabs");
  const filterTabs = document.querySelectorAll("#service-filter-tabs .tab-btn");
  const services = StorageService.getServices();

  let tabIndicator = null;
  if (filterTabsWrap && filterTabs.length) {
    filterTabsWrap.classList.add("has-tab-indicator");
    tabIndicator = document.createElement("span");
    tabIndicator.className = "tab-indicator";
    tabIndicator.setAttribute("aria-hidden", "true");
    filterTabsWrap.appendChild(tabIndicator);
  }

  function updateTabIndicator(activeBtn) {
    if (!tabIndicator || !activeBtn) return;
    const x = activeBtn.offsetLeft;
    const y = activeBtn.offsetTop + activeBtn.offsetHeight + 4;
    const scaleX = activeBtn.offsetWidth / 100;
    tabIndicator.style.transform = `translate3d(${x}px, ${y}px, 0) scaleX(${scaleX})`;
    tabIndicator.classList.add("is-ready");
  }

  function renderServices(category = "all", animateEnter = false) {
    if (!container) return;
    const filtered = category === "all" ? services : services.filter(s => s.category === category);

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-folder-open empty-state-icon"></i>
          <p>Chưa có dịch vụ nào trong phân loại này.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = filtered.map((service, idx) => {
      const benefitsHtml = (service.benefits || [])
        .map(b => `<li><i class="fa-solid fa-check"></i> ${Utils.escapeHTML(b)}</li>`)
        .join("");
      const enterClass = animateEnter ? " is-entering" : "";
      const delayStyle = animateEnter ? ` data-enter-index="${Math.min(idx, 5)}"` : "";

      return `
        <div class="service-detail-card${enterClass}"${delayStyle}>
          <div>
            <div class="service-detail-header">
              <span class="service-card_category">${Utils.escapeHTML(service.category)}</span>
              <span class="service-card_duration"><i class="fa-regular fa-clock"></i> ${service.duration} phút</span>
            </div>
            <h3 class="service-detail-title">${Utils.escapeHTML(service.name)}</h3>
            <p class="service-detail-desc">${Utils.escapeHTML(service.description)}</p>
            <ul class="service-benefits">${benefitsHtml}</ul>
          </div>
          <div class="service-detail-footer">
            <div>
              <span class="service-detail-price-label">Giá trọn gói</span>
              <strong class="service-detail-price-val">${Utils.formatCurrency(service.price)}</strong>
            </div>
            <a href="booking.html?serviceId=${encodeURIComponent(service.id)}" class="btn btn--primary">
              <i class="fa-regular fa-calendar-plus"></i> Đặt Ca Này
            </a>
          </div>
        </div>
      `;
    }).join("");

    if (animateEnter) {
      container.querySelectorAll(".service-detail-card.is-entering").forEach((card) => {
        const idx = Number(card.dataset.enterIndex || 0);
        card.style.animationDelay = `${idx * 40}ms`;
      });
    }
  }

  renderServices("all", false);

  const initialActive = document.querySelector("#service-filter-tabs .tab-btn.is-active");
  if (initialActive) {
    requestAnimationFrame(() => updateTabIndicator(initialActive));
  }

  filterTabs.forEach(btn => {
    btn.addEventListener("click", () => {
      filterTabs.forEach(b => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      updateTabIndicator(btn);
      renderServices(btn.getAttribute("data-cat"), true);
    });
  });

  window.addEventListener("resize", () => {
    const activeBtn = document.querySelector("#service-filter-tabs .tab-btn.is-active");
    if (activeBtn) updateTabIndicator(activeBtn);
  });
});
