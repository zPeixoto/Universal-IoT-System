export default {
  jwt_userToken: {
    secret: process.env.USER_SESSION_SECRET,
    expiresIn: '1d',
  },

  jw_refreshUserToken: {
    expiresIn: '30d'
  }
};
