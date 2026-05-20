import mongoose from "mongoose";
import validator from "validator";
import bcrypt from "bcryptjs";
import connectDBs from "../db.js";

const { userDB } = await connectDBs();



const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, "Please provide your name"],
        trim: true,
        minlength: [3, "Name must be at least 3 characters"],
        maxlength: [30, "Name must be at most 30 characters"],
        index: true
    },
    email: {
        type: String,
        required: [true, "Please provide your email"],
        unique: true,
        lowercase: true,
        trim: true,
        validate: [validator.isEmail, "Please provide a valid email"]
    },
    password: {
        type: String,
        required: [true, "Please provide your password"],
        minlength: [8, "Password must be at least 8 characters"],
        select: false
    },
    confirmPassword: {
        type: String,
        required: [true, "Please confirm your password"],
        validate: {
            validator: function (el) {
                return el === this.password;
            },
            message: "Passwords are not the same"
        }
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    otp: {
        type: String,
        default: null
    },
    otpExpires: {
        type: Date,
        default: null
    },
    resetPasswordOTP: {
        type: String,
        default: null
    },
    resetPasswordExpires: {
        type: Date,
        default: null
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

userSchema.pre("save", async function (next) {
    if (!this.isModified("password")) return next();

    this.password = await bcrypt.hash(this.password, 12);

    this.confirmPassword = undefined;
    next();
});

userSchema.methods.correctPassword = async function (password, userPassword) {
    return await bcrypt.compare(password, userPassword);
};

const User = userDB.model("User", userSchema);

export default User;