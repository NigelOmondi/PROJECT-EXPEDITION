// controllers/userProfileController.js
import ProviderProfile from "../models/ProviderProfileModel.js";
import tryCatchAsync from "../utils/try_catch_Async.js";
import AppError from "../utils/appError.js";

const createProviderProfile = tryCatchAsync(async (req, res, next) => {
    const { bio, tradingStrategies, yearsOfExperience, currencyPairs } = req.body;

    const providerProfile = await ProviderProfile.create({
        bio,
        tradingStrategies,
        yearsOfExperience,
        currencyPairs
    });

    res.status(201).json({
        status: "success",
        data: {
            providerProfile
        }
    });
});

export default createProviderProfile;