import mongoose from "mongoose";

const PurchasesSchema = new mongoose.Schema({
    supplier: {
        type: String,
        required: true
    },
    items: [
        {
            productId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Products",
                required: true
            },
            quantity: {
                type: Number,
                required: true
            },
            unitPrice: {
                type: Number,
                required: true
            },
            subtotal: {
                type: Number,
                required: true
            }
        }
    ],
    total: {
        type: Number,
        required: true
    },
    paymentMethod: {
        type: String,
        enum: ["credit_card", "debit_card", "cash", "pix"],
        required: true
    },
    installments: {
        type: Number
    },
    installmentsValue: {
        type: Number
    }
}, { timestamps: true, collection: "Purchases" });

const Purchase = mongoose.model("Purchases", PurchasesSchema);

export default Purchase;
