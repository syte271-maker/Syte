import mongoose from "mongoose"
import bcrypt from "bcrypt"

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true,
        select: false
    },
    role: {
        type: String,
        enum: ["employee", "admin"],
        default: "employee"
    }
}, { timestamps: true, collection: "Users" });

UserSchema.pre("save", async function () {
    this.password = await bcrypt.hash(this.password, 10)
});

const User = mongoose.model("Users", UserSchema);

export default User;