const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

//he fkt ek object ahe
const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, "Email is required for creating account"],
      trim: true,
      lowercase: true,
      match: [/^[\w.-]+@([\w-]+\.)+[\w-]{2,}$/, "Invalid email address"],
      unique: true,
    },

    name: {
      type: String,
      required: true,
    },

    password: {
      type: String,
      required: [true, "Password is required for creating account"],
      minlength: [6, "Password should contain at least 6 characters"],
      select: false,
    },
    systemUser: {
      type: Boolean,
      default: false,
      immutable: true,
      select: false,
    },
  },
  { timestamps: true },
);

//Document database मध्ये save होण्यापूर्वी हा function execute होतो.
userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }

  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = async function (password) {
  return await bcrypt.compare(password, this.password);
};

//schema vaprun model tayyar karat ah
//user model cha naav
const userModel = mongoose.model("user", userSchema);

module.exports = userModel;
