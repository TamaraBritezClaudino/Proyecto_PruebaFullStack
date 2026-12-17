//Este middleware sirve como control de acceso, verifica la existencia del usuario
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const SECRET = 'misecreto'

const isAuth = (req, res, next) => {
    const token = req.headers['authorization']
    jwt.verify(token, SECRET, async (err, decoded) => {
        if (err) return res.status(401).json({ message: 'Error al acceder' })

        const user = await User.findByPk(decoded.id)

        if (!user) return res.json({ message: 'Usuario no encontrado' }) //Si es usuario no existe


        if (user.isDeleted) { //Si el usuario tiene isDeleted activado
            return res.status(403).json({ message: 'Cuenta desactivada' })
        }
        
        req.user = { //Si lo anterior no se cumple se obtiene los datos de user
            id: user.id,
            email: user.email
        }
        next() //Si no se cumple todo lo anterior llega a acá y ejecuta el controlador correspondiente
    });
}

module.exports = {
    isAuth
}