import foodModel from '../models/foodModel.js'
import foodImageModel from '../models/foodImageModel.js'
import fs from 'fs'

// add food item
const addFood = async (req, res) => {
    if (!req.file) {
        return res.json({ success: false, message: "Image is required" });
    }

    const safeName = req.file.originalname.replace(/\s+/g, "_");
    const image_filename = `${Date.now()}-${safeName}`;

    try {
        await foodImageModel.create({
            filename: image_filename,
            data: req.file.buffer,
            contentType: req.file.mimetype || "image/png",
        });

        const food = new foodModel({
            name: req.body.name,
            description: req.body.description,
            price: req.body.price,
            category: req.body.category,
            image: image_filename,
        });

        try {
            await food.save();
        } catch (saveError) {
            await foodImageModel.deleteOne({ filename: image_filename });
            throw saveError;
        }

        res.json({ success: true, message: "Food Added" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
}

// all food list
const listFood = async (req, res) => {
    try {
        const foods = await foodModel.find({});
        res.json({ success: true, data: foods });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
}

// remove food item
const removeFood = async (req, res) => {
    try {
        const food = await foodModel.findById(req.body.id);
        if (food) {
            await foodImageModel.deleteOne({ filename: food.image });
            fs.unlink(`uploads/${food.image}`, () => {});
        }
        await foodModel.findByIdAndDelete(req.body.id);
        res.json({ success: true, message: "Food Removed" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
}

// serve food image from MongoDB
const getFoodImage = async (req, res, next) => {
    try {
        const img = await foodImageModel.findOne({ filename: req.params.filename }).lean();
        if (!img) {
            return next();
        }
        const buffer = Buffer.isBuffer(img.data) ? img.data : Buffer.from(img.data.buffer);
        res.set("Content-Type", img.contentType || "image/png");
        res.set("Cache-Control", "public, max-age=86400");
        return res.send(buffer);
    } catch (error) {
        console.log(error);
        return next();
    }
}

export { addFood, listFood, removeFood, getFoodImage }
