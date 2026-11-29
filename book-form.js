document.addEventListener("DOMContentLoaded", function () {
    // 1. التأكد إن المستخدم Admin
    const currentUser = Auth.requireAuth("admin");
    if (!currentUser) return;

    const form = document.getElementById("bookForm");
    const mode = form.dataset.mode; // "add" أو "edit"

    const titleInput = document.getElementById("bookTitle");
    const authorInput = document.getElementById("bookAuthor");
    const categoryInput = document.getElementById("bookCategory");
    const descriptionInput = document.getElementById("bookDescription");
    const messageBox = document.getElementById("formMessage");

    let editingBook = null;

    function showMessage(text, type) {
        messageBox.textContent = text;
        messageBox.className = "admin-message " + type;
        messageBox.hidden = false;
    }

    // منع إدخال مسافات فاضية فقط في الحقول النصية
    function validateNotWhitespace(input) {
        if (input.value.length > 0 && input.value.trim() === "") {
            input.setCustomValidity("This field cannot contain spaces only.");
        } else {
            input.setCustomValidity("");
        }
    }

    [titleInput, authorInput, descriptionInput].forEach(function (input) {
        input.addEventListener("input", function () {
            validateNotWhitespace(input);
        });
    });

    // توليد ID رقمي جديد للكتاب بحيث ميتكررش حتى لو كتاب اتمسح
    function generateBookId() {
        const books = Storage.getBooks();
        let maxId = 1000;

        books.forEach(function (b) {
            const numId = Number(b.id);
            if (!isNaN(numId) && numId > maxId) {
                maxId = numId;
            }
        });

        return maxId + 1;
    }

    // لو إحنا في صفحة التعديل (edit-book.html?id=...)
    if (mode === "edit") {
        const params = new URLSearchParams(window.location.search);
        const bookId = params.get("id");

        editingBook = bookId ? Storage.getBookById(bookId) : null;

        if (!editingBook) {
            showMessage("Book not found. Please return to the dashboard.", "error");
            form.hidden = true;
            return;
        }

        // ملء الفورم ببيانات الكتاب الحالية
        titleInput.value = editingBook.title;
        authorInput.value = editingBook.author;
        categoryInput.value = editingBook.category;
        descriptionInput.value = editingBook.description;
    }

    // عند الضغط على Add Book أو Update Book
    form.addEventListener("submit", function (event) {
        event.preventDefault();

        if (!Auth.hasRole("admin")) return;

        // التأكد من عدم وجود مسافات فاضية فقط
        validateNotWhitespace(titleInput);
        validateNotWhitespace(authorInput);
        validateNotWhitespace(descriptionInput);

        // لو في أي خطأ في الـ HTML5 validation، المتصفح هيوقفه ويظهر الرسالة
        if (!form.reportValidity()) return;

        const title = titleInput.value.trim();
        const author = authorInput.value.trim();
        const category = categoryInput.value;
        const description = descriptionInput.value.trim();

        if (mode === "add") {
            const newBook = {
                id: generateBookId(),
                title: title,
                author: author,
                category: category,
                description: description,
                status: "Available",
                borrowedBy: "",
                borrowDate: ""
            };

            Storage.addBook(newBook);
            showMessage("Book added successfully! Redirecting to dashboard...", "success");
        } else if (mode === "edit" && editingBook) {
            // بنعدل البيانات النصية بس، ونسيب الـ id و status و borrowedBy زي ما هما
            const updatedBook = {
                ...editingBook,
                title: title,
                author: author,
                category: category,
                description: description
            };

            Storage.updateBook(updatedBook);
            showMessage("Book updated successfully! Redirecting to dashboard...", "success");
        }

        setTimeout(function () {
            window.location.href = "admin.html";
        }, 1000);
    });
});