import {search} from "./search.js";
import {tree} from "./tree.js";
import {entity} from "./entity.js";
import {ontology} from "./ontology.js";
import {labels} from "./labels.js";
import {owlRenderer} from "./owl-renderer.js";

export const router = async () => {

    let labelsData = await labels("en");
    const ren = owlRenderer(labelsData);

    search(labelsData);
    const treePane = tree("#entity-tree", ren);
    const entityPane = entity("#content", ren);
    const ontologyPane = ontology("#content", ren);

    function loadHome() {
        console.log("ROUTER LOAD HOME");
    }

    function routeChanged() {
        const route = location.hash.slice(1) || "/";
        const parts = route.split("?");
        const path = parts[0];
        const query = parts[1] || "";
        switch (true) {
            case path.startsWith("/ontologies/"):
                // treePane.loadEntity(path.split("/")[2], query, "ontologies");
                ontologyPane.load(path.split("/")[2], query, "ontologies");
                break;
            case path.startsWith("/classes/"):
                treePane.loadEntity(path.split("/")[2], query, "classes");
                entityPane.loadEntity(path.split("/")[2], query, "classes");
                break;
            case path.startsWith("/individuals/"):
                entityPane.loadEntity(path.split("/")[2], query, "individuals");
                break;
            case path.startsWith("/objectproperties/"):
                treePane.loadEntity(path.split("/")[2], query, "objectproperties");
                entityPane.loadEntity(path.split("/")[2], query, "objectproperties");
                break;
            default:
                loadHome();
                break;
        }
    }

    // initial page load
    routeChanged();

    window.addEventListener("hashchange", () => {
        routeChanged();
    });
};