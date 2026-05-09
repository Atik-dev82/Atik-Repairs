// market.js — uses same IndexedDB as dashboard

let db;
let cars = [];
const container = document.getElementById("marketCars");

const searchText = document.getElementById("searchText");
const minPrice = document.getElementById("minPrice");
const maxPrice = document.getElementById("maxPrice");
const minYear = document.getElementById("minYear");
const maxYear = document.getElementById("maxYear");
const clearBtn = document.getElementById("clearFilters");

const request = indexedDB.open("AtikDB", 1);

request.onsuccess = function (e) {
    db = e.target.result;
    loadCars();
};

function loadCars() {
    const tx = db.transaction("cars", "readonly");
    const store = tx.objectStore("cars");
    const req = store.getAll();

    req.onsuccess = () => {
        cars = req.result;
        renderMarket(cars);
    };
}

function renderMarket(list) {
    container.innerHTML = "";

    if (!list || !list.length) {
        container.innerHTML = "<p style='padding:20px;'>No cars available.</p>";
        return;
    }

    list.forEach((car) => {
        let thumb = "";
        if (car.images && car.images.length > 0) {
            const blob = car.images[0];
            thumb = URL.createObjectURL(blob);
        }

        container.innerHTML += `
            <div class="car-card">
                ${thumb ? `<img src="${thumb}" class="car-img">` : ""}
                <h2>${car.name}</h2>
                <p>£${car.price}</p>
                <p>${car.year} • ${car.miles} miles</p>
                <a href="view.html?id=${car.id}" class="btn">View Details</a>
            </div>
        `;
    });
}

function applyFilters() {
    let filtered = [...cars];

    const text = searchText.value.toLowerCase();
    if (text) filtered = filtered.filter(c => c.name.toLowerCase().includes(text));

    const minP = parseFloat(minPrice.value);
    const maxP = parseFloat(maxPrice.value);
    if (!isNaN(minP)) filtered = filtered.filter(c => parseFloat(c.price) >= minP);
    if (!isNaN(maxP)) filtered = filtered.filter(c => parseFloat(c.price) <= maxP);

    const minY = parseInt(minYear.value);
    const maxY = parseInt(maxYear.value);
    if (!isNaN(minY)) filtered = filtered.filter(c => parseInt(c.year) >= minY);
    if (!isNaN(maxY)) filtered = filtered.filter(c => parseInt(c.year) <= maxY);

    renderMarket(filtered);
}

[searchText, minPrice, maxPrice, minYear, maxYear].forEach(input => {
    input.addEventListener("input", applyFilters);
});

clearBtn.addEventListener("click", () => {
    searchText.value = "";
    minPrice.value = "";
    maxPrice.value = "";
    minYear.value = "";
    maxYear.value = "";
    renderMarket(cars);
});
