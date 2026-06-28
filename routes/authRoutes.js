const express = require("express");
const router = express.Router();
const { register, login } = require("../controllers/authController");
const { validateRequest } = require("../middleware/validateMiddleware");
const { registerValidation, loginValidation } = require("../validators/validationRules");

router.post("/register", registerValidation, validateRequest, register);
router.post("/login", loginValidation, validateRequest, login);

module.exports = router;
