export default {
  jwt_deviceToken: {
    secret: process.env.DEVICE_SESSION_SECRET,
    expiresIn: '1d',
  },

  jwt_userToken: {
    secret: process.env.USER_SESSION_SECRET,
    expiresIn: '10d',
  },
  
  jw_refreshToken: {
    expiresIn: '120d'
  }
}