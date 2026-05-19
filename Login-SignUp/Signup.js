let btn3 = document.getElementById("create-btn");
let Name = document.getElementById("name");
let email = document.getElementById("email");
let phone = document.getElementById("phone");
let pass = document.getElementById("pass");
let emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
let phonePattern = /^[0-9]{11}$/;

function getRegisteredUsers() {
    return JSON.parse(localStorage.getItem("ecoloopUsers")) || [];
}

function saveRegisteredUsers(users) {
    localStorage.setItem("ecoloopUsers", JSON.stringify(users));
}

btn3.onclick = function () {
    let userName = Name.value.trim();
    let userEmail = email.value.trim().toLowerCase();
    let userPhone = phone.value.trim();
    let userPassword = pass.value;

    if (userName == "") {
        alert("Please Enter Your Full Name!");
    }
    else if (userEmail == "") {
        alert("Please Enter Your Email!");
    }
    else if (!emailPattern.test(userEmail)) {
        alert("Invalid email format!");
    }
    else if (userPhone == "") {
        alert("Please Enter Your Phone!");
    }
    else if (!phonePattern.test(userPhone)) {
        alert("Phone number must be 11 digits!");
    }
    else if (userPassword == "") {
        alert("Please Enter Your Password!");
    }
    else {
        let users = getRegisteredUsers();
        let existingUser = users.find(function (user) {
            return user.email === userEmail;
        });

        if (existingUser) {
            alert("This email is already registered. Please login instead.");
        }
        else {
            users.push({
                name: userName,
                email: userEmail,
                phone: userPhone,
                password: userPassword,
                role: "user"
            });

            saveRegisteredUsers(users);
            alert("User Account Created Successfully!");
            window.location.href = "../user-dashboard.html";
        }
    }
}
