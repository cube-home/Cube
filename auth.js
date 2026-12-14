
const LOGIN_PAGE = "login.html";
const SIGNUP_PAGE = "login.html";
const HOME_PAGE = "home.html";

function showMessage(message, isError = false) {
    const messageElement = document.getElementById("authMessage");

    if (!messageElement) return;

    messageElement.textContent = message;
    messageElement.style.color = isError ? "red" : "inherit";
}

// LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;
        const button = loginForm.querySelector('button[type="submit"]');

        button.disabled = true;
        button.textContent = "Logging in...";

        try {
            const { data, error } =
                await supabaseClient.auth.signInWithPassword({
                    email,
                    password
                });

            if (error) throw error;

            if (!data.user.email_confirmed_at) {
                await supabaseClient.auth.signOut();
                showMessage("Please verify your email before logging in.", true);
                return;
            }

            showMessage("Login successful!");

            window.location.href = HOME_PAGE;

        } catch (error) {
            showMessage(error.message, true);
        } finally {
            button.disabled = false;
            button.textContent = "Login";
        }
    });
}

// SIGN UP
const signupForm = document.getElementById("signupForm");

if (signupForm) {
    signupForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = document.getElementById("signupEmail").value.trim();
        const password = document.getElementById("signupPassword").value;
        const button = signupForm.querySelector('button[type="submit"]');

        button.disabled = true;
        button.textContent = "Creating account...";

        try {
            const { error } = await supabaseClient.auth.signUp({
                email,
                password,
                options: {
                    emailRedirectTo:
                        "https://open-testing-web.github.io/Simple-App/login.html"
                }
            });

            if (error) throw error;

            showMessage(
                "Account created! Check your email and verify your account before logging in."
            );

            signupForm.reset();

        } catch (error) {
            showMessage(error.message, true);
        } finally {
            button.disabled = false;
            button.textContent = "Sign Up";
        }
    });
}

// LOGOUT
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            showMessage(error.message, true);
            return;
        }

        window.location.href = LOGIN_PAGE;
    });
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

    if (!user || !user.email_confirmed_at) {
        return null;
    }

    return user;
}

// MAKE FUNCTIONS AVAILABLE TO OTHER FILES
window.getCurrentUser = getCurrentUser;
window.getVerifiedUser = getVerifiedUser;
