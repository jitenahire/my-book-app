const express = require("express");
const session = require("express-session");
const jwt = require("jsonwebtoken");
const app = express();
const PORT = 5000;

// Sample data for the book shop (database simulation)
let books = {
    "1234567890": {
        title: "The Lord of the Rings",
        author: "J.R.R. Tolkien",
        reviews: { user1: "A classic fantasy epic." },
    },
    "0987654321": {
        title: "Pride and Prejudice",
        author: "Jane Austen",
        reviews: { user2: "A witty and timeless romance." },
    },
    "1122334455": {
        title: "1984",
        author: "George Orwell",
        reviews: { user3: "A chilling and thought-provoking dystopian novel." },
    },
};

// Middleware
app.use(express.json());
app.use(session({ secret: "fingerprint_customer", resave: true, saveUninitialized: true }));

// User authentication (simulated)
let users = {};
const secret = "your_jwt_secret";

const authenticateUser = (req, res, next) => {
    const token = req.headers.authorization;
    if (!token) {
        return res.status(401).json({ message: "No token provided" });
    }
    try {
        const decoded = jwt.verify(token, secret);
        req.user = decoded.username;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Invalid token" });
    }
};

// === General User Endpoints ===

// Task 1: Get all books
app.get("/", (req, res) => {
    res.status(200).json(books);
});

// Task 2: Get books by ISBN
app.get("/isbn/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    if (books[isbn]) {
        res.status(200).json(books[isbn]);
    } else {
        res.status(404).json({ message: "Book not found" });
    }
});

// Task 3: Get all books by Author
app.get("/author/:author", (req, res) => {
    const author = req.params.author;
    const matchingBooks = Object.values(books).filter((book) => book.author === author);
    if (matchingBooks.length > 0) {
        res.status(200).json(matchingBooks);
    } else {
        res.status(404).json({ message: "No books found by that author" });
    }
});

// Task 4: Get all books by Title
app.get("/title/:title", (req, res) => {
    const title = req.params.title;
    const matchingBooks = Object.values(books).filter((book) => book.title === title);
    if (matchingBooks.length > 0) {
        res.status(200).json(matchingBooks);
    } else {
        res.status(404).json({ message: "No books found with that title" });
    }
});

// Task 5: Get book Review
app.get("/review/:isbn", (req, res) => {
    const isbn = req.params.isbn;
    if (books[isbn] && books[isbn].reviews) {
        res.status(200).json(books[isbn].reviews);
    } else {
        res.status(404).json({ message: "Book or reviews not found" });
    }
});

// Task 6: Register New user
app.post("/register", (req, res) => {
    const { username, password } = req.body;
    if (users[username]) {
        return res.status(409).json({ message: "User already exists" });
    }
    users[username] = { password: password };
    res.status(201).json({ message: "User registered successfully" });
});

// Task 7: Login as a Registered user
app.post("/login", (req, res) => {
    const { username, password } = req.body;
    if (users[username] && users[username].password === password) {
        const token = jwt.sign({ username }, secret, { expiresIn: "1h" });
        return res.status(200).json({ message: "Login successful", token });
    } else {
        return res.status(401).json({ message: "Invalid credentials" });
    }
});

// === Registered User Endpoints ===

// Task 8: Add/Modify a book review
app.post("/auth/review/:isbn", authenticateUser, (req, res) => {
    const isbn = req.params.isbn;
    const { review } = req.body;
    const user = req.user;

    if (!books[isbn]) {
        return res.status(404).json({ message: "Book not found" });
    }

    if (!books[isbn].reviews) {
        books[isbn].reviews = {};
    }

    books[isbn].reviews[user] = review;
    res.status(200).json({ message: "Review added/modified successfully" });
});

// Task 9: Delete book review added by that particular user
app.delete("/auth/review/:isbn", authenticateUser, (req, res) => {
    const isbn = req.params.isbn;
    const user = req.user;

    if (books[isbn] && books[isbn].reviews && books[isbn].reviews[user]) {
        delete books[isbn].reviews[user];
        res.status(200).json({ message: "Review deleted successfully" });
    } else {
        res.status(404).json({ message: "Review not found" });
    }
});

// === Node.JS program with 4 methods (Async/Await) ===
// (These are functions you would call, not API endpoints)
const axios = require("axios");
const API_URL = `http://localhost:${PORT}`;

// Task 10: Get all books – Using async callback function
const getAllBooks = async (callback) => {
    try {
        const response = await axios.get(API_URL);
        callback(null, response.data);
    } catch (error) {
        callback(error, null);
    }
};

// Task 11: Search by ISBN – Using Promises
const getBookByISBN = (isbn) => {
    return new Promise((resolve, reject) => {
        axios
            .get(`${API_URL}/isbn/${isbn}`)
            .then((response) => resolve(response.data))
            .catch((error) => reject(error));
    });
};

// Task 12: Search by Author – Using async/await
const getBookByAuthor = async (author) => {
    try {
        const response = await axios.get(`${API_URL}/author/${author}`);
        return response.data;
    } catch (error) {
        throw error;
    }
};

// Task 13: Search by Title – Using async/await
const getBookByTitle = async (title) => {
    try {
        const response = await axios.get(`${API_URL}/title/${title}`);
        return response.data;
    } catch (error) {
        throw error;
    }
};

// You can test these functions by calling them here
// For example:
// getAllBooks((err, data) => {
//     if(err) { console.error(err); }
//     else { console.log(data); }
// });

app.listen(PORT, () => {
    // Call the async/await function to get books by title
    console.log("\nTask 13: Calling getBookByTitle...");
    (async () => {
        try {
            const books = await getBookByTitle("1984");
            console.log("Task 13 Result:", books);
        } catch (err) {
            console.error("Task 13 Error:", err.message);
        }
    })();
    // Call the async/await function to get books by author
    console.log("\nTask 12: Calling getBookByAuthor...");
    (async () => {
        try {
            const books = await getBookByAuthor("J.R.R. Tolkien");
            console.log("Task 12 Result:", books);
        } catch (err) {
            console.error("Task 12 Error:", err.message);
        }
    })();
    // Call the Promises function to get a book by ISBN
    console.log("\nTask 11: Calling getBookByISBN...");
    getBookByISBN("1234567890")
        .then((book) => console.log("Task 11 Result:", book))
        .catch((err) => console.error("Task 11 Error:", err.message));
    // Call the async callback function to get all books
    console.log("Task 10: Calling getAllBooks...");
    getAllBooks((err, data) => {
        if (err) {
            console.error("Task 10 Error:", err);
        } else {
            console.log("Task 10 Result:", data);
        }
    });
    console.log(`Server is running on http://localhost:${PORT}`);
});
