export default {
  jwt_userToken: {
    secret: process.env.AUTH_SECRET,
    expiresIn: '10d',
  },

  jwt_associationToken: {
    secret: process.env.ASSOCIATION_SECRET,
    expiresIn: '3m',
  },

  jw_refreshToken: {
    expiresIn: '120d'
  }
};
