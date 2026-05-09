console.log("dashboard.js loaded");

/* ---------- IndexedDB setup ---------- */
let db;
let cars = [];
let editIndex = null;

// Force upgrade to version 3 to reset broken DBs
const request = indexedDB.open("AtikDB", 3);

request.onupgradeneeded = function (e) {
    db = e.target.result;

    // Delete broken stores if needed
    if (db.objectStoreNames.contains("cars") === false) {
        db.createObjectStore("cars", { keyPath: "id", autoIncrement: true });
    }
};

request.onsuccess = function (e) {
    db = e.target.result;

    // SAFETY CHECK: if store still doesn't exist, recreate DB
    if (!db.objectStoreNames.contains("cars")) {
        console.warn("Cars store missing — recreating DB");
        db.close();
        indexedDB.deleteDatabase("AtikDB");
        location.reload();
        return;
    }

    loadCars();
};

request.onerror = function (e) {
    console.error("IndexedDB error:", e);
};


/* ---------- DB helpers ---------- */
function saveCar(car) {
    const tx = db.transaction("cars", "readwrite");
    const store = tx.objectStore("cars");
    store.add(car);
    tx.oncomplete = loadCars;
}

function updateCar(car) {
    const tx = db.transaction("cars", "readwrite");
    const store = tx.objectStore("cars");
    store.put(car);
    tx.oncomplete = loadCars;
}

function deleteCarFromDB(id) {
    const tx = db.transaction("cars", "readwrite");
    const store = tx.objectStore("cars");
    store.delete(id);
    tx.oncomplete = loadCars;
}

function loadCars() {
    const tx = db.transaction("cars", "readonly");
    const store = tx.objectStore("cars");
    const req = store.getAll();

    req.onsuccess = () => {
        cars = req.result;
        renderCars();
    };
}

/* ---------- Render cars ---------- */
function renderCars() {
    const list = document.getElementById("carList");
    list.innerHTML = "";

    if (!cars.length) {
        list.innerHTML = "<p>No cars added yet.</p>";
        return;
    }

    cars.forEach((car, index) => {
        list.innerHTML += `
            <div class="dash-card">
                <h3>${car.name}</h3>
                <p>£${car.price}</p>
                <p>${car.year} • ${car.miles} miles</p>
                <div class="dash-card-actions">
                    <button onclick="startEdit(${index})" class="btn">Edit</button>
                    <button onclick="deleteCar(${index})" class="btn secondary">Delete</button>
                </div>
            </div>
        `;
    });
}

/* ---------- Add car ---------- */
document.getElementById("addCarForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    const files = Array.from(document.getElementById("carImages").files);
    const images = await Promise.all(files.map(f => f)); // store as Blobs

    const car = {
        name: document.getElementById("carName").value,
        price: document.getElementById("carPrice").value,
        year: document.getElementById("carYear").value,
        miles: document.getElementById("carMiles").value,
        desc: document.getElementById("carDesc").value,
        images
    };

    saveCar(car);
    this.reset();
});

/* ---------- Delete car ---------- */
function deleteCar(index) {
    if (!confirm("Are you sure you want to delete this car?")) return;
    const id = cars[index].id;
    deleteCarFromDB(id);
}

/* ---------- Edit car ---------- */
function startEdit(index) {
    editIndex = index;
    const car = cars[index];

    document.getElementById("editName").value = car.name;
    document.getElementById("editPrice").value = car.price;
    document.getElementById("editYear").value = car.year;
    document.getElementById("editMiles").value = car.miles;
    document.getElementById("editDesc").value = car.desc;

    document.getElementById("editModal").classList.remove("hidden");
}

document.getElementById("editCarForm").addEventListener("submit", function (e) {
    e.preventDefault();
    if (editIndex === null) return;

    const old = cars[editIndex];

    const updatedCar = {
        id: old.id,
        name: document.getElementById("editName").value,
        price: document.getElementById("editPrice").value,
        year: document.getElementById("editYear").value,
        miles: document.getElementById("editMiles").value,
        desc: document.getElementById("editDesc").value,
        images: old.images
    };

    updateCar(updatedCar);
    document.getElementById("editModal").classList.add("hidden");
    editIndex = null;
});

document.getElementById("closeEdit").addEventListener("click", () => {
    document.getElementById("editModal").classList.add("hidden");
    editIndex = null;
});
