const programs = [
  {
    id: "edu-01",
    title: "Rural Digital Classrooms",
    category: "Education",
    location: "Edo State, Nigeria",
    featured: true,
    description: "Equipping community schools with solar-powered tablets, textbooks, and trained local instructors.",
    image: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80",
    alt: "Students studying with notebooks inside a bright classroom"
  },
  {
    id: "wat-01",
    title: "Solar Borehole Initiative",
    category: "Clean Water",
    location: "Northern Region, Ghana",
    featured: true,
    description: "Drilling deep-aquifer solar wells so families no longer walk miles for safe drinking water.",
    image: "https://images.unsplash.com/photo-1594398901394-4e34939a4fd0?auto=format&fit=crop&w=800&q=80",
    alt: "Clean fresh water flowing from a community tap"
  },
  {
    id: "hlt-01",
    title: "Mobile Maternal Clinics",
    category: "Healthcare",
    location: "Kisumu County, Kenya",
    featured: true,
    description: "Weekly mobile outreach providing prenatal checkups, vaccinations, and nutrition counseling.",
    image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=800&q=80",
    alt: "Healthcare worker reviewing medical notes with a patient"
  },
  {
    id: "edu-02",
    title: "Girls STEM Scholarship Fund",
    category: "Education",
    location: "Benin City, Nigeria",
    featured: false,
    description: "Covering secondary school tuition, science kits, and mentorship for young women in technology.",
    image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80",
    alt: "Young female students collaborating over a laptop"
  },
  {
    id: "wat-02",
    title: "School Rainwater Harvesting",
    category: "Clean Water",
    location: "Arusha, Tanzania",
    featured: false,
    description: "Installing high-capacity filtration tanks on school roofs to provide year-round handwashing stations.",
    image: "https://images.unsplash.com/photo-1538300342682-cf57afb97285?auto=format&fit=crop&w=800&q=80",
    alt: "Clear water droplets and clean water conservation scene"
  },
  {
    id: "hlt-02",
    title: "Community First-Aid Kits",
    category: "Healthcare",
    location: "Kumasi, Ghana",
    featured: false,
    description: "Training local responders and stocking neighborhood health posts with essential emergency supplies.",
    image: "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=800&q=80",
    alt: "Medical care supplies organized for community outreach"
  }
];

const CURRENCY_CONFIG = {
  USD: {
    symbol: "$",
    name: "US Dollars",
    presets: [25, 100, 250, 1000],
    defaultAmount: 25
  },
  NGN: {
    symbol: "₦",
    name: "Nigerian Naira",
    presets: [20000, 50000, 100000, 250000],
    defaultAmount: 20000
  },
  EUR: {
    symbol: "€",
    name: "Euros",
    presets: [25, 100, 250, 1000],
    defaultAmount: 25
  },
  GBP: {
    symbol: "£",
    name: "British Pounds",
    presets: [25, 100, 250, 1000],
    defaultAmount: 25
  }
};

const WALLET_INFO = {
  "Apple Pay": {
    title: "Apple Pay Express Checkout",
    desc: "Apple Pay authenticates with Face ID or Touch ID and passes an encrypted token to your connected payment processor over HTTPS."
  },
  "Google Pay": {
    title: "Google Pay Express Checkout",
    desc: "Google Pay lets donors pay in one tap using saved Google Wallet cards through your connected payment processor."
  }
};

const SAVED_KEY = "charityHopeSavedIds";
const PLEDGE_KEY = "charityHopePledge";

function safeParseJson(raw, fallback) {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function getSavedProgramIds() {
  const parsed = safeParseJson(localStorage.getItem(SAVED_KEY), []);
  return Array.isArray(parsed) ? parsed : [];
}

function saveProgramIds(ids) {
  localStorage.setItem(SAVED_KEY, JSON.stringify(ids));
}

function formatMoney(amount, currencyCode = "USD") {
  const numericAmount = Number(amount) || 0;
  const config = CURRENCY_CONFIG[currencyCode] || CURRENCY_CONFIG.USD;
  return `${config.symbol}${numericAmount.toLocaleString()}`;
}

function createProgramCardMarkup(program, isSaved) {
  const btnLabel = isSaved ? "Saved" : "Save Program";
  const btnClass = isSaved ? "save-btn saved" : "save-btn";

  return `
    <article class="program-card">
      <img src="${program.image}" alt="${program.alt}" width="800" height="500" loading="lazy">
      <div class="card-body">
        <span class="badge">${program.category}</span>
        <h3>${program.title}</h3>
        <p>${program.description}</p>
        <div class="card-footer">
          <span class="location-tag">${program.location}</span>
          <button type="button" class="${btnClass}" data-id="${program.id}">${btnLabel}</button>
        </div>
      </div>
    </article>
  `;
}

function updateSavedCountBadge() {
  const badge = document.querySelector("#saved-count");
  if (badge) {
    badge.textContent = String(getSavedProgramIds().length);
  }
}

function renderFeaturedPrograms() {
  const container = document.querySelector("#featured-programs");
  if (!container) return;

  const savedIds = getSavedProgramIds();
  const featured = programs.filter((item) => item.featured);
  container.innerHTML = featured
    .map((item) => createProgramCardMarkup(item, savedIds.includes(item.id)))
    .join("");
}

function renderFilteredPrograms(category = "all") {
  const container = document.querySelector("#programs-grid");
  if (!container) return;

  const savedIds = getSavedProgramIds();
  let filteredList = [];

  if (category === "all") {
    filteredList = programs;
  } else if (category === "saved") {
    filteredList = programs.filter((item) => savedIds.includes(item.id));
  } else {
    filteredList = programs.filter((item) => item.category === category);
  }

  if (filteredList.length === 0) {
    const emptyMessage = category === "saved"
      ? "You have not saved any programs yet. Click Save Program on any initiative to bookmark it."
      : "No programs match this filter yet. Try another category.";
    container.innerHTML = `<p>${emptyMessage}</p>`;
    return;
  }

  container.innerHTML = filteredList
    .map((item) => createProgramCardMarkup(item, savedIds.includes(item.id)))
    .join("");
}

function toggleSavedProgram(programId, currentCategory) {
  const savedIds = getSavedProgramIds();
  const exists = savedIds.includes(programId);
  const updatedIds = exists
    ? savedIds.filter((id) => id !== programId)
    : [...savedIds, programId];

  saveProgramIds(updatedIds);
  updateSavedCountBadge();
  renderFeaturedPrograms();
  renderFilteredPrograms(currentCategory);
}

function initNavigation() {
  const toggleBtn = document.querySelector("#menu-toggle");
  const nav = document.querySelector("#primary-nav");
  if (!toggleBtn || !nav) return;

  toggleBtn.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
  });
}

function initProgramFilters() {
  const filterButtons = document.querySelectorAll(".filter-btn");
  const grids = document.querySelectorAll("#programs-grid, #featured-programs");
  let activeCategory = "all";

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.dataset.category || "all";
      renderFilteredPrograms(activeCategory);
    });
  });

  grids.forEach((grid) => {
    grid.addEventListener("click", (event) => {
      const target = event.target.closest(".save-btn");
      if (!target) return;
      toggleSavedProgram(target.dataset.id, activeCategory);
    });
  });
}

function syncActivePresetButton(amountValue) {
  const presetButtons = document.querySelectorAll(".preset-btn");
  presetButtons.forEach((btn) => {
    const matches = amountValue !== "" && Number(btn.dataset.amount) === Number(amountValue);
    btn.classList.toggle("active", matches);
  });
}

function getMethodEndpoint(form, paymentMethod) {
  if (!form) return "";
  if (paymentMethod === "Apple Pay") {
    return (form.dataset.applePayUrl || form.dataset.gatewayUrl || "").trim();
  }
  if (paymentMethod === "Google Pay") {
    return (form.dataset.googlePayUrl || form.dataset.gatewayUrl || "").trim();
  }
  return (form.dataset.gatewayUrl || "").trim();
}

function applyCurrencyAndAmountState(resetToDefault = false) {
  const form = document.querySelector("#involvement-form");
  const currencySelect = document.querySelector("#currency-select");
  const amountLabel = document.querySelector("#amount-label");
  const presetButtons = document.querySelectorAll(".preset-btn");
  const amountInput = document.querySelector("#donation-amount");
  const submitBtn = document.querySelector("#submit-pledge-btn");
  const selectedMethod = document.querySelector('input[name="paymentMethod"]:checked');
  const bankBox = document.querySelector("#bank-transfer-box");
  const walletNoticeBox = document.querySelector("#wallet-notice-box");
  const walletNoticeTitle = document.querySelector("#wallet-notice-title");
  const walletNoticeDesc = document.querySelector("#wallet-notice-desc");

  if (!currencySelect) return;

  const code = currencySelect.value;
  const config = CURRENCY_CONFIG[code] || CURRENCY_CONFIG.USD;
  const methodValue = selectedMethod ? selectedMethod.value : "Apple Pay";
  const endpoint = getMethodEndpoint(form, methodValue);

  if (amountLabel) {
    amountLabel.textContent = `Donation Amount (${code} - ${config.name})`;
  }

  presetButtons.forEach((btn, index) => {
    const presetAmount = config.presets[index] ?? config.presets[0];
    btn.dataset.amount = String(presetAmount);
    btn.textContent = `${config.symbol}${presetAmount.toLocaleString()}`;
  });

  if (amountInput && resetToDefault) {
    amountInput.value = String(config.defaultAmount);
  }

  if (amountInput) {
    syncActivePresetButton(amountInput.value);
  }

  if (bankBox) {
    bankBox.hidden = methodValue !== "Bank Transfer";
  }

  if (walletNoticeBox && walletNoticeTitle && walletNoticeDesc) {
    const walletDetails = WALLET_INFO[methodValue];
    if (walletDetails) {
      walletNoticeBox.hidden = false;
      walletNoticeTitle.textContent = walletDetails.title;
      walletNoticeDesc.textContent = walletDetails.desc;
    } else {
      walletNoticeBox.hidden = true;
    }
  }

  if (submitBtn && amountInput) {
    const currentAmount = Number(amountInput.value) || 0;
    const formatted = `${formatMoney(currentAmount, code)} ${code}`;

    if (currentAmount <= 0) {
      submitBtn.textContent = "Submit Volunteer Pledge";
    } else if (methodValue === "Bank Transfer") {
      submitBtn.textContent = `Record Bank Transfer Pledge (${formatted})`;
    } else if (methodValue === "Apple Pay" || methodValue === "Google Pay") {
      submitBtn.textContent = `Donate with ${methodValue} (${formatted})`;
    } else if (endpoint) {
      submitBtn.textContent = `Continue with ${methodValue} (${formatted})`;
    } else {
      submitBtn.textContent = `Record ${methodValue} Pledge (${formatted})`;
    }
  }
}

function initCopyAccountButton() {
  const copyBtn = document.querySelector("#copy-account-btn");
  const accountSpan = document.querySelector("#bank-account-number");
  if (!copyBtn || !accountSpan) return;

  copyBtn.addEventListener("click", async () => {
    const accountText = accountSpan.textContent.trim();
    try {
      await navigator.clipboard.writeText(accountText);
      copyBtn.textContent = "Copied!";
      setTimeout(() => {
        copyBtn.textContent = "Copy";
      }, 2000);
    } catch {
      copyBtn.textContent = accountText;
    }
  });
}

function renderSavedPledge() {
  const summaryBox = document.querySelector("#pledge-summary");
  const clearBtn = document.querySelector("#clear-pledge-btn");
  const welcomeStatus = document.querySelector("#welcome-status");
  const pledge = safeParseJson(localStorage.getItem(PLEDGE_KEY), null);

  if (!pledge || typeof pledge !== "object") {
    if (summaryBox) {
      summaryBox.innerHTML = "<p>No commitment recorded yet. Fill out the form to register your support.</p>";
    }
    if (clearBtn) {
      clearBtn.hidden = true;
    }
    return;
  }

  const amountValue = Number(pledge.amount) || 0;
  const currencyCode = pledge.currency || "USD";
  const amountText = amountValue > 0
    ? `${formatMoney(amountValue, currencyCode)} ${currencyCode} via ${pledge.paymentMethod}`
    : "Volunteer Time Only";

  if (welcomeStatus) {
    welcomeStatus.textContent = `Welcome back, ${pledge.fullName} — your ${pledge.role} (${amountText}) for ${pledge.focusArea} is saved.`;
  }

  if (summaryBox) {
    let statusNote = "";
    if (amountValue > 0) {
      statusNote = pledge.paymentMethod === "Bank Transfer"
        ? `<p class="transfer-status"><strong>Status:</strong> Awaiting bank transfer with reference <strong>${pledge.pledgeRef}</strong>.</p>`
        : `<p class="transfer-status"><strong>Status:</strong> Pledge recorded for ${pledge.paymentMethod} (Ref: <strong>${pledge.pledgeRef}</strong>).</p>`;
    }

    summaryBox.innerHTML = `
      <p><strong>Reference Code:</strong> ${pledge.pledgeRef || "Pending"}</p>
      <p><strong>Name:</strong> ${pledge.fullName}</p>
      <p><strong>Email:</strong> ${pledge.email}</p>
      <p><strong>Role:</strong> ${pledge.role}</p>
      <p><strong>Focus Area:</strong> ${pledge.focusArea}</p>
      <p><strong>Contribution:</strong> ${amountText}</p>
      <p><strong>Note:</strong> ${pledge.message || "None provided"}</p>
      ${statusNote}
    `;
  }

  if (clearBtn) {
    clearBtn.hidden = false;
  }
}

function initClearPledgeButton() {
  const clearBtn = document.querySelector("#clear-pledge-btn");
  if (!clearBtn) return;

  clearBtn.addEventListener("click", () => {
    localStorage.removeItem(PLEDGE_KEY);
    renderSavedPledge();
  });
}

function initInvolvementForm() {
  const form = document.querySelector("#involvement-form");
  if (!form) return;

  const currencySelect = document.querySelector("#currency-select");
  const presetButtons = document.querySelectorAll(".preset-btn");
  const amountInput = document.querySelector("#donation-amount");
  const paymentRadios = document.querySelectorAll('input[name="paymentMethod"]');

  if (currencySelect) {
    currencySelect.addEventListener("change", () => applyCurrencyAndAmountState(true));
  }

  presetButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (amountInput) {
        amountInput.value = btn.dataset.amount;
      }
      syncActivePresetButton(btn.dataset.amount);
      applyCurrencyAndAmountState(false);
    });
  });

  if (amountInput) {
    amountInput.addEventListener("input", () => {
      syncActivePresetButton(amountInput.value);
      applyCurrencyAndAmountState(false);
    });
  }

  paymentRadios.forEach((radio) => {
    radio.addEventListener("change", () => applyCurrencyAndAmountState(false));
  });

  initCopyAccountButton();
  initClearPledgeButton();
  applyCurrencyAndAmountState(false);

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const nameInput = document.querySelector("#full-name");
    const emailInput = document.querySelector("#email");
    const roleSelect = document.querySelector("#role-select");
    const focusSelect = document.querySelector("#focus-area");
    const messageInput = document.querySelector("#message");
    const selectedMethod = document.querySelector('input[name="paymentMethod"]:checked');

    const nameError = document.querySelector("#name-error");
    const emailError = document.querySelector("#email-error");
    const roleError = document.querySelector("#role-error");
    const amountError = document.querySelector("#amount-error");

    nameError.textContent = "";
    emailError.textContent = "";
    roleError.textContent = "";
    if (amountError) amountError.textContent = "";

    let isValid = true;
    const fullName = nameInput.value.trim();
    const email = emailInput.value.trim();
    const role = roleSelect.value;
    const amount = Number(amountInput.value);
    const currencyCode = currencySelect ? currencySelect.value : "USD";

    if (fullName.length < 2) {
      nameError.textContent = "Please enter your full name.";
      isValid = false;
    }

    if (!email.includes("@") || !email.includes(".")) {
      emailError.textContent = "Please enter a valid email address.";
      isValid = false;
    }

    if (!role) {
      roleError.textContent = "Please select how you want to help.";
      isValid = false;
    }

    if (Number.isNaN(amount) || amount < 0) {
      if (amountError) amountError.textContent = "Please enter 0 or a valid positive amount.";
      isValid = false;
    }

    if (!isValid) return;

    const pledgeRef = `CH-${Date.now().toString().slice(-6)}`;
    const normalizedAmount = amount || 0;
    const paymentMethod = selectedMethod ? selectedMethod.value : "Apple Pay";

    const pledgeData = {
      pledgeRef,
      fullName,
      email,
      role,
      focusArea: focusSelect.value,
      currency: currencyCode,
      amount: normalizedAmount,
      paymentMethod,
      message: messageInput.value.trim()
    };

    localStorage.setItem(PLEDGE_KEY, JSON.stringify(pledgeData));

    const endpoint = getMethodEndpoint(form, paymentMethod);
    if (endpoint && paymentMethod !== "Bank Transfer" && normalizedAmount > 0) {
      const targetUrl = new URL(endpoint, window.location.href);
      targetUrl.searchParams.set("amount", String(normalizedAmount));
      targetUrl.searchParams.set("currency", currencyCode);
      targetUrl.searchParams.set("email", email);
      targetUrl.searchParams.set("method", paymentMethod);
      targetUrl.searchParams.set("ref", pledgeRef);
      window.location.href = targetUrl.toString();
      return;
    }

    renderSavedPledge();
  });
}

function setFooterYear() {
  const yearEl = document.querySelector("#current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

document.addEventListener("DOMContentLoaded", () => {
  setFooterYear();
  initNavigation();
  updateSavedCountBadge();
  renderFeaturedPrograms();
  renderFilteredPrograms("all");
  initProgramFilters();
  initInvolvementForm();
  renderSavedPledge();
});