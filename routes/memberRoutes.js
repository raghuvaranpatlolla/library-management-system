const express = require("express");
const router = express.Router();
const {
  getAllMembers,
  deleteMember,
  getMyBorrowedBooks,
} = require("../controllers/memberController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const { validateRequest } = require("../middleware/validateMiddleware");
const { objectIdValidation } = require("../validators/validationRules");

// All routes require authentication
router.use(protect);

// Member: view their own borrowed books
router.get("/me/books", authorizeRoles("member"), getMyBorrowedBooks);

// Librarian: manage members
router.get("/", authorizeRoles("librarian"), getAllMembers);
router.delete(
  "/:id",
  authorizeRoles("librarian"),
  objectIdValidation("id"),
  validateRequest,
  deleteMember
);

module.exports = router;
