const asyncHandler = require("express-async-handler");
const User = require("../models/authModels");
const generateToken = require("../config/generateToken");

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {

  try {
    const {
      name,
      email,
      password,
      avatar,
      dietary,
    } = req.body;

    // Check Existing User
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        error: 'Email already registered',
      });
    }

    console.log("Helloooooooooo i reached till here")

    // Create User
    const user = await User.create({
      name,
      email,
      password,
      avatar: avatar || '',
      dietary: dietary || {},
    });

    // Generate JWT
    const token = generateToken(user._id);

    // Response
    res.status(201).json({
      message: 'Account created successfully',
      token,
      user: user.toSafeObject(),
    });

  } catch (err) {
    console.log('REGISTER ERROR:', err);
    res.status(500).json({
      error: err.message,
    });
  }
});

// POST /api/auth/login
// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      error: 'Email and password are required',
    });
  }

  try {
    // Bring back the password field since it is set to select: false by default
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        error: 'Invalid email or password',
      });
    }

    // 🟢 FIXED: Properly declare the comparison variable
    const isMatch = (user.password === password);

    if (!isMatch) {
      return res.status(401).json({
        error: 'Invalid email or password',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        error: 'Account deactivated',
      });
    }

    const token = generateToken(user._id);

    res.json({
      message: 'Login successful',
      token,
      user: user.toSafeObject(),
    });

  } catch (err) {
    console.log('LOGIN ERROR:', err);
    res.status(500).json({
      error: err.message,
    });
  }
});

// GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate(
        'savedRecipes',
        'title images cookingTime category'
      );

    res.json({
      user: user.toSafeObject(),
    });

  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});

// PUT /api/auth/profile
const updateProfile = asyncHandler(async (req, res) => {
  try {
    const {
      name,
      avatar,
      dietary,
    } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        name,
        avatar,
        dietary,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    res.json({
      message: 'Profile updated successfully',
      user: user.toSafeObject(),
    });

  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});

// PUT /api/auth/change-password
const changePassword = asyncHandler(async (req, res) => {
  const {
    currentPassword,
    newPassword,
  } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({
      error: 'Both passwords are required',
    });
  }

  try {
    const user = await User.findById(req.user._id)
      .select('+password');

    const isMatch = await user.matchPassword(currentPassword);

    if (!isMatch) {
      return res.status(401).json({
        error: 'Current password is incorrect',
      });
    }

    user.password = newPassword;
    await user.save();

    res.json({
      message: 'Password updated successfully',
    });

  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
});


//GET /api/auth/user/:id
const GetUsers= asyncHandler(async(req,res)=>{
    const user = await User.findById(req.params.id)
    .select("name email avatar createdAt")
    .lean();

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  res.status(200).json(user);
});

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  GetUsers,
};

