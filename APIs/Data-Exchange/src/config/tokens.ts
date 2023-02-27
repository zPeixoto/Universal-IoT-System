export default {
  jwt_deviceToken: {
    secret: process.env.DEVICE_SESSION_SECRET,
    expiresIn: '1d',
  },

  jw_refreshDeviceToken: {
    expiresIn: '30d'
  },

  jwt_userToken: {
    secret: process.env.USER_SESSION_SECRET,
    expiresIn: '1d',
  }
}