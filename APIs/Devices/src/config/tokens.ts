export default {
  jwt_deviceToken: {
    secret: process.env.DEVICE_SESSION_SECRET,
    expiresIn: '1d',
  },

  jw_refreshDeviceToken: {
    expiresIn: '30d'
  },

  jwt_apiToken: {
    secret: process.env.API_SESSION_SECRET,
    expiresIn: '2m',
  },

  jwt_userToken: {
    secret: process.env.USER_SESSION_SECRET,
    expiresIn: '1d',
  },

  jwt_deviceAssociationToken: {
    secret: process.env.DEVICE_ASSOCIATION_SECRET,
    expiresIn: '2m',
  }
}