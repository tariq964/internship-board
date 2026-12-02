cconst cards = document.getElementById("cards");
const search = document.getElementById("search");
const domain = document.getElementById("domain");
const message = document.getElementById("message");
const internshipSelect = document.getElementById("internship");
const retry = document.getElementById("retry");

const applicationForm = document.getElementById("applicationForm");
const applicantName = document.getElementById("applicantName");
const email = document.getElementById("email");
const coverLetter = document.getElementById("coverLetter");
const formMessage = document.getElementById("formMessage");
const submitButton = document.getElementById("submitButton");

const API_URL = "https://internship-board-5rro.onrender.com";

let internships = [];

async function loadInternships() {
  message.textContent = "Loading internships...";
  cards.replaceChildren();
  internshipSelect.disabled = true;
  retry.hidden = true;

  try {
    const response = await fetch(`${API_URL}/api/internships`);

    if (!response.ok) {
      throw new Error("Failed to load internships.");
    }

    const result = await response.json();
    internships = Array.isArray(result.data) ? result.data : [];

    internshipSelect.replaceChildren();

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Select an internship";
    internshipSelect.appendChild(placeholder);

    internships.forEach(item => {
      const option = document.createElement("option");
      option.value = String(item.id);
      option.textContent = `${item.title} - ${item.company}`;
      internshipSelect.appendChild(option);
    });

    internshipSelect.disabled = false;

    domain.replaceChildren();

    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = "All domains";
    domain.appendChild(allOption);

    const domains = [...new Set(
      internships.map(item => item.domain)
    )];

    domains.forEach(value => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      domain.appendChild(option);
    });

    render();

  } catch (err) {
    console.error("Loading error:", err);
    message.textContent =
      "Could not load internships. Please try again.";
    cards.replaceChildren();
    retry.hidden = false;
  }
}

function render() {
  const term = search.value.trim().toLowerCase();
  const selected = domain.value;

  const results = internships.filter(item =>
    (selected === "all" ||
      item.domain.toLowerCase() === selected.toLowerCase()) &&
    (
      item.title + " " +
      item.company + " " +
      item.domain + " " +
      item.location
    ).toLowerCase().includes(term)
  );

  cards.replaceChildren();

  message.textContent = results.length
    ? `${results.length} internship opportunities found`
    : "No internships found. Try another search.";

  results.forEach(item => {
    const card = document.createElement("article");
    card.className = "card";

    const title = document.createElement("h2");
    title.textContent = item.title;

    const company = document.createElement("p");
    company.textContent = item.company;

    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = item.domain;

    const location = document.createElement("p");
    location.textContent = "Location: " + item.location;

    const description = document.createElement("p");
    description.textContent = item.description;

    card.append(title, company, tag, location, description);
    cards.appendChild(card);
  });
}

// Submit application
applicationForm.addEventListener("submit", async event => {
  event.preventDefault();

  formMessage.textContent = "";
  submitButton.disabled = true;
  submitButton.textContent = "Submitting...";

  const application = {
    internshipId: Number(internshipSelect.value),
    applicantName: applicantName.value.trim(),
    email: email.value.trim(),
    coverLetter: coverLetter.value.trim()
  };

  try {
    const response = await fetch(`${API_URL}/api/applications`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(application)
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.error?.message || "Could not submit application."
      );
    }

    formMessage.textContent =
      "Your application was submitted successfully!";

    formMessage.style.color = "green";
    applicationForm.reset();

  } catch (err) {
    console.error("Application error:", err);
    formMessage.textContent =
      err.message || "Something went wrong. Please try again.";
    formMessage.style.color = "red";

  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Submit application";
  }
});

search.addEventListener("input", render);
domain.addEventListener("change", render);
retry.addEventListener("click", loadInternships);

loadInternships();
