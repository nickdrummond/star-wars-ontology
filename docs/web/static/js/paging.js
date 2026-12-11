function prevPageParam(key, startIndex, pageSize) {
    return `${key} ${Math.max(1, startIndex - pageSize)} ${pageSize}`;
}

function nextPageParam(key, startIndex, pageSize) {
    return `${key} ${startIndex + pageSize} ${pageSize}`;
}

function setHashParam(name, value) {
    const [route = "", query = ""] = location.hash.slice(1).split("?", 2);
    const params = new URLSearchParams(query);

    params.set(name, value);

    const nextHash = `#${route}?${params.toString()}`;
    history.replaceState(null, "", `${location.pathname}${location.search}${nextHash}`);
}

// Paging is 1 indexed
export function renderPaging(key, total, startIndex, pageSize, pagingUpdated) {
    const e1 = document.createElement("div");
    e1.classList.add("paging");
    if (pageSize >= total) {
        e1.textContent = `(${total})`;
    } else {

        // Previous button
        const prev = document.createElement("button");
        prev.textContent = "<";
        prev.disabled = startIndex <= 1;
        prev.onclick = ((event) => {
            setHashParam("with", prevPageParam(key, startIndex, pageSize));
            pagingUpdated({
                startIndex: Math.max(1, startIndex - pageSize),
                pageSize
            });
        });
        e1.appendChild(prev);

        const pagingString = `(${startIndex} - ${Math.min(startIndex + pageSize - 1, total)} of ${total})`;
        e1.appendChild(document.createTextNode(pagingString));

        // Next button
        const next = document.createElement("button");
        next.textContent = ">";
        next.disabled = startIndex + pageSize - 1 >= total;
        next.onclick = ((event) => {
            setHashParam("with", nextPageParam(key, startIndex, pageSize));
            pagingUpdated({
                startIndex: startIndex + pageSize,
                pageSize
            });
        });
        e1.appendChild(next);
    }
    return e1;
}

// Paging is in the query, in "with" params, per key, URL encoded,
// eg "with=usage%2031%2030" is the usage characteristic, starting at index 31, with page size 30.
// No paging uses the defaults (1, 30).
export function getPaging(query) {
    const paging = new Map();
    if (query) {
        const params = new URLSearchParams(query);
        for (const [key, value] of params.entries()) {
            if (key === "with") {
                const parts = decodeURI(value).split(" ");
                if (parts.length === 3) {
                    const key = parts[0];
                    const startIndex = parseInt(parts[1]);
                    const pageSize = parseInt(parts[2]);
                    paging.set(key, {startIndex, pageSize});
                }
            }
        }
    }
    return paging; // return a map of characteristic -> {startIndex, pageSize}
}