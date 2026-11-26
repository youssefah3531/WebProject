
const Storage = {
    getUsers() {
        return JSON.parse(localStorage.getItem("users") || "[]");
    },

    saveUsers(users) {
        localStorage.setItem("users", JSON.stringify(users));
    },

    addUser(user) {
        const users = this.getUsers();
        users.push(user);
        this.saveUsers(users);
    },

    getBooks() {
        return JSON.parse(localStorage.getItem("books") || "[]");
    },

    saveBooks(books) {
        localStorage.setItem("books", JSON.stringify(books));
    },

    addBook(book) {
        const books = this.getBooks();
        books.push(book);
        this.saveBooks(books);
    },

    getBookById(id) {
        return this.getBooks().find(book => String(book.id) === String(id));
    },

    updateBook(updatedBook) {
        const books = this.getBooks();
        const index = books.findIndex(
            book => String(book.id) === String(updatedBook.id)
        );

        if (index === -1) return false;

        books[index] = updatedBook;
        this.saveBooks(books);
        return true;
    },

    deleteBook(id) {
        const books = this.getBooks();
        const updatedBooks = books.filter(
            book => String(book.id) !== String(id)
        );

        if (updatedBooks.length === books.length) return false;

        this.saveBooks(updatedBooks);
        return true;
    },

    getCurrentUser() {
        return JSON.parse(sessionStorage.getItem("currentUser") || "null");
    },

    setCurrentUser(user) {
        const sessionUser = {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role
        };

        sessionStorage.setItem("currentUser", JSON.stringify(sessionUser));
    },

    logout() {
        sessionStorage.removeItem("currentUser");
    }
};
