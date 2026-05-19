const logoutButton = document.getElementById("btn-logut");
const toast = document.getElementById("adminToast");
let toastTimer;

const defaults = {
    users: [
        { name: "John Doe", email: "john@example.com", phone: "+8801711110001", role: "User", status: "Active" },
        { name: "Sarah Johnson", email: "sarah@example.com", phone: "+8801711110002", role: "User", status: "Active" },
        { name: "Karim Hasan", email: "karim@ecoloop.com", phone: "+8801811122233", role: "Collector", status: "Approved" }
    ],
    collectorApplications: [
        { name: "Rahim Uddin", email: "rahim.uddin@email.com", phone: "+8801712345678", vehicle: "Pickup Van", area: "Dhaka North", status: "Pending" },
        { name: "Nusrat Jahan", email: "nusrat.jahan@email.com", phone: "+8801811122233", vehicle: "Mini Truck", area: "Dhanmondi", status: "Pending" },
        { name: "Arif Hossain", email: "arif.hossain@email.com", phone: "+8801912233445", vehicle: "Covered Van", area: "Mirpur", status: "Pending" },
        { name: "Sumi Akter", email: "sumi.akter@email.com", phone: "+8801611223344", vehicle: "Pickup Van", area: "Uttara", status: "Pending" },
        { name: "Tanvir Ahmed", email: "tanvir.ahmed@email.com", phone: "+8801519988776", vehicle: "Mini Truck", area: "Gulshan", status: "Pending" }
    ],
    certificateRequests: [
        { id: "CERT-101", itemType: "Mobile Phone", quantity: "12", processingStatus: "Ready for certification", centerId: "RC-101", center: "GreenTech Recycling", status: "Pending" },
        { id: "CERT-102", itemType: "Battery", quantity: "25", processingStatus: "Ready for certification", centerId: "RC-102", center: "EcoCycle Hub", status: "Pending" },
        { id: "CERT-103", itemType: "Laptop", quantity: "8", processingStatus: "Ready for certification", centerId: "RC-103", center: "Urban Waste Solutions", status: "Pending" },
        { id: "CERT-104", itemType: "Appliance", quantity: "5", processingStatus: "Ready for certification", centerId: "RC-101", center: "GreenTech Recycling", status: "Pending" }
    ],
    generatedCertificates: [
        { id: "CERT-PR099", itemType: "Laptop", quantity: "6 items", center: "EcoCycle Center", status: "Generated" },
        { id: "CERT-PR097", itemType: "Appliance", quantity: "4 items", center: "GreenTech Recycling", status: "Generated" }
    ],
    rewards: [
        { name: "Mobile Recharge", points: 150, description: "Redeem EcoPoints for prepaid mobile recharge after successful e-waste submissions." },
        { name: "Gift Card", points: 300, description: "Unlock gift-card rewards for consistent recycling activity." },
        { name: "Discount Voucher", points: 220, description: "Use EcoPoints for discount vouchers from EcoLoop reward partners." }
    ]
};

function showToast(message) {
    if (!toast) {
        return;
    }

    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function readJson(key, fallback) {
    try {
        const stored = JSON.parse(localStorage.getItem(key));
        return Array.isArray(stored) ? stored : fallback;
    }
    catch {
        return fallback;
    }
}

function writeJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function ensureState(key, fallback) {
    const value = readJson(key, null);
    if (value) {
        return value;
    }
    writeJson(key, fallback);
    return fallback;
}

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&#039;"
    }[character]));
}

function emptyRow(colspan, message) {
    return `<tr class="empty-row"><td colspan="${colspan}">${message}</td></tr>`;
}

function seedCollectorDemoApplications() {
    const seedKey = "ecoloopCollectorDemoSeedV2";
    if (localStorage.getItem(seedKey)) {
        return;
    }

    const applications = readJson("ecoloopCollectorApplications", []);

    defaults.collectorApplications.forEach((application) => {
        if (!applications.some((item) => item.email === application.email)) {
            applications.push(application);
        }
    });

    writeJson("ecoloopCollectorApplications", applications);
    localStorage.setItem(seedKey, "true");
}

function seedCertificateDemoRequests() {
    const seedKey = "ecoloopCertificateDemoSeedV3";
    if (localStorage.getItem(seedKey)) {
        return;
    }

    const requests = readJson("ecoloopCertificateRequests", []);

    defaults.certificateRequests.forEach((request) => {
        if (!requests.some((item) => item.id === request.id)) {
            requests.push(request);
        }
    });

    writeJson("ecoloopCertificateRequests", requests);
    localStorage.setItem(seedKey, "true");
}

function renderUsers() {
    const usersTable = document.getElementById("registeredUsersTable");
    const applicationsTable = document.getElementById("collectorApplicationsTable");

    if (!usersTable || !applicationsTable) {
        return;
    }

    const storedSignups = readJson("ecoloopUsers", []).map((user) => ({
        name: user.name || user.fullName || user.email,
        email: user.email,
        phone: user.phone || "Not provided",
        role: user.role === "collector" ? "Collector" : "User",
        status: user.role === "collector" ? "Approved" : "Active"
    }));
    const adminUsers = ensureState("ecoloopAdminUsers", defaults.users);
    const users = [...adminUsers, ...storedSignups].filter((user, index, list) =>
        list.findIndex((item) => item.email === user.email) === index
    );
    seedCollectorDemoApplications();
    const applications = ensureState("ecoloopCollectorApplications", defaults.collectorApplications)
        .filter((application) => application.status === "Pending");

    usersTable.innerHTML = users.map((user) => `
        <tr>
            <td>${escapeHtml(user.name)}</td>
            <td>${escapeHtml(user.email)}</td>
            <td>${escapeHtml(user.phone)}</td>
            <td>${escapeHtml(user.role)}</td>
            <td><span class="status-pill ${user.role === "Collector" ? "approved" : "active"}">${escapeHtml(user.status)}</span></td>
        </tr>
    `).join("");

    applicationsTable.innerHTML = applications.length ? applications.map((application) => `
        <tr data-email="${escapeHtml(application.email)}">
            <td>${escapeHtml(application.name)}</td>
            <td>${escapeHtml(application.email)}</td>
            <td>${escapeHtml(application.phone)}</td>
            <td>${escapeHtml(application.vehicle)}</td>
            <td>${escapeHtml(application.area)}</td>
            <td><span class="status-pill pending">Pending</span></td>
            <td><div class="action-row"><button class="btn approve-collector" type="button">Approve</button><button class="btn danger reject-collector" type="button">Reject</button></div></td>
        </tr>
    `).join("") : emptyRow(7, "No pending collector applications.");
}

function renderCertificates() {
    const requestTable = document.getElementById("certificateRequestTable");
    const generatedTable = document.getElementById("generatedCertificateTable");

    if (!requestTable || !generatedTable) {
        return;
    }

    seedCertificateDemoRequests();

    const requests = ensureState("ecoloopCertificateRequests", defaults.certificateRequests)
        .filter((request) => request.status === "Pending");
    const generated = ensureState("ecoloopGeneratedCertificates", defaults.generatedCertificates);

    requestTable.innerHTML = requests.length ? requests.map((request) => `
        <tr data-id="${escapeHtml(request.id)}">
            <td>${escapeHtml(request.id)}</td>
            <td>${escapeHtml(request.itemType)}</td>
            <td>${escapeHtml(request.quantity)}</td>
            <td>${escapeHtml(request.processingStatus)}</td>
            <td>${escapeHtml(request.centerId)}</td>
            <td>${escapeHtml(request.center)}</td>
            <td><span class="status-pill pending">Pending</span></td>
            <td><div class="action-row"><button class="btn approve-certificate" type="button">Approve</button><button class="btn danger reject-certificate" type="button">Reject</button></div></td>
        </tr>
    `).join("") : emptyRow(8, "No pending certificate requests.");

    generatedTable.innerHTML = generated.length ? generated.map((certificate) => `
        <tr>
            <td>${escapeHtml(certificate.id)}</td>
            <td>${escapeHtml(certificate.itemType)}</td>
            <td>${escapeHtml(certificate.quantity)}</td>
            <td>${escapeHtml(certificate.center)}</td>
            <td><span class="status-pill generated">${escapeHtml(certificate.status)}</span></td>
        </tr>
    `).join("") : emptyRow(5, "No generated certificates yet.");
}

function approveCollector(row) {
    const email = row.dataset.email;
    const applications = ensureState("ecoloopCollectorApplications", defaults.collectorApplications);
    const application = applications.find((item) => item.email === email);

    if (!application) {
        return;
    }

    application.status = "Approved";
    writeJson("ecoloopCollectorApplications", applications);

    const signedUpUsers = readJson("ecoloopUsers", []);
    const signedUpUser = signedUpUsers.find((user) => user.email === email);
    if (signedUpUser) {
        signedUpUser.role = "collector";
        writeJson("ecoloopUsers", signedUpUsers);
    }

    const adminUsers = ensureState("ecoloopAdminUsers", defaults.users);
    if (!adminUsers.some((user) => user.email === email)) {
        adminUsers.push({
            name: application.name,
            email: application.email,
            phone: application.phone,
            role: "Collector",
            status: "Approved"
        });
        writeJson("ecoloopAdminUsers", adminUsers);
    }

    renderUsers();
    showToast("Collector approved and added to registered users.");
}

function rejectCollector(row) {
    const email = row.dataset.email;
    const applications = ensureState("ecoloopCollectorApplications", defaults.collectorApplications);
    const application = applications.find((item) => item.email === email);

    if (application) {
        application.status = "Rejected";
        writeJson("ecoloopCollectorApplications", applications);
    }

    renderUsers();
    showToast("Collector application removed from pending list.");
}

function approveCertificate(row) {
    const id = row.dataset.id;
    const requests = ensureState("ecoloopCertificateRequests", defaults.certificateRequests);
    const generated = ensureState("ecoloopGeneratedCertificates", defaults.generatedCertificates);
    const request = requests.find((item) => item.id === id);

    if (!request) {
        return;
    }

    request.status = "Approved";
    const certificateId = id.startsWith("CERT-") ? id : `CERT-${id.replace("REQ-", "")}`;
    generated.unshift({
        id: certificateId,
        itemType: request.itemType,
        quantity: request.quantity,
        center: request.center,
        status: "Generated"
    });

    writeJson("ecoloopCertificateRequests", requests);
    writeJson("ecoloopGeneratedCertificates", generated);
    renderCertificates();
    showToast("Certificate approved and generated.");
}

function rejectCertificate(row) {
    const id = row.dataset.id;
    const requests = ensureState("ecoloopCertificateRequests", defaults.certificateRequests);
    const request = requests.find((item) => item.id === id);

    if (request) {
        request.status = "Rejected";
        writeJson("ecoloopCertificateRequests", requests);
    }

    renderCertificates();
    showToast("Certificate request removed from pending list.");
}

const centerForm = document.getElementById("centerForm");
const centerTable = document.getElementById("centerTable");

if (centerForm && centerTable) {
    centerForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const name = document.getElementById("centerName").value.trim();
        const location = document.getElementById("centerLocation").value.trim();
        const contact = document.getElementById("centerContact").value.trim();

        if (!name || !location || !contact) {
            showToast("Enter center name, location, and contact.");
            return;
        }

        const row = document.createElement("tr");
        row.innerHTML = `<td>${escapeHtml(name)}</td><td>${escapeHtml(location)}</td><td>${escapeHtml(contact)}</td><td><span class="status-pill active">Active</span></td>`;
        centerTable.prepend(row);
        centerForm.reset();
        showToast("Recycling center added.");
    });
}

const categoryForm = document.getElementById("categoryForm");
const categoryTable = document.getElementById("categoryTable");

if (categoryForm && categoryTable) {
    categoryForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const name = document.getElementById("categoryName").value.trim();
        const points = document.getElementById("categoryPoints").value.trim();

        if (!name || !points) {
            showToast("Enter category and points.");
            return;
        }

        const row = document.createElement("tr");
        row.innerHTML = `<td contenteditable="true">${escapeHtml(name)}</td><td contenteditable="true">${escapeHtml(points)}</td><td><span class="status-pill active">Active</span></td>`;
        categoryTable.prepend(row);
        categoryForm.reset();
        showToast("Category added.");
    });
}

const rewardForm = document.getElementById("rewardForm");
const rewardList = document.getElementById("rewardList");

function renderAdminRewards() {
    if (!rewardList) {
        return;
    }

    const rewards = ensureState("ecoloopRewards", defaults.rewards);
    rewardList.innerHTML = rewards.map((reward, index) => `
        <article class="reward-card" data-reward-index="${index}">
            <div><h3>${escapeHtml(reward.name)}</h3><p>${escapeHtml(reward.points)} EcoPoints required</p></div>
            <div class="action-row"><button class="btn secondary edit-reward" type="button">Edit</button><button class="btn danger remove-card" type="button">Remove</button></div>
        </article>
    `).join("");
}

if (rewardForm && rewardList) {
    renderAdminRewards();

    rewardForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const name = document.getElementById("rewardName").value.trim();
        const points = document.getElementById("rewardPoints").value.trim();

        if (!name || !points) {
            showToast("Enter reward and required points.");
            return;
        }

        const rewards = ensureState("ecoloopRewards", defaults.rewards);
        rewards.unshift({
            name,
            points: Number(points),
            description: `${points} EcoPoints required`
        });
        writeJson("ecoloopRewards", rewards);
        renderAdminRewards();
        rewardForm.reset();
        showToast("Reward added.");
    });
}

const campaignForm = document.getElementById("campaignForm");
const campaignList = document.getElementById("campaignList");

function saveCampaignPost(title, description, image) {
    const campaigns = readJson("ecoloopCampaigns", []);
    campaigns.unshift({ title, description, image, date: new Date().toLocaleDateString("en-GB") });
    writeJson("ecoloopCampaigns", campaigns);

    const card = document.createElement("article");
    card.className = "campaign-card";
    card.innerHTML = `<div>${image ? `<img class="campaign-image" src="${image}" alt="">` : ""}<h3>${escapeHtml(title)}</h3><p>${escapeHtml(description)}</p></div><span class="status-pill approved">Published</span>`;
    campaignList.prepend(card);
    campaignForm.reset();
    showToast("Awareness post published.");
}

if (campaignForm && campaignList) {
    campaignForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const title = document.getElementById("campaignTitle").value.trim();
        const description = document.getElementById("campaignDescription").value.trim();
        const imageFile = document.getElementById("campaignImage").files[0];

        if (!title || !description) {
            showToast("Enter campaign title and description.");
            return;
        }

        if (!imageFile) {
            saveCampaignPost(title, description, "");
            return;
        }

        const reader = new FileReader();
        reader.addEventListener("load", () => saveCampaignPost(title, description, reader.result));
        reader.readAsDataURL(imageFile);
    });
}

document.addEventListener("click", (event) => {
    const target = event.target;

    if (target.classList.contains("approve-collector")) {
        approveCollector(target.closest("tr"));
    }

    if (target.classList.contains("reject-collector")) {
        rejectCollector(target.closest("tr"));
    }

    if (target.classList.contains("approve-certificate")) {
        approveCertificate(target.closest("tr"));
    }

    if (target.classList.contains("reject-certificate")) {
        rejectCertificate(target.closest("tr"));
    }

    if (target.classList.contains("remove-card")) {
        const rewardCard = target.closest(".reward-card");
        if (rewardCard && rewardCard.dataset.rewardIndex) {
            const rewards = ensureState("ecoloopRewards", defaults.rewards);
            rewards.splice(Number(rewardCard.dataset.rewardIndex), 1);
            writeJson("ecoloopRewards", rewards);
            renderAdminRewards();
            showToast("Item removed.");
            return;
        }

        target.closest("article").remove();
        showToast("Item removed.");
    }

    if (target.classList.contains("edit-reward")) {
        const card = target.closest("article");
        const title = card.querySelector("h3");
        const updated = prompt("Reward name", title.textContent);
        if (updated) {
            if (card.dataset.rewardIndex) {
                const rewards = ensureState("ecoloopRewards", defaults.rewards);
                rewards[Number(card.dataset.rewardIndex)].name = updated;
                writeJson("ecoloopRewards", rewards);
                renderAdminRewards();
            }
            else {
                title.textContent = updated;
            }
            showToast("Reward updated.");
        }
    }
});

if (logoutButton) {
    logoutButton.addEventListener("click", () => {
        if (confirm("Do you want to logout?")) {
            window.location.href = "../Login-SignUp/login.html";
        }
    });
}

renderUsers();
renderCertificates();
