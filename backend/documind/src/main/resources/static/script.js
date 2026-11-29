// ==========================================================
// DOCUMIND - MAIN JAVASCRIPT
// ==========================================================

const API_URL = "/api/documents";


// ==========================================================
// PAGE NAVIGATION
// ==========================================================

function showPage(pageId, clickedLink = null) {

    const pages = [
        "dashboardPage",
        "documentsPage",
        "peoplePage",
        "reportsPage",
        "settingsPage",
        "helpPage"
    ];

    pages.forEach(function (id) {

        const page = document.getElementById(id);

        if (page) {
            page.style.display = "none";
        }

    });


    const selectedPage = document.getElementById(pageId);

    if (selectedPage) {
        selectedPage.style.display = "block";
    }


    // Update sidebar active state

    const links = document.querySelectorAll(".sidebar a");

    links.forEach(function (link) {
        link.classList.remove("active");
    });


    if (clickedLink) {
        clickedLink.classList.add("active");
    } else {

        links.forEach(function (link) {

            if (
                link.getAttribute("onclick") &&
                link.getAttribute("onclick").includes(pageId)
            ) {
                link.classList.add("active");
            }

        });

    }


    // Update page title

    const titles = {
        dashboardPage: "Dashboard",
        documentsPage: "Documents",
        peoplePage: "People",
        reportsPage: "Reports",
        settingsPage: "Settings",
        helpPage: "Help & Support"
    };

    const pageTitle = document.getElementById("pageTitle");

    if (pageTitle) {
        pageTitle.textContent = titles[pageId] || "DocuMind";
    }


    // Load page data

    if (pageId === "dashboardPage") {
        loadDocuments();
    }

    if (pageId === "documentsPage") {
        loadDocuments();
    }

    if (pageId === "peoplePage") {
        loadPeople();
    }

    if (pageId === "reportsPage") {
        loadReports();
    }
}


// ==========================================================
// LOAD DOCUMENTS
// ==========================================================

async function loadDocuments() {

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to load documents");
        }

        const documents = await response.json();

        updateStatistics(documents);

        displayDocuments(documents);

        displayRecentDocuments(documents);

    } catch (error) {

        console.error("Error loading documents:", error);

        const list = document.getElementById("documentList");

        if (list) {
            list.innerHTML = `
                <div class="empty-state">
                    <h3>Unable to load documents</h3>
                    <p>Please make sure the Spring Boot server is running.</p>
                </div>
            `;
        }

    }
}


// ==========================================================
// UPDATE DASHBOARD STATISTICS
// ==========================================================

function updateStatistics(documents) {

    const totalDocuments = documents.length;

    const people = new Set();

    const types = new Set();

    let files = 0;


    documents.forEach(function (doc) {

        if (doc.personName) {
            people.add(doc.personName);
        }

        if (doc.documentType) {
            types.add(doc.documentType);
        }

        if (doc.fileName) {
            files++;
        }

    });


    const totalDocumentsElement =
        document.getElementById("totalDocuments");

    const totalPeopleElement =
        document.getElementById("totalPeople");

    const totalTypesElement =
        document.getElementById("totalTypes");

    const totalFilesElement =
        document.getElementById("totalFiles");


    if (totalDocumentsElement) {
        totalDocumentsElement.textContent = totalDocuments;
    }

    if (totalPeopleElement) {
        totalPeopleElement.textContent = people.size;
    }

    if (totalTypesElement) {
        totalTypesElement.textContent = types.size;
    }

    if (totalFilesElement) {
        totalFilesElement.textContent = files;
    }
}


// ==========================================================
// DISPLAY DOCUMENTS
// ==========================================================

function displayDocuments(documents) {

    const container =
        document.getElementById("documentList");

    if (!container) {
        return;
    }


    if (documents.length === 0) {

        container.innerHTML = `
            <div class="empty-state">
                <h3>No documents found</h3>
                <p>Add a document to get started.</p>
            </div>
        `;

        return;
    }


    container.innerHTML = "";


    documents.forEach(function (doc) {

        const card = document.createElement("div");

        card.className = "document-card";


        card.innerHTML = `

            <h3>
                ${escapeHtml(doc.title || "Untitled Document")}
            </h3>

            <span class="document-type">
                ${escapeHtml(doc.documentType || "Other")}
            </span>

            <p>
                <strong>Person:</strong>
                ${escapeHtml(doc.personName || "-")}
            </p>

            <p>
                <strong>File:</strong>
                ${escapeHtml(doc.fileName || "-")}
            </p>

            <div class="document-actions">

                <button
                    class="view-btn"
                    onclick="viewDocument(${doc.id})">
                    View
                </button>

                <button
                    class="edit-btn"
                    onclick="openEditModal(${doc.id})">
                    Edit
                </button>

                <button
                    class="delete-btn"
                    onclick="deleteDocument(${doc.id})">
                    Delete
                </button>

            </div>

        `;


        container.appendChild(card);

    });
}


// ==========================================================
// RECENT DOCUMENTS
// ==========================================================

function displayRecentDocuments(documents) {

    const container =
        document.getElementById("recentDocuments");

    if (!container) {
        return;
    }


    if (documents.length === 0) {

        container.innerHTML = `
            <div class="empty-state">
                <h3>No recent documents</h3>
                <p>Your uploaded documents will appear here.</p>
            </div>
        `;

        return;
    }


    const recent =
        documents.slice(-5).reverse();


    container.innerHTML = recent.map(function (doc) {

        return `

            <div class="document-card">

                <h3>
                    ${escapeHtml(doc.title || "Untitled")}
                </h3>

                <p>
                    <strong>Person:</strong>
                    ${escapeHtml(doc.personName || "-")}
                </p>

                <p>
                    <strong>Type:</strong>
                    ${escapeHtml(doc.documentType || "-")}
                </p>

                <div class="document-actions">

                    <button
                        class="view-btn"
                        onclick="viewDocument(${doc.id})">
                        View
                    </button>

                    <button
                        class="edit-btn"
                        onclick="openEditModal(${doc.id})">
                        Edit
                    </button>

                </div>

            </div>

        `;

    }).join("");
}


// ==========================================================
// SEARCH
// ==========================================================

function searchDocuments() {

    const input =
        document.getElementById("searchInput");

    if (!input) {
        return;
    }


    const searchText =
        input.value.toLowerCase().trim();


    const cards =
        document.querySelectorAll("#documentList .document-card");


    cards.forEach(function (card) {

        const text =
            card.textContent.toLowerCase();

        if (text.includes(searchText)) {
            card.style.display = "";
        } else {
            card.style.display = "none";
        }

    });
}


// ==========================================================
// VIEW DOCUMENT
// ==========================================================

function viewDocument(id) {

    window.open(
        `${API_URL}/${id}/file`,
        "_blank"
    );
}


// ==========================================================
// DELETE DOCUMENT
// ==========================================================

async function deleteDocument(id) {

    const confirmed =
        confirm("Are you sure you want to delete this document?");


    if (!confirmed) {
        return;
    }


    try {

        const response =
            await fetch(`${API_URL}/${id}`, {
                method: "DELETE"
            });


        if (!response.ok) {
            throw new Error("Delete failed");
        }


        alert("Document deleted successfully.");

        await loadDocuments();

        showPage("documentsPage");

    } catch (error) {

        console.error(error);

        alert("Unable to delete the document.");

    }
}


// ==========================================================
// UPLOAD MODAL
// ==========================================================

function openUploadModal() {

    const modal =
        document.getElementById("uploadModal");

    if (modal) {
        modal.style.display = "block";
    }
}


function closeUploadModal() {

    const modal =
        document.getElementById("uploadModal");

    if (modal) {
        modal.style.display = "none";
    }

}


// ==========================================================
// UPLOAD DOCUMENT
// ==========================================================

async function uploadDocument() {

    const title =
        document.getElementById("documentTitle").value.trim();

    const personName =
        document.getElementById("personName").value.trim();

    const documentType =
        document.getElementById("documentType").value;

    const file =
        document.getElementById("documentFile").files[0];


    if (!title ||
        !personName ||
        !documentType ||
        !file) {

        alert("Please fill all fields and select a file.");

        return;
    }


    const formData =
        new FormData();


    formData.append("file", file);

    formData.append("title", title);

    formData.append("personName", personName);

    formData.append("documentType", documentType);


    try {

        const response =
            await fetch(`${API_URL}/upload`, {
                method: "POST",
                body: formData
            });


        if (!response.ok) {
            throw new Error("Upload failed");
        }


        alert("Document uploaded successfully.");


        document
            .getElementById("uploadForm")
            .reset();


        closeUploadModal();

        await loadDocuments();

        showPage("documentsPage");

    } catch (error) {

        console.error(error);

        alert("Unable to upload document.");

    }
}


// ==========================================================
// EDIT MODAL
// ==========================================================

async function openEditModal(id) {

    try {

        const response =
            await fetch(`${API_URL}/${id}`);


        if (!response.ok) {
            throw new Error("Unable to get document");
        }


        const doc =
            await response.json();


        document.getElementById("editId").value =
            doc.id;

        document.getElementById("editTitle").value =
            doc.title || "";

        document.getElementById("editPersonName").value =
            doc.personName || "";

        document.getElementById("editDocumentType").value =
            doc.documentType || "Other";


        const modal =
            document.getElementById("editModal");

        modal.style.display = "block";

    } catch (error) {

        console.error(error);

        alert("Unable to open document for editing.");

    }
}


function closeEditModal() {

    const modal =
        document.getElementById("editModal");

    if (modal) {
        modal.style.display = "none";
    }

}


// ==========================================================
// UPDATE DOCUMENT
// ==========================================================

async function updateDocument() {

    const id =
        document.getElementById("editId").value;

    const title =
        document.getElementById("editTitle").value.trim();

    const personName =
        document.getElementById("editPersonName").value.trim();

    const documentType =
        document.getElementById("editDocumentType").value;


    if (!title ||
        !personName ||
        !documentType) {

        alert("Please fill all fields.");

        return;
    }


    const updatedDocument = {

        title: title,

        personName: personName,

        documentType: documentType

    };


    try {

        const response =
            await fetch(`${API_URL}/${id}`, {

                method: "PUT",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body:
                    JSON.stringify(updatedDocument)

            });


        if (!response.ok) {
            throw new Error("Update failed");
        }


        alert("Document updated successfully.");


        closeEditModal();

        await loadDocuments();

        showPage("documentsPage");

    } catch (error) {

        console.error(error);

        alert("Unable to update document.");

    }
}


// ==========================================================
// PEOPLE PAGE
// ==========================================================

async function loadPeople() {

    const container =
        document.getElementById("peopleList");

    if (!container) {
        return;
    }


    try {

        const response =
            await fetch(API_URL);

        const documents =
            await response.json();


        const people =
            {};


        documents.forEach(function (doc) {

            const name =
                doc.personName || "Unknown";

            if (!people[name]) {
                people[name] = 0;
            }

            people[name]++;

        });


        const names =
            Object.keys(people);


        if (names.length === 0) {

            container.innerHTML = `
                <div class="empty-state">
                    <h3>No people found</h3>
                    <p>Add documents to see people here.</p>
                </div>
            `;

            return;
        }


        container.innerHTML =
            names.map(function (name) {

                return `

                    <div class="person-card">

                        <h3>
                            ${escapeHtml(name)}
                        </h3>

                        <p>
                            ${people[name]}
                            document(s)
                        </p>

                    </div>

                `;

            }).join("");

    } catch (error) {

        console.error(error);

        container.innerHTML = `
            <div class="empty-state">
                <h3>Unable to load people</h3>
            </div>
        `;

    }
}


// ==========================================================
// REPORTS
// ==========================================================

async function loadReports() {

    try {

        const response =
            await fetch(API_URL);

        const documents =
            await response.json();


        const people =
            new Set();

        const types =
            {};


        documents.forEach(function (doc) {

            if (doc.personName) {
                people.add(doc.personName);
            }


            const type =
                doc.documentType || "Other";


            if (!types[type]) {
                types[type] = 0;
            }

            types[type]++;

        });


        const summary =
            document.getElementById("reportSummary");


        if (summary) {

            summary.textContent =
                `There are ${documents.length} document(s)
                 associated with ${people.size} people.`;

        }


        const typeReport =
            document.getElementById("documentTypeReport");


        if (typeReport) {

            if (Object.keys(types).length === 0) {

                typeReport.textContent =
                    "No document types available.";

            } else {

                typeReport.innerHTML =
                    Object.keys(types)
                        .map(function (type) {

                            return `
                                <strong>
                                    ${escapeHtml(type)}
                                </strong>
                                : ${types[type]} document(s)
                            `;

                        })
                        .join("<br><br>");

            }

        }

    } catch (error) {

        console.error(error);

    }
}


// ==========================================================
// CLOSE MODAL WHEN CLICKING OUTSIDE
// ==========================================================

window.addEventListener(
    "click",
    function (event) {

        const uploadModal =
            document.getElementById("uploadModal");

        const editModal =
            document.getElementById("editModal");


        if (event.target === uploadModal) {
            closeUploadModal();
        }


        if (event.target === editModal) {
            closeEditModal();
        }

    }
);


// ==========================================================
// ESCAPE HTML
// ==========================================================

function escapeHtml(value) {

    if (value === null ||
        value === undefined) {

        return "";

    }


    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


// ==========================================================
// INITIAL LOAD
// ==========================================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        showPage("dashboardPage");

        loadDocuments();

    }
);