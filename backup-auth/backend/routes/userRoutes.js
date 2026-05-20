import express from 'express';
import  authController  from '../controllers/authController.js';
import isAuthenticated from '../middlewares/isAuthenticated.js';
import createProviderProfile from '../controllers/providerProfileController.js';


const { signUp, verifyOTP, resendOTP, signIn, signOut, forgetPassword, resetPassword } = authController;

const router = express.Router();

router.post('/signup', signUp);

router.post('/verify', isAuthenticated, verifyOTP);

router.post('/resend-otp', isAuthenticated, resendOTP);

router.post('/signin', signIn);

router.post('/signout', signOut);

router.post('/forget-password', forgetPassword);

router.post('/reset-password', resetPassword);

router.post('/create-provider-profile', isAuthenticated, createProviderProfile);


export default router;