export const labels = async (lang) => {

    let array = await fetch(`data/labels.${lang}.json`)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error fetching search status: ${response.status}`);
            }
            return response.json().then(json => {
                console.log(`Loaded ${json.length} labels in ${lang}`);
                if (Array.isArray(json)) {
                    return json;
                }
            });
        });

    function lookup(iri) {
        const labelObj = array.find(label => label.iri === iri);
        return labelObj ? labelObj.label : null;
    }

    return {
        lookup,
        array
    };
};