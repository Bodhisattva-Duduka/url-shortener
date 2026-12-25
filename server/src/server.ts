import "dotenv/config";
import "./utils/construct-url.js";
import  "./utils/generate-short-code.js";
import app from "./app.js";
import connectDB from "./config/db.js";

const PORT = Number(process.env.PORT ?? 3000);

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();