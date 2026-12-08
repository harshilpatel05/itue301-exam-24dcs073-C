const validateParcel = (req, res, next) => {
  const { destinationCity, weightKg, serviceType } = req.body;

  if (!destinationCity || typeof destinationCity !== 'string' || destinationCity.trim() === '') {
    return res.status(400).json({ success: false, message: 'destinationCity must be a non-empty string' });
  }

  if (typeof weightKg !== 'number' || Number.isNaN(weightKg) || weightKg < 0.1 || weightKg > 30) {
    return res.status(400).json({ success: false, message: 'weightKg must be a number between 0.1 and 30' });
  }

  if (serviceType !== undefined && !['standard', 'express'].includes(serviceType)) {
    return res.status(400).json({ success: false, message: 'serviceType must be standard or express' });
  }

  next();
};

module.exports = validateParcel;
