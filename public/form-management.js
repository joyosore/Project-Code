const activeFormsList = document.querySelector("#active-forms-list");
const modal = document.querySelector("#info-modal");
const modalMessage = document.querySelector("#modal-message");
const modalCancelButton = document.querySelector("#modal-cancel");
const modalConfirmButton = document.querySelector("#modal-confirm");
const modalCloseButton = document.querySelector("#modal-close");
const deleteMultipleFormsButton = document.querySelector("#delete-forms");
const editFormTitleField = document.querySelector("#edit-form-title");
const editFormDescriptionField = document.querySelector("#edit-form-description");
const editModal = document.querySelector("#edit-modal");
const saveChangesButton = document.querySelector("#edit-modal-confirm");
const cancelEditButton = document.querySelector("#edit-modal-cancel");
const closeEditButton = document.querySelector("#edit-modal-close");
const accountMenu = document.querySelector("#account-menu");
const userName = document.querySelector("#user-name");
const logoutButton = document.querySelector("#logout");
const loginButton = document.querySelector("#login");
const createAccountButton = document.querySelector("#create-account");
const userID = sessionStorage.getItem("userID");  // Gets the user's ID from session storage.

// This function fetches the user's forms from the server then displays them by passing them to the displayActiveForms function.
async function fetchActiveForms() {
    try {
        const response = await fetch(`http://localhost:3000/get_active_forms?userID=${userID}`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json"
            }
        });
        const forms = await response.json();
        if (response.ok) {
            displayActiveForms(forms);
        } else {
            console.error("Error fetching user's active forms");
            activeFormsList.textContent = forms.message;
        }
    } catch (error) {
        console.error("Error fetching user's active forms:", error);
        activeFormsList.textContent = "There was an error fetching your forms. Please try again later.";
    }
}

// This function displays the user's active forms in the active forms table.
function displayActiveForms(forms) {
    const activeFormsList = document.getElementById("active-forms-list");
    activeFormsList.innerHTML = "";  // Clears the table before displaying the new forms.

    if (forms.length === 0) {
        activeFormsList.innerHTML = "<tr><td colspan='6'>No active forms found. Please create a new form.</td></tr>";
        return;
    }

    // Loops through each form and creates a row for it.
    for (let i = 0; i < forms.length; i++) {
        const form = forms[i];

        // Creates a new table row element.
        const row = document.createElement("tr");

        // Creates a checkbox column.
        const selectCell = document.createElement("td");
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.id = `form-${form.formCode}`; 
        checkbox.value = form.formCode;
        selectCell.appendChild(checkbox);
        row.appendChild(selectCell);

        // Creates a form title column.
        const titleCell = document.createElement("td");
        titleCell.textContent = form.formTitle;
        row.appendChild(titleCell);

        // Creates a recipient email column.
        const emailCell = document.createElement("td");
        emailCell.textContent = form.recipientEmail;
        row.appendChild(emailCell);

        // Creates a form code column.
        const codeCell = document.createElement("td");
        codeCell.textContent = form.formCode;
        row.appendChild(codeCell);

        // Creates a response count column.
        const responseCell = document.createElement("td");
        responseCell.textContent = form.responseCount;
        row.appendChild(responseCell);

        // Creates an actions column with an edit and delete button.
        const actionsCell = document.createElement("td");
        const editButton = document.createElement("button");
        editButton.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-pencil-square" viewBox="0 0 16 16">
  <path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zm-1.75 2.456-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z"/>
  <path fill-rule="evenodd" d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5z"/>
</svg>`;
        editButton.classList.add("btn", "btn-secondary");
        editButton.addEventListener("click", () => {
            openEditModal(form);
        });

        const deleteButton = document.createElement("button");
        deleteButton.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-trash3" viewBox="0 0 16 16">
  <path d="M6.5 1h3a.5.5 0 0 1 .5.5v1H6v-1a.5.5 0 0 1 .5-.5M11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3A1.5 1.5 0 0 0 5 1.5v1H1.5a.5.5 0 0 0 0 1h.538l.853 10.66A2 2 0 0 0 4.885 16h6.23a2 2 0 0 0 1.994-1.84l.853-10.66h.538a.5.5 0 0 0 0-1zm1.958 1-.846 10.58a1 1 0 0 1-.997.92h-6.23a1 1 0 0 1-.997-.92L3.042 3.5zm-7.487 1a.5.5 0 0 1 .528.47l.5 8.5a.5.5 0 0 1-.998.06L5 5.03a.5.5 0 0 1 .47-.53Zm5.058 0a.5.5 0 0 1 .47.53l-.5 8.5a.5.5 0 1 1-.998-.06l.5-8.5a.5.5 0 0 1 .528-.47M8 4.5a.5.5 0 0 1 .5.5v8.5a.5.5 0 0 1-1 0V5a.5.5 0 0 1 .5-.5"/>
</svg>`;
        deleteButton.classList.add("btn", "btn-danger");
        deleteButton.addEventListener("click", () => {
            deleteForm(form);
        });

        actionsCell.appendChild(editButton);
        actionsCell.appendChild(deleteButton);
        row.appendChild(actionsCell);

        // Appends the row to the table body.
        activeFormsList.appendChild(row);
    }
}


// This function is responsible for displaying any information or confirmation pop-ups to the user.
function showModal(message, onConfirm, type) {
    modalMessage.innerHTML = message; 
    const modalInstance = new bootstrap.Modal(modal); 
    modalInstance.show(); 
    // Resetting any hidden button visibility.
    modalConfirmButton.removeAttribute("hidden");
    modalCancelButton.removeAttribute("hidden");
    // Hides the confirm and cancel button if it is a success/error/info message.
    if (type === "success" || type === "error" || type === "info") {
        modalConfirmButton.setAttribute("hidden", "true"); 
        modalCancelButton.setAttribute("hidden", "true");
    }
    modalConfirmButton.addEventListener("click", () => { // Executes the action passed to the function on confirmation.
        if (onConfirm) {
            onConfirm();
        }
        modalInstance.hide();
    });
    modalCancelButton.addEventListener("click", () => {
        modalInstance.hide();
    })
    modalCloseButton.addEventListener("click", () => {
        modalInstance.hide();
    })
}


// This function handles the confirmation of a form's deletion and passes it to the server to be deleted.
async function deleteForm(form) {
    const formTitle = form.formTitle;
    const formCode = form.formCode;
    // Displays a confirmation message pop-up to the user if they want to delete the form.
    showModal(`Are you sure you want to delete this form: " ${formTitle}"?`, async () => {
        try {
            const response = await fetch(`http://localhost:3000/delete_form?formCode=${formCode}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json"
                }
            });
            if (response.ok) {
                showModal(`Form "${formTitle}" deleted successfully.`, null, "success"); // Displays a success message pop-up.
                fetchActiveForms();
            } else {
                const errorMessage = await response.json();
                showModal("Error deleting form: " + errorMessage.message, null, "error"); // Displays an error message pop-up.
            }
        } catch (error) {
            console.error("Error deleting form: ", error);
            showModal("There was an error deleting the form.", null, "error"); // Displays an error message pop-up.
        }
    }, "confirm"); 
}

// This function is responsible for deleting multiple forms at once.
async function deleteMultipleForms(formCodesToDelete, formTitlesToDelete) {
    let successfulDeletionsCount = 0; // Counts how much forms successfully deleted.
    const successfulDeletions = []; // Collects titles of successfully deleted forms.
    const failedDeletions = []; // Collects titles of forms that failed to delete.

    // Passes each form one by one to the server for deletion.
    for (let i = 0; i < formCodesToDelete.length; i++) {
        const formCode = formCodesToDelete[i];
        const formTitle = formTitlesToDelete[i]; // Gets the corresponding form title to the form code.

        try {
            const response = await fetch(`http://localhost:3000/delete_form?formCode=${formCode}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json"
                }
            });

            if (response.ok) {
                successfulDeletionsCount++; // Increments count on successful deletion.
                successfulDeletions.push(formTitle); // Collects the title of the deleted form.
            } else {
                // If deletion fails, stores the title of the form that failed to delete.
                failedDeletions.push(formTitle);
            }
        } catch (error) {
            console.error("Error deleting form: ", error);
            // If there's an error, stores the title of the form that failed to delete.
            failedDeletions.push(formTitle);
        }
    }
    return { successfulDeletionsCount, successfulDeletions, failedDeletions }; 
}

// This function is involved in the deletion of multiple forms at once. It returns the titles of the selected forms to be confirmed by the user.
function getFormTitles(selectedCheckboxes) {
    return selectedCheckboxes.map(checkbox => {
        // Finds the row that contains the checkbox.
        const row = checkbox.closest('tr'); 
        const titleCell = row.cells[1];
        return titleCell.textContent; 
    });
}


// This function opens the edit form modal to edit a form's title and description.
function openEditModal(form) {
    // Opens the edit form modal with the form's current title and description.
    editFormTitleField.value = form.formTitle;
    editFormDescriptionField.value = form.formDesc;
    const modalInstance = new bootstrap.Modal(editModal);
    modalInstance.show();

    saveChangesButton.addEventListener("click", () => {
        saveFormChanges(form.formCode); // Calls the saveFormChanges function to save the new title and/or description.
        modalInstance.hide();
    })
    cancelEditButton.addEventListener("click", () => {
        modalInstance.hide();
    })
    closeEditButton.addEventListener("click", () => {
        modalInstance.hide();
    })
}

// This function is responsible for passing the new title and/or description of a form to the server for updating.
async function saveFormChanges(formCode) {
    const newTitle = editFormTitleField.value;
    const newDescription = editFormDescriptionField.value;
    try {
        const response = await fetch(`http://localhost:3000/edit_form`, {
            method: "PUT", 
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                formCode: formCode,
                formTitle: newTitle, 
                formDesc: newDescription 
            })
        });
        if (response.ok) {
            const result = await response.json(); 
            console.log("Form updated successfully:", result.message);
            showModal("Form updated successfully.", null, "success"); 
        } else {
            showModal("Error updating form, please try again later.", null, "error"); 
        }
    } catch (error) {
        console.error("Error updating form: ", error);
        showModal("There was an error updating the form.", null, "error"); 
    }
    editModal.style.display = "none";
    fetchActiveForms(); // Refreshes the list of active forms.
}


// Checks when the page is loaded to render any success messages when a user is redirected to the page (e.g. after form creation).
document.addEventListener('DOMContentLoaded', () => {
    const successMessage = sessionStorage.getItem("successMessage");
    if (successMessage) {
        showModal(successMessage, null, "success");
        sessionStorage.removeItem("successMessage");
    }
    fetchActiveForms();
    if (userID) {
        createAccountButton.setAttribute("hidden", "true");
        loginButton.setAttribute("hidden","true");
        // Retrieves the user's display.
        fetch(`http://localhost:3000/getDisplayName?userID=${userID}`)
        .then(response => response.json())
        .then(data => {
            if (data.displayName) {
                userName.textContent = data.displayName;

            } else {
                console.error("No display name found for user.");
            }
        })
        .catch(error => {
            console.error("Error fetching display name:", error);
        });
        fetchActiveForms();
    }
});

// Adds functionality to the delete forms button.
deleteMultipleFormsButton.addEventListener("click", () => {
    const selectedForms = Array.from(activeFormsList.querySelectorAll("input[type='checkbox']:checked")); // Returns the selected checkboxes.

    if (selectedForms.length > 0) {
        const formTitlesToDelete = getFormTitles(selectedForms); // Gets titles of forms to delete.
        // Displays confirmation message  with the titles of the selected forms.
        showModal(`Are you sure you want to delete the following forms: ${formTitlesToDelete.join(', ')}?`, async () => {
            const formCodesToDelete = selectedForms.map(checkbox => checkbox.value); // Gets the form codes for deletion.
            const { successfulDeletionsCount, successfulDeletions, failedDeletions } = await deleteMultipleForms(formCodesToDelete, formTitlesToDelete); // Call the new function
            fetchActiveForms(); // Refreshes the list of active forms.

            let message = '';
            // Adds success message if any forms were deleted.
            if (successfulDeletionsCount > 0) {
                message += `${successfulDeletionsCount} form(s) deleted successfully: ${successfulDeletions.join(', ')}.\n`;
            }

            // Adds error message if any deletions failed.
            if (failedDeletions.length > 0) {
                message += `The following forms could not be deleted:\n${failedDeletions.join(', ')}.`;
            }
            // Shows the combined message in the pop-up.
            showModal(message || "No forms were deleted.", null, "info");
        }, "confirm"); 
    } else {
        showModal("Please select at least one form to be deleted", null, "info"); 
    }
});

logoutButton.addEventListener("click", function() {
    sessionStorage.clear(); // Clears  the user's session storage when they log out.
    window.location.href = "./index.html"; // Reloads the home page after logging out.
})
