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

    detailsContainer.innerHTML = `
        <section class="details-card">
            <div class="book-cover">${book.title}</div>

            <div class="details-info">
                <h1>${book.title}</h1>
                <span class="status-badge ${book.status === "available" ? "available" : "borrowed"}">
                    ${book.status === "available" ? "Available" : "Borrowed"}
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
    if (book.status === "available") {
        if (currentUser) {
            return `<button class="borrow-button" type="button">Borrow</button>`;
        } else {
            return `
                <div class="status-note">
                    <strong>Please log in to borrow this book.</strong>
                    <a href="login.html">Login</a> or <a href="signup.html">Sign up</a> to continue.
                </div>
            `;
        }
    } else {
        if (currentUser && String(book.borrowerId) === String(currentUser.id)) {
            return `
                <button class="return-button borrow-button" type="button">Return</button>
            `;
        } else {
            return `
                <div class="status-note">
                    <strong>This book is currently borrowed.</strong>
                    It can't be borrowed again until another member returns it.
                </div>
            `;
        }
    }
}

function handleBorrow() {
    const params = new URLSearchParams(window.location.search);
    const bookId = params.get("id");
    const currentUser = Storage.getCurrentUser();

    if (!currentUser) {
        window.location.href = "login.html";
        return;
    }

    const book = Storage.getBookById(bookId);
    if (!book || book.status !== "available") {
        alert("This book is not available for borrowing.");
        return;
    }

    book.status = "borrowed";
    book.borrowerId = currentUser.id;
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

    if (!currentUser) {
        window.location.href = "login.html";
        return;
    }

    const book = Storage.getBookById(bookId);
    if (!book || book.status !== "borrowed") {
        alert("This book is not currently borrowed.");
        return;
    }

    if (String(book.borrowerId) !== String(currentUser.id)) {
        alert("You can only return books that you have borrowed.");
        return;
    }

    book.status = "available";
    book.borrowerId = null;
    book.borrowDate = null;

    if (Storage.updateBook(book)) {
        alert(`You have successfully returned "${book.title}"!`);
        window.location.reload();
    } else {
        alert("Failed to return the book. Please try again.");
    }
}