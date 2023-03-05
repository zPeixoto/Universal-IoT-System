export default {
  jwt_userToken: {
    secret: process.env.USER_SESSION_SECRET,
    expiresIn: '1d',
  },

  jw_refreshUserToken: {
    expiresIn: '30d'
  },

  jwt_deviceAssociationToken: {
    secret: process.env.DEVICE_ASSOCIATION_SECRET,
    expiresIn: '2m',
  }
};
