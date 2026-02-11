// Simple mock API server using mock-json-api to serve employee data
// Run with: npm run mock-api

/* eslint-disable @typescript-eslint/no-var-requires */
const express = require('express');
const mock = require('mock-json-api');
const path = require('path');

const app = express();

const mockapi = mock({
  jsonStore: path.join(__dirname, 'mock-data.json'),
  mockRoutes: [
    {
      name: 'employees',
      // All GET requests to /employees
      // mock-json-api expects a string path here, not a RegExp
      mockRoute: '/employees',
      method: 'GET',
      jsonTemplate: {
        employees: [
          '{{#repeat 50}}',
          {
            id: '{{index}}',
            name: '{{firstName}} {{lastName}}',
            email: '{{email}}',
            department: '{{random "Engineering" "Product" "Design" "Sales" "HR" "Marketing"}}',
            role:
              '{{random "Senior Developer" "Developer" "Tech Lead" "Manager" "Director" "Designer" "QA Engineer"}}',
            salary: '{{int 60000 160000}}',
            joinDate: '{{date 2020-01-01 2024-12-31 YYYY-MM-DD}}',
            isActive: '{{boolean}}',
            skills: [
              '{{#repeat 3 5}}',
              '{{random "React" "TypeScript" "Node.js" "GraphQL" "Python" "Go" "SQL" "AWS"}}',
              '{{/repeat}}'
            ],
            address: {
              city: '{{random "San Francisco" "New York" "London" "Berlin" "Toronto" "Bangalore"}}',
              state: '{{random "CA" "NY" "ON" "KA" "BE"}}',
              country: '{{random "USA" "Canada" "Germany" "India" "UK"}}'
            },
            projects: '{{int 0 8}}',
            lastReview: '{{date 2023-01-01 2025-12-31 YYYY-MM-DD}}',
            performanceRating: '{{float 1 5 1}}'
          },
          '{{/repeat}}'
        ]
      },
      testScope: 'success',
      testScenario: 0,
      latency: '200-600'
    }
  ]
});

app.use(mockapi.registerRoutes);

const PORT = process.env.MOCK_API_PORT || 3001;

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Mock JSON API server running on http://localhost:${PORT}`);
});

