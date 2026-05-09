// view.js — FINAL WORKING VERSION WITH GALLERY

let db;
let carId = parseInt(new URLSearchParams(location.search).get("id"));

const mainImg = document.getElementById("mainImg");
const thumbs = document.getElementById("thumbs");
const carInfo = document.getElementById("carInfo");

let images = [];
let currentIndex = 0;

// Open DB
const request = indexedDB.open("AtikDB", 1);

request.onsuccess = function (e) {
    db = e.target.result;
    loadCar();
};

function loadCar() {
    const tx = db.transaction("cars", "readonly");
    const store = tx.objectStore("cars");
    const req = store.get(carId);

    req.onsuccess = () => {
        const car = req.result;

        if (!car) {
            carInfo.innerHTML = "<h2>Car not found</h2>";
            return;
        }

        images = car.images.map(img => URL.createObjectURL(img));

        renderCar(car);
        renderGallery();
    };
}

function renderCar(car) {
    carInfo.innerHTML = `
        <h1>${car.name}</h1>
        <p><strong>Price:</strong> £${car.price}</p>
        <p><strong>Year:</strong> ${car.year}</p>
        <p><strong>Mileage:</strong> ${car.miles} miles</p>
        <p><strong>Description:</strong> ${car.desc}</p>
    `;
}

function renderGallery() {
    if (images.length === 0) return;

    mainImg.src = images[currentIndex];

    thumbs.innerHTML = "";
    images.forEach((src, i) => {
        const img = document.createElement("img");
        img.src = src;
        img.classList.toggle("active", i === currentIndex);
        img.onclick = () => {
            currentIndex = i;
            renderGallery();
        };
        thumbs.appendChild(img);
    });

    document.getElementById("prevImg").onclick = () => {
        currentIndex = (currentIndex - 1 + images.length) % images.length;
        renderGallery();
    };

    document.getElementById("nextImg").onclick = () => {
        currentIndex = (currentIndex + 1) % images.length;
        renderGallery();
    };
}
mainImg.style.opacity = 0;
setTimeout(() => {
    mainImg.src = images[currentIndex];
    mainImg.style.opacity = 1;
}, 150);
