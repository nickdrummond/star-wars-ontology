import {characteristics} from "./characteristics.js";

export const entity = (parentElement, ren) => {

    function renderEntity(data, query) {
        const entityHeader = document
            .querySelector("#entity-header-template")
            .content.cloneNode(true);

        let title = data.label;
        if (data.context && data.context.length > 0) {
            title = title + " (" + data.context.map(c => ren.iriToLabel(c)).join(", ") + ")";
        }
        window.document.title = title;

        entityHeader.querySelector("[data-title]").textContent = title;
        entityHeader.querySelector("[data-iri]").textContent = data.iri;

        const char = characteristics(parentElement, ren).renderCharacteristics(parentElement, data, query);

        document.querySelector(parentElement).replaceChildren(entityHeader, ...char);
    }

    function loadEntity(iri, query, type) {
        fetch(`data/${type}/${iri}/summary.json`)
            .then(response => {
                if (!response.ok) {
                    throw new Error("(" + response.status + ") " + response.statusText);
                }
                response.json().then(json => {
                    renderEntity(json, query);
                });
            })
            .catch(err => {
                console.error(err);
                document.querySelector(parentElement).innerHTML = "<h4>" + err + "</h4>";
            });
    }

    return {
        loadEntity,
    }
}