const express = require("express");
const router = express.Router();
const locationController = require("../controllers/locationController");

/**
 * @swagger
 * /api/location/countries:
 *   get:
 *     summary: Get all countries
 *     description: Retrieve a list of all countries with their ISO codes
 *     tags:
 *       - Location
 *     responses:
 *       200:
 *         description: A list of countries
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   name:
 *                     type: string
 *                   isoCode:
 *                     type: string
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/countries", locationController.getCountries);

/**
 * @swagger
 * /api/location/comunities:
 *   get:
 *     summary: Get all autonomous comunities
 *     description: Retrieve a list of all Spanish autonomous comunities
 *     tags:
 *       - Location
 *     responses:
 *       200:
 *         description: A list of autonomous comunities
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   name:
 *                     type: string
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/comunities", locationController.getCommunities);

/**
 * @swagger
 * /api/location/provinces/{comunityId}:
 *   get:
 *     summary: Get provinces by comunity ID
 *     description: Retrieve a list of provinces that belong to a specific autonomous comunity
 *     tags:
 *       - Location
 *     parameters:
 *       - in: path
 *         name: comunityId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the autonomous comunity
 *     responses:
 *       200:
 *         description: A list of provinces in the specified comunity
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   name:
 *                     type: string
 *                   communityId:
 *                     type: string
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 *       400:
 *         description: Bad request - missing community ID
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/provinces/:comunityId", locationController.getProvincesByCommunity);

module.exports = router;
