export default {
  jwt_userToken: {
    secret: process.env.USER_SESSION_SECRET,
    expiresIn: '1d',
  },
  
  jwt_apiToken: {
    secret: process.env.API_SESSION_SECRET,
    expiresIn: '2m',
  }
};
