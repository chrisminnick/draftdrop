import mongoose from "mongoose";
import { env } from "./env.js";
export async function connectDb() {
    await mongoose.connect(env.MONGO_URL);
    // eslint-disable-next-line no-console
    console.log("Connected to MongoDB");
}
