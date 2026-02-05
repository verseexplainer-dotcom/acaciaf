(() => {
  const initAuth = async () => {
    if (!window.supabase || !window.fetch) {
      return;
    }

    let config = null;
    try {
      const response = await fetch("/api/config");
      if (response.ok) {
        config = await response.json();
      }
    } catch (err) {
      console.error("[auth] failed to load config", err);
    }

    if (!config?.supabaseUrl || !config?.supabaseAnonKey) {
      return;
    }

    const client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey);

    const loginForm = document.getElementById("login-form");
    if (loginForm) {
      const emailInput = document.getElementById("login-email");
      const passwordInput = document.getElementById("login-password");
      const errorEl = document.getElementById("login-error");
      const submitBtn = document.getElementById("login-submit");

      loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (errorEl) errorEl.classList.add("hidden");
        if (submitBtn) submitBtn.disabled = true;

        const email = emailInput?.value?.trim() || "";
        const password = passwordInput?.value || "";

        const { error } = await client.auth.signInWithPassword({ email, password });

        if (submitBtn) submitBtn.disabled = false;

        if (error) {
          if (errorEl) {
            errorEl.textContent = error.message || "Login failed.";
            errorEl.classList.remove("hidden");
          }
          return;
        }

        window.location.href = "account.html";
      });
    }

    const signupForm = document.getElementById("signup-form");
    if (signupForm) {
      const firstName = document.getElementById("signup-first-name");
      const lastName = document.getElementById("signup-last-name");
      const emailInput = document.getElementById("signup-email");
      const phoneInput = document.getElementById("signup-phone");
      const locationInput = document.getElementById("signup-location");
      const passwordInput = document.getElementById("signup-password");
      const errorEl = document.getElementById("signup-error");
      const successEl = document.getElementById("signup-success");
      const submitBtn = document.getElementById("signup-submit");

      signupForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (errorEl) errorEl.classList.add("hidden");
        if (successEl) successEl.classList.add("hidden");
        if (submitBtn) submitBtn.disabled = true;

        const email = emailInput?.value?.trim() || "";
        const password = passwordInput?.value || "";

        const { error } = await client.auth.signUp({
          email,
          password,
          options: {
            data: {
              first_name: firstName?.value?.trim() || "",
              last_name: lastName?.value?.trim() || "",
              phone: phoneInput?.value?.trim() || "",
              preferred_location: locationInput?.value?.trim() || ""
            }
          }
        });

        if (submitBtn) submitBtn.disabled = false;

        if (error) {
          if (errorEl) {
            errorEl.textContent = error.message || "Sign up failed.";
            errorEl.classList.remove("hidden");
          }
          return;
        }

        if (successEl) {
          successEl.classList.remove("hidden");
        }
      });
    }

    const accountSection = document.getElementById("account-auth");
    if (accountSection) {
      const nameEl = document.getElementById("account-user-name");
      const emailEl = document.getElementById("account-user-email");
      const logoutBtn = document.getElementById("account-logout");

      const { data, error } = await client.auth.getUser();
      const user = data?.user;

      if (error || !user) {
        window.location.href = "login.html";
        return;
      }

      const metadata = user.user_metadata || {};
      const displayName =
        [metadata.first_name, metadata.last_name].filter(Boolean).join(" ") || "DianiConnect Member";

      if (nameEl) nameEl.textContent = displayName;
      if (emailEl) emailEl.textContent = user.email || "";

      if (logoutBtn) {
        logoutBtn.addEventListener("click", async () => {
          await client.auth.signOut();
          window.location.href = "login.html";
        });
      }
    }
  };

  initAuth();
})();
