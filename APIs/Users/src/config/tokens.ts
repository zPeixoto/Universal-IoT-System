export default {
  jwt_userToken: {
    secret: process.env.AUTH_SECRET,
    expiresIn: '1d',
  },

  jw_refreshUserToken: {
    expiresIn: '30d'
  },

  jwt_associationToken: {
    secret: process.env.ASSOCIATION_SECRET,
    expiresIn: '2m',
  }
};
