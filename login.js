// login.js
const DEMO_USER = 'technician';
const DEMO_PASS = 'atik123';

const form = document.getElementById('loginForm');
const errorMsg = document.getElementById('errorMsg');

form.addEventListener('submit', function (e) {
    e.preventDefault();

    const user = document.getElementById('username').value.trim();
    const pass = document.getElementById('password').value.trim();

    if (user === DEMO_USER && pass === DEMO_PASS) {
        localStorage.setItem('atikLoggedIn', 'true');
        window.location.href = 'dashboard.html';
    } else {
        errorMsg.textContent = 'Incorrect username or password.';
    }
});