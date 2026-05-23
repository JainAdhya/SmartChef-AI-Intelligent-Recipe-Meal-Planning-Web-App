const mongoose = require("mongoose");

const dietarySchema = new mongoose.Schema({
  categories: {
    type: [String],
    enum: ['vegetarian','vegan','jain','non-vegetarian','eggetarian','pescatarian','flexitarian'],
    default: [],
  },
  allergies: {
    type: [String],
    enum: ['gluten-free','dairy-free','nut-free','soy-free','egg-free','shellfish-free','peanut-free','lactose-free'],
    default: [],
  },
  lifestyle: {
    type: [String],
    enum: ['keto','paleo','low-carb','high-protein','low-fat','low-calorie','diabetic-friendly','heart-healthy'],
    default: [],
  },
  religious: {
    type: [String],
    enum: ['jain','satvik','halal','kosher','no-onion-no-garlic'],
    default: [],
  },
}, { _id: false });

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: 2,
      maxlength: 50,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false, // Keeps password hidden from general queries unless requested via .select('+password')
    },
    avatar: {
      type: String,
      default: '',
    },
    dietary: {
      type: dietarySchema,
      default: () => ({}),
    },
    savedRecipes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Recipe',
      },
    ],
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Strip sensitive data before returning user data to frontend
userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

const User = mongoose.model("User", userSchema);
module.exports = User;