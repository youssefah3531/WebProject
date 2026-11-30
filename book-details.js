document.addEventListener("DOMContentLoaded", function () {
    const params = new URLSearchParams(window.location.search);
    const bookId = params.get("id");

    if (!bookId) {
        window.location.href = "books.html";
        return;
    }

    const book = Storage.getBookById(bookId);
    const currentUser = Storage.getCurrentUser();

    if (!book) {
        window.location.href = "books.html";
        return;
    }

    const detailsContainer = document.querySelector(".details-page");
    if (!detailsContainer) return;

    const status = String(book.status || "").toLowerCase();
    const isAvailable = status === "available";

    detailsContainer.innerHTML = `
        <section class="details-card">
            <div class="book-cover">${book.title}</div>

            <div class="details-info">
                <h1>${book.title}</h1>
                <span class="status-badge ${isAvailable ? "available" : "borrowed"}">
                    ${isAvailable ? "Available" : "Borrowed"}
                </span>

                <dl class="meta-list">
                    <div class="meta-row">
                        <dt>Author</dt>
                        <dd>${book.author}</dd>
                    </div>
                    <div class="meta-row">
                        <dt>Category</dt>
                        <dd>${book.category}</dd>
                    </div>
                </dl>

                <div class="description">
                    <h2>Description</h2>
                    <p>${book.description || "No description available."}</p>
                </div>

                ${renderActionArea(book, currentUser)}
            </div>
        </section>

        <p class="catalog-link"><a href="books.html">← Back to the book catalog</a></p>
    `;

    const borrowBtn = document.querySelector(".borrow-button");
    if (borrowBtn) {
        borrowBtn.addEventListener("click", handleBorrow);
    }

    const returnBtn = document.querySelector(".return-button");
    if (returnBtn) {
        returnBtn.addEventListener("click", handleReturn);
    }
});

function renderActionArea(book, currentUser) {

    const status = String(book.status || "").toLowerCase();
    const isAvailable = status === "available";

    if (isAvailable) {

        if (currentUser && currentUser.role === "user") {
            return `<button class="borrow-button" type="button">Borrow</button>`;
        }

        return `
            <div class="status-note">
                <strong>Only registered users can borrow books.</strong>
                <a href="login.html">Login</a> or
                <a href="signup.html">Sign up</a> to continue.
            </div>
        `;
    }

    if (
        currentUser &&
        currentUser.role === "user" &&
        String(book.borrowedBy || book.borrowerId) === String(currentUser.id)
    ) {
        return `<button class="return-button" type="button">Return</button>`;
    }

    return `
        <div class="status-note">
            <strong>This book is currently borrowed.</strong>
            It can't be borrowed again until another member returns it.
        </div>
    `;
}

function handleBorrow() {
    const params = new URLSearchParams(window.location.search);
    const bookId = params.get("id");
    const currentUser = Storage.getCurrentUser();

    if (!currentUser || currentUser.role !== "user") {
        alert("Only registered users can borrow books.");
        return;
    }

    const book = Storage.getBookById(bookId);

    if (!book) {
        alert("Book not found.");
        return;
    }

    const status = String(book.status || "").toLowerCase();

    if (status !== "available") {
        alert("This book is not available for borrowing.");
        return;
    }

    book.status = "borrowed";
    book.borrowedBy = currentUser.id; // Changed from borrowerId to borrowedBy to match admin.js
    book.borrowerId = currentUser.id; // Keep both for safety
    book.borrowDate = new Date().toISOString().split("T")[0];

    if (Storage.updateBook(book)) {
        alert(`You have successfully borrowed "${book.title}"!`);
        window.location.reload();
    } else {
        alert("Failed to borrow the book. Please try again.");
    }
}

function handleReturn() {
    const params = new URLSearchParams(window.location.search);
    const bookId = params.get("id");
    const currentUser = Storage.getCurrentUser();

    if (!currentUser || currentUser.role !== "user") {
        alert("Only registered users can return books.");
        return;
    }

    const book = Storage.getBookById(bookId);
    const status = String(book.status || "").toLowerCase();

    if (!book || status !== "borrowed") {
        alert("This book is not currently borrowed.");
        return;
    }

    const borrowerId = book.borrowedBy || book.borrowerId;
    if (String(borrowerId) !== String(currentUser.id)) {
        alert("You can only return books that you have borrowed.");
        return;
    }

    book.status = "available";
    book.borrowedBy = "";
    book.borrowerId = null;
    book.borrowDate = null;

    if (Storage.updateBook(book)) {
        alert(`You have successfully returned "${book.title}"!`);
        window.location.reload();
    } else {
        alert("Failed to return the book. Please try again.");
    }
}