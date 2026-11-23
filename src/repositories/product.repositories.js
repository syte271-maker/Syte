import Product from "../database/models/Products.js";

const createProductRepositories = async (name, price, description, category) => await Product.create({ name, price, description, category });

const getAllProductsRepositories = async () => await Product.find();

const getProductByIdRepositories = async (id) => await Product.findById(id);

const updateProductRepositories = async (id, name, price, description, category) => await Product.findByIdAndUpdate(id, { name, price, description, category }, { returnDocument: "after" });

const deleteProductRepositories = async (id) => await Product.findByIdAndDelete(id);

export {
    createProductRepositories,
    getAllProductsRepositories,
    getProductByIdRepositories,
    updateProductRepositories,
    deleteProductRepositories
}