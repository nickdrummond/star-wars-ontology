import {BUSY_IMAGE, pathToType} from "./util.js";

export const tree = (parentSelector, ren) => {

    const ACTIVE_ENTITY = "active-entity";
    const parentElement = document.querySelector(parentSelector);
    if (parentElement === null) {
        throw new Error("No element found for tree: " + parentSelector);
    }

    function renderTree(node, path, query, selectedIRI, parentNode) {
        const type = pathToType(path);
        const ul = document.createElement("ul");
        const li = document.createElement("li");
        if (node?.descendants > 0) {
            li.classList.add("with-children");
            if (node?.children?.length > 0) {
                li.classList.add("expanded");
            } else {
                li.setAttribute("data-children-loc", `data/${path}/${node.iri}/children.json`);
            }
        }
        const span = document.createElement("span");
        span.classList.add("node");
        span.setAttribute("data-type", path);
        li.appendChild(span);

        const treeNode = document.createElement("div");
        treeNode.classList.add("tree-node");

        const a = document.createElement("a");
        if (node.iri === selectedIRI) {
            a.classList.add(ACTIVE_ENTITY);
        }
        a.setAttribute("href", `#/${path}/${node.iri}`);
        a.appendChild(ren.renderEntity(node.iri, type));
        treeNode.appendChild(a);

        if (node?.descendants > 0) {
            const stats = document.createElement("span");
            stats.classList.add("child-count"); // TODO improve name
            stats.textContent = node.descendants;
            const parentStat = parentNode ? parentNode.descendants : 0;
            let percent = parentStat > 0 ? (node.descendants * 100) / parentStat : Math.min(node.descendants, 100);
            let statWidth = 6 + (2 * percent);
            stats.style = `width: ${statWidth}px`;
            treeNode.appendChild(stats);
        }

        li.appendChild(treeNode);

        if (node.children) {
            node.children.forEach(child => {
                li.appendChild(renderTree(child, path, query, selectedIRI, node));
            });
        }
        ul.appendChild(li);
        return ul;
    }


    function scrollToSelection() {
        const active = parentElement.querySelectorAll("." + ACTIVE_ENTITY);
        if (active.length > 0) {
            // let js work out getting into the pane
            active.item(0).scrollIntoView(false);
            // then reposition to the middle
            const p = parentElement.scrollTop;
            if (p > 0) {
                const h = parentElement.clientHeight;
                parentElement.scrollTo(0, p + (0.5 * h));
            }
        }
    }

    function createExpandListeners() {
        parentElement.onclick = (e) => {
            const t = e.target.closest('li.with-children span');
            if (t) {
                toggleExpand(t.parentNode);
            }
        };
    }

    function toggleExpand(li) {
        li.classList.toggle('expanded');
        const children = li.querySelectorAll("ul");
        if (children.length === 0) {
            li.append(getChildren(li));
        }
    }

    function getChildren(li) {
        const type = li.querySelector(".node").getAttribute("data-type");
        const childList = document.createElement('ul');
        childList.innerHTML = `<li>${BUSY_IMAGE}</li>`;

        fetch(li.getAttribute("data-children-loc"))
            .then(response => {
                response.json().then(data => { // replace the spinner with the children
                    childList.innerHTML = "";
                    data.forEach(child => {
                        childList.appendChild(renderTree(child, type, null, null, null));
                    });
                })
            })
            .catch(err => {
                console.error(err);
                const dummy = document.createElement("ul");
                dummy.innerHTML = "<li>???</li>";
                li.querySelector("ul").replaceWith(dummy);
            });

        return childList;
    }

    function loadEntity(iri, query, path) {
        // check if the entity is already visible.
        const newActive = parentElement.querySelector(`a[href="#/${path}/${iri}"]`);
        if (newActive) {
            const active = parentElement.querySelectorAll("." + ACTIVE_ENTITY);
            active.forEach(a => a.classList.remove(ACTIVE_ENTITY));
            newActive.classList.add(ACTIVE_ENTITY);
            scrollToSelection();
            return;
        }

        // otherwise, load the entity and its tree
        fetch(`data/${path}/${iri}/tree.json`)
            .then(response => {
                if (!response.ok) {
                    throw new Error("(" + response.status + ") " + response.statusText);
                }
                response.json().then(json => {
                    window.document.title = json.title;
                    parentElement.replaceChildren(renderTree(json, path, query, iri, null));
                    scrollToSelection();
                });
            })
            .catch(err => {
                console.error(err);
                parentElement.innerHTML = "<h4>" + err + "</h4>";
            });
    }

    createExpandListeners();

    return {
        loadEntity
    };
};