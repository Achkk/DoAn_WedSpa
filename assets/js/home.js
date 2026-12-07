/**
 * Tương tác trang chủ Wed-Spa:
 * - Header hòa nền giấy trên đầu trang, hiện nền giấy mờ khi cuộn xuống
 * - Hiện nội dung nhẹ nhàng 1 lần khi cuộn tới
 * - Sao chép mã ưu đãi SPA10 với chuyển đổi chữ mượt
 */

document.addEventListener("DOMContentLoaded", () => {
  initScrollReveal();
  initCopyVoucherPass();
});

function initScrollReveal() {
  const targets = document.querySelectorAll("[data-reveal]");
  if (!targets.length) return;

  const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced || typeof IntersectionObserver === "undefined") {
    targets.forEach((el) => el.classList.add("is-revealed"));
    return;
  }

  document.documentElement.classList.add("has-reveal");

  // Gán độ trễ stagger nhẹ (tối đa 5 bước x 45ms) theo từng nhóm cha
  const parentCounts = new WeakMap();
  targets.forEach((el) => {
    const parent = el.parentElement;
    const idx = parentCounts.get(parent) || 0;
    parentCounts.set(parent, idx + 1);
    const delayMs = Math.min(idx, 5) * 45;
    el.style.setProperty("--reveal-delay", `${delayMs}ms`);
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
  );

  targets.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      el.classList.add("is-revealed");
    } else {
      observer.observe(el);
    }
  });
}

function initCopyVoucherPass() {
  const copyBtn = document.getElementById("btn-copy-spa10");
  if (!copyBtn) return;

  let resetTimer = null;

  const copyFallback = (text) => {
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.setAttribute("readonly", "");
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {}
    temp.remove();
    return ok;
  };

  copyBtn.addEventListener("click", () => {
    const code = "SPA10";
    copyBtn.classList.add("is-copied");
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      copyBtn.classList.remove("is-copied");
    }, 2400);

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).catch(() => copyFallback(code));
    } else {
      copyFallback(code);
    }

    if (typeof showToast === "function") {
      showToast("Đã sao chép mã SPA10 để dùng khi đặt lịch.", "success");
    }
  });
}
