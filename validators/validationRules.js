const { body, param } = require("express-validator");
const mongoose = require("mongoose");

const registerValidation = [
  body("name").trim().notEmpty().withMessage("Name is required."),
  body("email").isEmail().withMessage("Please provide a valid email address.").normalizeEmail(),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long."),
  body("role")
    .optional()
    .custom((value) => {
      if (value && value !== "member") {
        throw new Error("You can only register as a member.");
      }
      return true;
    }),
];

const loginValidation = [
  body("email").isEmail().withMessage("Please provide a valid email address.").normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required."),
];

const bookValidation = [
  body("title").trim().notEmpty().withMessage("Title is required."),
  body("author").trim().notEmpty().withMessage("Author is required."),
  body("isbn").trim().notEmpty().withMessage("ISBN is required."),
  body("quantity")
    .isInt({ min: 0 })
    .withMessage("Quantity must be a non-negative integer."),
  body("availableQuantity")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Available quantity must be a non-negative integer.")
    .custom((value, { req }) => {
      if (value !== undefined && parseInt(value) > parseInt(req.body.quantity)) {
        throw new Error("Available quantity cannot exceed total quantity.");
      }
      return true;
    }),
];

const bookUpdateValidation = [
  body("title").optional().trim().notEmpty().withMessage("Title cannot be empty."),
  body("author").optional().trim().notEmpty().withMessage("Author cannot be empty."),
  body("isbn").optional().trim().notEmpty().withMessage("ISBN cannot be empty."),
  body("quantity")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Quantity must be a non-negative integer."),
  body("availableQuantity")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Available quantity must be a non-negative integer."),
];

const objectIdValidation = (paramName) => [
  param(paramName).custom((value) => {
    if (!mongoose.Types.ObjectId.isValid(value)) {
      throw new Error(`Invalid ${paramName} format.`);
    }
    return true;
  }),
];

module.exports = {
  registerValidation,
  loginValidation,
  bookValidation,
  bookUpdateValidation,
  objectIdValidation,
};
