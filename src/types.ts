/** A subform app, referenced by the app that carries it. */
export interface CatalogueSubform {
    /** The organisation that owns the app, as Altinn Studio spells it. */
    org: string;
    /** The app's name within that organisation. */
    app: string;
    /** The data type this subform's form data lives under. */
    dataType: string;
}

/** An Altinn Studio app this tooling knows about. */
export interface CatalogueApp {
    /** The organisation that owns the app, as Altinn Studio spells it. */
    org: string;
    /** The app's name within that organisation. */
    app: string;
    /** The data type the app's main form data lives under. */
    dataType: string;
    /** The subform apps this app references. Empty when it has none. */
    subForms: CatalogueSubform[];
}
