import mongoose, { Mongoose } from "mongoose";

const ProductSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    price: {
        type: Number,
        required: true
    },
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Categories",
        required: true
    },
    stock: {
        type: Number,
        default: 0
    }
}, { timestamps: true, collection: "Products" });

const Product = mongoose.model("Products", ProductSchema);

export default Product;
