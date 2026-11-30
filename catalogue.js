// catalogue.js — Book Catalogue page (books.html)
// Task 3: read books, render cards, search by title/author,
// filter by category, combine filters, show count, empty state,
// clear filters, and allow only regular users.

document.addEventListener("DOMContentLoaded", function () {

    // ---------- 1. Authorization (only role "user") ----------
    // Auth.requireAuth redirects automatically:
    //   guest (no user)  -> login.html
    //   admin            -> index.html
    // It returns null when it redirects, so we stop the script here.
    const user = Auth.requireAuth();

    if (!user) return;

    if (user.role !== "user" && user.role !== "guest") {
        window.location.href = "index.html";
        return;
    }

    // ---------- 2. Get the page elements ----------
    const titleInput = document.getElementById("searchInput");
    const authorInput = document.getElementById("authorInput");
    const categorySelect = document.getElementById("category");
    const searchBtn = document.getElementById("searchBtn");
    const clearBtn = document.getElementById("clearFilters");
    const resultsCount = document.getElementById("resultsCount");
    const cardsContainer = document.querySelector(".cards");
    const emptyState = document.getElementById("emptyState");

    if (!titleInput || !authorInput || !categorySelect || !cardsContainer) return;

    // ---------- 3. Read all books (existing Storage structure) ----------
    const allBooks = Storage.getBooks();

    // ---------- Helper functions ----------

    // Stops book data from being treated as HTML (same idea as my-books.js)
    function escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = text;
        return div.innerHTML;
    }

    // Lowercase + trim, and safely handle missing values
    function normalize(value) {
        return String(value || "").trim().toLowerCase();
    }

    // Fill the category <select> with the categories found in the books
    function fillCategories() {
        const categories = [];

        allBooks.forEach(function (book) {
            const category = String(book.category || "").trim();
            const alreadyAdded = categories.some(function (c) {
                return normalize(c) === normalize(category);
            });
            if (category && !alreadyAdded) {
                categories.push(category);
            }
        });

        categories.sort();

        categorySelect.innerHTML = '<option value="">All Books</option>';
        categories.forEach(function (category) {
            const option = document.createElement("option");
            option.value = category;
            option.textContent = category;
            categorySelect.appendChild(option);
        });
    }

    // Build the cards (same HTML structure as the old static cards)
    function renderBooks(books) {
        cardsContainer.innerHTML = books.map(function (book) {
            const title = escapeHtml(book.title || "Untitled");
            const author = escapeHtml(book.author || "Unknown author");

            return `
                <div class="book-card">
                    ${title}
                    <br>
                    <p class="name">${title}</p>
                    <p class="author">${author}</p>
                    <a href="book-details.html?id=${encodeURIComponent(book.id)}">Book details</a>
                </div>
            `;
        }).join("");
    }

    // ---------- 4. The ONE function that applies ALL filters together ----------
    function applyFilters() {
        const titleText = normalize(titleInput.value);
        const authorText = normalize(authorInput.value);
        const selectedCategory = normalize(categorySelect.value);

        // A book stays in the list only if it passes EVERY active filter
        const filtered = allBooks.filter(function (book) {
            const matchesTitle = normalize(book.title).includes(titleText);
            const matchesAuthor = normalize(book.author).includes(authorText);
            const matchesCategory =
                selectedCategory === "" || normalize(book.category) === selectedCategory;

            return matchesTitle && matchesAuthor && matchesCategory;
        });

        renderBooks(filtered);

        // Results count
        resultsCount.textContent =
            "Showing " + filtered.length + " of " + allBooks.length + " books";

        // Empty state: show it only when nothing matches
        const noResults = filtered.length === 0;
        emptyState.hidden = !noResults;
        cardsContainer.hidden = noResults;

        if (noResults) {
            emptyState.querySelector("h2").textContent =
                allBooks.length === 0 ? "No books available yet" : "No books found";
            emptyState.querySelector("p").textContent =
                allBooks.length === 0
                    ? "Books will appear here once they are added to the library."
                    : "Try a different title, author or category, or clear the filters.";
        }
    }

    // ---------- 5. Clear filters ----------
    function clearFilters() {
        titleInput.value = "";
        authorInput.value = "";
        categorySelect.value = "";
        applyFilters();
    }

    // ---------- 6. Events ----------
    titleInput.addEventListener("input", applyFilters);      // while typing
    authorInput.addEventListener("input", applyFilters);     // while typing
    categorySelect.addEventListener("change", applyFilters); // when category changes
    if (searchBtn) searchBtn.addEventListener("click", applyFilters);
    if (clearBtn) clearBtn.addEventListener("click", clearFilters);

    // ---------- 7. Start ----------
    fillCategories();
    applyFilters();
});
