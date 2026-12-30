(function () {
    const languages = [
        { code: "en", label: "English", native: "English", flag: "EN" },
        { code: "hi", label: "Hindi", native: "हिन्दी", flag: "HI" },
    ];

    function getRootDomain() {
        const hostname = window.location.hostname;
        const parts = hostname.split(".");
        if (parts.length === 1 || hostname.match(/^[0-9.]+$/)) {
            return hostname;
        }
        return parts.slice(-2).join(".");
    }

    function clearLegacyGoogleCookies() {
        const hostname = window.location.hostname;
        const rootDomain = getRootDomain();
        const expiry = "expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";

        document.cookie = `googtrans=; ${expiry}`;
        document.cookie = `googtrans=; ${expiry} domain=${hostname}`;
        document.cookie = `googtrans=; ${expiry} domain=.${hostname}`;
        document.cookie = `googtrans=; ${expiry} domain=${rootDomain}`;
        document.cookie = `googtrans=; ${expiry} domain=.${rootDomain}`;
    }

    function notifySiteLanguage(code) {
        window.dispatchEvent(new CustomEvent("site-language-change", { detail: code }));
    }

    let currentLang = "en";
    let isOpen = false;
    let outsideBound = false;

    function normalizeLang(raw) {
        return raw === "hi" ? "hi" : "en";
    }

    function initUI() {
        const container = document.getElementById("language-selector-container");
        if (!container) return;

        container.innerHTML = `
            <div class="lang-dropdown-wrapper relative">
                <button id="lang-dropdown-btn" type="button" class="lang-dropdown-btn" aria-label="Select language">
                    <div class="lang-icon-wrap">
                        <i class="fas fa-globe"></i>
                    </div>
                    <span id="current-lang-code" class="notranslate">${currentLang === "hi" ? "हिन्दी" : "EN"}</span>
                    <i class="fas fa-chevron-down chevron-icon"></i>
                </button>
                <div id="lang-dropdown-menu" class="lang-dropdown-menu hidden">
                    <div class="lang-dropdown-header">
                        <span class="notranslate">Language</span>
                    </div>
                    <div class="lang-list">
                        ${languages
                            .map(
                                (lang) => `
                            <button type="button" class="lang-option" data-lang="${lang.code}">
                                <span class="notranslate">
                                    <span class="lang-flag">${lang.flag}</span>
                                    ${lang.native}
                                </span>
                                <i class="fas fa-check check-icon" style="display: none;"></i>
                            </button>
                        `,
                            )
                            .join("")}
                    </div>
                </div>
            </div>
        `;

        const btn = document.getElementById("lang-dropdown-btn");
        const menu = document.getElementById("lang-dropdown-menu");
        const codeSpan = document.getElementById("current-lang-code");
        const options = container.querySelectorAll(".lang-option");

        function updateUI(code) {
            if (codeSpan) {
                codeSpan.textContent = code === "hi" ? "हिन्दी" : "EN";
            }
            options.forEach((opt) => {
                const optCode = opt.getAttribute("data-lang");
                const check = opt.querySelector(".check-icon");
                if (optCode === code) {
                    opt.classList.add("active");
                    if (check) check.style.display = "block";
                } else {
                    opt.classList.remove("active");
                    if (check) check.style.display = "none";
                }
            });
        }

        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            isOpen = !isOpen;
            menu.classList.toggle("hidden", !isOpen);
            btn.classList.toggle("open", isOpen);
        });

        if (!outsideBound) {
            outsideBound = true;
            document.addEventListener("click", (e) => {
                const activeContainer = document.getElementById("language-selector-container");
                const activeMenu = document.getElementById("lang-dropdown-menu");
                const activeBtn = document.getElementById("lang-dropdown-btn");
                if (activeContainer && !activeContainer.contains(e.target)) {
                    isOpen = false;
                    if (activeMenu) activeMenu.classList.add("hidden");
                    if (activeBtn) activeBtn.classList.remove("open");
                }
            });
        }

        options.forEach((opt) => {
            opt.addEventListener("click", () => {
                const code = normalizeLang(opt.getAttribute("data-lang"));
                handleLanguageChange(code);
                updateUI(code);
                isOpen = false;
                menu.classList.add("hidden");
                btn.classList.remove("open");
            });
        });

        updateUI(currentLang);
    }

    function handleLanguageChange(code) {
        currentLang = normalizeLang(code);
        localStorage.setItem("user-language", currentLang);
        clearLegacyGoogleCookies();
        notifySiteLanguage(currentLang);
    }

    window.initGoogleTranslate = function () {
        clearLegacyGoogleCookies();
        currentLang = normalizeLang(localStorage.getItem("user-language"));
        localStorage.setItem("user-language", currentLang);
        initUI();
        notifySiteLanguage(currentLang);
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", window.initGoogleTranslate);
    } else {
        setTimeout(window.initGoogleTranslate, 50);
    }
})();
