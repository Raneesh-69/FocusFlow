const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    // User Name
    name: {
      type: String,
      required: [true, "Please provide a name"],
      trim: true,
      maxlength: [50, "Name cannot exceed 50 characters"],
    },

    // Email
    email: {
      type: String,
      required: [true, "Please provide an email address"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        "Please provide a valid email address",
      ],
    },

    // Password
    password: {
      type: String,
      required: [true, "Please provide a password"],
      minlength: [6, "Password must be at least 6 characters"],
    },

    // User Role
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },

    // Account Status
    status: {
      type: String,
      enum: ["active", "disabled"],
      default: "active",
    },

    // Last Login
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

/*
=========================================================
INDEXES
=========================================================
*/

// Email index is already created by `unique: true` above.
// DO NOT add:
// userSchema.index({ email: 1 });

userSchema.index({
  role: 1,
  status: 1,
});

/*
=========================================================
PASSWORD ENCRYPTION
=========================================================
*/

userSchema.pre("save", async function (next) {
  // Don't hash password if it hasn't changed
  if (!this.isModified("password")) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(10);

    this.password = await bcrypt.hash(this.password, salt);

    next();
  } catch (error) {
    next(error);
  }
});

/*
=========================================================
PASSWORD COMPARISON
=========================================================
*/

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

/*
=========================================================
REMOVE PASSWORD FROM JSON RESPONSE
=========================================================
*/

userSchema.methods.toJSON = function () {
  const userObject = this.toObject();

  delete userObject.password;

  return userObject;
};

/*
=========================================================
EXPORT MODEL
=========================================================
*/

module.exports = mongoose.model("User", userSchema);
