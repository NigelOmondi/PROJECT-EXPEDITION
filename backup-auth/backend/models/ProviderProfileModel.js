import mongoose from "mongoose";

const providerProfileSchema = new mongoose.Schema({
    bio: {
        type: String,
        trim: true,
        maxlength: [500, "Bio must be at most 500 characters"]
    },
    tradingStrategies: {
        type: [String],
        default: []
    },
    yearsOfExperience: {
        type: Number,
        min: [0, "Years of experience cannot be negative"]
    },
    currencyPairs: {
        type: [String],
        default: []
    }
});

const ProviderProfile = mongoose.model("ProviderProfile", providerProfileSchema);

export default ProviderProfile;