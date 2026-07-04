document.addEventListener('DOMContentLoaded', () => {
    // Cek apakah sudah login
    if (localStorage.getItem('kasir_logged_in') === 'true') {
        window.location.href = 'kasir.html';
        return;
    }

    const form = document.getElementById('kasirLoginForm');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const user = document.getElementById('username').value;
            const pass = document.getElementById('password').value;
            const err = document.getElementById('loginError');

            // Hardcode demo credentials for kasir
            if (user === 'kasir' && pass === 'kasir123') {
                localStorage.setItem('kasir_logged_in', 'true');
                window.location.href = 'kasir.html';
            } else {
                err.style.display = 'block';
                err.innerText = 'Invalid username or password.';
            }
        });
    }
});
