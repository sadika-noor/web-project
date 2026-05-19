const logoutButton = document.getElementById("btn-logut");
const toast = document.getElementById("centerToast");
let toastTimer;

function showCenterToast(message) {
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

function getReceivedPickups() {
    return readJson("ecoloopCenterReceivedPickups", []);
}

function saveReceivedPickup(pickupId) {
    const received = getReceivedPickups();

    if (!received.includes(pickupId)) {
        received.push(pickupId);
        writeJson("ecoloopCenterReceivedPickups", received);
    }
}

function applyReceivedState() {
    const received = getReceivedPickups();

    document.querySelectorAll("[data-pickup-id]").forEach((row) => {
        if (!received.includes(row.dataset.pickupId)) {
            return;
        }

        const status = row.querySelector(".center-status");
        const button = row.querySelector(".receive-btn");

        if (status) {
            status.textContent = "Received";
            status.className = "center-status received";
        }

        if (button) {
            button.textContent = "Received";
            button.disabled = true;
        }
    });
}

function getClassifications() {
    return readJson("ecoloopCenterClassifications", {});
}

function saveClassification(itemId, value) {
    const classifications = getClassifications();
    classifications[itemId] = value;
    writeJson("ecoloopCenterClassifications", classifications);
}

function applyClassifications() {
    const classifications = getClassifications();

    document.querySelectorAll("[data-item-id]").forEach((row) => {
        const select = row.querySelector(".classification-select");
        const saved = classifications[row.dataset.itemId];

        if (select && saved) {
            select.value = saved;
        }
    });
}

function requestCertificate(button) {
    const card = button.closest("[data-certificate-id]");
    const requests = readJson("ecoloopCertificateRequests", []);
    const request = {
        id: `CERT-${card.dataset.certificateId}`,
        certificateId: card.dataset.certificateId,
        itemType: card.dataset.itemType,
        quantity: card.dataset.quantity,
        processingStatus: card.dataset.status,
        status: "Pending",
        center: card.dataset.center,
        centerId: "RC-102"
    };

    if (!requests.some((item) => item.id === request.id || item.certificateId === request.certificateId)) {
        requests.unshift(request);
        writeJson("ecoloopCertificateRequests", requests);
    }

    button.textContent = "Requested";
    button.disabled = true;
    showCenterToast("Certificate request sent.");
}

document.querySelectorAll(".receive-btn").forEach((button) => {
    button.addEventListener("click", () => {
        const row = button.closest("[data-pickup-id]");
        saveReceivedPickup(row.dataset.pickupId);
        applyReceivedState();
        showCenterToast("Pickup marked as received.");
    });
});

document.querySelectorAll(".classification-select").forEach((select) => {
    select.addEventListener("change", () => {
        const row = select.closest("[data-item-id]");
        saveClassification(row.dataset.itemId, select.value);
        showCenterToast(`Classification saved as ${select.value}.`);
    });
});

document.querySelectorAll(".certificate-btn").forEach((button) => {
    button.addEventListener("click", () => requestCertificate(button));
});

if (logoutButton) {
    logoutButton.onclick = function () {
        const result = confirm("Do you want to Logout!");
        if (result) {
            window.location.href = "../Login-SignUp/login.html";
        }
    };
}

applyReceivedState();
applyClassifications();
