import express from "express";
import bodyParser from "body-parser";
import mysql from "mysql2";
import nodemailer from "nodemailer";
import cors from "cors";
import { Resend } from "resend";
import bcrypt from "bcrypt";
import crypto from "crypto";
import { connect } from "http2";
// Setting up express server.
const app = express();
const port = 3000;

// Establishing database connection.
const connection = mysql.createConnection({
    host:"localhost",
    user:"root",
    password:"password123",
    database:"usersforms_db"
});

// Configuring middleware.
app.use(bodyParser.urlencoded({extended: true}));
app.use(express.json());
app.use(cors());

// Connecting to MySQL Database.
connection.connect((err) => {
    if (err) {
        console.error("Error connecting to the database:", err);
        return;
    }
    console.log("Connected to the MySQL database.");
});

app.listen(3000, () => {
    console.log("Server running on port " + port);
})

// Configures transporter that will be used by nodemailer to send emails via Resend's SMTP server.
const transporter = nodemailer.createTransport({
      host: 'smtp.resend.com',
      secure: true,
      port: 465,
      auth: {
        user: 'resend',
        pass: 're_BZfxCtBM_5fkmFj7DXZsVdJwQ9DRvc32d',
      },
});

// Function checks whether email input by user during account creation already associated with an account. 
function checkEmailStatus(email, callback) { 
    const query = "SELECT COUNT(*) AS count FROM users WHERE accountEmail = ?";
    connection.query(query,[email], (error, results) => {
        if (error) {
           console.error("Error checking if email already in use: ", error);
           return callback(error, null);
        }
        // Returns true to 'emailExists' if the email is already associated with an existing account and false if not.
        const count = results[0].count;
        if (count > 0) {
            return callback(null, true);
        }
        else {
            return callback(null, false);
        }
    });
}

// Function to store the OTP for the user in 'otp_verification' table during account creation.
function storeOTP(email, otpCode, verificationType, callback) {
    const insertQuery = `
    INSERT INTO otp_verification (emailToVerify, otp_code, verification_type)
    VALUES(?, ?, ?)
    ON DUPLICATE KEY UPDATE
        otp_code = VALUES(otp_code),
        created_at = NOW(),
        expires_at = NOW() + INTERVAL 15 MINUTE,
        verification_type = VALUES(verification_type);

    `;
    connection.query(insertQuery, [email, otpCode, verificationType], (error, results) => {
        if (error) {
            console.error("Error inserting OTP into otp_verification: ", error);
            return callback(error, null)
        }
        callback(null, results);
    });
}

// Function to store the pending user data in 'pending_users' table while awaiting verification.
function storePendingUser(email, hashedPassword, displayName) {
    const insertQuery = `
    INSERT INTO pending_users (email, password, displayName)
    VALUES (?, ?, ?)
    ON DUPLICATE KEY UPDATE
        password = VALUES(password),
        displayName = VALUES(displayName),
        created_at = NOW(),
        expires_at = NOW() + INTERVAL 15 MINUTE;
    `;
    connection.query(insertQuery, [email, hashedPassword, displayName], (error, results) => {
        if (error) {
            console.error("Error inserting pending user into pending_users: ", error);
            return callback(error, null)
        }
    });
}

// Function checks if the OTP input by user during verification is identical to the OTP stored with the user's email in the 'otp_verification' table.
function checkOTP_Code(email, code, callback) {  
    const codeString = String(code);
    console.log("Checking OTP for email:", email, "with code:", codeString);

    const query = "SELECT COUNT(*) AS COUNT FROM otp_verification WHERE emailToVerify = ? AND otp_code = ?";
    
    console.log("Executing query:", query, "with paramaters:", [email, codeString]);

    connection.query(query, [email, codeString], (error, results) => {
        if (error) {
            console.error("Error checking OTP: ", error);
            return callback(error, null);
        }
        // Returns true to otpValid if the code is correct, and returns false if incorrect.
        const count = results[0].COUNT;
        if (count > 0) {
            console.log("OTP valid");
            return callback(null, true);
        } else {
            console.log("Invalid OTP");
            return callback(null, false);
        }
        
    });

}


  
// Function generates the 6-digit code that the user will need to input in order to verify their account. 
function generateOTPCode() { 
    const digits = "0123456789";
    const length = 6;
    let otp = "";
    for (let i = 0; i < length; i++) {
        otp += digits.charAt(Math.floor(Math.random() * digits.length));
    }
    return otp;
}

// Function used to send email to the user to verify their account. 
async function sendAccountVerificationEmail(to, otpCode) {
    const mailOptions = {
        from: 'verify@maskmyresponse.org', 
        to: to,
        subject: 'Your verification code is: ' + otpCode,
        html: `
        Please enter your 6-digit verification code: <br><h1>${otpCode}</h1><br> 
        On the verification page to successfully create your account. <strong>*THIS CODE EXPIRES IN 15 MINUTES*</strong><br><br>
        If the code expires, please restart the account creation process to receive a new code.
        `,
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log("Email sent:", info.messageId);
    } catch (error) {
        console.error("Error sending email:", error);
        throw error;
    }
}

// Function used to send email containing the verification code to the recipient email. 
async function sendRecipientVerificationEmail(to, otpCode) {
    // Defines content of the email.
    const mailOptions = {
        from: 'recipient.verify@maskmyresponse.org', 
        to: to,
        subject: 'Your verification code is: ' + otpCode,
        html: `
        Please enter your 6-digit verification code: <br><h1>${otpCode}</h1><br> 
        On the create form page to confirm you want to receive form submissions on this email. <strong>*THIS CODE EXPIRES IN 15 MINUTES*</strong><br><br>
        If the code expires, re-enter the email and press verify again.
        `,
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log("Email sent:", info.messageId);
    } catch (error) {
        console.error("Error sending email:", error);
    }
}

// Function used to send email containing the verification code to the recipient email. 
async function sendUserVerificationEmail(to, otpCode) {
    // Defines content of the email.
    const mailOptions = {
        from: 'change-email@maskmyresponse.org', 
        to: to,
        subject: 'Your verification code is: ' + otpCode,
        html: `
        Please enter your 6-digit verification code: <br><h1>${otpCode}</h1><br> 
        On the account management page to confirm your change of email address. <strong>*THIS CODE EXPIRES IN 15 MINUTES*</strong><br><br>
        If the code expires, please request a new verification code to continue with the email change process.
        `,
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log("Email sent:", info.messageId);
    } catch (error) {
        console.error("Error sending email:", error);
    }
}

// Function used to send password reset link to user's specified email.
async function sendPasswordResetToken(to, resetLink, callback) {
    const mailOptions = {
        from: 'password-reset@maskmyresponse.org', 
        to: to,
        subject: "Reset your password",
        html: `
        Please click this link to reset your password: 
        <br><h1>${resetLink}</h1><br>
        <strong>*THIS LINK EXPIRES IN 60 MINUTES*</strong><br><br>
        If the link expires, press the forgot password link and re-enter your email again to be sent a new one.`,
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log("Email sent:", info.messageId);
    } catch (error) {
        console.log("Error sending email:", error);
        return callback(error);
    }
}


// Function used to hash the user's plaintext password before storing in the database.
async function hashPassword(password) {
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
};

// Function used to check the login details the user inputs in the login form.
function validateLogin(email, password, callback) {
    const selectQuery = "SELECT accountPassword FROM users WHERE accountEmail = ?";
    connection.query(selectQuery, [email], async (error, results) => {
        if (error) {
            console.error("Error during login validation: ", error);
            return callback(error, null);
        }
        if (results.length === 0) {
            return callback(null, false); // No user was found with the email input
        }
        // Executes if an account is found with the email input
        const hashedPassword = results[0].accountPassword
        console.log(hashedPassword);
        
        // Compares the hashed password stored with the email in the 'users' table with the user's input.
        bcrypt.compare(password, hashedPassword, (error, result) => {
            if (error) {
                return callback(error, null);
            }
            if (result) {
                console.log("Password correct");
                return callback(null, true);
            } else {
                console.log("Password incorrect");
                return callback(null, false);
            }
            
        });
    });

};

// Function used to store the pending user's details in the 'users' table once they have been verified.
function finaliseUserAccount(email, callback) {
    const selectQuery = "SELECT * FROM pending_users WHERE email = ?";
    connection.query(selectQuery, [email], async (error, results) => {
        if (error) {
            console.error("Error retrieving user details from pending_users:", error);
            return callback(error);
        }
        // Extracts the user's password and displayName from 'pending_users'.
        const password = results[0].password;
        const displayName = results[0].displayName;
        // Loading into 'users'.                
        const insertQuery = "INSERT INTO users (accountEmail, accountPassword, displayName) VALUES (?, ?, ?)";
        connection.query(insertQuery, [email, password, displayName], (error) => {
            if (error) {
                console.error("Error inserting user details into the database:", error);
                return callback(error);
            }

            // Delete from 'pending_users' and 'otp_verification' once account details have been stored in 'users' and no longer needed.
            const deleteQuery = "DELETE FROM pending_users WHERE email = ?";
            const deleteQuery2 = "DELETE FROM otp_verification WHERE emailToVerify = ?";

            connection.query(deleteQuery, [email], (error) => {
                if (error) {
                    console.error("Error deleting verified user from pending_users:", error);
                }

                connection.query(deleteQuery2, [email], (error) => {
                    if (error) {
                        console.error("Error deleting verified user from otp_verification: ", error);
                    }
                    callback(null);
                });
            });
        });
    });
}

// Function used to store the password reset token sent to the user via email along with their email in the 'password_reset_tokens' table.
function storePasswordResetToken(email, token, callback) {
    const insertQuery = `
    INSERT INTO password_reset_tokens (email, token)
    VALUES (?, ?)
    ON DUPLICATE KEY UPDATE
        token = VALUES(token),
        created_at = NOW(),
        expires_at = NOW() + INTERVAL 60 MINUTE;
    `;
    connection.query(insertQuery, [email, token], (error) => {
        if (error) {
            console.error("Error trying to insert email and token into password_reset_tokens: ", error);
            return callback(error);
        }
        callback(null);
    });

}

// Function used to store the user's new password when they reset their password.
function updatePassword(email, hashedPassword, callback) {
    const updateQuery = "UPDATE users SET accountPassword = ? WHERE accountEmail = ?";
    connection.query(updateQuery, [hashedPassword, email], (error) => {
        if (error) {
            console.error("Error updating the user's password: ", error);
            return callback(error);
        }
        console.log("Password changed");
    });    
}

// Function used to obtain the userID of the user once they have logged in to be stored in a session.
function obtainUserID(email, callback) {
    const selectQuery = "SELECT userID FROM users WHERE accountEmail = ?";
    connection.query(selectQuery, [email], (error, results) => {
        if (error) {
            console.error("Error retrieving userID from users: ", error);
            return callback(error, null);
        }
        if (results.length === 0) {
            console.log("UserID not found for email: ", email);
            return callback(null, null);
        }
        const userID = results[0].userID;
        callback(null, userID);
    });
}

// Function removes any expired user records the 'pending_users' table. 
function deleteExpiredPendingUsers() {
    const deleteQuery = "DELETE FROM pending_users WHERE expires_at < NOW()";
    connection.query(deleteQuery, (error, results) => {
        if (error) {
            console.log("Error deleting expired users from pending_users: ", error);
        } else {
            console.log("Expired pending users deleted: ", results.affectedRows);
        }

    });
}

// Function which removes any expired verification code records from the 'otp_verification' table.
function deleteExpiredOTPCodes() {
    const deleteQuery = "DELETE FROM otp_verification WHERE expires_at < NOW()";
    connection.query(deleteQuery, (error, results) => {
        if (error) {
            console.log("Error deleting expired user verification codes: ", error);
        } else {
            console.log("Expired verification codes deleted: ", results.affectedRows);
        }
    });
}

// Function which removes any expired token records from the 'password_reset_tokens' table.
function deleteExpiredTokens() {
    const deleteQuery = "DELETE FROM password_reset_tokens WHERE expires_at < NOW()";
    connection.query(deleteQuery, (error, results) => {
        if (error) {
            console.log("Error deleting expired tokens: ", error);
        } else {
            console.log("Expired pending users deleted: ", results.affectedRows);
        }
    });
}

// Function which calls all the database clean ups every 5 mins.
function cleanUpDatbase() {
    deleteExpiredTokens();
    deleteExpiredPendingUsers();
    deleteExpiredOTPCodes();
}

// This function is used to generate a unique code for the form before it is stored in 'forms'.
async function generateFormCode() {
    const digits = "0123456789";
    const length = 6;
    let formCode = "";
    let count = 1; // Tracks duplicates by counting how many forms have the generated form code.
    // Loops until count = 0, meaning the form code is unique.
    while (count > 0) {
        formCode = ""; 
        for (let i = 0; i < length; i++) {
            formCode += digits.charAt(Math.floor(Math.random() * digits.length));
        }
        count = await new Promise((resolve, reject) => {
            const query = "SELECT COUNT(*) AS count FROM forms WHERE formCode = ?";
            connection.query(query, [formCode], (error, results) => {
                if (error) {
                    console.error("Error checking form code uniqueness:", error);
                    return reject(error); 
                }
                resolve(results[0].count); // Returns the number of forms with the generated form code.
            });
        });
        if (count > 0) {
            console.log("Form code already exists, generating a new one.");
        }
    }
    console.log("Unique form code generated:", formCode);
    return formCode; 
}

// This function takes the form's details and stores it in the 'forms' table to finalise its creation.
function storeForm(formDetails, callback) {
    const insertQuery = `
    INSERT INTO forms (userID, formCode, formTitle, formDesc, charLimit, backgroundColor, fontStyle, fontColor, borderStyle, recipientEmail)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const values = [
        formDetails.userID,
        formDetails.formCode,
        formDetails.formTitle,
        formDetails.formDesc,
        formDetails.charLimit,
        formDetails.bgColor,
        formDetails.fontStyle,
        formDetails.fontColor,
        formDetails.borderStyle,
        formDetails.recipientEmail
    ];
    connection.query(insertQuery, values, (error, results) => {
        if (error) {
            console.error("Error inserting form details into the database: ", error);
            return callback(error);
        }
        console.log("Form details stored successfully:", results);
        callback(null, results);
    });
}

// This function is responsible for forwarding the user's response to the recipient email.
function sendResponse(formTitle, formCode, recipientEmail, userResponse, callback) {
    getResponseCount(formCode, (error, responseCount) => {
        if (error) {
            responseCount = "N/A";
        }
        // Constructs the email.
        const mailOptions = {
            from: 'form-responses@maskmyresponse.org',
            to: recipientEmail,
            subject: `Response to ${formTitle} - ${formCode}`,
            html: `
                <h1 style="color: #333;">${formTitle}</h1>
                <p><strong>Response No:</strong> ${responseCount}</p>
                <p><strong>Response Content:</strong></p>
                <p>${userResponse}</p>
                `,  
        };
        // Sends the email.
        transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                console.error("Error sending email:", error);
                return callback(error);
            }
            console.log("Email sent:", info.messageId);
            callback(null);
        });
    })

}

// Returns the number of responses a form has.
function getResponseCount(formCode, callback) {
    const query = "SELECT responseCount FROM forms WHERE formCode = ?";
    connection.query(query, [formCode], (error, results) => {
        if (error) {
            return callback(error);
        }
        const count = results.length > 0 ? results[0].responseCount + 1 : "N/A";
        callback(null, count);
    });
}

// Replaces the user's current email with their new email.
function updateExistingEmail(userID, newEmail, callback) {
    const query = "UPDATE users SET accountEmail = ? WHERE userID = ?";
    connection.query(query, [newEmail, userID], (error, results) => {
        if (error) {
            console.error("Error updating email:", error);
            return callback(error, null);
        }
        if (results.affectedRows === 0) {
            return callback(null, false);
        }
        return callback(null, true);
    })
}

// Function to handle verification logic.
function handleVerification(verificationType, email, res) {
    const verificationCode = generateOTPCode();
    storeOTP(email, verificationCode, verificationType, (error) => { // Stores verification details in otp_verifications.
        if (error) {
            return res.json({ message: "There was an error, please try again later." });
        }

        if (verificationType === "recipient") {
            sendRecipientVerificationEmail(email, verificationCode) // Sends verification email to the form's recipient email.
                .then(() => {
                    return res.json({ success: true }); 
                })
                .catch((error) => {
                    console.error("Error sending verification email:", error);
                    return res.json({ success: false, message: "There was an error sending the verification code. Please try again later." });
                });
        } else if (verificationType === "user") { 
            sendUserVerificationEmail(email, verificationCode) // Sends verification email to the user's email.
                .then(() => {
                    console.log("The email was sent!!!");
                    return res.json({ success: true });
                })
                .catch((error) => {
                    console.error("Error sending verification email:", error);
                    return res.json({ success: false, message: "There was an error sending the verification code. Please try again later."});
                });
        }
    });
}

// This function increments the response count by 1 once a form receives a submission.
function incrementResponseCount(formCode) {
    const query = "UPDATE forms SET responseCount = responseCount + 1 WHERE formCode = ?";
    connection.query(query, [formCode], (error) => {
        if (error) {
            console.error("Error incrementing response count", error);
        } else {
            console.log("Response count incremented");
        }
    })
}
// ROUTE HANDLERS

// Checks if email is already associated with the database, if not the user can continue with account creation and is sent a verification code.
app.post("/check_email", async (req, res) => {
    
    // Obtain the values input by the user in the account creation form.
    const email = req.body.email;
    const password = req.body.password;
    const displayName = req.body.displayName;
    const verificationType = "user";

    // Calls checkEmailStatus function to check if the email is already in use.
    checkEmailStatus(email, async (error, emailExists) => { 
        if (error) {
            return res.json({ message: "There was an error, please try again later." });
        }
        // Returns error message to the user if the email already exists.
        if (emailExists) {
            console.log("Email taken");
            return res.json({ message: "An account with this email address already exists. Please login instead." });
        }
        
        // If email is available
        console.log("Email available");
        const otpCode = generateOTPCode(); // Call generateOTPCode function to generate a verification code for the user.
        
        // Stores the user's email and code in 'otp_verification' table
        storeOTP(email, otpCode, verificationType, async (error, results) => {
            if (error) {
                return res.json({ message: "There was an error, please try again later." });
            }

            try {
                const hashedPassword = await hashPassword(password);  // Calls hashPassword function to hash the user's plaintext password before storage.
                console.log(hashedPassword);
                
                // Holds the user's details to make an account in 'pending_users' table until the user is verified or code expires.
                storePendingUser(email, hashedPassword, displayName, (error, results) => {
                    if (error) {
                        return res.json({ message: "There was an error, please try again later." });
                    }
                });

                // Call the sendEmail function to send the user an email stating their verification code.
                sendAccountVerificationEmail(email, otpCode); 
                return res.json({ redirect: `../public/await-verification.html?email=${encodeURIComponent(email)}` }); // Redirect to verification page where the user will need to enter the code.
            } catch (hashError) {
                console.error("Error hashing password:", hashError);
                return res.json({ message: "There was an error, please try again later." });
            }
        });
    });
});



// Checks the code input by the user and if correct, finalises account creation by loading the user's details from 'pending_users' table into 'users' table. 
app.post("/verify_otp", async (req, res) => {
    const code = req.body.code;
    const email = req.body.email; // The email the code has been sent to.
    const process = req.body.process; // Used to determine which action to carry out once code has been verified.
    // Calls checkOTP_Code function to check where the code input by the user is correct.
    checkOTP_Code(email, code, async (error, otpValid) => {
        if (error) {
            return res.json({ message: "There was an error, please try again later." });
        }
        if (!otpValid) {
            return res.json({ message: "Invalid or expired code." });
        }
        // This section of the code carries out an action based on the user entering a valid verification code.
        if (process === "newUser") {
            // Transfers the user's details from 'pending_users' to 'users'.
            finaliseUserAccount(email, (error) => {
                if (error) {
                    return res.json({ success: false , message: "There was an error, please try again later." });
                }
                return res.json({ success: true });  
            });     
        }
        if (process == "emailChange") {
            // Updates the user's current email.
            const userID = req.body.userID;
            const newEmail = email;
            checkEmailStatus(newEmail, (error, emailExists) => {
                if (error) {
                    return res.json({ success: false });
                }
                if (emailExists) {
                    return res.json({ message: "An account with this email already exists." });
                }
                updateExistingEmail(userID, newEmail, (error, result) => {
                    if (error) {
                        console.error("Update failed: ", error);
                        return res.json({ success: false })
                    }
                    if (result) {
                        return res.json({ success: true })
                    }
                })
            })
        }
    });
});



// Checks the input login credentials to authenticate the user.
app.post("/login", async (req, res) => {
    const email = req.body.email;
    const password = req.body.password;

    validateLogin(email, password, (error, userAuthenticated) => {
        if (error) {
            return res.json({ message: "There was an error logging in, please try again later." });
        }
        if (!userAuthenticated) {
            return res.json({ message: "Invalid email or password." });
        }
        // Stores userID in cookie if authentication is successful.
        obtainUserID(email, (error, userID) => {
            if (error || !userID) {
                return res.json ({ message: "There was an error logging in, please try again later." });
            }
            console.log("userID: ", userID);
            return res.json({ userID: userID, redirect: `../public/index.html` }); // Redirects to home page.
        });
    });
});

// Receives a GET request from the home page client side to retrieve the user's display name to display a personalised welcome message.
app.get("/getDisplayName", (req, res) => {
    const userID = req.query.userID; // Retrieves userID.
    // This code retrieves the user’s display name using their userID.
    const selectQuery = "SELECT displayName FROM users WHERE userID = ?";
    connection.query(selectQuery, [userID], (error, results) => {
        if (error) {
            console.error("Error retrieving displayName: ", error);
            return res.json({displayName: null});
        }
        if (results.length === 0) {
            console.log("Display name does not exist for user with userID: ", userID)
            return res.json({displayName: null});
        }
        const displayName = results[0].displayName;
        console.log(displayName);
        res.json({displayName: displayName}); // Sends display name back to client-side.
    });
});

// Handles forgot password request by checking if the email exists in the database and sending a password reset link to the user.
app.post("/forgot-password", (req, res) => {
    const email = req.body.email;
    console.log("Received email: ", email);
    checkEmailStatus(email, async (error, emailExists) => {
        if (error) {
            return res.json({ message: "There was an error, please try again later."})
        }
        if (!emailExists) {
            console.log("No account found with this email: ", email);
            return res.json({ success: true }); // Return true to indicate the process is finished.
        }
        console.log("Account found with the email: ", email);
        const token = crypto.randomBytes(32).toString("hex");
        console.log("Generated token: ", token);
        storePasswordResetToken(email, token, (error) => {
            if (error) {
                return res.json({ message: "There was an error, please try again later." });
            }
            const resetLink = `http://127.0.0.1:3000/public/reset-password.html?token=${token}`;
            sendPasswordResetToken(email, resetLink, (error) => {
                if (error) {
                    return res.json({ message: "There was an error, please try again later." });    
                }
            });
            return res.json({ success: true }); // Returns true to the success flag so the client side renders a success message pop-up.
            
        });
    });
});

// Handles the password reset request by validating the provided token in the URL and updating the user's password.
app.post("/reset-password", (req, res) => {
    const token = req.body.token;
    const newPassword = req.body.newPassword;
    // Validating the token.
    const query = "SELECT email FROM password_reset_tokens WHERE token = ? AND expires_at > NOW()"
    connection.query(query, [token], async (error, results) => {
        if (error) {
            console.log("Error: ", error);
            return res.json({ message: "There was an error, please try again later." })
        }
        if (results.length === 0) {
            console.log("Token expired.")
            return res.json({ message: "Invalid or expired token." })
        }
        const email = results[0].email;
        // Hash password before updating their password in 'users'.
        const hashedPassword = await hashPassword(newPassword);
        updatePassword(email, hashedPassword, (error) => {
            if (error) {
                return res.json({ message: "There was an error, please try again later." });
            }
        });
        const deleteQuery = "DELETE FROM password_reset_tokens WHERE email = ?";
        connection.query(deleteQuery, [email], (error) => {
            if (error) {
                console.error("Error deleting token from password_reset_tokens: ", error);
            }
            console.log("Token deleted");
            return res.json ({ redirect: "../public/reset-password-success.html"}); // Redirect to success page.


        });
    });
});

// Handles request from client side to send a verification code to the user.
app.post("/send-verification-code", (req, res) => {
    console.log("recieved");
    const email = req.body.email;
    const verificationType = req.body.verificationType; // Used to determine which type of verification email to send.
    const process = req.body.process;

    // If the request is from an existing user changing their email, the email is checked to see whether it is already taken.
    if (process === "change-email") {
        checkEmailStatus(email, (error, emailExists) => {
            if (error) {
                console.log("Error: ", error);
                return res.json({ success: false });
            }
            if (emailExists) {
                return res.json({ message: "An account with this email already exists." });
            }
            // If the email is available, proceed to handle verification
            handleVerification(verificationType, email, res);
        });
    } else if (process === "recipient-verification") { // If the request is to verify a recipient email skips the email check.
        handleVerification(verificationType, email, res);
    }
});



// Handles request from client side to check whether the code input by the user is valid.
app.post("/verify_recipient_otp", (req, res) => {
    const email = req.body.email;
    const code =  req.body.code;
    checkOTP_Code(email, code, async (error, otpValid) => { // Compares the code input to the stored code.
        if (error) {
            return res.json({ success: false, message: "There was an error, please try again later." });
        }
        if (!otpValid) {
            return res.json({ success: false, message: "Invalid or expired code." });
        }
        return  res.json({ success: true, message: "Email verified."});
    }); 
})

// Handles request from client side to process and store the user's form.
app.post("/process_form", async (req, res) => {
    // Retrieves the form data from the request body.
    const {
        userID,
        formTitle,
        formDesc,
        charLimit,
        option, 
        bgColor,
        fontStyle,
        fontColor,
        borderStyle,
        borderColor,
        recipientEmail
    } = req.body; 
    console.log(charLimit);
    try {
        const formCode = await generateFormCode(); // Generates a unique code for the form.
        // Prepares the data to be stored in the 'forms' table.
        const formDetails = {
            userID,
            formCode,
            formTitle,
            formDesc,
            charLimit: charLimit === "none" ? null : charLimit,
            option,
            // Sets styling fields based on whether option is selected as 'default' or 'custom'.
            ...(option === "default" ? {
                bgColor: null,
                fontStyle: null,
                fontColor: null,
                borderStyle: null,
                borderColor: null
            } : {
                bgColor,
                fontStyle,
                fontColor,
                borderStyle,
                borderColor
            }),
            recipientEmail
        };

        storeForm(formDetails, (error, results) => { // Stores the form in the 'forms' table.
            if (error) {
                return res.json({ success: false, message: "There was an error, please try again." });
            }
            return res.json({ success: true, formTitle, formCode });
        });

    } catch (error) {
        console.error("Error generating form code:", error);
        return res.json({ success: false, message: "There was an error, please try again." });
    }
});

// Retrieves the user's forms from the 'forms' table using their userID.
app.get("/get_active_forms", (req, res) => {
    const userID = req.query.userID; // Gets the user's ID from the query string.
    console.log("User ID for form lookup:  ", userID);
    const query =  "SELECT * FROM forms WHERE userID = ?";
    connection.query(query, [userID], (error, results) => {
        if (error) {
            console.error("Error retrieving users active forms: " + error);
            return res.json({message: "Error retrieving active forms. Please try again later."});
        }
        res.json(results);
    });
});

// Deletes forms from the 'forms' table using the form code.
app.delete("/delete_form", async (req, res) => {
    const formCode = req.query.formCode; //  Gets the form code from the query string.
    const deleteQuery =  "DELETE FROM forms WHERE formCode = ?";
    connection.query(deleteQuery, [formCode], (error, results) => {
        if (error) {
            console.error("Error deleting form: " + error);
            return res.json({ success:false, message: "There was an error deleting the form." });
        }
        if (results.affectedRows === 1) {
            return res.json({ success:true });
        } else {
            return res.json({ success:false });
        }
    })
});

// Check form code input by user on home page and redirect to form.
app.post("/check_form_code", (req, res) => {
    const formCode = req.body.code;
    const query =  "SELECT * FROM forms WHERE formCode = ?";
    console.log("Checking with  form code: ", formCode);
    connection.query(query, [formCode], (error, results) => {
        if (error) {
            console.error("Error checking form code:  " + error);
            return res.json({ success: false, message:  "Error checking form code. Please try again later." });
        }
        if (results.length === 0) { // If no form is found with the code input by the user.
            return res.json({ success: false, message: "Invalid or expired form code. Check for any errors."})
        }
        return res.json({ success: true, formDetails: results[0] });
    })
})

// Updates the formTitle and formDesc columns in 'forms' with the new inputs using the form's code.
app.put("/edit_form", (req, res) => {
    const { formCode, formTitle, formDesc } = req.body;
    const updateQuery = "UPDATE forms SET formTitle = ?, formDesc = ? WHERE formCode = ?";
    connection.query(updateQuery, [formTitle, formDesc, formCode], (error, results) => {
        if (error) {
            console.error("Error updating form: ", error);
            return res.json({success: false});
        }
        if (results.affectedRows === 0) {
            console.error("Form not found");
            return res.json({success: false});
        }
        return res.json({success: true});
    })
})

// This route handles the submission of a respone to a form. It forwards the user's response to the recipient email.
app.post("/send_response", (req, res) => {
    const { formTitle, formCode, recipientEmail, userResponse } = req.body;
    // Calls sendResponse function to forward the response.
    sendResponse(formTitle, formCode, recipientEmail, userResponse, (error) => {
        if (error) {
            return res.json({ success: false });
        }
        incrementResponseCount(formCode);

        return res.json({ success: true });
    })
})

// This route is used to retrieve the user's current email.
app.get("/getUserEmail", (req, res) => {
    const userID = req.query.userID;
    const selectQuery = "SELECT accountEmail FROM users WHERE userID = ?";
    connection.query(selectQuery, [userID], (error, results) => {
        if (error) {
            console.error("Error retrieving displayName: ", error);
            return res.json({userEmail: null});
        }
        if (results.length === 0) {
            console.log("User email does not exist for user with userID: ", userID)
            return res.json({userEmail: null});
        }
        const userEmail = results[0].accountEmail;
        console.log(userEmail);
        res.json({userEmail: userEmail});
    });
}) 

// This route is used to delete the user from the system.
app.delete("/delete_user", (req, res) => {
    const userID = req.body.userID;
    connection.beginTransaction((error) => {
        if (error) {
            console.error("Error starting transaction: ", error);
            return res.json({ success: false });
        }
        // Deleting the forms associated with the user in the 'forms' table.
        const deleteFormsQuery = "DELETE FROM forms WHERE userID = ?";
        connection.query(deleteFormsQuery, [userID], (error) => {
            if (error) {
                console.error("Error deleting forms: ", error);
                return connection.rollback(() => {
                    res.json({ success: false });
                })
            }
            // Deleting the user from the 'users' table.
            const deleteUserQuery = "DELETE FROM users WHERE userID = ?";
            connection.query(deleteUserQuery, [userID], (error, results) => {
                if (error) {
                    console.error("Error deleting user: ", error);
                    return connection.rollback(() => {
                        res.json ({success: false});
                    })
                }
                if (results.affectedRows === 0) {
                    return connection.rollback(() => {
                        res.json({ success: false });
                    })
                }
                // If both deletions are successful, changes are finalised.
                connection.commit((error) => {
                    if (error) {
                        console.error("Error committing transaction: ", error);
                        return connection.rollback(() => {
                            res.json({ success: false });
                        })
                    }
                    return res.json({ success: true});
                })
            })

        })
    })
})

// This route is used to authenticate the user and update their password.
app.put("/change_password", async (req, res) => {
    const userID = req.body.userID;
    const currentPasswordInput = req.body.currentPassword;
    const newPassword = req.body.newPassword;
    const hashedNewPassword = await hashPassword(newPassword); // Hashes user's new password.
    // Checks whether the current password input is correct.
    const selectQuery = "SELECT accountPassword FROM users WHERE userID = ?";
    // Retrieves the user's current password from the database.
    connection.query(selectQuery, [userID], (error, results) => {
        if (error) {
            console.error("Error during validation: ", error);
            return res.json({ success: false, message: "An error occured whilst changing your password, please try again later."})
        }
        if (results.length === 0) {
            return res.json({ success: false, message: "An error occured whilst changing your password, please try again later."}); // No user was found with the email input
        }
        const hashedPassword = results[0].accountPassword;
        
        // Compares the user's current password with the user's input.
        bcrypt.compare(currentPasswordInput, hashedPassword, (error, result) => {
            if (error) {
                return res.json({ success: false, message: "An error occurred whilst changing your password, please try again later."});
            }
            if (result) { // If passwords are identical, proceeds with changing the password.
                const updateQuery = "UPDATE users SET accountPassword = ? WHERE userID = ?";
                connection.query(updateQuery, [hashedNewPassword, userID], (error) => {
                    if (error) {
                        console.error("Error updating password: ", error);
                        return res.json({ success: false, message: "An error occurred whilst changing your password, please try again later."})
                    }
                    return res.json({ success: true, message: "Password updated successfully."})
                })
            } else {
                return res.json({ success: false, message: "Current password is incorrect."})
            }
        });
    });
})

// This route is used to change the user's display name.
app.put("/change_display_name", (req, res) => {
    const userID = req.body.userID;
    const newDisplayName = req.body.displayName;
    const query = "UPDATE users SET displayName = ? WHERE userID = ?";
    connection.query(query, [newDisplayName, userID], (error, results) => {
        if (error) {
            console.error("Error updating display name: ", error);
            return res.json({ success: false });
        }
        if (results.affectedRows === 0) {
            return res.json({ success: false });
        }
        return res.json({ success: true });
    })
})

// Scheduling the pending_users, password_reset_tokens and otp_verifications cleanup jobs to run every 5 minutes.
setInterval(cleanUpDatbase, 300000);

