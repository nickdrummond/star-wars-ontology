import {typeToPath} from "./util.js";

const RESULT_SIZE = 20;
export const search = (labels) => {

    const searchBox = document.querySelector("#search");
    const results = document.querySelector("#search-results");

    searchBox.addEventListener("input", (event) => {
        if (labels.array.length === 0) {
            return;
        }
        const query = event.target.value.toLowerCase();
        results.innerHTML = "";
        if (query.length > 0) {
            const matches = labels.array
                .filter(label => label.label.toLowerCase().includes(query));
            matches.slice(0, RESULT_SIZE).forEach(match => {
                const li = document.createElement("li");
                const a = document.createElement("a");
                a.setAttribute("href", "#/" + typeToPath(match.type) + "/" + match.iri);
                a.textContent = match.label;
                li.appendChild(a);
                results.appendChild(li);
            });
        }
    });

    searchBox.addEventListener("keyup", (event) => {
        if (event.key === "Escape") {
            event.preventDefault();
            results.innerHTML = "";
        }
        if (event.key === "ArrowDown") {
            event.preventDefault();
            const first = results.querySelector("li a");
            if (first) {
                first.focus();
            }
        }
    });

    results.addEventListener("keyup", (event) => {
        if (event.key === "Escape") { // shift focus back to the search box and kill the popup
            event.preventDefault();
            searchBox.focus();
            results.innerHTML = "";
        }
        if (event.key === "ArrowDown") { // iterate the focus
            const next = event.target.closest("li").nextElementSibling;
            if (next) {
                event.preventDefault();
                next.querySelector("a").focus();
            }
        }
        if (event.key === "ArrowUp") { // iterate the focus
            const prev = event.target.closest("li").previousElementSibling;
            if (prev) {
                event.preventDefault();
                prev.querySelector("a").focus();
            }
        }
        if (event.key === "Enter") { // close the popup and let the link be followed
            results.innerHTML = "";
        }
    });
};