const express = require("express");
const router = express.Router();
const {
  addBook,
  getAllBooks,
  getBookById,
  updateBook,
  deleteBook,
  borrowBook,
  returnBook,
} = require("../controllers/bookController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const { validateRequest } = require("../middleware/validateMiddleware");
const {
  bookValidation,
  bookUpdateValidation,
  objectIdValidation,
} = require("../validators/validationRules");

// All routes require authentication
router.use(protect);

router
  .route("/")
  .get(getAllBooks)
  .post(authorizeRoles("librarian"), bookValidation, validateRequest, addBook);

router
  .route("/:id")
  .get(objectIdValidation("id"), validateRequest, getBookById)
  .put(
    authorizeRoles("librarian"),
    objectIdValidation("id"),
    bookUpdateValidation,
    validateRequest,
    updateBook
  )
  .delete(authorizeRoles("librarian"), objectIdValidation("id"), validateRequest, deleteBook);

router.post(
  "/:id/borrow",
  authorizeRoles("member"),
  objectIdValidation("id"),
  validateRequest,
  borrowBook
);
router.post(
  "/:id/return",
  authorizeRoles("member"),
  objectIdValidation("id"),
  validateRequest,
  returnBook
);

module.exports = router;
