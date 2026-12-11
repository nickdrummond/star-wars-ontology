export const owlRenderer = (labels) => {

    const axiomHandlers = {
        "aAss": renderAnnotationAssertion,
        "cAss": renderClassAssertion,
        "subC": renderSubclass,
        "decl": renderDeclaration,
        "eqC": renderEquivClasses,
        "disC": renderDisjointClasses,
        "oAss": renderObjPropAssertion,
        "dAss": renderDataPropAssertion,
        "oRan": renderObjectRange,
        "oDom": renderObjectDomain
    };

    const classExpressionHandlers = {
        "oSome": renderObjectSomeValuesFrom,
        "oInt": renderObjectIntersectionOf,
        "oUni": renderObjectUnionOf,
        "oValue": renderObjectHasValue
    };

    const entityHandlers = {
        "Class": renderClass,
        "Named individual": renderNamedIndividual,
        "Object property": renderObjectProperty,
        "Data property": renderDataProperty,
        "Annotation property": renderAnnotationProperty
    };

    // Render an arbitrary OWLObject
    function renderOWL(owlObject) {
        if (owlObject.type) {
            if (axiomHandlers.hasOwnProperty(owlObject.type)) {
                return renderAxiom(owlObject);
            }
            if (classExpressionHandlers.hasOwnProperty(owlObject.type)) {
                return renderClassExpression(owlObject);
            }
        }
        if (owlObject.aProp) { // an annotation
            return renderAnnotation(owlObject);
        }
        console.warn("Unknown OWLObject: ", owlObject);
        return txt(JSON.stringify(owlObject));
    }

    function renderAxiom(ax) {
        const type = ax.type;
        const handler = axiomHandlers[type];
        if (handler) {
            return handler(ax);
        } else {
            console.warn("Unknown OWL axiom: ", ax);
            return txt(JSON.stringify(ax));
        }
    }

    function renderClassExpression(cExpr, isOp = false) {
        if (!cExpr.type) {
            return renderClass(cExpr);
        }
        const type = cExpr.type;
        const handler = classExpressionHandlers[type];
        if (handler) {
            return handler(cExpr);
        } else {
            console.warn("Unknown OWL Class expression", cExpr);
            return txt(JSON.stringify(cExpr));
        }
    }

    function renderEntity(entity, type) {
        let handler = entityHandlers.hasOwnProperty(type);
        if (handler) {
            return entityHandlers[type](entity);
        } else {
            console.warn("Unknown entity type: ", type);
            return txt(entity);
        }
    }

    function span() {
        return document.createElement("span");
    }

    function txt(s) {
        return document.createTextNode(s);
    }

    function iriToLabel(entity) {
        return labels?.lookup(entity) || entity;
    }

    function fullIRI(entity) {
        return entity; // TODO short to full IRI
    }

    function literal(lit) {
        const el = span();
        el.classList.add("literal");
        if (lit.literal) {
            if (lit.datatype) {
                el.textContent = `"${lit.literal}"^^${lit.datatype}`;
            } else if (lit.lang) {
                el.textContent = `"${lit.literal}"@${lit.lang}`;
            }
        } else {
            el.textContent = lit;
        }
        return el;
    }

    function entity(entity, type, classList) {
        const entityLink = document.createElement("a");
        entityLink.setAttribute("href", `#/${type}/${entity}`);
        entityLink.classList.add(...classList);
        entityLink.setAttribute("title", fullIRI(entity));
        entityLink.textContent = iriToLabel(entity);
        return entityLink;
    }

    function renderClass(cls) {
        return entity(cls, "classes", ["Class"]);
    }

    function renderNamedIndividual(ind) {
        return entity(ind, "individuals", ["Named", "individual"]);
    }

    function renderObjectProperty(oProp) {
        return entity(oProp, "objectproperties", ["Object", "property"]);
    }

    function renderDataProperty(dProp) {
        return entity(dProp, "dataproperties", ["Data", "property"]);
    }

    function renderAnnotationProperty(aProp) {
        return entity(aProp, "annotationproperties", ["Annotation", "property"]);
    }

    function renderKeyword(keyword, classList = ["keyword"]) {
        const el = span()
        el.classList.add(...classList)
        el.textContent = keyword;
        return el;
    }

    function renderObjectSomeValuesFrom(some) {
        const oProp = some.oProp;
        const filler = some.filler;

        const el = span();
        el.classList.add("owlobject");
        el.setAttribute("data", `${oProp} Type ${some.type} ${filler.type} ${filler.ops ? filler.ops.join(" and ") : filler.value}`);
        el.append(renderObjectProperty(oProp), " ", renderKeyword("some", ["some"]), " ", renderClassExpression(filler));
        return el;
    }

    function renderObjectHasValue(hasValue) {
        const oProp = hasValue.oProp;
        const value = hasValue.value;

        const el = span();
        el.classList.add("owlobject");
        el.append(renderObjectProperty(oProp), " ", renderKeyword("value"), " ", renderNamedIndividual(value));
        return el;
    }

    function renderObjectIntersectionOf(ax) {
        return renderOps(ax, "and");
    }

    function renderObjectUnionOf(ax) {
        return renderOps(ax, "or");
    }

    function renderOps(ax, keyword) {
        const opList = [];
        for (const op of ax.ops) {
            const rendered = renderClassExpression(op, true);
            if (opList.length > 0) {
                opList.push(document.createElement("br"));
                opList.push(txt(" "));
                opList.push(renderKeyword(keyword));
                opList.push(txt(" "));
            }
            opList.push(rendered);
        }
        const el = span();
        el.classList.add(ax.type);
        el.append(txt("("), ...opList, txt(")"));
        return el;
    }

    function renderClassAssertion(cAss) {
        const ind = cAss.ind;
        const cExpr = cAss.cExpr;
        const el = span();
        el.classList.add("owlobject");
        el.append(renderNamedIndividual(ind), ": ", renderClassExpression(cExpr));
        return el;
    }

    function renderSubclass(subC) {
        const sub = subC.sub;
        const sup = subC.super;
        const el = span();
        el.classList.add("owlobject");
        el.append(renderClassExpression(sub), " ", renderKeyword("⊆"), " ", renderClassExpression(sup));
        return el;
    }

    function renderDeclaration(decl) {
        const el = span();
        el.classList.add("owlobject");
        el.append(decl.owlType, ": ", renderEntity(decl.entity, decl.owlType, [])); // TODO class list
        return el;
    }

    function renderDisjointClasses(disj) {
        return renderNAryClasses(disj, "DisjointClasses", ", ");
    }

    function renderEquivClasses(equiv) {
        return renderNAryClasses(equiv, "", " ≡ ");
    }

    function renderNAryClasses(nary, keyword, sep) {
        const opList = [];
        for (const op of nary.clses) {
            const rendered = renderClassExpression(op);
            if (opList.length > 0) {
                opList.push(txt(sep));
            }
            opList.push(rendered);
        }
        const el = span();
        el.classList.add(nary.type);
        if (keyword) {
            el.append(renderKeyword(keyword), txt(" ("), ...opList, txt(")"));
        } else {
            el.append(...opList);
        }
        return el;
    }

    function renderObjPropAssertion(oPropAss) {
        const el = span();
        el.classList.add("owlobject");
        el.append(
            renderNamedIndividual(oPropAss.subj),
            " ",
            renderObjectProperty(oPropAss.oProp),
            " ",
            renderNamedIndividual(oPropAss.obj)
        );
        return el;
    }

    function renderDataPropAssertion(dPropAss) {
        const el = span();
        el.classList.add("owlobject");
        el.append(
            renderNamedIndividual(dPropAss.subj),
            " ",
            renderDataProperty(dPropAss.dProp),
            " ",
            literal(dPropAss.obj)
        );
        return el;
    }

    function renderAnnotation(ann){
        const el = span();
        el.classList.add("owlobject");
        el.append(
            renderAnnotationProperty(ann.aProp),
            " ",
            literal(ann.value)
        );
        return el;
    }

    function renderAnnotationAssertion(aAss) {
        // Just render the annotation property and value, ignoring the subject for now
        return renderAnnotation(aAss);
    }

    function renderObjectRange(range) {
        const el = span();
        el.classList.add("owlobject");
        el.append(
            renderObjectProperty(range.oProp),
            " ",
            renderKeyword("range"),
            " ",
            renderClassExpression(range.range)
        );
        return el;
    }

    function renderObjectDomain(domain) {
        const el = span();
        el.classList.add("owlobject");
        el.append(
            renderObjectProperty(domain.oProp),
            " ",
            renderKeyword("domain"),
            " ",
            renderClassExpression(domain.domain)
        );
        return el;
    }

    return {
        iriToLabel,
        renderOWL,
        renderEntity,
        renderAnnotation,
    }
};