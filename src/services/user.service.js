import { createUserRepositories, findUserNameRepositories, findAllUsersRepositories, findUserByIdRepositories, updateUserRepositories, deleteUserRepositories } from "../repositories/user.repositories.js";

const createUserService = async (name, password) => {

    if (!name || !password) {
        throw new Error("Campos obrigatórios ausentes");
    }

    if(password.length < 6) {
        throw new Error("Senha deve conter pelo menos 6 caracteres");
    }

    const foundUser = await findUserNameRepositories(name);
    if (foundUser) {
        throw new Error("Usuário já existe");
    }

    const user = await createUserRepositories(name, password);
    if (!user) {
        throw new Error("Erro ao criar usuário");
    }

    return {
            id: user._id,
            name
        };
};

const findAllUserService = async () => {
    const users = await findAllUsersRepositories();
    if (!users) {
        throw new Error("Erro ao buscar usuários");
    }

    return users;
}

const findUserByIdService = async (id) => {
    if (!id) {
        throw new Error("ID é um campo obrigatório");
    }

    const user = await findUserByIdRepositories(id);
    if (!user) {
        throw new Error("Usuário não encontrado");
    }

    return user;
}

const updateUserService = async (id, name, password) => {
    if (!id) {
        throw new Error("ID é um campo obrigatório");
    }
    if (!name && !password) {
        throw new Error("Faltando campos para atualizar");
    }

    if(password && password.length < 6) {
        throw new Error("Senha deve conter pelo menos 6 caracteres");
    }

    if(password) password = await bcrypt.hash(password, 10);

    const user = await findUserByIdRepositories(id);
    if (!user) {
        throw new Error("Usuário não encontrado");
    }

    const updatedUser = await updateUserRepositories(id, name, password);
    if (!updatedUser) {
        throw new Error("Erro ao atualizar usuário");
    }

    return {
            id: updatedUser._id,
            name
        };
}


const deleteUserService = async (id) => {

    if (!id) {
        throw new Error("Faltando campos obrigatórios para deletar usuário");
    }

    const user = await findUserByIdRepositories(id);
    if (!user) {
        throw new Error("Usuário não encontrado");
    }

    const deletedUser = await deleteUserRepositories(id);
    if (!deletedUser) {
        throw new Error("Erro ao deletar usuário");
    }

    return { deletedUser, id: deletedUser._id };
}

export {
    createUserService,
    findAllUserService,
    findUserByIdService,
    updateUserService,
    deleteUserService
}