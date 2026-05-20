import generateOTP from "../utils/generateOTP.js";
import tryCatchAsync from "../utils/try_catch_Async.js";
import User from "../models/userModel.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import sendEmail from "../utils/email.js";
import AppError from "../utils/appError.js";

dotenv.config({ path: "./config.env" });

const signToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN
    });
};

const createSendToken = (user, statusCode, res, message) => {

    const token = signToken(user._id);

    const cookieOptions = {
        expires: new Date(Date.now() + process.env.JWT_COOKIE_EXPIRES_IN * 24 * 60 * 60 * 1000), // 90 days
        httpOnly: true,
        secure: process.env.NODE_ENV === "production" ? true : false,
        sameSite: process.env.NODE_ENV === "production" ? "none" : 'Lax'
    };

    res.cookie("jwt", token, cookieOptions);

    user.password = undefined; // remove password from output so it doesn't show in response
    user.confirmPassword = undefined;
    user.otp = undefined;

    res.status(statusCode).json({
        status: "success",
        message,
        token,
        data: {
            user
        }
    });
}

const signUp = tryCatchAsync(async (req, res, next) => {

    const { username, email, password, confirmPassword } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
        // res.status(400);
        // throw new Error("User already exists");
        return next(new AppError("Email already exists", 400));
    }

    const otp = generateOTP();

    const otpExpires = Date.now() + 30 * 60 * 1000; // 30 minutes FOR 24HR 24 * 60 * 60 * 1000

    const newUser = await User.create({
        username,
        email,
        password,
        confirmPassword,
        otp,
        otpExpires
    });

    try {
        await sendEmail({
            email: newUser.email,
            subject: "Your OTP for Email Verification",
            html: `<h1>Your OTP is: ${otp}</h1>`
        });

        createSendToken(newUser, 201, res, "Registration successful. Please check your email for OTP");

    } catch (error) {
        await User.findByIdAndDelete(newUser._id);
        return next(new AppError("There was an error sending the email. Try again later!", 500));
    }

});

const verifyOTP = tryCatchAsync(async (req, res, next) => {

    const { otp } = req.body;

    if (!otp) {
        return next(new AppError("OTP is missing", 400));
    }

    const user = req.user;

    // const user = await User.findOne({ email });

    if (!user) {
        return next(new AppError("User not found", 404));
    }

    if (user.otp !== otp ) {
        return next(new AppError("Invalid OTP", 400));
    }

    if (Date.now() > user.otpExpires) {
        return next(new AppError("OTP has expired. Please request a new OTP", 400));
    }

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;

    await user.save({ validateBeforeSave: false });

    // res.status(200).json({
    //     status: 'success',
    //     message: 'OTP verified successfully'
    // });

    createSendToken(user, 200, res, "Email verified successfully");

});


const resendOTP = tryCatchAsync(async (req, res, next) => {

    const { email } = req.user;

    if (!email) {
        return next(new AppError("Email is required to send OTP", 400));
    }

    const user = await User.findOne({ email });
    if (!user) {
        return next(new AppError("User not found", 404));
    }

    if (user.isVerified) {
        return next(new AppError("Email is already verified", 400));
    }

    const newOTP = generateOTP();
    user.otp = newOTP;
    user.otpExpires = Date.now() + 30 * 60 * 1000; // 30 minutes

    await user.save({ validateBeforeSave: false });

    try {
        await sendEmail({
            email: user.email,
            subject: "OTP Resent for Email Verification",
            html: `<h1>Your new OTP is: ${newOTP}</h1>`
        });

        res.status(200).json({
            status: 'success',
            message: 'A new OTP has been sent to your email'
        });

    } catch (error) {
        user.otp = undefined;
        user.otpExpires = undefined;
        await user.save({ validateBeforeSave: false });
        return next(new AppError("There was an error sending the email. Try again later!", 500));
    }

});

const signIn = tryCatchAsync(async (req, res, next) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return next(new AppError("Please provide email and password", 400));
    }

    const user = await User.findOne({ email }).select("+password");

    // compare with hashed password in db
    if (!user || !(await user.correctPassword(password, user.password))) {
        return next(new AppError("Incorrect email or password", 401));
    }

    createSendToken(user, 200, res, "Login successful");
    
});


const signOut = tryCatchAsync(async (req, res, next) => {

    res.cookie("jwt", "loggedout", {
        expires: new Date(Date.now() + 10 * 1000),
        httpOnly: true,
        secure: process.env.NODE_ENV === "production" ? true : false,
    });

    // res.clearCookie("jwt");

    res.status(200).json({
        status: "success",
        message: "Logged out successfully"
    });
});

const forgetPassword = tryCatchAsync(async (req, res, next) => {

    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
        return next(new AppError("User does not exist", 404));
    }

    const otp = generateOTP();
    user.resetPasswordOTP = otp;
    user.resetPasswordExpires = Date.now() + 10 * 60 * 1000; // 10 minutes

    await user.save({ validateBeforeSave: false });

    try {
        await sendEmail({
            email: user.email,
            subject: "Your OTP for Password Reset",
            html: `<h1>Your Password Reset OTP is: ${otp}</h1>`
        });

        res.status(200).json({
            status: 'success',
            message: 'OTP sent to your email'
        });

    } catch (error) {
        user.resetPasswordOTP = undefined;
        user.resetPasswordExpires = undefined;
        await user.save({ validateBeforeSave: false });
        return next(new AppError("There was an error sending the email. Try again later!", 500));
    }

});

const resetPassword = tryCatchAsync(async (req, res, next) => {
    
    const { email, otp, password, confirmPassword } = req.body;

    const user = await User.findOne({ 
        email,
        resetPasswordOTP: otp,
        resetPasswordExpires: { $gt: Date.now() }
     });

    if (!user) {
        return next(new AppError("User not found", 400));
    }

    if (Date.now() > user.resetPasswordExpires) {
        return next(new AppError("OTP has expired. Please request a new OTP", 400));
    }

    user.password = password;
    user.confirmPassword = confirmPassword;
    user.resetPasswordOTP = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    createSendToken(user, 200, res, "Password reset successful");
});

export default {signUp, verifyOTP, resendOTP, signIn, signOut, forgetPassword, resetPassword};