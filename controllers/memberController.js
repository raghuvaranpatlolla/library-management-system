const User = require("../models/User");
const Borrow = require("../models/Borrow");

// GET /api/members  (Librarian only)
const getAllMembers = async (req, res, next) => {
  try {
    const members = await User.find({ role: "member" }).select("-password");

    res.status(200).json({
      success: true,
      data: members,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/members/:id  (Librarian only)
const deleteMember = async (req, res, next) => {
  try {
    const member = await User.findById(req.params.id);
    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found.",
      });
    }

    if (member.role === "librarian") {
      return res.status(403).json({
        success: false,
        message: "Librarian accounts cannot be deleted via this endpoint.",
      });
    }

    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Member deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/members/me/books  (Member only)
const getMyBorrowedBooks = async (req, res, next) => {
  try {
    const borrowedBooks = await Borrow.find({
      memberId: req.user._id,
      status: "borrowed",
    }).populate("bookId", "title author isbn category");

    res.status(200).json({
      success: true,
      data: borrowedBooks,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllMembers, deleteMember, getMyBorrowedBooks };
