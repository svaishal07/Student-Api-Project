
const validateStudent = (req, res, next) => {

  const { name, course, year } = req.body || {};


  if (!name || typeof name !== "string" || name.trim().length < 2) {

    return res.status(400).json({

      success: false,

      message: "Name is required and must be at least 2 characters."

    });

  }


  if (!course || typeof course !== "string" || course.trim() === "") {

    return res.status(400).json({

      success: false,

      message: "Course is required."

    });

  }


  const parsedYear = Number(year);

  if (year === undefined || year === null || typeof year === "boolean" || String(year).trim() === "" || !Number.isInteger(parsedYear) || parsedYear < 1 || parsedYear > 5) {

    return res.status(400).json({

      success: false,

      message: "Year must be a whole number between 1 and 5."

    });

  }

  req.body.name = name.trim();

  req.body.course = course.trim();

  req.body.year = parsedYear;

  next();

};


module.exports = { validateStudent };


