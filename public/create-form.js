const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const charLimitDropdown = document.querySelector("#char-limit");
const customCharLimit = document.querySelector("#custom-char-limit");
const charLimitInput = document.querySelector("#custom-limit");
const bgColorDropdown = document.querySelector("#bg-color-options");
const bgColorPickerContainer = document.querySelector("#bg-color-picker-container");
const bgColorPicker = document.querySelector("#bg-color-picker");
const fontColorDropdown = document.querySelector("#font-color-options");
const fontColorPickerContainer = document.querySelector("#font-color-picker-container");
const fontColorPicker = document.querySelector("#font-color-picker");
const borderColorDropdown = document.querySelector("#border-color-options");
const borderColorPickerContainer = document.querySelector("#border-color-picker-container");
const borderColorPicker = document.querySelector("#border-color-picker");
const fontStyleDropdown = document.querySelector("#font-style-options");
const borderStyleDropdown = document.querySelector("#border-style-options");
const customisationSettings = document.querySelector("#customisation-settings");
const defaultOption = document.querySelector("#default");
const customOption = document.querySelector("#custom");
const previewButton = document.querySelector("#preview-form-button");
const modal = document.querySelector("#modal");
const closeModalButton = document.querySelector("#preview-modal-close");
const createFormButton = document.querySelector("#create-form-button");
const previewFormTitle = document.querySelector("#preview-form-title");
const previewFormDesc = document.querySelector("#preview-form-desc");
const formTitleField = document.querySelector("#form-title");
const formDescField = document.querySelector("#form-desc");
const previewContainer = document.querySelector("#preview-form-container");
const emailError = document.querySelector("#email-validation-error");
const emailVerificationError = document.querySelector("#email-verification-error");
const emailVerificationSuccess = document.querySelector("#email-verification-success");
const formTitleError = document.querySelector("#form-title-error");
const formDescError = document.querySelector("#form-desc-error");
const verifyButton = document.querySelector("#verify-email");
const recipientEmailField = document.querySelector("#recipient-email");
const verificationCodeContainer = document.querySelector("#verification-code-container");
const submitCodeButton = document.querySelector("#submit-verification-code");
const verificationError = document.querySelector("#verification-error");
const verificationCodeField = document.querySelector("#verification-code");
const formCreationError = document.querySelector("#internal-error");
const accountMenu = document.querySelector("#account-menu");
const userName = document.querySelector("#user-name");
const logoutButton = document.querySelector("#logout");
const loginButton = document.querySelector("#login");
const createAccountButton = document.querySelector("#create-account");
const userID = sessionStorage.getItem("userID");

let formTitlePresent = false;
let formDescPresent = false;
let isValidEmail = false;
let emailVerified = false;
let originalEmail = "";
let sixDigits = false;


// This function is used to ensure the user has selected all options for customisation before the form is sent to be processed and stored.
function validateCustomSettings() {
    if (customOption.checked) {
        if (bgColorDropdown.value === "") {
            return false;
        }
        if (fontColorDropdown.value === "") {
            return false;
        }
        if (borderColorDropdown.value === "") {
            return false;
        }
        if (fontStyleDropdown.value === "") { 
            return false;
        }
        if (borderStyleDropdown.value === "") {
            return false;
        }
        // If all checks have passed, returns true to indicate the user has selected options for customisation.
        return true; 
    } else {
        return true; // Returns true if the user has selected the default customisation option.
    }
}

// This function is used to display the colour picker to the user if they select the 'custom colour' option for any of the settings.
function toggleColorPicker(dropdown, colorPickerContainer, colorPicker) {
    if (dropdown.value === "custom"){
        colorPickerContainer.style.display = "block";
        colorPicker.setAttribute("required", "true");
    }
    else {
        colorPickerContainer.style.display = "none";
        colorPicker.removeAttribute("required");
    }
}

// This function is used to display the customisation settings to the user if they select the 'custom' option for their form.
function toggleCustomisationSettings() {
    if (customOption.checked) {
        customisationSettings.style.display = "block";
        toggleSubmitButton(); 
    }
    else {
        customisationSettings.style.display = "none";
        toggleSubmitButton();
    }
}

// This function is used to display the input box to the allow the user to specify a character limit if the 'custom character limit' option is selected.
function toggleCustomCharLimit() {
    if (charLimitDropdown.value === "custom") {
        customCharLimit.style.display = "block";
        customCharLimit.setAttribute("required", "true");
    } else {
        customCharLimit.style.display = "none";
        customCharLimit.removeAttribute("required");
    }
}

// This function is used to check whether the user has entered a title for the form before it is sent to be processed.
function formTitleValidation() {
    if (formTitleField.value === "") {
        formTitlePresent = false; // Returns false to the condition if a title is not entered.
        formTitleError.textContent = "Please enter a title for your form.";
    } else {
        formTitlePresent = true; // Returns true to the conditon if a title has been entered.
        formTitleError.textContent = "";
    }
    toggleSubmitButton(); 
}

// This function is used to check whether the user has entered a description for their form before it is sent to be processed.
function formDescriptionValidation() {
    if (formDescField.value === "") {
        formDescPresent = false; // Returns false to the condition if a description is not entered.
        formDescError.textContent =  "Please enter a description for your form.";

    } else {
        formDescPresent = true; // Returns true to the condition if a description has been entered.
        formDescError.textContent = "";
    }
    toggleSubmitButton();
}

// This function is used to validate the email input and display error messages accordingly.
function emailValidation(){
      if (emailRegex.test(recipientEmailField.value) === false) {
        isValidEmail = false;
        emailError.textContent = "Please enter a valid email address";
        verifyButton.setAttribute("disabled", "true");
      } else {
        isValidEmail = true;
        emailError.textContent = "";
        verifyButton.removeAttribute("disabled");
      }
      toggleSubmitButton();
}

// This function checks valid inputs have been entered and recipient email verified before allowing the user to submit the form to be processed.
function toggleSubmitButton(){
    if (formTitlePresent && formDescPresent && validateCustomSettings() && isValidEmail &&  emailVerified) {
      createFormButton.removeAttribute("disabled"); // Enables the create form button to be clicked.
    } else {
      createFormButton.setAttribute("disabled", "true"); // Keeps the create form button disabled.
    }
}

// This function is used to make a request to the server to send a verification code to the recipient email.
function sendVerificationCode(email) {
    console.log("Working");
    fetch("http://localhost:3000/send-verification-code", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ 
            email: email,
            verificationType: "recipient",
            process: "recipient-verification"
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            verificationCodeContainer.style.display = "block"; // Displays the input box to enter the verification code.
            emailError.textContent = "";
            toggleSubmitButton();
        } else {
            emailError.textContent = data.message; // Renders error message from the server to the user.
            verificationCodeContainer.style.display = "none";
            emailVerified = false;
        }
    })
    .catch(error => {
        console.error(error);
        emailError.textContent = "There was an error processing your request, please try again later.";
    });
}

// This function is used to validate the user's input before it can be submit to the server to be checked.
function codeValidation() {
    verificationCodeField.value = verificationCodeField.value.replace(/\D/g, ''); // Prevents non-numerical input.
    // Ensures the user has entered a 6 digit code.
    if ((verificationCodeField.value).length < 6) {
        sixDigits = false; // Sets condition to false if the code is less than 6 digits.
        toggleSubmitCodeButton();
    } else if ((verificationCodeField.value).length === 6) {
        sixDigits = true;   // Sets condition to true if the code is 6 digits.
        toggleSubmitCodeButton();
    } else {
        sixDigits = false;
        toggleSubmitCodeButton();
    }
}

// This function is used to enable the user to submit the code to be checked once a 6 digit input has been entered.
function toggleSubmitCodeButton() {
    if (sixDigits) {
        submitCodeButton.removeAttribute("disabled"); // Enables the button to be clicked.
    } else {
        submitCodeButton.setAttribute("disabled", "true"); // Keeps the button disabled.
    }
}

// This function is used to make a request to the server to verify the verification code for the corresponding email.
function verifyCode(email, code) {
    fetch("http://localhost:3000/verify_recipient_otp", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, code })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            originalEmail = email; // Keeps track of the verified email in case the user changes the email.
            emailVerified = true; 
            emailVerificationSuccess.textContent = data.message; // Renders error message from the server to the user.
            verificationCodeContainer.style.display  = "none";
            toggleSubmitButton();
        } else {
            verificationError.textContent = data.message; // Renders error message from the server to the user.
        }
    })
    .catch(error => {
        console.error("Error:", error);
        verificationError.textContent = "There was an error processing your request, please try again later.";
    });
}

// This function makes a request to the server to store the form.
async function sendFormData() {
    const userID = sessionStorage.getItem("userID");
    const formDetails = { // Retrieving the user's selected form customisation options.
        userID: userID,
        formTitle: formTitleField.value,
        formDesc: formDescField.value,
        charLimit: charLimitDropdown.value === "custom" ?  charLimitInput.value : charLimitDropdown.value,
        option: customOption.checked ? "custom" : "default",
        bgColor: bgColorDropdown.value === "custom" ? bgColorPicker.value : bgColorDropdown.value,
        fontStyle:  fontStyleDropdown.value,
        fontColor: fontColorDropdown.value === "custom" ? fontColorPicker.value : fontColorDropdown.value,
        borderStyle: borderStyleDropdown.value,
        borderColor:  borderColorDropdown.value === "custom" ? borderColorPicker.value : borderColorDropdown.value,
        recipientEmail:  recipientEmailField.value,
    };
    try {
        const response = await fetch("http://localhost:3000/process_form", {
            method: "POST",
            headers: {
                "Content-Type": "application/json", 
            },
            body: JSON.stringify(formDetails), 
        });

        const result = await response.json();
        if (result.success) { // Creates a success message and stores in session storage to be displayed once the user has been redirected.
            sessionStorage.setItem("successMessage", `Form titled: "${result.formTitle}" has been created successfully.
                This is the form's code which can be used by respondents on the home page to access the form: '${result.formCode}'`);
            window.location.href = "./form-management.html"; // Redirects the user back to the form management page.
        } else {
            console.error("Error:", result.message);
            formCreationError.textContent = "There was an error, please try again later."
        }
    } catch (error) {
        console.error("Error sending form details:", error);
        formCreationError.textContent = "There was an error, please try again later."

    }
}

// EVENT LISTENERS

// Event listener for the verification code field to validate the input.
verificationCodeField.addEventListener("input", codeValidation);

// Event listener for verify button to send verification code to the email input when the user clicks.
verifyButton.addEventListener("click", () => {
    const email = recipientEmailField.value;
    sendVerificationCode(email);
});  

// Event listener for custom setting dropdowns to toggle the colour picker when the user wants to choose a custom colour and monitors whether a selection has been made.
bgColorDropdown.addEventListener('change', () => {
    toggleColorPicker(bgColorDropdown, bgColorPickerContainer, bgColorPicker);
    toggleSubmitButton();
    
});
fontColorDropdown.addEventListener('change', () => {
    toggleColorPicker(fontColorDropdown, fontColorPickerContainer, fontColorPicker);
    toggleSubmitButton();
});
borderColorDropdown.addEventListener('change', () => {
    toggleColorPicker(borderColorDropdown, borderColorPickerContainer, borderColorPicker);
    toggleSubmitButton();
});
// Event listeners to monitor if the user has selected a font style, border style
fontStyleDropdown.addEventListener('change', toggleSubmitButton);
borderStyleDropdown.addEventListener('change', toggleSubmitButton);

// Event listener to toggle the custom char limit input field.
charLimitDropdown.addEventListener('change', () => {
    toggleCustomCharLimit();
});
// Event listeners on option selectors to display the customisation settings accordingly.
defaultOption.addEventListener('change', toggleCustomisationSettings);
customOption.addEventListener('change', toggleCustomisationSettings);

// Event listeners on the form title, description and email fields to validate the input.
formTitleField.addEventListener('input', () => {
    formTitleValidation();
    toggleSubmitButton();
});
formDescField.addEventListener('input', () => {
    formDescriptionValidation();
    toggleSubmitButton();
});
recipientEmailField.addEventListener('input', () => {
    const currentEmail =  recipientEmailField.value;
    emailValidation();
    // Detects whether the user has changed the email address to prompt re-verification.
    if(isValidEmail) {
        if (currentEmail !== originalEmail && originalEmail !== "") {  // If the input is not equal to the formely verified email.
            emailVerificationError.textContent = "Email has changed. Please reverify your email.";
            emailVerified = false; // Email input is marked as unverified.
        }
    }
    if (currentEmail === originalEmail  && originalEmail !== "") { // If the input is identical to the formely verified email.
        emailVerified = true; // Email input is marked as verified.
        emailVerificationSuccess.textContent = "Email is verified";
    }
    toggleSubmitButton();
});

// Event listener on the 'preview form' button to display the form preview.
previewButton.addEventListener('click', () => {
    previewFormTitle.textContent = formTitleField.value;
    previewFormDesc.innerHTML = formDescField.value.replace(/\n/g, '<br>'); // Replaces new line characters with <br> to preserve line breaks in the preview.
    const modalInstance = new bootstrap.Modal(modal); // Create a new modal instance
    modalInstance.show(); // Show the modal
    if (customOption.checked) {
        // Retrieves the user's selected custom settings.
        const bgColor = bgColorDropdown.value === "custom" ? bgColorPicker.value : bgColorDropdown.value;
        const fontStyle = fontStyleDropdown.value;
        const fontColor = fontColorDropdown.value === "custom" ? fontColorPicker.value : fontColorDropdown.value;
        const borderStyle = borderStyleDropdown.value;
        const borderColor = borderColorDropdown.value === "custom" ? borderColorPicker.value : borderColorDropdown.value;
        // Applies the custom settings to the preview.
        previewContainer.style.backgroundColor = bgColor;
        previewContainer.style.fontFamily = fontStyle;
        previewContainer.style.color = fontColor;
        previewContainer.style.borderStyle = borderStyle;
        previewContainer.style.borderColor = borderColor;
    } else {
        previewContainer.style = ""; // Applies default styling if custom form style has not been selected.
    }
});

// Event listener for the 'close' button to close the preview.
closeModalButton.addEventListener('click', () => {
    modalInstance.hide();
})
// Closes the preview when outside of it is clicked.
window.onclick =  function(event) {
    if (event.target === modal) {
        modalInstance.hide();
    }
}
// Event listener for the submit code button to verify the input code.
submitCodeButton.addEventListener("click", () => {
    const email =  recipientEmailField.value;
    const code = verificationCodeField.value;
    verifyCode(email, code);
});
// Event listener on the create form button to finalise the form creation.
createFormButton.addEventListener("click", (event) => {
    event.preventDefault();
    sendFormData();
})

document.addEventListener('DOMContentLoaded', () => {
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
        }
});


