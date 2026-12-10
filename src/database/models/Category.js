import mongoose from 'mongoose';

const CategorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    }
}, { timestamps: true, collection: "Categories" })

const Category = mongoose.model("Categories", CategorySchema);

export default Category;
