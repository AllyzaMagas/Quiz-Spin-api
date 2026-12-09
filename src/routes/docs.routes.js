// API documentation: OpenAPI JSON + Swagger UI at /api/v1/docs/ (Week 15, Line M).
const { Router } = require('express');
const fs = require('fs');
const path = require('path');
const yaml = require('yaml');
const swaggerUi = require('swagger-ui-express');

const router = Router();

const spec = yaml.parse(
  fs.readFileSync(path.join(__dirname, '..', 'docs', 'openapi.yaml'), 'utf8')
);

// Static OpenAPI JSON document.
router.get('/openapi.json', (req, res) => res.json(spec));

// Swagger UI.
router.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));

module.exports = router;
