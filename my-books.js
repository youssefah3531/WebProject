document.addEventListener("DOMContentLoaded", function () {
    const currentUser = Storage.getCurrentUser();

    if (!currentUser || currentUser.role !== "user") {

        window.location.href =
            currentUser ? "index.html" : "login.html";

        return;
    }

    renderMyBooks(currentUser);
});

function renderMyBooks(currentUser) {
    const books = Storage.getBooks();
    const myBorrowedBooks = books.filter(
        book => String(book.status || "").toLowerCase() === "borrowed" &&
                String(book.borrowedBy || book.borrowerId || "") === String(currentUser.id)
    );

    const page = document.querySelector(".my-books-page");
    if (!page) return;

    if (myBorrowedBooks.length === 0) {
        page.innerHTML = `
            <h1 class="page-title">My Borrowed Books</h1>

            <div class="my-books-state">
                <div class="empty-state">
                    <h2>You haven't borrowed any books yet</h2>
                    <p>Your borrowed books will show up here.<br>Browse the catalog, pick a book you like and borrow it.</p>
                    <a href="books.html">Browse Books</a>
                </div>
            </div>

            <p class="catalog-link"><a href="books.html">← Back to the book catalog</a></p>
        `;
        return;
    }

    const tableRows = myBorrowedBooks.map(book => `
        <tr>
            <td>${escapeHtml(book.title)}</td>
            <td>${escapeHtml(book.author)}</td>
            <td>${book.borrowDate || "N/A"}</td>
            <td><span class="status-badge borrowed">Borrowed</span></td>
            <td class="action-cell">
                <button class="return-button" type="button" data-book-id="${book.id}">Return Book</button>
            </td>
        </tr>
    `).join("");

    page.innerHTML = `
        <h1 class="page-title">My Borrowed Books</h1>

        <div class="my-books-state">
            <div class="table-wrap">
                <table class="books-table">
                    <thead>
                        <tr>
                            <th>Book Title</th>
                            <th>Author</th>
                            <th>Borrow Date</th>
                            <th>Status</th>
                            <th class="action-cell">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${tableRows}
                    </tbody>
                </table>
            </div>
        </div>

        <p class="catalog-link"><a href="books.html">← Back to the book catalog</a></p>
    `;

    document.querySelectorAll(".return-button").forEach(button => {
        button.addEventListener("click", handleReturn);
    });
}

function handleReturn(event) {
    const bookId = event.target.dataset.bookId;
    const currentUser = Storage.getCurrentUser();

    if (!currentUser || currentUser.role !== "user") {
        alert("Only registered users can return books.");
        return;
    }

    const book = Storage.getBookById(bookId);
    if (!book || String(book.status || "").toLowerCase() !== "borrowed") {
        alert("This book is not currently borrowed.");
        return;
    }

    const borrowerId = book.borrowedBy || book.borrowerId;
    if (String(borrowerId) !== String(currentUser.id)) {
        alert("You can only return books that you have borrowed.");
        return;
    }

    const bookTitle = book.title;
    book.status = "available";
    book.borrowedBy = "";
    book.borrowerId = null;
    book.borrowDate = null;

    if (Storage.updateBook(book)) {
        showReturnSuccess(bookTitle);
    } else {
        alert("Failed to return the book. Please try again.");
    }
}

function showReturnSuccess(bookTitle) {
    const page = document.querySelector(".my-books-page");
    if (!page) return;

    const currentUser = Storage.getCurrentUser();
    const books = Storage.getBooks();
    const myBorrowedBooks = books.filter(
        book => String(book.status || "").toLowerCase() === "borrowed" &&
                String(book.borrowedBy || book.borrowerId || "") === String(currentUser.id)
    );

    let tableRows = "";
    if (myBorrowedBooks.length > 0) {
        tableRows = myBorrowedBooks.map(book => `
            <tr>
                <td>${escapeHtml(book.title)}</td>
                <td>${escapeHtml(book.author)}</td>
                <td>${book.borrowDate || "N/A"}</td>
                <td><span class="status-badge borrowed">Borrowed</span></td>
                <td class="action-cell">
                    <button class="return-button" type="button" data-book-id="${book.id}">Return Book</button>
                </td>
            </tr>
        `).join("");
    }

    page.innerHTML = `
        <h1 class="page-title">My Borrowed Books</h1>

        <div class="my-books-state">
            <div class="return-message">
                <strong>Book returned successfully.</strong>
                "${escapeHtml(bookTitle)}" has been returned and is now available for other members. Thank you!
            </div>

            ${myBorrowedBooks.length > 0 ? `
                <div class="table-wrap">
                    <table class="books-table">
                        <thead>
                            <tr>
                                <th>Book Title</th>
                                <th>Author</th>
                                <th>Borrow Date</th>
                                <th>Status</th>
                                <th class="action-cell">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${tableRows}
                        </tbody>
                    </table>
                </div>
            ` : `
                <div class="empty-state">
                    <h2>You haven't borrowed any books yet</h2>
                    <p>Your borrowed books will show up here.<br>Browse the catalog, pick a book you like and borrow it.</p>
                    <a href="books.html">Browse Books</a>
                </div>
            `}
        </div>

        <p class="catalog-link"><a href="books.html">← Back to the book catalog</a></p>
    `;

    document.querySelectorAll(".return-button").forEach(button => {
        button.addEventListener("click", handleReturn);
    });
}

function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}
