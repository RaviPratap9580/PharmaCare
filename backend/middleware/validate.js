const validate = (schema) => async (req, res, next) => {
  try {
    await schema.parseAsync({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    return next();
  } catch (error) {
    res.status(400);
    next(new Error(error.errors[0].message));
  }
};

export default validate;
