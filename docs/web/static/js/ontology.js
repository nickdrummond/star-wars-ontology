import {characteristics} from "./characteristics.js";
import {getPaging} from "./paging.js";
import {graph} from "./graph.js";

export const ontology = (parentElement, ren) => {

    function render(data, query) {
        const entityHeader = document
            .querySelector("#entity-header-template")
            .content.cloneNode(true);

        const title = data.label;

        window.document.title = title;

        entityHeader.querySelector("[data-title]").textContent = title;
        entityHeader.querySelector("[data-iri]").textContent = data.iri;

        const paging = getPaging(query);

        const chars = characteristics(parentElement, ren);
        const annotations = chars.renderCharacteristic("annotations", data.annotations, paging.get("annotations"));

        const graphElement = document.createElement("div");
        graphElement.id = "graph";
        document.querySelector(parentElement).replaceChildren(entityHeader, annotations, graphElement);

        const importsGraph = graph("#graph", "data/ontologies/graph.json");
        importsGraph.selectWithFocus(data.iri);
    }

    function load(iri, query, type) {
        fetch(`data/${type}/${iri}.json`)
            .then(response => {
                if (!response.ok) {
                    throw new Error("(" + response.status + ") " + response.statusText);
                }
                response.json().then(json => {
                    render(json, query);
                });
            })
            .catch(err => {
                console.error(err);
                document.querySelector(parentElement).innerHTML = "<h4>" + err + "</h4>";
            });
    }

    return {
        load,
    }
}