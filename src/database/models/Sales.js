import mongoose from "mongoose";

const SalesSchema = new mongoose.Schema({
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
        default: "cash",
        required: true
    },
    installments: {
        type: Number,
        default: 1
    },
    installmentsValue: {
        type: Number,
        default: 0
    },
    category: {
        type: String,
        enum: ["retail", "wholesale"],
        default: "retail"
    },
    status: {
        type: String,
        enum: ["valid", "canceled"],
        default: "valid"
    }
}, { timestamps: true, collection: "Sales" });

const Sale = mongoose.model("Sales", SalesSchema);

export default Sale;
