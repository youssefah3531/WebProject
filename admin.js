document.addEventListener("DOMContentLoaded", function () {
    // 1. التأكد إن المستخدم مسجل دخول وإنه Admin
    const currentUser = Auth.requireAuth("admin");
    if (!currentUser) return;

    const tableBody = document.getElementById("booksTableBody");
    const tableContainer = document.getElementById("tableContainer");
    const emptyState = document.getElementById("emptyState");
    const searchInput = document.getElementById("adminSearch");
    const messageBox = document.getElementById("adminMessage");

    // دالة لعرض رسالة نجاح أو خطأ فوق الجدول
    function showMessage(text, type) {
        messageBox.textContent = text;
        messageBox.className = "admin-message " + type;
        messageBox.hidden = false;
    }

    // دالة بتجيب اسم المستعير من جدول الـ users باستخدام الـ ID بتاعه
    function getBorrowerName(userId) {
        if (!userId) return "—";
        const users = Storage.getUsers();
        const borrower = users.find(u => String(u.id) === String(userId));
        return borrower ? borrower.username : "Unknown User";
    }

    // دالة بترسم الجدول بالكتب
    function renderBooks(booksList) {
        tableBody.innerHTML = "";

        // لو مفيش كتب، نخفي الجدول ونظهر الـ Empty State
        if (booksList.length === 0) {
            tableContainer.hidden = true;
            emptyState.hidden = false;
            return;
        }

        tableContainer.hidden = false;
        emptyState.hidden = true;

        booksList.forEach(function (book) {
            const tr = document.createElement("tr");

            // Book ID
            const idTd = document.createElement("td");
            idTd.textContent = "#" + book.id;
            tr.appendChild(idTd);

            // Book Title
            const titleTd = document.createElement("td");
            titleTd.textContent = book.title;
            tr.appendChild(titleTd);

            // Category
            const categoryTd = document.createElement("td");
            categoryTd.textContent = book.category;
            tr.appendChild(categoryTd);

            // Author
            const authorTd = document.createElement("td");
            authorTd.textContent = book.author;
            tr.appendChild(authorTd);

            // Status
            const statusTd = document.createElement("td");
            const statusSpan = document.createElement("span");
            const isBorrowed = book.status === "Borrowed";
            statusSpan.textContent = isBorrowed ? "Borrowed" : "Available";
            statusSpan.className = isBorrowed ? "borrowed" : "available";
            statusTd.appendChild(statusSpan);
            tr.appendChild(statusTd);

            // Borrower
            const borrowerTd = document.createElement("td");
            borrowerTd.textContent = isBorrowed ? getBorrowerName(book.borrowedBy) : "—";
            tr.appendChild(borrowerTd);

            // Actions (Edit & Delete)
            const actionsTd = document.createElement("td");

            const editLink = document.createElement("a");
            editLink.href = "edit-book.html?id=" + encodeURIComponent(book.id);
            editLink.textContent = "Edit";
            actionsTd.appendChild(editLink);

            const deleteBtn = document.createElement("button");
            deleteBtn.type = "button";
            deleteBtn.textContent = "Delete";
            deleteBtn.addEventListener("click", function () {
                handleDeleteBook(book.id);
            });
            actionsTd.appendChild(deleteBtn);

            tr.appendChild(actionsTd);
            tableBody.appendChild(tr);
        });
    }

    // دالة حذف الكتاب مع تطبيق شروط Phase 2
    function handleDeleteBook(bookId) {
        if (!Auth.hasRole("admin")) return;

        // بنجيب أحدث نسخة من الكتاب عشان نتأكد من حالته دلوقتي
        const book = Storage.getBookById(bookId);
        if (!book) return;

        // ممنوع حذف كتاب مستعار (بتظهر رسالة من غير Confirm)
        if (book.status === "Borrowed") {
            showMessage(
                'Cannot delete "' + book.title + '" because it is currently borrowed.',
                "error"
            );
            return;
        }

        // لو الكتاب متاح، بنظهر رسالة تأكيد فيها اسم الكتاب
        const confirmed = confirm(
            'Delete the book "' + book.title + '"?\nThis data will be deleted permanently and cannot be undone.'
        );

        if (!confirmed) return;

        Storage.deleteBook(bookId);
        showMessage('Book "' + book.title + '" was deleted successfully.', "success");
        applySearch();
    }

    // دالة البحث في الجدول
    function applySearch() {
        const query = searchInput.value.trim().toLowerCase();
        const allBooks = Storage.getBooks();

        if (!query) {
            renderBooks(allBooks);
            return;
        }

        const filtered = allBooks.filter(function (book) {
            return (
                String(book.id).toLowerCase().includes(query) ||
                book.title.toLowerCase().includes(query) ||
                book.author.toLowerCase().includes(query) ||
                book.category.toLowerCase().includes(query)
            );
        });

        renderBooks(filtered);
    }

    // تشغيل البحث أثناء الكتابة
    searchInput.addEventListener("input", applySearch);

    // عرض كل الكتب أول ما الصفحة تفتح
    renderBooks(Storage.getBooks());
});