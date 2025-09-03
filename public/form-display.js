const formContainer = document.querySelector("#form-container");
const formTitle = document.querySelector("#form-title");
const formDesc = document.querySelector("#form-desc");
const formResponse = document.querySelector("#form-response");
const charCount = document.querySelector("#char-count");
const submitButton = document.querySelector("#form-submit");
const errorMessage = document.querySelector("#error-message");
const modal = document.querySelector("#info-modal");
const modalMessage = document.querySelector("#modal-message");
const modalCancelButton = document.querySelector("#modal-cancel");
const modalConfirmButton = document.querySelector("#modal-confirm");
const modalCloseButton = document.querySelector("#modal-close");
const modalOkButton = document.querySelector("#modal-ok");

// Renders the form being accessed when the page is loaded.
document.addEventListener('DOMContentLoaded', () => {
    const formDetails = JSON.parse(sessionStorage.getItem("Form Details")); // Retrieves the form details from session storage.
    const charLimit = formDetails.charLimit;
    // Enforces character limit on the form description field.
    if (charLimit) {
        formResponse.setAttribute("maxlength", charLimit);
        charCount.textContent = `${charLimit} characters remaining`;
        formResponse.addEventListener("input", () => {
            const remainingChars = charLimit - formResponse.value.length;
            charCount.textContent = `${remainingChars}/${charLimit}`;
            charCount.style.color = remainingChars === 0 ? "red" : "black";
        });
    } else {
        charCount.textContent = "No character limit";
    }
    // Renders the form with its details and customisation settings applied.
    formTitle.textContent = formDetails.formTitle;
    formDesc.innerHTML = formDetails.formDesc.replace(/\n/g, "<br>"); // Replaces new line characters with line breaks.
    
    formContainer.style.backgroundColor = formDetails.backgroundColor || "#ffffff"; // Default to white if not set
    formContainer.style.borderStyle = formDetails.borderStyle || "solid"; // Default to solid if not set
    formContainer.style.borderColor = formDetails.fontColor || "#000000"; // Default to black if not set
    formContainer.style.borderWidth = "5px"; 

    const fontColor = formDetails.fontColor || "#000000"; // Default to black if not set
    const fontFamily = formDetails.fontStyle || "Arial"; // Default to Arial if not set
    formContainer.style.color = fontColor; 
    formContainer.style.fontFamily = fontFamily; 
    formResponse.style.color = "#000000"; // Default to black if not set
    formResponse.style.fontFamily = "Arial"; // Default to Arial if not set
});

// This function is responsible for enabling the submit button once the respondent enters an input.
function toggleSubmitButton() {
    if (formResponse.value === "") {
        submitButton.disabled = true; // Disables the submit button.
        errorMessage.textContent = "Please respond to the form before submission.";
    }
    else {
        submitButton.disabled = false; // Enables the submit button.
        errorMessage.textContent = "";
    }
};

// This function is responsible for displaying any information or confirmation pop-ups to the user.
function showModal(message, onConfirm, type) {
    modalMessage.textContent  = message;  // Sets the message to be displayed in the pop-up.
    const modalInstance = new bootstrap.Modal(modal);
    modalInstance.show();
    // Resetting any hidden button visibility.
    modalConfirmButton.removeAttribute("hidden");
    modalCancelButton.removeAttribute("hidden");
    modalOkButton.removeAttribute("hidden");
    // Hides the confirm and cancel button if it is a success/error message.
    if (type === "success" || type === "error") {
        modalConfirmButton.setAttribute("hidden", "true"); 
        modalCancelButton.setAttribute("hidden", "true");
        if (type === "success") {
            modalOkButton.addEventListener("click", () => {
                window.location.href = "./index.html"; // Redirects to the home page when 'Ok' button is clicked.
            })
            modalCloseButton.addEventListener("click", () => {
                window.location.href = "./index.html"; // Redirects to the home page when close button is clicked.
            });
            return
        }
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
    modalOkButton.addEventListener("click", () => {
        modalInstance.hide();
    })
}

// This function is responsible for sending the respondent's response to the server to be forwarded.
async function sendResponse() {
    const formDetails = JSON.parse(sessionStorage.getItem("Form Details")); // Retrieves the form details from session storage.
    const formTitle = formDetails.formTitle;
    const responsePayload = { // Constructs the payload to be sent to the server including details necessary for submission.
        formTitle: formDetails.formTitle,
        formCode: formDetails.formCode,
        recipientEmail: formDetails.recipientEmail,
        userResponse: formResponse.value
    };
    // Sends the response to the server.
    try {
        const response = await fetch("http://localhost:3000/send_response", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(responsePayload),
        });
        const result = await response.json();
        if (result.success) { // If the response was sent successfully, displays a success message and redirects to the home page.
            showModal(`Your response to '${formTitle}' has been successfully submitted! 
                Press 'Ok' or exit out of this pop-up to return to the home page.`, null, "success");
            sessionStorage.removeItem("Form Details"); // Clears the form details from the session storage.
        } else {
            showModal(`There was an error submitting your response. To '${formTitle}' Please try again.`, null, "error"); // Displays an error message.
        }
    } catch (error) {
        console.error("Error sending response:", error);
        showModal(`There was an error submitting your response. To '${formTitle}' Please try again.`, null, "error"); // Displays an error message.
    }
}
// Adds an event listener to the form response field to toggle the submit button.
formResponse.addEventListener("input", toggleSubmitButton);
submitButton.addEventListener("click", sendResponse);
