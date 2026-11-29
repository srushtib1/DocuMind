
const API_URL = "http://localhost:8080/api/documents";

let documents = [];


// ===============================
// LOAD DOCUMENTS
// ===============================

async function loadDocuments() {

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Server returned an error");
        }

        documents = await response.json();

        updateStatistics();
        displayDocuments(documents);

    } catch (error) {

        console.error("Load documents error:", error);

        const documentList =
            document.getElementById("documentList");

        if (documentList) {
            documentList.innerHTML =
                "<div class='loading'>Unable to connect to DocuMind server.</div>";
        }
    }
}


// ===============================
// UPDATE STATISTICS
// ===============================

function updateStatistics() {

    const totalDocuments =
        document.getElementById("totalDocuments");

    const totalPeople =
        document.getElementById("totalPeople");

    const totalTypes =
        document.getElementById("totalTypes");

    if (!totalDocuments || !totalPeople || !totalTypes) {
        return;
    }

    totalDocuments.textContent =
        documents.length;

    const people = new Set(
        documents.map(doc => doc.personName)
    );

    const types = new Set(
        documents.map(doc => doc.documentType)
    );

    totalPeople.textContent =
        people.size;

    totalTypes.textContent =
        types.size;
}


// ===============================
// DISPLAY DOCUMENTS
// ===============================

function displayDocuments(list) {

    const documentList =
        document.getElementById("documentList");

    if (!documentList) {
        return;
    }

    if (list.length === 0) {

        documentList.innerHTML =
            "<div class='loading'>No documents found.</div>";

        return;
    }

    documentList.innerHTML = "";

    list.forEach(doc => {

        const card =
            document.createElement("div");

        card.className =
            "document-card";

        card.innerHTML = `
            <div class="document-icon">📄</div>

            <h3>${escapeHtml(doc.title)}</h3>

            <p>
                <strong>Person:</strong>
                ${escapeHtml(doc.personName)}
            </p>

            <p>
                <strong>Type:</strong>
                ${escapeHtml(doc.documentType)}
            </p>

            <p>
                <strong>File:</strong>
                ${escapeHtml(doc.fileName)}
            </p>

            <div class="document-actions">

                <button
                    class="view-btn"
                    onclick="viewDocument(${doc.id})">
                    View
                </button>

                <button
                    class="delete-btn"
                    onclick="deleteDocument(${doc.id})">
                    Delete
                </button>

            </div>
        `;

        documentList.appendChild(card);
    });
}


// ===============================
// SEARCH
// ===============================

function searchDocuments() {

    const searchInput =
        document.getElementById("searchInput");

    if (!searchInput) {
        return;
    }

    const search =
        searchInput.value.toLowerCase();

    const filtered =
        documents.filter(doc =>

            doc.title.toLowerCase().includes(search) ||

            doc.personName.toLowerCase().includes(search) ||

            doc.documentType.toLowerCase().includes(search) ||

            doc.fileName.toLowerCase().includes(search)
        );

    displayDocuments(filtered);
}


// ===============================
// VIEW DOCUMENT
// ===============================

function viewDocument(id) {

    window.open(
        API_URL + "/" + id + "/file",
        "_blank"
    );
}


// ===============================
// DELETE DOCUMENT
// ===============================

async function deleteDocument(id) {

    const confirmDelete =
        confirm("Are you sure you want to delete this document?");

    if (!confirmDelete) {
        return;
    }

    try {

        const response =
            await fetch(API_URL + "/" + id, {
                method: "DELETE"
            });

        if (response.ok) {

            alert("Document deleted successfully.");

            await loadDocuments();

        } else {

            alert("Unable to delete document.");
        }

    } catch (error) {

        console.error("Delete error:", error);

        alert("Server connection failed.");
    }
}


// ===============================
// OPEN UPLOAD MODAL
// ===============================

function openUploadModal() {

    const modal =
        document.getElementById("uploadModal");

    if (modal) {
        modal.style.display = "flex";
    }
}


// ===============================
// CLOSE UPLOAD MODAL
// ===============================

function closeUploadModal() {

    const modal =
        document.getElementById("uploadModal");

    if (modal) {
        modal.style.display = "none";
    }
}


// ===============================
// UPLOAD DOCUMENT
// ===============================

function setupUploadForm() {

    const uploadForm =
        document.getElementById("uploadForm");

    if (!uploadForm) {
        console.error("Upload form not found.");
        return;
    }

    uploadForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();

            const fileInput =
                document.getElementById("file");

            const titleInput =
                document.getElementById("title");

            const personInput =
                document.getElementById("personName");

            const typeInput =
                document.getElementById("documentType");

            if (!fileInput || !titleInput ||
                !personInput || !typeInput) {

                alert("Upload form fields are missing.");
                return;
            }

            const file =
                fileInput.files[0];

            if (!file) {

                alert("Please select a file.");

                return;
            }

            const formData =
                new FormData();

            formData.append(
                "file",
                file
            );

            formData.append(
                "title",
                titleInput.value
            );

            formData.append(
                "personName",
                personInput.value
            );

            formData.append(
                "documentType",
                typeInput.value
            );

            try {

                const response =
                    await fetch(
                        API_URL + "/upload",
                        {
                            method: "POST",
                            body: formData
                        }
                    );

                if (response.ok) {

                    alert(
                        "Document uploaded successfully."
                    );

                    uploadForm.reset();

                    closeUploadModal();

                    await loadDocuments();

                } else {

                    alert(
                        "Document upload failed."
                    );
                }

            } catch (error) {

                console.error(
                    "Upload error:",
                    error
                );

                alert(
                    "Unable to connect to server."
                );
            }
        }
    );
}


// ===============================
// HTML ESCAPING
// ===============================

function escapeHtml(value) {

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


// ===============================
// INITIALIZE APP
// ===============================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        setupUploadForm();

        loadDocuments();
    }
);
