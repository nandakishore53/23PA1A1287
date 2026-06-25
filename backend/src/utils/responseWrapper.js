/**
 * Unified response format for the entire application.
 */
const responseWrapper = (res, data, message = 'Success', status = 200) => {
  return res.status(status).json({
    status: 'success',
    message,
    data,
  });
};

module.exports = responseWrapper;
