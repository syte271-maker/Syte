import User from "../database/models/User.js";

const createUserRepositories = (name, password) => User.create({ name, password });

const findUserNameRepositories = (name) => User.findOne({ name });

const findAllUsersRepositories = () => User.find();

const findUserByIdRepositories = (id) => User.findById(id);

const updateUserRepositories = (id, name, password) => User.findByIdAndUpdate(id, { name, password }, { returnDocument: "after" });

const deleteUserRepositories = (id) => User.findByIdAndDelete(id);

export {
    createUserRepositories,
    findUserNameRepositories,
    findAllUsersRepositories,
    findUserByIdRepositories,
    updateUserRepositories,
    deleteUserRepositories
}