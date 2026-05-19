let email = document.getElementById("email");
let pass = document.getElementById("pass");
let btn = document.getElementById("login-btn");

const DEMO_ACCOUNTS = {
    admin: {
        email: "admin@ecoloop.com",
        password: "admin123",
        redirect: "../Admin/admin.html"
    },
    collector: {
        email: "collector@ecoloop.com",
        password: "collector123",
        redirect: "../collector-dashboard.html"
    },
    recyclingCenter: {
        email: "center1@ecoloop.com",
        password: "center123",
        redirect: "../center-dashboard.html"
    }
};

function handleLogin(event) {
    if (event) {
        event.preventDefault();
    }

    let loginEmail = email.value.trim().toLowerCase();
    let loginPassword = pass.value;

    if (loginEmail == "") {
        alert("Please Enter Your Email!");
    }
    else if (loginPassword == "") {
        alert("Please Enter Your Password!");
    }
    else if (loginEmail === DEMO_ACCOUNTS.admin.email && loginPassword === DEMO_ACCOUNTS.admin.password) {
        window.location.href = DEMO_ACCOUNTS.admin.redirect;
    }
    else if (loginEmail === DEMO_ACCOUNTS.collector.email && loginPassword === DEMO_ACCOUNTS.collector.password) {
        window.location.href = DEMO_ACCOUNTS.collector.redirect;
    }
    else if (loginEmail === DEMO_ACCOUNTS.recyclingCenter.email && loginPassword === DEMO_ACCOUNTS.recyclingCenter.password) {
        window.location.href = DEMO_ACCOUNTS.recyclingCenter.redirect;
    }
    else {
        window.location.href = "../user-dashboard.html";
    }
}

btn.addEventListener("click", handleLogin);

pass.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        handleLogin(event);
    }
});
