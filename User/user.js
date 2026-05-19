const menuToggle = document.querySelector(".menu-toggle");
const sidebar = document.getElementById("sidebar");
const logoutButton = document.getElementById("btn-logut");
const userToast = document.getElementById("userToast");
let userToastTimer;
let availableEcoPoints = 320;

const demoPickupRequests = [
    { id: "U-101", category: "Mobile phones", quantity: "4 items", status: "Pending", collector: "Not assigned", date: "Awaiting schedule" },
    { id: "U-102", category: "Laptops", quantity: "2 items", status: "Scheduled", collector: "David Brown", date: "25/03/2026" },
    { id: "U-103", category: "Batteries", quantity: "15 items", status: "Completed", collector: "David Brown", date: "18/03/2026" }
];

function showUserToast(message) {
    if (!userToast) {
        alert(message);
        return;
    }

    userToast.textContent = message;
    userToast.classList.add("show");
    clearTimeout(userToastTimer);
    userToastTimer = setTimeout(() => userToast.classList.remove("show"), 2600);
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

function getStatusClass(status) {
    const normalized = status.toLowerCase();

    if (normalized.includes("pending")) {
        return "pending";
    }

    if (normalized.includes("scheduled") || normalized.includes("assigned")) {
        return "assigned";
    }

    return "completed";
}

function getUserPickupRequests() {
    const requests = readJson("ecoloopUserPickupRequests", []);

    demoPickupRequests.forEach((demoRequest) => {
        if (!requests.some((request) => request.id === demoRequest.id)) {
            requests.push(demoRequest);
        }
    });

    writeJson("ecoloopUserPickupRequests", requests);
    return requests;
}

if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", function () {
        const isOpen = sidebar.classList.toggle("open");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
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

const dashboardPickupShortcut = document.getElementById("dashboardPickupShortcut");

if (dashboardPickupShortcut) {
    dashboardPickupShortcut.addEventListener("click", (event) => {
        event.preventDefault();
        const requests = getUserPickupRequests();
        requests.unshift({
            id: `U-${Date.now().toString().slice(-4)}`,
            category: "Mobile phones",
            quantity: "3 items",
            status: "Pending",
            collector: "Not assigned",
            date: "Awaiting schedule"
        });
        writeJson("ecoloopUserPickupRequests", requests);
        showUserToast("Pickup request submitted successfully.");
    });
}

const submitPickupRequest = document.getElementById("submitPickupRequest");

if (submitPickupRequest) {
    submitPickupRequest.addEventListener("click", () => {
        const category = document.getElementById("pickupCategory").value;
        const quantity = document.getElementById("pickupQuantity").value;
        const address = document.getElementById("pickupAddress").value.trim();
        const pickupDate = document.getElementById("pickupDate").value;

        if (!category || !quantity || !address) {
            showUserToast("Please complete category, quantity, and address.");
            return;
        }

        const requests = getUserPickupRequests();
        requests.unshift({
            id: `U-${Date.now().toString().slice(-4)}`,
            category,
            quantity: `${quantity} item${Number(quantity) > 1 ? "s" : ""}`,
            status: "Pending",
            collector: "Not assigned",
            date: pickupDate ? new Date(pickupDate).toLocaleDateString("en-GB") : "Awaiting schedule"
        });
        writeJson("ecoloopUserPickupRequests", requests);

        document.getElementById("pickupCategory").selectedIndex = 0;
        document.getElementById("pickupQuantity").value = "1";
        document.getElementById("pickupDate").value = "";
        document.getElementById("pickupTime").selectedIndex = 0;
        document.getElementById("pickupAddress").value = "";
        showUserToast("Pickup request submitted successfully.");
    });
}

const saveProfileChanges = document.getElementById("saveProfileChanges");

if (saveProfileChanges) {
    saveProfileChanges.addEventListener("click", () => {
        showUserToast("Profile updated successfully.");
    });
}

const submitCollectorRequest = document.getElementById("submitCollectorRequest");

if (submitCollectorRequest) {
    submitCollectorRequest.addEventListener("click", () => {
        const vehicle = document.getElementById("collectorVehicle").value;
        const area = document.getElementById("collectorArea").value.trim();
        const reason = document.getElementById("collectorReason").value.trim();

        if (!vehicle || !area || !reason) {
            showUserToast("Please complete the collector application.");
            return;
        }

        const applications = readJson("ecoloopCollectorApplications", []);
        const email = "john@example.com";
        if (!applications.some((application) => application.email === email)) {
            applications.unshift({
                name: "John Doe",
                email,
                phone: "+8801711001122",
                vehicle,
                area,
                status: "Pending"
            });
            writeJson("ecoloopCollectorApplications", applications);
        }

        showUserToast("Collector application submitted successfully.");
    });
}

const userRequestsTable = document.getElementById("userRequestsTable");

if (userRequestsTable) {
    const requests = getUserPickupRequests();
    userRequestsTable.innerHTML = requests.map((request) => `
        <tr>
            <td>${request.id}</td>
            <td>${request.category}</td>
            <td>${request.quantity}</td>
            <td><span class="status-pill ${getStatusClass(request.status)}">${request.status}</span></td>
            <td>${request.collector}</td>
            <td>${request.date}</td>
        </tr>
    `).join("");
}

const availableEcoPointsNode = document.getElementById("availableEcoPoints");
const redeemRewardList = document.getElementById("redeemRewardList");

function updateRewardPointsDisplay() {
    if (availableEcoPointsNode) {
        availableEcoPointsNode.textContent = String(availableEcoPoints);
    }

    document.querySelectorAll(".points-pill span").forEach((node) => {
        node.textContent = `${availableEcoPoints} EcoPoints`;
    });
}

if (redeemRewardList) {
    updateRewardPointsDisplay();

    redeemRewardList.addEventListener("click", (event) => {
        const button = event.target.closest(".redeem-btn");
        if (!button || button.disabled) {
            return;
        }

        const rewardItem = button.closest(".reward-redeem-item");
        const requiredPoints = Number(rewardItem.dataset.points);

        if (availableEcoPoints < requiredPoints) {
            showUserToast("Insufficient Eco Points");
            return;
        }

        availableEcoPoints -= requiredPoints;
        updateRewardPointsDisplay();
        button.textContent = "Redeemed";
        button.disabled = true;
        showUserToast("Reward redeemed successfully");
    });
}
