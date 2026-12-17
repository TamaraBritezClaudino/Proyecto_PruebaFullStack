const User = require("../models/User")
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const { where } = require("sequelize")

const SECRET = 'misecreto'

const getUsers = async (req, res) => {
    const users = await User.findAll({
        where: {
            isDeleted: false //Muestra unicamente los usuarios existentes
        },
        attributes: { exclude: 'password' }
    })
    res.json(users)
}

const getUserById = async (req, res) => {
    const user = await User.findByPk(req.params.id, {
        attributes: { exclude: ['password'] }
    });

    if (!user) { //Por si el usuario no existe aparecera este mensaje
        return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    res.json(user);
}

const getUserIsActive = async (req, res) => {
    const activos = await User.findAll({
        where: {
            isDeleted: false
        },
        attributes: { exclude: ['password'] } //No es algo q queramos q se muestre de los usuarios por lo q lo excluimos
    });

    res.json(activos);
}

const registerUser = async (req, res) => {
    const { firstName, lastName, email, password } = req.body
    const hashedPassword = await bcrypt.hash(password, 10)
    const user = await User.create({
        firstName,
        lastName,
        email,
        password: hashedPassword
    })
    res.json(user)
}

const login = async (req, res) => {
    const { email, password } = req.body
    const user = await User.findOne({
        where: {
            email: email
        }
    })

    if (!user) {
        return res.status(400).json({ message: 'Usuario no encontrado' })
    }

    if (user.isDeleted) {
        return res.status(403).json({ message: 'Cuenta desactivada' })
    }

    const compare = await bcrypt.compare(password, user.password);
    if (!compare) return res.status(400).json({ message: 'Usuario o contraseña incorrecta' })

    const token = jwt.sign({ id: user.id, email: user.email }, SECRET, { expiresIn: '8h' });

    res.json({ token })
}

const deactivateUser = async (req, res) => {
    const user = await User.findByPk(req.user.id)

    if (!user) {
        return res.status(404).json({ message: 'Usuario no encontrado' })
    }

    user.isDeleted = true
    await user.save()

    res.json({ message: 'Cuenta desactivada correctamente' })
}

const me = async (req, res) => {
    const user = await User.findByPk(req.user.id, {
        attributes: { exclude: 'password' }
    })
    res.json(user)

}

module.exports = {
    getUsers,
    getUserById,
    getUserIsActive,
    registerUser,
    login,
    deactivateUser,
    me
}
