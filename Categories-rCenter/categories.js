const publicRewardList = document.getElementById("publicRewardList");

const defaultRewards = [
    {
        name: "Mobile Recharge",
        points: 150,
        description: "Redeem EcoPoints for prepaid mobile recharge after successful e-waste submissions.",
        icon: "payments"
    },
    {
        name: "Gift Card",
        points: 300,
        description: "Unlock gift-card rewards for consistent recycling activity.",
        icon: "card_giftcard"
    },
    {
        name: "Discount Voucher",
        points: 220,
        description: "Use EcoPoints for discount vouchers from EcoLoop reward partners.",
        icon: "confirmation_number"
    }
];

function readRewards() {
    try {
        const rewards = JSON.parse(localStorage.getItem("ecoloopRewards"));
        return Array.isArray(rewards) && rewards.length ? rewards : defaultRewards;
    }
    catch {
        return defaultRewards;
    }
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

function getRewardIcon(name) {
    const normalized = name.toLowerCase();

    if (normalized.includes("recharge")) {
        return "payments";
    }

    if (normalized.includes("gift")) {
        return "card_giftcard";
    }

    if (normalized.includes("voucher")) {
        return "confirmation_number";
    }

    return "redeem";
}

function renderPublicRewards() {
    if (!publicRewardList) {
        return;
    }

    const badgeBoard = publicRewardList.querySelector(".badge-board");
    const rewards = readRewards();

    publicRewardList.querySelectorAll(".redeem-card").forEach((card) => card.remove());

    rewards.forEach((reward, index) => {
        const card = document.createElement("div");
        card.className = "redeem-card";
        card.innerHTML = `
            <div class="reward-icon"><span class="material-icons-outlined">${escapeHtml(reward.icon || getRewardIcon(reward.name))}</span></div>
            <span class="reward-cost">${escapeHtml(reward.points)} pts</span>
            <h3>${escapeHtml(reward.name)}</h3>
            <p>${escapeHtml(reward.description || `${reward.points} EcoPoints required`)}</p>
        `;
        publicRewardList.insertBefore(card, badgeBoard);
    });
}

renderPublicRewards();
