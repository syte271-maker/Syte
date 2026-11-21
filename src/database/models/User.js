import mongoose from "mongoose"
import bcrypt from "bcrypt"

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowcase: true
    },
    password: {
        type: String,
        required: true,
        select: false
    },
    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user"
    }
}, { timestamps: true, collection: "User" })

UserSchema.pre("save", async function () {
    this.password = await bcrypt.hash(this.password, 10)
})

const User = mongoose.model("User", UserSchema)

export default User