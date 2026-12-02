Internship Board

A full-stack web application and REST API for managing internship opportunities. The project allows users to browse internships, search and filter listings, and submit applications through a simple web interface.

Features

* View all available internship opportunities.
* View internship details.
* Search internships by keyword.
* Filter internships by domain.
* Create, update, and delete internship records through the REST API.
* Submit internship applications through the website.
* Server-side input validation.
* Consistent JSON error responses.
* Health check endpoint to monitor database connectivity.
* Security protections using Helmet and rate limiting.
* SQLite database for storing internships and applications.

Technologies Used

* Frontend: HTML, CSS, JavaScript
* Backend: Node.js, Express.js
* Database: SQLite with better-sqlite3
* Security: Helmet, express-rate-limit
* Deployment: GitHub Pages and Render
* Version Control: Git and GitHub

Requirements

* Node.js
* npm
* Git (optional)

Installation

1. Clone the repository:

git clone https://github.com/tariq964/internship-board.git

2. Open the project folder:

cd internship-board

3. Install dependencies:

npm install

4. Start the server:

npm start

5. Open the application locally:

http://localhost:3000

Health Check

The application provides a health check endpoint to verify that the backend is running and the database is connected.

Endpoint:

GET /health

A successful response:

{
  "status": "healthy",
  "database": "connected"
}

Database Schema

The application uses SQLite with two main tables.

Internships Table

Column	Description
id	Unique internship ID
title	Internship title
company	Company name
location	Internship location
domain	Internship category
description	Internship description

Applications Table

Column	Description
id	Unique application ID
internship_id	Related internship ID
applicant_name	Applicant’s name
email	Applicant’s email
cover_letter	Application cover letter
created_at	Application creation date

API Endpoints

Internship Endpoints

Method	Endpoint	Description
GET	/api/internships	Get all internships
GET	/api/internships/:id	Get one internship
POST	/api/internships	Create an internship
PUT	/api/internships/:id	Update an internship
DELETE	/api/internships/:id	Delete an internship

Application Endpoint

Method	Endpoint	Description
POST	/api/applications	Submit an internship application

Health Endpoint

Method	Endpoint	Description
GET	/health	Check server and database status

Example Request

Create a new internship using:

POST /api/internships
Content-Type: application/json

Example JSON body:

{
  "title": "AI Intern",
  "company": "TechNova",
  "location": "Remote",
  "domain": "Artificial Intelligence",
  "description": "Work on AI and machine learning projects."
}

Application Submission

Users can apply for internships through the application form on the website.

The application endpoint validates:

* Internship ID.
* Applicant name.
* Email address.
* Cover letter.

Valid applications are stored in the SQLite database.

Error Handling

The API uses consistent JSON error responses.

Example:

{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input."
  }
}

Common HTTP status codes include:

* 200: Successful request.
* 201: Resource created successfully.
* 400: Invalid input.
* 404: Resource not found.
* 413: Request body too large.
* 429: Too many requests.
* 500: Internal server error.

Security

The project includes several basic security measures:

* Helmet for security-related HTTP headers.
* Rate limiting to reduce excessive requests.
* JSON request body size limited to 10 KB.
* Server-side input validation.
* Parameterized SQL queries to help prevent SQL injection.
* Structured error responses.

Testing

The application was manually tested during development.

The checks included:

* Retrieving internship records.
* Viewing individual internship details.
* Creating, updating, and deleting internship records.
* Testing invalid and missing input.
* Checking error responses.
* Testing search and filtering.
* Submitting an internship application.
* Checking the health endpoint.

See TEST_REPORT.md for the project’s testing evidence and checklist.

Request Logging

The backend includes request logging to help monitor API activity.

The logs record:

* Request timestamp.
* HTTP method.
* Request URL.

These logs can be inspected through the Render service logs.

Deployment

Live Frontend:

https://tariq964.github.io/internship-board/

Backend API:

https://internship-board-5rro.onrender.com

Health Check:

https://internship-board-5rro.onrender.com/health

GitHub Repository:

https://github.com/tariq964/internship-board

Walkthrough Video

Watch the project demonstration:

Watch the Internship Board Demo

Project Submission

This repository contains the source code, database implementation, API functionality, documentation, and testing evidence for the Internship Board project.

License

This project was created for educational and academic purposes.
