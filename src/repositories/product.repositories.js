import Product from "../database/models/Products.js";

const createProductRepositories = async (name, price, description, category) => await Product.create({ name, price, description, category });

const getAllProductsRepositories = async () => await Product.find().populate("category", "name -_id").sort({ createdAt: -1 });

const getProductByIdRepositories = async (id) => await Product.findById(id).populate("category", "name");

const getProductsByIdsRepositories = async (ids) => Product.find({ _id: { $in: ids } });

const updateProductRepositories = async (id, name, price, description, category) => await Product.findByIdAndUpdate(id, { name, price, description, category }, { returnDocument: "after" });

const deleteProductRepositories = async (id) => await Product.findByIdAndDelete(id);

const updateStockBulkRepositories = async (bulkOps) => await Product.bulkWrite(bulkOps);

export {
    createProductRepositories,
    getAllProductsRepositories,
    getProductByIdRepositories,
    getProductsByIdsRepositories,
    updateProductRepositories,
    deleteProductRepositories,
    updateStockBulkRepositories
}
