/**
 * Pre-authorized user middleware as per assignment requirements.
 */
const auth = (req, res, next) => {
  // Mocking a pre-authorized user
  req.user = {
    id: 'user-default-uuid',
    email: 'hr@google.com',
    name: 'Senior HR Manager',
    role: 'ADMIN'
  };
  next();
};

module.exports = auth;
