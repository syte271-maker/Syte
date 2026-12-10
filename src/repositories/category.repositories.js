import Category from "../database/models/Category.js";
import Product from "../database/models/Products.js"

const createCategoryRepositories = async (name) => Category.create({ name });

const getAllCategoriesRepositories = async () => Category.find().sort({ name: 1 });

const getCategoryByIdRepositories = async (id) => Category.findById(id);

const getProductsByCategoryRepositories = async (id) => Product.find({ category: id }).sort({ name: 1 })

const updateCategoryRepositories = async (id, name) => Category.findByIdAndUpdate(id, { name }, { returnDocument: "after" });

const deleteCategoryRepositories = async (id) => Category.findByIdAndDelete(id);

export {
    createCategoryRepositories,
    getAllCategoriesRepositories,
    getCategoryByIdRepositories,
    getProductsByCategoryRepositories,
    updateCategoryRepositories,
    deleteCategoryRepositories
}