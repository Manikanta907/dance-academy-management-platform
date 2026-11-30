import swaggerUi from 'swagger-ui-express';

const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Dance Academy Management Platform API',
    version: '1.0.0',
    description: 'Comprehensive RESTful API for Dance Academy Management, Analytics, Attendance, Timetable & Payments.',
    contact: {
      name: 'Dance Academy Engineering Team',
      email: 'danceacademy.admin@gmail.com',
    },
  },
  servers: [
    {
      url: '/api',
      description: 'Current Active Server (Cloud / Local)',
    },
    {
      url: 'https://dance-academy-management-platform-1.onrender.com/api',
      description: 'Production Cloud Server (Render)',
    },
    {
      url: 'http://localhost:5000/api',
      description: 'Local Development Server',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  security: [
    {
      bearerAuth: [],
    },
  ],
  paths: {
    '/auth/login': {
      post: {
        summary: 'Authenticate user and retrieve tokens',
        tags: ['Authentication'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  email: { type: 'string', example: 'danceacademy.admin@gmail.com' },
                  password: { type: 'string', example: 'Password@123' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Successful login' },
          401: { description: 'Invalid credentials' },
        },
      },
    },
    '/dashboard/admin': {
      get: {
        summary: 'Retrieve advanced admin analytics and metrics',
        tags: ['Dashboard'],
        responses: {
          200: { description: 'Admin statistics retrieved' },
        },
      },
    },
    '/students': {
      get: {
        summary: 'Get paginated list of students',
        tags: ['Students'],
        responses: { 200: { description: 'List of students' } },
      },
    },
    '/courses': {
      get: {
        summary: 'List active dance courses',
        tags: ['Courses'],
        responses: { 200: { description: 'Course catalog' } },
      },
    },
    '/attendance/qr-checkin': {
      post: {
        summary: 'Record student attendance via QR code scan',
        tags: ['Attendance'],
        responses: { 200: { description: 'Attendance marked' } },
      },
    },
    '/payments': {
      get: {
        summary: 'Fetch recorded fee payments',
        tags: ['Payments'],
        responses: { 200: { description: 'Payment records' } },
      },
    },
  },
};

export function setupSwagger(app) {
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
  console.log('📖 Swagger API Documentation initialized at /api/docs');
}
