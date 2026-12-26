import mongoose from "mongoose";

let connectionPromise: Promise<void> | undefined;

const connectDB = async (): Promise<void> => {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (connectionPromise && mongoose.connection.readyState !== 0) {
    await connectionPromise;
    return;
  }

  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is missing");
  }

  connectionPromise = mongoose
    .connect(uri, { maxPoolSize: 10 })
    .then(() => undefined)
    .catch((error: unknown) => {
      connectionPromise = undefined;
      throw error;
    });

  await connectionPromise;

  console.log("MongoDB connected successfully");
};

export default connectDB;
