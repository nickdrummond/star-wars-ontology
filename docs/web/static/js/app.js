import {theme} from "./theme.js";
import {minimise} from "./minimise.js";
import {router} from "./router.js";

////////////////////////////////////////////////////////////////////////////////////////////

document.addEventListener("DOMContentLoaded", function (event) {

    theme(THEME_DEFAULT, "dark", THEME_ATTRIBUTE, THEME_KEY)
        .attachTo("#darkmode");

    router();

    openFullscreen();

    burgerNavigation();

    const selectorPanes = document.querySelectorAll(".side-nav");
    selectorPanes.forEach(selectorPane => minimise(selectorPane).addMinimise());
});

function openFullscreen() {
    if (document.requestFullscreen) {
        elem.requestFullscreen();
    } else if (document.webkitRequestFullscreen) { /* Safari */
        elem.webkitRequestFullscreen();
    } else if (document.msRequestFullscreen) { /* IE11 */
        elem.msRequestFullscreen();
    }
}

function burgerNavigation() {
    const key = "navHidden";
    const hiddenKey = "hidden";
    const menu = document.getElementById("menu");
    const navHidden = localStorage.getItem(key) || false;
    if (navHidden) {
        menu.classList.add(hiddenKey);
    }
    // Add the transition after loaded to avoid animation on initial display
    setTimeout(() => {
        menu.style.transition = "height 0.3s ease-in-out";
    }, 500);

    const burger = document.getElementById("burger");
    burger.onclick = () => {
        const hiddenState = menu.classList.toggle(hiddenKey);
        if (!hiddenState) {
            localStorage.removeItem(key);
        }
        else {
            localStorage.setItem(key, hiddenState);
        }
    }
}