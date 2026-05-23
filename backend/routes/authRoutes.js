const express = require("express");
const router = express.Router();

const {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  GetUsers,
} = require("../controllers/authControllers");

const { protect } = require("../middleware/authMiddleware");

// AUTH
router.post("/register", register);
router.post("/login", login);

// USER
router.get("/me", protect, getMe);
router.put("/profile", protect, updateProfile);
router.put("/change-password", protect, changePassword);

// GET SPECIFIC USER
router.get("/user/:id", protect, GetUsers);

module.exports = router;







// {
//     "message": "Account created successfully",
//     "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZhMGVjZjM0YmQzOGZkNzRkNTVkOWMxZiIsImlhdCI6MTc3OTM1NTQ0NCwiZXhwIjoxNzgxOTQ3NDQ0fQ.t5uxgaNq-aZlLcQnEmQHuwjS1phgbcPwYKjjRj27td4",
//     "user": {
//         "name": "Kabir Malhotra",
//         "email": "kabir.meals@example.com",
//         "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=Kabir",
//         "dietary": {
//             "categories": [
//                 "eggetarian",
//                 "flexitarian"
//             ],
//             "allergies": [
//                 "shellfish-free"
//             ],
//             "lifestyle": [
//                 "low-carb",
//                 "diabetic-friendly",
//                 "low-calorie"
//             ],
//             "religious": []
//         },
//         "savedRecipes": [],
//         "role": "user",
//         "isActive": true,
//         "_id": "6a0ecf34bd38fd74d55d9c1f",
//         "createdAt": "2026-05-21T09:24:04.484Z",
//         "updatedAt": "2026-05-21T09:24:04.484Z",
//         "__v": 0
//     }
// }