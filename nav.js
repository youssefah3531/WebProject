
document.addEventListener("DOMContentLoaded", function () {
    const navbar = document.querySelector(".navbar");
    const linksContainer = document.querySelector(".Links");

    if (!navbar || !linksContainer) return;

    const user = Storage.getCurrentUser();

    if (!user) {
        linksContainer.innerHTML = `
            <li><a href="index.html">Home</a></li>
            <li><a href="books.html">Books</a></li>
            <li><a href="login.html">Login</a></li>
            <li><a href="signup.html" class="signup">Sign up</a></li>
        `;
    }
    else if (user.role === "admin") {
        linksContainer.innerHTML = `
            <li><a href="index.html">Home</a></li>
            <li><a href="admin.html">Manage Books</a></li>
            <li><a href="add-book.html">Add Book</a></li>
            <li><a href="#" id="logoutBtn">Logout</a></li>
        `;
    }
    else if (user.role === "guest") {

        linksContainer.innerHTML = `
            <li><a href="index.html">Home</a></li>
            <li><a href="books.html">Books</a></li>
            <li><a href="#" id="logoutBtn">Exit Guest</a></li>
        `;
    }
    else {
        linksContainer.innerHTML = `
            <li><a href="index.html">Home</a></li>
            <li><a href="books.html">Books</a></li>
            <li><a href="my-books.html">My Borrowed Books</a></li>
            <li><a href="#" id="logoutBtn">Logout</a></li>
        `;
    }

    const logoutBtn = document.getElementById("logoutBtn");

    if (logoutBtn) {
        logoutBtn.addEventListener("click", function (event) {
            event.preventDefault();
            Storage.logout();
            window.location.href = "login.html";
        });
    }
});
