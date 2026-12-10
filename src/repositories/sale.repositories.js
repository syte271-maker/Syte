import Sale from "../database/models/Sales.js";

const createSaleRepositories = async (body) => await Sale.create(body);

const getAllSalesRepositories = async () => Sale.find().sort({ createdAt: -1 });

const getSaleByIdRepositories = async (id) => Sale.findById(id);

const updateSaleRepositories = async (id, updates) => Sale.findByIdAndUpdate(id, updates, { returnDocument: "after", runValidators: true });

const cancelSaleRepositories = async (id) => Sale.findByIdAndUpdate(id, {status: "canceled"}, { returnDocument: "after", runValidators: true });

export {
    createSaleRepositories,
    getAllSalesRepositories,
    getSaleByIdRepositories,
    updateSaleRepositories,
    cancelSaleRepositories
}