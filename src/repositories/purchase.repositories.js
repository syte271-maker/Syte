import Purchase from "../database/models/Purchases.js";

const createPurchaseRepositories = async (data) => Purchase.create(data);

const getAllPurchasesRepositories = async () => Purchase.find().sort({ createdAt: -1 });

const getPurchaseByIdRepositories = async (id) => Purchase.findById(id);

const updatePurchaseRepositories = async (id, updates) => Purchase.findByIdAndUpdate(id, updates, {returnDocument: "after", runValidators: true});

const cancelPurchaseRepositories = async (id) => Purchase.findByIdAndUpdate(id, {status: "canceled"}, {returnDocument: "after", runValidators: true});

export {
    createPurchaseRepositories,
    getAllPurchasesRepositories,
    getPurchaseByIdRepositories,
    updatePurchaseRepositories,
    cancelPurchaseRepositories
}