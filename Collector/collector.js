const verifyButtons = document.querySelectorAll(".verify-btn");
const modal = document.getElementById("otpModal");
const closeModalButton = document.getElementById("closeModal");
const confirmOtpButton = document.getElementById("confirmOtp");
const otpInput = document.getElementById("otpInput");
const conditionInput = document.getElementById("conditionInput");
const photoInput = document.getElementById("photoInput");
const otpHint = document.getElementById("otpHint");
const toast = document.getElementById("toast");
const historyList = document.getElementById("historyList");
const logoutButton = document.getElementById("btn-logut");
const profileUpdateButton = document.getElementById("profileUpdateBtn");
const collectorNameInput = document.getElementById("collectorName");
const collectorPhoneInput = document.getElementById("collectorPhone");

const STORAGE_KEYS = {
    profile: "ecoloopCollectorProfile",
    history: "ecoloopCollectorHistory",
    completed: "ecoloopCompletedPickups"
};

let activePickupCard = null;
let toastTimer;

function getToday() {
    return new Date().toLocaleDateString("en-GB");
}

function readJson(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) || fallback;
    }
    catch {
        return fallback;
    }
}

function writeJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function showToast(message) {
    if (!toast) {
        return;
    }

    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2600);
}

function applyProfile() {
    const profile = readJson(STORAGE_KEYS.profile, {
        name: "David Brown",
        phone: "+1234567890"
    });

    document.querySelectorAll("#headerCollectorName, #sidebarCollectorName").forEach((node) => {
        node.textContent = profile.name;
    });

    if (collectorNameInput) {
        collectorNameInput.value = profile.name;
    }

    if (collectorPhoneInput) {
        collectorPhoneInput.value = profile.phone;
    }
}

function openOtpModal(card) {
    if (!modal || !otpInput || !otpHint) {
        return;
    }

    activePickupCard = card;
    otpInput.value = "";
    if (conditionInput) {
        conditionInput.value = "";
    }
    if (photoInput) {
        photoInput.value = "";
    }
    otpHint.textContent = "Demo OTP: 12345";
    otpHint.classList.remove("error");
    modal.classList.remove("hidden");
    otpInput.focus();
}

function closeOtpModal() {
    if (!modal) {
        return;
    }

    modal.classList.add("hidden");
    activePickupCard = null;
}

function getCompletedIds() {
    return readJson(STORAGE_KEYS.completed, []);
}

function saveCompletedId(pickupId) {
    const completedIds = getCompletedIds();

    if (!completedIds.includes(pickupId)) {
        completedIds.push(pickupId);
        writeJson(STORAGE_KEYS.completed, completedIds);
    }
}

function getHistory() {
    return readJson(STORAGE_KEYS.history, []);
}

function saveHistoryRecord(record) {
    const history = getHistory();
    const exists = history.some((item) => item.pickupId === record.pickupId);

    if (!exists) {
        history.unshift(record);
        writeJson(STORAGE_KEYS.history, history);
    }
}

function recordFromCard(card) {
    return {
        pickupId: card.dataset.request,
        user: card.dataset.user,
        category: card.dataset.category,
        quantity: card.dataset.quantity,
        status: "Completed",
        date: getToday()
    };
}

function markCardCompleted(card) {
    const status = card.querySelector(".status-pill");
    const button = card.querySelector(".verify-btn");

    if (status) {
        status.textContent = "Completed";
        status.className = "status-pill collected";
    }

    if (button) {
        button.textContent = "Completed";
        button.disabled = true;
    }

    card.classList.add("collected");
}

function applyCompletedPickupState() {
    const completedIds = getCompletedIds();

    document.querySelectorAll(".pickup-card").forEach((card) => {
        if (completedIds.includes(card.dataset.request)) {
            markCardCompleted(card);
        }
    });
}

function verifyActivePickup() {
    if (!activePickupCard || !otpInput || !otpHint) {
        return;
    }

    const expectedOtp = activePickupCard.dataset.otp || "12345";
    const enteredOtp = otpInput.value.trim();

    if (enteredOtp !== expectedOtp) {
        otpHint.textContent = "OTP did not match. Use 12345 for this frontend demo.";
        otpHint.classList.add("error");
        return;
    }

    if (conditionInput && conditionInput.value.trim() === "") {
        otpHint.textContent = "Please describe item condition before verifying.";
        otpHint.classList.add("error");
        conditionInput.focus();
        return;
    }

    const record = recordFromCard(activePickupCard);
    markCardCompleted(activePickupCard);
    saveCompletedId(record.pickupId);
    saveHistoryRecord(record);
    closeOtpModal();
    showToast("Pickup verified and marked completed.");
}

function renderHistory() {
    if (!historyList) {
        return;
    }

    const demoRows = Array.from(historyList.querySelectorAll("tr"));
    const history = getHistory();

    history.forEach((record) => {
        const alreadyRendered = demoRows.some((row) => row.firstElementChild && row.firstElementChild.textContent === record.pickupId);

        if (alreadyRendered) {
            return;
        }

        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${record.pickupId}</td>
            <td>${record.user}</td>
            <td>${record.category}</td>
            <td>${record.quantity}</td>
            <td><span class="status-pill collected">${record.status}</span></td>
            <td>${record.date}</td>
        `;
        historyList.prepend(row);
    });
}

function updateImpact() {
    const totalItemsNode = document.getElementById("totalItemsCollected");
    const completedPickupsNode = document.getElementById("totalPickupsCompleted");
    const co2Node = document.getElementById("co2Saved");
    const impactItemsNode = document.getElementById("impactItems");

    if (!totalItemsNode || !completedPickupsNode || !co2Node || !impactItemsNode) {
        return;
    }

    const history = getHistory();
    const demoItems = 20;
    const demoPickups = 2;
    const dynamicItems = history.reduce((total, item) => {
        const count = parseInt(item.quantity, 10);
        return total + (Number.isNaN(count) ? 0 : count);
    }, 0);

    const totalItems = demoItems + dynamicItems;
    const totalPickups = demoPickups + history.length;
    const co2Saved = (totalItems * 1.5).toFixed(1);

    totalItemsNode.textContent = String(totalItems);
    completedPickupsNode.textContent = String(totalPickups);
    co2Node.textContent = `${co2Saved} kg`;
    impactItemsNode.textContent = String(totalItems);
}

verifyButtons.forEach((button) => {
    button.addEventListener("click", () => {
        openOtpModal(button.closest(".pickup-card"));
    });
});

if (closeModalButton) {
    closeModalButton.addEventListener("click", closeOtpModal);
}

if (confirmOtpButton) {
    confirmOtpButton.addEventListener("click", verifyActivePickup);
}

if (otpInput) {
    otpInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            verifyActivePickup();
        }
    });
}

if (modal) {
    modal.addEventListener("click", (event) => {
        if (event.target === modal) {
            closeOtpModal();
        }
    });
}

if (logoutButton) {
    logoutButton.onclick = function () {
        const result = confirm("Do you want to Logout!");
        if (result) {
            window.location.href = "../Login-SignUp/login.html";
        }
    };
}

if (profileUpdateButton) {
    profileUpdateButton.addEventListener("click", () => {
        const name = collectorNameInput.value.trim();
        const phone = collectorPhoneInput.value.trim();

        if (name === "" || phone === "") {
            showToast("Please enter both name and phone number.");
            return;
        }

        writeJson(STORAGE_KEYS.profile, { name, phone });
        applyProfile();
        showToast("Profile updated.");
    });
}

applyProfile();
applyCompletedPickupState();
renderHistory();
updateImpact();
