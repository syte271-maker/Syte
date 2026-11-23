import mongoose from "mongoose";

const StockMovementsSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Products",
        required: true
    },
    quantity: {
        type: Number,
        required: true
    },
    reason: {
        type: String,
        enum: ["venda", "compra", "perda", "ajuste", "outro"],
        required: true
    }
}, { timestamps: true, collection: "StockMovements" });

const StockMovement = mongoose.model("StockMovements", StockMovementsSchema);

export default StockMovement;
