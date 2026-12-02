const express = require("express");
const Database = require("better-sqlite3");
const path = require("path");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const app = express();
const PORT = process.env.PORT || 3000;

// CORS
app.use((req, res, next) => {
  res.header(
    "Access-Control-Allow-Origin",
    "https://tariq964.github.io"
  );

  res.header(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, DELETE, OPTIONS"
  );

  res.header(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization"
  );

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

app.use(helmet());

app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    error: {
      code: "RATE_LIMIT_EXCEEDED",
      message: "Too many requests. Please try again later."
    }
  }
}));

app.use(express.json({ limit: "10kb" }));
app.use(express.static(__dirname));

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

// Database connection
const dbPath = path.join(__dirname, "internships.db");
const db = new Database(dbPath);

// Create internships table
db.exec(`
  CREATE TABLE IF NOT EXISTS internships (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    company TEXT NOT NULL,
    location TEXT NOT NULL,
    domain TEXT NOT NULL,
    description TEXT NOT NULL
  )
`);

// Seed internships if database is empty
const count = db.prepare(
  "SELECT COUNT(*) AS total FROM internships"
).get();

if (count.total === 0) {
  const insert = db.prepare(`
    INSERT INTO internships
    (title, company, location, domain, description)
    VALUES (?, ?, ?, ?, ?)
  `);

  const internships = [
    ["AI Intern", "TechNova", "Remote", "Artificial Intelligence", "Assist with machine learning experiments and AI prototypes."],
    ["Data Science Intern", "DataWorks", "Jaipur, India", "Data Science", "Analyze datasets and prepare reports using Python."],
    ["Web Development Intern", "CodeCraft", "Remote", "Web Development", "Help build and test web applications."],
    ["Python Intern", "BrightLabs", "Delhi, India", "Software Development", "Write Python scripts and assist with backend tasks."],
    ["Cybersecurity Intern", "SecureNet", "Remote", "Cybersecurity", "Support basic security testing and documentation."]
  ];

  const seed = db.transaction((rows) => {
    for (const row of rows) {
      insert.run(...row);
    }
  });

  seed(internships);
  console.log("Five internships added successfully.");
}

// Create applications table
db.exec(`
  CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    internship_id INTEGER,
    applicant_name TEXT NOT NULL,
    email TEXT NOT NULL,
    cover_letter TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (internship_id)
      REFERENCES internships(id)
      ON DELETE SET NULL
  )
`);

// Error response helper
function error(res, status, code, message) {
  return res.status(status).json({
    error: { code, message }
  });
}

// Validate ID
function validId(value) {
  return /^\d+$/.test(value) && Number(value) > 0;
}

// Validate internship data
function validate(body) {
  const fields = [
    "title",
    "company",
    "location",
    "domain",
    "description"
  ];

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return "Request body must be a JSON object.";
  }

  for (const field of fields) {
    if (typeof body[field] !== "string" || !body[field].trim()) {
      return `${field} is required and must be a non-empty string.`;
    }
  }

  return null;
}

const fields = "title, company, location, domain, description";

// Health check
app.get("/health", (req, res) => {
  try {
    db.prepare("SELECT 1").get();

    res.status(200).json({
      status: "healthy",
      database: "connected"
    });
  } catch (err) {
    console.error("Health check failed:", err.message);

    res.status(503).json({
      status: "unhealthy",
      database: "unavailable"
    });
  }
});

// API home
app.get("/", (req, res) => {
  res.json({
    message: "Internship Board API is running."
  });
});

// List all internships
app.get("/api/internships", (req, res) => {
  const data = db.prepare(
    "SELECT * FROM internships ORDER BY id"
  ).all();

  res.json({ data });
});

// Get one internship
app.get("/api/internships/:id", (req, res) => {
  if (!validId(req.params.id)) {
    return error(res, 400, "INVALID_ID", "ID must be a positive integer.");
  }

  const data = db.prepare(
    "SELECT * FROM internships WHERE id = ?"
  ).get(Number(req.params.id));

  if (!data) {
    return error(res, 404, "NOT_FOUND", "Internship not found.");
  }

  res.json({ data });
});

// Create an internship
app.post("/api/internships", (req, res) => {
  const message = validate(req.body);

  if (message) {
    return error(res, 400, "VALIDATION_ERROR", message);
  }

  const result = db.prepare(`
    INSERT INTO internships (${fields})
    VALUES (@title, @company, @location, @domain, @description)
  `).run(req.body);

  const data = db.prepare(
    "SELECT * FROM internships WHERE id = ?"
  ).get(result.lastInsertRowid);

  res.status(201).json({ data });
});

// Update an internship
app.put("/api/internships/:id", (req, res) => {
  if (!validId(req.params.id)) {
    return error(res, 400, "INVALID_ID", "ID must be a positive integer.");
  }

  const message = validate(req.body);

  if (message) {
    return error(res, 400, "VALIDATION_ERROR", message);
  }

  const id = Number(req.params.id);

  const existing = db.prepare(
    "SELECT id FROM internships WHERE id = ?"
  ).get(id);

  if (!existing) {
    return error(res, 404, "NOT_FOUND", "Internship not found.");
  }

  db.prepare(`
    UPDATE internships
    SET title = @title,
        company = @company,
        location = @location,
        domain = @domain,
        description = @description
    WHERE id = @id
  `).run({ ...req.body, id });

  const data = db.prepare(
    "SELECT * FROM internships WHERE id = ?"
  ).get(id);

  res.json({ data });
});

// Delete an internship
app.delete("/api/internships/:id", (req, res) => {
  if (!validId(req.params.id)) {
    return error(res, 400, "INVALID_ID", "ID must be a positive integer.");
  }

  const result = db.prepare(
    "DELETE FROM internships WHERE id = ?"
  ).run(Number(req.params.id));

  if (result.changes === 0) {
    return error(res, 404, "NOT_FOUND", "Internship not found.");
  }

  res.json({
    message: "Internship deleted successfully."
  });
});

// Submit an internship application
app.post("/api/applications", (req, res) => {
  const {
    internshipId,
    applicantName,
    email,
    coverLetter
  } = req.body || {};

  if (!Number.isInteger(Number(internshipId)) ||
      Number(internshipId) <= 0) {
    return error(
      res, 400, "VALIDATION_ERROR",
      "Please select a valid internship."
    );
  }

  if (typeof applicantName !== "string" ||
      applicantName.trim().length < 2 ||
      applicantName.trim().length > 100) {
    return error(
      res, 400, "VALIDATION_ERROR",
      "Name must be between 2 and 100 characters."
    );
  }

  if (typeof email !== "string" ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return error(
      res, 400, "VALIDATION_ERROR",
      "Please enter a valid email address."
    );
  }

  if (typeof coverLetter !== "string" ||
      coverLetter.trim().length < 20 ||
      coverLetter.trim().length > 2000) {
    return error(
      res, 400, "VALIDATION_ERROR",
      "Cover letter must be between 20 and 2000 characters."
    );
  }

  const internship = db.prepare(
    "SELECT id FROM internships WHERE id = ?"
  ).get(Number(internshipId));

  if (!internship) {
    return error(
      res, 404, "NOT_FOUND",
      "Selected internship was not found."
    );
  }

  const result = db.prepare(`
    INSERT INTO applications
    (internship_id, applicant_name, email, cover_letter)
    VALUES (?, ?, ?, ?)
  `).run(
    Number(internshipId),
    applicantName.trim(),
    email.trim().toLowerCase(),
    coverLetter.trim()
  );

  res.status(201).json({
    message: "Application submitted successfully.",
    applicationId: result.lastInsertRowid
  });
});

// TEMPORARY: Count saved applications
app.get("/api/applications/count", (req, res) => {
  const result = db.prepare(
    "SELECT COUNT(*) AS total FROM applications"
  ).get();

  res.json({
    total: result.total
  });
});

// Handle invalid JSON and other errors
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return error(
      res, 400, "INVALID_JSON",
      "Request body contains invalid JSON."
    );
  }

  console.error(err);

  return error(
    res, 500, "INTERNAL_ERROR",
    "An unexpected error occurred."
  );
});

// Start server
app.listen(PORT, () => {
  console.log(`Internship Board API running on port ${PORT}`);
});

app.listen(PORT, () => {
  console.log(`Internship Board API running on port ${PORT}`);
});
