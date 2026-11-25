import mongoose from "mongoose";

const StockMovementsSchema = new mongoose.Schema({
    items: [
        {
            _id: false,
            productId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Products",
                required: true
            },
            quantity: {
                type: Number,
                required: true,
                validate: {
                    validator: (v) => v !== 0,
                    message: "A quantidade de movimentação não pode ser 0!"
                }
            }
        }
    ],
    reason: {
        type: String,
        enum: ["venda", "compra", "cancelamento_compra", "cancelamento_venda", "perda", "ajuste"],
        required: true
    },
    sourceId: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: "sourceModel"
    },
    note: {
        type: String
    }
}, { timestamps: true, collection: "StockMovements" });

StockMovementsSchema.index({ sourceId: 1, reason: 1 })

const StockMovement = mongoose.model("StockMovements", StockMovementsSchema);

export default StockMovement;
