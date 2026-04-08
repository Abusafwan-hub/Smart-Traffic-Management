const express = require('express');
const router = express.Router();
const apiController = require('../controllers/apiController');

// Auth Routes
router.post('/auth/register', apiController.register);
router.post('/auth/login', apiController.login);

// Emergency Routes
router.post('/emergency/start-emergency', apiController.startEmergency);
router.post('/emergency/end-emergency', apiController.endEmergency);
router.get('/emergencies/active', apiController.getActiveEmergencies);

// Location & Route Routes
router.post('/location/update-location', apiController.updateLocation);
router.get('/route/get-route/:emergencyId', apiController.getRoute);

module.exports = router;
