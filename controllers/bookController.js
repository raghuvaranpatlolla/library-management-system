const Book = require("../models/Book");
const Borrow = require("../models/Borrow");

// POST /api/books  (Librarian only)
const addBook = async (req, res, next) => {
  try {
    const { title, author, isbn, category, quantity, availableQuantity } = req.body;

    const existingBook = await Book.findOne({ isbn });
    if (existingBook) {
      return res.status(409).json({
        success: false,
        message: "A book with this ISBN already exists.",
      });
    }

    const book = await Book.create({
      title,
      author,
      isbn,
      category,
      quantity,
      availableQuantity: availableQuantity ?? quantity,
    });

    res.status(201).json({
      success: true,
      message: "Book added successfully.",
      data: book,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/books  (All authenticated users)
const getAllBooks = async (req, res, next) => {
  try {
    const { search, category, page = 1, limit = 10 } = req.query;

    const filter = {};
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { author: { $regex: search, $options: "i" } },
      ];
    }
    if (category) {
      filter.category = { $regex: category, $options: "i" };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Book.countDocuments(filter);
    const books = await Book.find(filter).skip(skip).limit(parseInt(limit));

    res.status(200).json({
      success: true,
      data: books,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/books/:id  (All authenticated users)
const getBookById = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: book,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/books/:id  (Librarian only)
const updateBook = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found.",
      });
    }

    const { title, author, isbn, category, quantity, availableQuantity } = req.body;

    // Ensure availableQuantity doesn't exceed quantity after update
    const newQuantity = quantity !== undefined ? parseInt(quantity) : book.quantity;
    const newAvailable =
      availableQuantity !== undefined ? parseInt(availableQuantity) : book.availableQuantity;

    if (newAvailable > newQuantity) {
      return res.status(400).json({
        success: false,
        message: "Available quantity cannot exceed total quantity.",
      });
    }

    const updates = {};
    if (title !== undefined) updates.title = title;
    if (author !== undefined) updates.author = author;
    if (isbn !== undefined) updates.isbn = isbn;
    if (category !== undefined) updates.category = category;
    if (quantity !== undefined) updates.quantity = quantity;
    if (availableQuantity !== undefined) updates.availableQuantity = availableQuantity;

    const updatedBook = await Book.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: "Book updated successfully.",
      data: updatedBook,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/books/:id  (Librarian only)
const deleteBook = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found.",
      });
    }

    await Book.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Book deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/books/:id/borrow  (Member only)
const borrowBook = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found.",
      });
    }

    if (book.availableQuantity <= 0) {
      return res.status(400).json({
        success: false,
        message: "Book is currently unavailable.",
      });
    }

    const existingBorrow = await Borrow.findOne({
      memberId: req.user._id,
      bookId: req.params.id,
      status: "borrowed",
    });

    if (existingBorrow) {
      return res.status(400).json({
        success: false,
        message: "You have already borrowed this book. Please return it before borrowing again.",
      });
    }

    const borrow = await Borrow.create({
      memberId: req.user._id,
      bookId: req.params.id,
    });

    book.availableQuantity -= 1;
    await book.save();

    await borrow.populate("bookId", "title author isbn");

    res.status(201).json({
      success: true,
      message: "Book borrowed successfully.",
      data: borrow,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/books/:id/return  (Member only)
const returnBook = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found.",
      });
    }

    const borrowRecord = await Borrow.findOne({
      memberId: req.user._id,
      bookId: req.params.id,
      status: "borrowed",
    });

    if (!borrowRecord) {
      return res.status(400).json({
        success: false,
        message: "No active borrow record found. You have not borrowed this book.",
      });
    }

    borrowRecord.status = "returned";
    borrowRecord.returnDate = new Date();
    await borrowRecord.save();

    book.availableQuantity += 1;
    await book.save();

    res.status(200).json({
      success: true,
      message: "Book returned successfully.",
      data: borrowRecord,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addBook,
  getAllBooks,
  getBookById,
  updateBook,
  deleteBook,
  borrowBook,
  returnBook,
};
