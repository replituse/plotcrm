import mongoose from "mongoose";

const MONGO_URI = process.env.MONGO_URI || "mongodb+srv://raneaniket23_db_user:HGCXB9ffo9oHhK6p@plotcrm.xbtlios.mongodb.net/?retryWrites=true&w=majority&appName=PLOTCRM";

export async function connectDB() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ MongoDB connected successfully");
  } catch (error) {
    console.error("❌ MongoDB connection error:", error);
    process.exit(1);
  }
}

export default mongoose;
