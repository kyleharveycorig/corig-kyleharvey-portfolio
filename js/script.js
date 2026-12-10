
/* =========================================
   IT 110 FINAL PROJECT
   JSON-DRIVEN PERSONAL PORTFOLIO
   Author: Kyle Harvey B. Corig
   Section: AIRBR1
========================================= */


/* =========================================
   1. SELECT HTML ELEMENTS
========================================= */

const loadingState = document.getElementById("loading-state");
const errorState = document.getElementById("error-state");
const errorMessage = document.getElementById("error-message");
const mainContent = document.getElementById("main-content");

const retryButton = document.getElementById("retry-button");

const siteLogo = document.getElementById("site-logo");

const heroIntro = document.getElementById("hero-intro");
const heroTitle = document.getElementById("hero-title");
const heroTagline = document.getElementById("hero-tagline");
const heroCTA = document.getElementById("hero-cta");

const profileImage = document.getElementById("profile-image");
const profileCaption = document.getElementById("profile-caption");

const aboutIntroduction = document.getElementById("about-introduction");
const aboutBackground = document.getElementById("about-background");
const aboutGoals = document.getElementById("about-goals");
const interestsList = document.getElementById("interests-list");

const skillsContainer = document.getElementById("skills-container");

const projectsContainer = document.getElementById("projects-container");
const projectSearch = document.getElementById("project-search");
const projectFilters = document.getElementById("project-filters");
const noProjectsMessage = document.getElementById("no-projects-message");

const educationContainer = document.getElementById("education-container");

const contactIntroduction = document.getElementById("contact-introduction");
const contactEmail = document.getElementById("contact-email");
const socialLinksContainer = document.getElementById("social-links-container");

const footerSiteName = document.getElementById("footer-site-name");
const footerCopyright = document.getElementById("footer-copyright");

const menuToggle = document.getElementById("menu-toggle");
const navigationLinks = document.getElementById("navigation-links");

const themeToggle = document.getElementById("theme-toggle");
const backToTop = document.getElementById("back-to-top");


/* =========================================
   2. GLOBAL VARIABLES
========================================= */

let portfolioData = null;

let activeCategory = "All";

let searchQuery = "";


/* =========================================
   3. FETCH JSON DATA
========================================= */

async function loadPortfolio() {

    // Show loading state
    loadingState.hidden = false;
    errorState.hidden = true;
    mainContent.hidden = true;

    try {

        // Fetch the JSON file
        const response = await fetch("data/portfolio.json");

        // Check if the request was successful
        if (!response.ok) {

            throw new Error(
                `Failed to load portfolio data. HTTP Status: ${response.status}`
            );

        }

        // Convert response into JavaScript data
        const data = await response.json();

        // Validate required data sections
        if (
            !data.personalInfo ||
            !Array.isArray(data.skills) ||
            !Array.isArray(data.projects) ||
            !Array.isArray(data.education) ||
            !Array.isArray(data.socialLinks)
        ) {

            throw new Error(
                "The portfolio JSON structure is incomplete or invalid."
            );

        }

        // Store the portfolio data
        portfolioData = data;

        // Render all portfolio sections
        renderPortfolio(data);

        // Hide loading state
        loadingState.hidden = true;

        // Display main content
        mainContent.hidden = false;

        // Initialize active navigation tracking
        initializeActiveNavigation();

    } catch (error) {

        console.error("Portfolio loading error:", error);

        // Hide loading state
        loadingState.hidden = true;

        // Show readable error message
        errorMessage.textContent =
            "We could not load the portfolio. Please check your JSON file and internet connection, then try again.";

        errorState.hidden = false;

    }

}


/* =========================================
   4. RENDER ALL PORTFOLIO SECTIONS
========================================= */

function renderPortfolio(data) {

    renderHero(data.personalInfo);

    renderAbout(data.personalInfo.about);

    renderSkills(data.skills);

    renderProjects(data.projects);

    renderEducation(data.education);

    renderContact(
        data.personalInfo.contact,
        data.socialLinks
    );

    renderFooter(
        data.personalInfo.footer
    );

}


/* =========================================
   5. RENDER HERO SECTION
========================================= */

function renderHero(personalInfo) {

    siteLogo.textContent = personalInfo.fullName;

    heroIntro.textContent = "Hello, I'm";

    heroTitle.textContent = personalInfo.fullName;

    heroTagline.textContent =
        personalInfo.role + " | " + personalInfo.tagline;

    heroCTA.textContent =
        personalInfo.cta.text;

    heroCTA.href =
        personalInfo.cta.link;

    profileImage.src =
        personalInfo.profileImage;

    profileImage.alt =
        "Profile photograph of " + personalInfo.fullName;

    profileCaption.textContent =
        personalInfo.fullName;

    document.title =
        personalInfo.footer.siteName;

    // Update author metadata from JSON
    const authorMeta = document.querySelector(
        'meta[name="author"]'
    );

    if (authorMeta) {
        authorMeta.content = personalInfo.fullName;
    }

}


/* =========================================
   6. RENDER ABOUT SECTION
========================================= */

function renderAbout(about) {

    aboutIntroduction.textContent =
        about.introduction;

    aboutBackground.textContent =
        about.background;

    aboutGoals.textContent =
        about.goals;

    interestsList.replaceChildren();

    about.interests.forEach(interest => {

        const listItem = document.createElement("li");

        listItem.textContent = interest;

        interestsList.appendChild(listItem);

    });

}


/* =========================================
   7. RENDER SKILLS SECTION
========================================= */

function renderSkills(skills) {

    skillsContainer.replaceChildren();

    skills.forEach(skill => {

        // Create skill category card
        const card = document.createElement("article");

        card.classList.add("skill-card");

        // Create category heading
        const heading = document.createElement("h3");

        heading.textContent = skill.category;

        // Create skills list
        const list = document.createElement("ul");

        skill.items.forEach(item => {

            const listItem = document.createElement("li");

            listItem.textContent = item;

            list.appendChild(listItem);

        });

        card.appendChild(heading);

        card.appendChild(list);

        skillsContainer.appendChild(card);

    });

}


/* =========================================
   8. RENDER PROJECTS SECTION
========================================= */

function renderProjects(projects) {

    projectsContainer.replaceChildren();

    // Create category filter buttons dynamically
    renderProjectFilters(projects);

    // Display all projects initially
    displayFilteredProjects();

}


/* =========================================
   9. CREATE PROJECT FILTER BUTTONS
========================================= */

function renderProjectFilters(projects) {

    projectFilters.replaceChildren();

    // Get unique project categories
    const categories = [
        "All",
        ...new Set(
            projects.map(project => project.category)
        )
    ];

    categories.forEach(category => {

        const button = document.createElement("button");

        button.type = "button";

        button.classList.add("filter-button");

        button.textContent = category;

        if (category === activeCategory) {
            button.classList.add("active");
        }

        button.addEventListener("click", () => {

            activeCategory = category;

            updateFilterButtons();

            displayFilteredProjects();

        });

        projectFilters.appendChild(button);

    });

}


/* =========================================
   10. UPDATE ACTIVE FILTER BUTTON
========================================= */

function updateFilterButtons() {

    const buttons = projectFilters.querySelectorAll(
        ".filter-button"
    );

    buttons.forEach(button => {

        const isActive =
            button.textContent === activeCategory;

        button.classList.toggle("active", isActive);

        button.setAttribute(
            "aria-pressed",
            String(isActive)
        );

    });

}


/* =========================================
   11. SEARCH AND FILTER PROJECTS
========================================= */

function displayFilteredProjects() {

    projectsContainer.replaceChildren();

    // Filter projects by category and search
    const filteredProjects = portfolioData.projects.filter(
        project => {

            const matchesCategory =
                activeCategory === "All" ||
                project.category === activeCategory;

            const searchableText = [
                project.title,
                project.description,
                project.category,
                ...project.technologies
            ].join(" ").toLowerCase();

            const matchesSearch =
                searchableText.includes(searchQuery);

            return matchesCategory && matchesSearch;

        }
    );

    // Display matching projects
    filteredProjects.forEach(project => {

        const card = createProjectCard(project);

        projectsContainer.appendChild(card);

    });

    // Display message when no results exist
    noProjectsMessage.hidden =
        filteredProjects.length !== 0;

}


/* =========================================
   12. CREATE PROJECT CARD
========================================= */

function createProjectCard(project) {

    const card = document.createElement("article");

    card.classList.add("project-card");

    // Project image
    const image = document.createElement("img");

    image.src = project.image;

    image.alt = project.alt;

    image.loading = "lazy";

    // Project content container
    const content = document.createElement("section");

    content.classList.add("project-card-content");

    // Project title
    const heading = document.createElement("h3");

    heading.textContent = project.title;

    // Project description
    const description = document.createElement("p");

    description.textContent = project.description;

    // Technology list
    const technologyList = document.createElement("ul");

    technologyList.classList.add("project-technologies");

    project.technologies.forEach(technology => {

        const item = document.createElement("li");

        item.textContent = technology;

        technologyList.appendChild(item);

    });

    // Project link
    if (
        typeof project.link === "string" &&
        project.link.trim() !== ""
    ) {

        const link = document.createElement("a");

        link.href = project.link;

        link.textContent = "View Project";

        link.classList.add("project-link");

        link.target = "_blank";

        link.rel = "noopener noreferrer";

        content.appendChild(link);

    } else {

        const unavailable = document.createElement("p");

        unavailable.textContent =
            "Project link coming soon.";

        content.appendChild(unavailable);

    }

    // Assemble project card
    content.prepend(
        technologyList
    );

    content.prepend(
        description
    );

    content.prepend(
        heading
    );

    card.appendChild(image);

    card.appendChild(content);

    return card;

}


/* =========================================
   13. RENDER EDUCATION
========================================= */

function renderEducation(education) {

    educationContainer.replaceChildren();

    education.forEach(record => {

        const card = document.createElement("article");

        card.classList.add("education-card");

        const institution = document.createElement("h3");

        institution.textContent =
            record.institution;

        const program = document.createElement("p");

        program.textContent =
            record.program;

        const dates = document.createElement("p");

        dates.textContent =
            record.dates;

        const description = document.createElement("p");

        description.textContent =
            record.description;

        card.appendChild(institution);

        card.appendChild(program);

        card.appendChild(dates);

        card.appendChild(description);

        educationContainer.appendChild(card);

    });

}


/* =========================================
   14. RENDER CONTACT AND SOCIAL LINKS
========================================= */

function renderContact(contact, socialLinks) {

    contactIntroduction.textContent =
        "Have a question or want to connect? Feel free to reach out.";

    contactEmail.textContent =
        contact.email;

    contactEmail.href =
        "mailto:" + contact.email;

    socialLinksContainer.replaceChildren();

    socialLinks.forEach(social => {

        const listItem = document.createElement("li");

        const link = document.createElement("a");

        link.textContent = social.platform;

        link.href = social.url;

        link.target = "_blank";

        link.rel = "noopener noreferrer";

        link.setAttribute(
            "aria-label",
            "Visit " + social.platform + " profile"
        );

        listItem.appendChild(link);

        socialLinksContainer.appendChild(listItem);

    });

}


/* =========================================
   15. RENDER FOOTER
========================================= */

function renderFooter(footer) {

    footerSiteName.textContent =
        footer.siteName;

    footerCopyright.textContent =
        footer.copyright;

}


/* =========================================
   16. FEATURE 1: DARK / LIGHT THEME
========================================= */

function initializeTheme() {

    const savedTheme = localStorage.getItem("portfolio-theme");

    if (savedTheme === "dark") {

        document.body.classList.add("dark-theme");

    }

    updateThemeButton();

}

function updateThemeButton() {

    const isDark =
        document.body.classList.contains("dark-theme");

    themeToggle.textContent =
        isDark ? "☀" : "☾";

    themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light theme" : "Switch to dark theme"
    );

}

themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("dark-theme");

    const isDark =
        document.body.classList.contains("dark-theme");

    localStorage.setItem(
        "portfolio-theme",
        isDark ? "dark" : "light"
    );

    updateThemeButton();

});


/* =========================================
   17. FEATURE 2: MOBILE NAVIGATION
========================================= */

menuToggle.addEventListener("click", () => {

    const isOpen =
        navigationLinks.classList.toggle("open");

    menuToggle.setAttribute(
        "aria-expanded",
        String(isOpen)
    );

    menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation menu" : "Open navigation menu"
    );

});

navigationLinks.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", () => {

        navigationLinks.classList.remove("open");

        menuToggle.setAttribute(
            "aria-expanded",
            "false"
        );

        menuToggle.setAttribute(
            "aria-label",
            "Open navigation menu"
        );

    });

});


/* =========================================
   18. FEATURE 3: LIVE PROJECT SEARCH
========================================= */

projectSearch.addEventListener("input", event => {

    searchQuery =
        event.target.value.trim().toLowerCase();

    displayFilteredProjects();

});


/* =========================================
   19. FEATURE 4: PROJECT CATEGORY FILTER
========================================= */

// Category filtering is implemented through
// dynamically generated filter buttons in
// renderProjectFilters().


/* =========================================
   20. FEATURE 5: ACTIVE NAVIGATION HIGHLIGHT
========================================= */

function initializeActiveNavigation() {

    const sections = document.querySelectorAll(
        "#main-content > section"
    );

    const navLinks = document.querySelectorAll(
        "#navigation-links a"
    );

    const observer = new IntersectionObserver(
        entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    const currentId = entry.target.id;

                    navLinks.forEach(link => {

                        const isActive =
                            link.getAttribute("href") ===
                            "#" + currentId;

                        link.classList.toggle(
                            "active",
                            isActive
                        );

                        if (isActive) {

                            link.setAttribute(
                                "aria-current",
                                "location"
                            );

                        } else {

                            link.removeAttribute(
                                "aria-current"
                            );

                        }

                    });

                }

            });

        },
        {
            rootMargin: "-35% 0px -55% 0px"
        }
    );

    sections.forEach(section => {

        observer.observe(section);

    });

}


/* =========================================
   21. FEATURE 6: BACK TO TOP BUTTON
========================================= */

window.addEventListener("scroll", () => {

    if (window.scrollY > 400) {

        backToTop.hidden = false;

    } else {

        backToTop.hidden = true;

    }

});


/* =========================================
   22. RETRY BUTTON
========================================= */

retryButton.addEventListener("click", () => {

    loadPortfolio();

});


/* =========================================
   23. START APPLICATION
========================================= */

// Initialize theme
initializeTheme();

// Fetch and render portfolio data
loadPortfolio();
