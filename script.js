// GrowAutoAi Price & Packages Shared Controller
const GROW_CONFIG = {
  brandName: "GrowAutoAi",
  mainSiteUrl: "https://growautoai.com/",
  locations: "Ahmedabad, India · Australia · Worldwide"
};

document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);

  // 1. Personalize banner when ?client=Name is passed in link
  const clientName = params.get("client");
  const clientBanner = document.querySelector("[data-client-banner]");
  if (clientName && clientName.trim() !== "") {
    document.querySelectorAll("[data-client-name]").forEach((el) => {
      el.textContent = clientName.trim();
    });
    if (clientBanner) clientBanner.classList.remove("hidden");
  }

  // 2. Mobile navigation toggle
  const menuToggle = document.querySelector("[data-menu-toggle]");
  const mobileMenu = document.querySelector("[data-mobile-menu]");
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      const isHidden = mobileMenu.classList.toggle("hidden");
      menuToggle.setAttribute("aria-expanded", String(!isHidden));
    });
  }

  // 3. Currency toggle (INR default for India, USD for International)
  const urlCurrency = params.get("currency");
  const storedCurrency = localStorage.getItem("growautoai_currency");
  let activeCurrency =
    urlCurrency === "usd" || urlCurrency === "inr"
      ? urlCurrency
      : storedCurrency === "usd"
      ? "usd"
      : "inr";

  const copyToClipboard = async (text, btn) => {
    try {
      await navigator.clipboard.writeText(text);
      if (btn) {
        const prev = btn.textContent;
        btn.textContent = "Copied!";
        setTimeout(() => {
          btn.textContent = prev;
        }, 1600);
      }
    } catch {
      window.prompt("Copy this price link:", text);
    }
  };

  const applyCurrency = (currency) => {
    activeCurrency = currency;
    localStorage.setItem("growautoai_currency", currency);

    document.querySelectorAll("[data-inr][data-usd]").forEach((el) => {
      el.textContent = currency === "usd" ? el.dataset.usd : el.dataset.inr;
    });

    document.querySelectorAll("[data-tax-note]").forEach((el) => {
      el.textContent =
        currency === "usd"
          ? "International Pricing (USD · No Indian GST)"
          : "India Pricing (INR · +18% GST applicable)";
    });

    document.querySelectorAll("[data-currency-btn]").forEach((btn) => {
      const active = btn.dataset.currencyBtn === currency;
      if (active) {
        btn.classList.add("bg-brand", "text-white", "shadow-xs");
        btn.classList.remove("text-slate-600", "hover:text-slate-900");
      } else {
        btn.classList.remove("bg-brand", "text-white", "shadow-xs");
        btn.classList.add("text-slate-600", "hover:text-slate-900");
      }
      btn.setAttribute("aria-pressed", String(active));
    });

    // Preserve ?currency=... and ?client=... across all internal .html links
    document.querySelectorAll("a[href]").forEach((link) => {
      const rawHref = link.getAttribute("href");
      if (
        !rawHref ||
        rawHref.startsWith("#") ||
        rawHref.startsWith("http") ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:")
      ) {
        return;
      }

      const [pathAndQuery, hash] = rawHref.split("#");
      const [filePath, queryStr] = pathAndQuery.split("?");
      if (!filePath.endsWith(".html")) return;

      const nextParams = new URLSearchParams(queryStr || "");
      nextParams.set("currency", currency);
      if (clientName && clientName.trim() !== "") {
        nextParams.set("client", clientName.trim());
      }
      link.setAttribute(
        "href",
        `${filePath}?${nextParams.toString()}` + (hash ? `#${hash}` : "")
      );
    });

    updateLinkBuilder();
  };

  document.querySelectorAll("[data-currency-btn]").forEach((btn) => {
    btn.addEventListener("click", () => applyCurrency(btn.dataset.currencyBtn));
  });

  // 4. Copy Current Page Link
  document.querySelectorAll("[data-copy-current-link]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const url = new URL(window.location.href);
      url.searchParams.set("currency", activeCurrency);
      if (clientName && clientName.trim() !== "") {
        url.searchParams.set("client", clientName.trim());
      }
      copyToClipboard(url.toString(), btn);
    });
  });

  // 5. Copy Specific Package Link (e.g. data-share-hash="#growth-cms")
  document.querySelectorAll("[data-share-hash]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const url = new URL(window.location.href);
      url.searchParams.set("currency", activeCurrency);
      if (clientName && clientName.trim() !== "") {
        url.searchParams.set("client", clientName.trim());
      }
      url.hash = btn.dataset.shareHash;
      copyToClipboard(url.toString(), btn);
    });
  });

  // 6. Print / Save PDF button
  document.querySelectorAll("[data-print-pdf]").forEach((btn) => {
    btn.addEventListener("click", () => window.print());
  });

  // 7. Quick Client Price Link Builder (on index.html)
  const builderForm = document.querySelector("[data-link-builder]");
  const builderOutput = document.querySelector("[data-generated-link]");
  const builderCopyBtn = document.querySelector("[data-copy-generated-link]");
  const builderOpenBtn = document.querySelector("[data-open-generated-link]");

  function updateLinkBuilder() {
    if (!builderForm || !builderOutput) return;
    const pageSelect = builderForm.querySelector("[data-builder-page]");
    const currSelect = builderForm.querySelector("[data-builder-currency]");
    const clientInput = builderForm.querySelector("[data-builder-client]");

    const target = pageSelect ? pageSelect.value : "index.html";
    const curr = currSelect ? currSelect.value : activeCurrency;
    const cName = clientInput ? clientInput.value.trim() : "";

    const url = new URL(target, window.location.href);
    url.searchParams.set("currency", curr);
    if (cName) url.searchParams.set("client", cName);

    builderOutput.value = url.toString();
    if (builderOpenBtn) builderOpenBtn.setAttribute("href", url.toString());
  }

  if (builderForm) {
    builderForm.querySelectorAll("input, select").forEach((el) => {
      el.addEventListener("input", updateLinkBuilder);
      el.addEventListener("change", updateLinkBuilder);
    });
    if (builderCopyBtn && builderOutput) {
      builderCopyBtn.addEventListener("click", () =>
        copyToClipboard(builderOutput.value, builderCopyBtn)
      );
    }
  }

  applyCurrency(activeCurrency);
});
