
const LOGIN_PAGE = "login.html";
const HOME_PAGE = "home.html";
const ACCOUNT_PAGE = "login.html";

const REDIRECT_URL =
    "https://open-testing-web.github.io/Simple-App/login.html";

function showMessage(message, isError = false) {
    const element = document.getElementById("authMessage");

    if (!element) return;

    element.textContent = message;
    element.style.color = isError ? "#d93025" : "inherit";
}

function setLoading(button, loading, normalText) {
    if (!button) return;

    button.disabled = loading;
    button.textContent = loading ? "Please wait..." : normalText;
}

// GET CURRENT USER
async function getCurrentUser() {
    const { data, error } = await supabaseClient.auth.getUser();

    if (error || !data.user) return null;

    return data.user;
}

// GET VERIFIED USER
async function getVerifiedUser() {
    const user = await getCurrentUser();

    if (!user || !user.email_confirmed_at) return null;

    return user;
}

window.getCurrentUser = getCurrentUser;
window.getVerifiedUser = getVerifiedUser;

// CHECK LOGIN STATUS ON EVERY PAGE
async function checkPageAuthentication() {
    const user = await getVerifiedUser();
    const path = window.location.pathname;

    const isLoginPage = path.endsWith("/login.html");
    const isSignupPage = path.endsWith("/sign-up.html");

    if (user && (isLoginPage || isSignupPage)) {
        window.location.replace(HOME_PAGE);
    }

    return user;
}

// LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email =
            document.getElementById("loginEmail").value.trim();

        const password =
            document.getElementById("loginPassword").value;

        const button =
            loginForm.querySelector('button[type="submit"]');

        setLoading(button, true, "Login");

        try {
            const { data, error } =
                await supabaseClient.auth.signInWithPassword({
                    email,
                    password
                });

            if (error) throw error;

            if (!data.user.email_confirmed_at) {
                await supabaseClient.auth.signOut();

                showMessage(
                    "Please verify your email before logging in.",
                    true
                );

                return;
            }

            window.location.replace(HOME_PAGE);

        } catch (error) {
            showMessage(error.message, true);
        } finally {
            setLoading(button, false, "Login");
        }
    });
}

// SIGN UP
const signupForm = document.getElementById("signupForm");

if (signupForm) {
    signupForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email =
            document.getElementById("signupEmail").value.trim();

        const password =
            document.getElementById("signupPassword").value;

        const button =
            signupForm.querySelector('button[type="submit"]');

        setLoading(button, true, "Sign Up");

        try {
            const { error } = await supabaseClient.auth.signUp({
                email,
                password,
                options: {
                    emailRedirectTo: REDIRECT_URL
                }
            });

            if (error) throw error;

            showMessage(
                "Account created! Check your email to verify your account."
            );

            signupForm.reset();

        } catch (error) {
            showMessage(error.message, true);
        } finally {
            setLoading(button, false, "Sign Up");
        }
    });
}

// LOGOUT
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
        setLoading(logoutBtn, true, "Log Out");

        try {
            const { error } =
                await supabaseClient.auth.signOut();

            if (error) throw error;

            window.location.replace(LOGIN_PAGE);

        } catch (error) {
            showMessage(error.message, true);
            setLoading(logoutBtn, false, "Log Out");
        }
    });
}

// PASSWORD VISIBILITY
function togglePassword(inputId, button) {
    const input = document.getElementById(inputId);

    if (!input) return;

    if (input.type === "password") {
        input.type = "text";
        button.textContent = "Hide";
    } else {
        input.type = "password";
        button.textContent = "Show";
    }
}

window.togglePassword = togglePassword;

// FORGOT PASSWORD
const forgotPasswordBtn =
    document.getElementById("forgotPasswordBtn");

if (forgotPasswordBtn) {
    forgotPasswordBtn.addEventListener("click", async () => {
        const email =
            document.getElementById("loginEmail").value.trim();

        if (!email) {
            showMessage("Enter your email address first.", true);
            return;
        }

        setLoading(
            forgotPasswordBtn,
            true,
            "Forgot Password?"
        );

        try {
            const { error } =
                await supabaseClient.auth.resetPasswordForEmail(
                    email,
                    {
                        redirectTo:
                            "https://open-testing-web.github.io/Simple-App/reset-password.html"
                    }
                );

            if (error) throw error;

            showMessage(
                "If an account exists for that email, a password reset email will be sent."
            );

        } catch (error) {
            showMessage(error.message, true);
        } finally {
            setLoading(
                forgotPasswordBtn,
                false,
                "Forgot Password?"
            );
        }
    });
}

// RESET PASSWORD
const resetPasswordForm =
    document.getElementById("resetPasswordForm");

if (resetPasswordForm) {
    resetPasswordForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const password =
            document.getElementById("newPassword").value;

        const button =
            resetPasswordForm.querySelector('button[type="submit"]');

        setLoading(button, true, "Update Password");

        try {
            const { error } =
                await supabaseClient.auth.updateUser({
                    password
                });

            if (error) throw error;

            showMessage("Password updated successfully!");

            resetPasswordForm.reset();

            setTimeout(() => {
                window.location.replace(LOGIN_PAGE);
            }, 1500);

        } catch (error) {
            showMessage(error.message, true);
        } finally {
            setLoading(button, false, "Update Password");
        }
    });
}

// ACCOUNT INFORMATION
async function loadAccountInfo() {
    const emailElement =
        document.getElementById("accountEmail");

    const statusElement =
        document.getElementById("accountStatus");

    const user = await getCurrentUser();

    if (!user) {
        if (emailElement) emailElement.textContent = "Not logged in";
        if (statusElement) statusElement.textContent = "Signed out";
        return;
    }

    if (emailElement) {
        emailElement.textContent = user.email;
    }

    if (statusElement) {
        statusElement.textContent =
            user.email_confirmed_at ? "Verified" : "Unverified";
    }
}

window.loadAccountInfo = loadAccountInfo;

// UPDATE LOGOUT BUTTON VISIBILITY
async function updateLogoutButton() {
    if (!logoutBtn) return;

    const user = await getVerifiedUser();

    logoutBtn.style.display = user ? "inline-block" : "none";
}

// AUTH STATE LISTENER
supabaseClient.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_OUT" && logoutBtn) {
        logoutBtn.style.display = "none";
    }

    if (session?.user && logoutBtn) {
        logoutBtn.style.display =
            session.user.email_confirmed_at
                ? "inline-block"
                : "none";
    }
});

// INITIALIZE
checkPageAuthentication();
updateLogoutButton();
loadAccountInfo();
