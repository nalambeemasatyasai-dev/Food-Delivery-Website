import mongoose from "mongoose";

const cached = globalThis.__mongooseCache || (globalThis.__mongooseCache = { conn: null, promise: null });

export const connectDB = async () => {
    if (mongoose.connection.readyState === 1 && cached.conn) {
        return cached.conn;
    }
    if (!process.env.MONGODB_URI) {
        throw new Error("MONGODB_URI environment variable is not set");
    }
    if (!cached.promise) {
        cached.promise = mongoose.connect(process.env.MONGODB_URI).then((m) => {
            console.log("DataBase Connected");
            return m;
        });
    }
    try {
        cached.conn = await cached.promise;
    } catch (error) {
        cached.promise = null;
        throw error;
    }
    return cached.conn;
};
