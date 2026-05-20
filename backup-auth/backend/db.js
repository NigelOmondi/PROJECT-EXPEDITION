import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: "./config.env" });

const connectDBs = async () => {
  try {
    const userDB = await mongoose
      .createConnection(process.env.USER_DB_URI)
      .asPromise();

    const signalDB = await mongoose
      .createConnection(process.env.SIGNAL_DB_URI)
      .asPromise();

    console.log("Connected to MongoDB Cloud Databases");

    // Log collections in userDB
    const authCollections = await userDB.db.listCollections().toArray();
    console.log(
      "userDB Collections:",
      authCollections.map((col) => col.name)
    );

    // Log collections in signalDB
    const signalCollections = await signalDB.db.listCollections().toArray();
    console.log(
      "SignalDB Collections:",
      signalCollections.map((col) => col.name)
    );

    return { userDB, signalDB };
    
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDBs;
