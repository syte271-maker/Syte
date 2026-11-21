import User from "../database/models/User.js"

const createUserRepositories = (name, email, password) => User.create({ name, email, password })

const findUserEmailReposiories = (email) => User.findOne({ email })

const findAllUsersRepositories = () => User.find()

const findUserByIdRepositories = (id) => User.findById(id)

export {
    createUserRepositories,
    findUserEmailReposiories,
    findAllUsersRepositories,
    findUserByIdRepositories
}