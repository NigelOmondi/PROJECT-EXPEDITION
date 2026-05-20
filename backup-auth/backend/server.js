import mongoose from "mongoose";
import dotenv from "dotenv";
import app from "./app.js";
import connectDBs from "./db.js";

dotenv.config({path: "./config.env"});

const PORT = process.env.PORT || 3000;
// const user_auth_db = process.env.AUTH_DB_URI;

// Connect to MongoDB Databases
//const { authDB, signalDB } = await connectDBs();

// mongoose.connect(user_auth_db).then(() => {
//     console.log("Connected to MongoDB Cloud Database");
// }).catch((err) => {
//     console.log(err);
// });

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
