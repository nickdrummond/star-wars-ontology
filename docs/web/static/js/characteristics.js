import {getPaging, renderPaging} from "./paging.js";

export const characteristics = (parentSelector, ren) => {

    const DEFAULT_PAGE_SIZE = 20;
    const HIDDEN_CLASS = "hidden";
    const HIDDEN_CHARACTERISTIC_KEY = "hidden characteristics";
    const hidden = getHidden();

    const capitalized = str => str.charAt(0).toUpperCase() + str.slice(1);

    function renderRow(characteristic, item) {
        const row = characteristic
            .querySelector("#entity-characteristic-row-template")
            .content.cloneNode(true);
        const owlObject = row.querySelector("[data-owl-object]");
        const parentElement = owlObject.parentElement;
        if (item.html) {
            parentElement.innerHTML = item.html;
        } else if (item.axiom){
            parentElement.replaceChild(ren.renderOWL(item.axiom), owlObject);
        } else {
            parentElement.replaceChild(ren.renderOWL(item), owlObject);
        }

        const sourceElement = row.querySelector("[data-source-ontology]");
        const sourceOnt = item.sourceOntology;
        if (sourceOnt) {
            sourceElement.setAttribute("data", sourceOnt);
            const sourceOntElement = sourceElement.querySelector(".ontology-uri");
            sourceOntElement.setAttribute("href", `#/ontologies/${sourceOnt}`);
            sourceOntElement.setAttribute("title", sourceOnt);
            sourceOntElement.textContent = sourceOnt;
        }
        else {
            sourceElement.parentElement.removeChild(sourceElement);
        }
        return row;
    }

    function renderCharacteristic(key, characteristicData, paging) {
        const characteristic = document
            .querySelector("#entity-characteristic-template")
            .content.cloneNode(true)
            .querySelector("[data-characteristic-key]");

        if (hidden.includes(`characteristic ${key}`)) {
            characteristic.classList.add(HIDDEN_CLASS);
        }

        characteristic.classList.add(key);
        characteristic.querySelector("[data-characteristic-title]").textContent = capitalized(key);

        const startIndex = paging ? paging.startIndex : 1; // paging is 1-based, but we want 0-based for the array slice
        const pageSize = paging ? paging.pageSize : DEFAULT_PAGE_SIZE;
        const pagedData = characteristicData.slice(startIndex - 1, startIndex - 1 + pageSize);
        characteristic.querySelector("[data-characteristic-count]")
            .appendChild(renderPaging(key, characteristicData.length, startIndex, pageSize,
                (newPaging) => {
                    const updated = renderCharacteristic(key, characteristicData, newPaging);
                    const existing = document.querySelector(`.characteristic.${key}`);
                    existing.replaceWith(updated);
                }));

        createSlideToggles(characteristic);

        const rows = []
        for (const item of pagedData) {
            const row = renderRow(characteristic, item);
            rows.push(row);
        }
        let container = characteristic.querySelector(".hide-target");
        container.replaceChildren(...rows);
        return characteristic;
    }

    function renderCharacteristics(parentElement, data, query) {
        const paging = getPaging(query);

        const characteristics = [];
        for (const key in data.characteristics) {
            const characteristic = renderCharacteristic(key, data.characteristics[key], paging.get(key));
            characteristics.push(characteristic)
        }
        return characteristics;
    }

    function createSlideToggles(characteristic) {
        let trigger = characteristic.querySelector(".hide-trigger");
        trigger.onclick = (e) => {
            // Add animation back in when element is interacted with
            const ul = characteristic.querySelector("ul, .table-wrapper");
            if (ul) {
                ul.style.transition = "all 0.3s ease-in-out"; // add the animation after initial hide
            }
            toggle(characteristic);
        };
    }

    function toggle(characteristic) {
        const classList = characteristic.classList;
        classList.toggle(HIDDEN_CLASS);
        const name = getCharacteristicName(characteristic);
        setCharacteristic(name, !classList.contains(HIDDEN_CLASS));
    }

    function getCharacteristicName(characteristicElement) {
        return characteristicElement.classList.value.replace(" " + HIDDEN_CLASS, "");
    }

    function setCharacteristic(characteristic, visible) {
        const arr = getHidden();
        const isAlreadyHidden = arr.includes(characteristic);
        if (visible && isAlreadyHidden) {
            arr.splice(arr.indexOf(characteristic), 1);
            sessionStorage.setItem(HIDDEN_CHARACTERISTIC_KEY, JSON.stringify(arr));
        } else if (!visible && !isAlreadyHidden) {
            arr.push(characteristic);
            sessionStorage.setItem(HIDDEN_CHARACTERISTIC_KEY, JSON.stringify(arr));
        }
    }

    function getHidden() {
        const str = sessionStorage.getItem(HIDDEN_CHARACTERISTIC_KEY);
        return str ? JSON.parse(str) : [];
    }

    return {
        renderCharacteristics,
        renderCharacteristic,
    }
}