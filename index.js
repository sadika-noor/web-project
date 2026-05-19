const slides = document.querySelectorAll(".slide");
const dots = document.querySelectorAll(".dot");
const nextButton = document.querySelector(".carousel-control.next");
const prevButton = document.querySelector(".carousel-control.prev");
const carousel = document.querySelector(".hero-carousel");
const navToggle = document.querySelector(".nav-toggle");
const navMenu = document.querySelector(".button-section");
const startButton = document.getElementById("recommendatin-l3");

let currentSlide = 0;
let slideTimer;

function showSlide(nextIndex) {
    currentSlide = (nextIndex + slides.length) % slides.length;

    slides.forEach((slide, index) => {
        slide.classList.toggle("active", index === currentSlide);
    });

    dots.forEach((dot, index) => {
        dot.classList.toggle("active", index === currentSlide);
    });
}

function nextSlide() {
    showSlide(currentSlide + 1);
}

function previousSlide() {
    showSlide(currentSlide - 1);
}

function startCarousel() {
    slideTimer = setInterval(nextSlide, 5000);
}

function stopCarousel() {
    clearInterval(slideTimer);
}

function restartCarousel() {
    stopCarousel();
    startCarousel();
}

nextButton.addEventListener("click", () => {
    nextSlide();
    restartCarousel();
});

prevButton.addEventListener("click", () => {
    previousSlide();
    restartCarousel();
});

dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
        showSlide(index);
        restartCarousel();
    });
});

carousel.addEventListener("mouseenter", stopCarousel);
carousel.addEventListener("mouseleave", startCarousel);

navToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
});

navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
        navMenu.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Open navigation menu");
    });
});

startButton.addEventListener("click", () => {
    window.location.href = "Login-SignUp/login.html";
});

startCarousel();
