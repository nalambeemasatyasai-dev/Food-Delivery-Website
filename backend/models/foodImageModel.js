import mongoose from "mongoose";

const foodImageSchema = new mongoose.Schema({
    filename: { type: String, required: true, unique: true },
    data: { type: Buffer, required: true },
    contentType: { type: String, required: true },
});

const foodImageModel = mongoose.models.foodimage || mongoose.model("foodimage", foodImageSchema);

export default foodImageModel;
