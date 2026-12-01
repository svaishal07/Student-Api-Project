
const error_handler = (err, req, res, next) => {

  console.error(err);

  if (err.name === "CastError") {

    return res.status(400).json({

      success: false,

      message: `Invalid ${err.path}: ${err.value}`

    });
  }
  if (err.name === "ValidationError") {

    const messages = Object.values(err.errors).map((val) => val.message);

    return res.status(400).json({

      success: false,

      message: messages.join(", ")

    });

  }

  if (err.name === "MulterError") {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }

  const statusCode = err.statusCode || err.http_code || 500;

  res.status(statusCode).json({

    success: false,

    message: statusCode === 500 ? "internal server error." : err.message

  });

};

module.exports = { error_handler };




