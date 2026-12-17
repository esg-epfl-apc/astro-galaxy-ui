const BASE_URL = 'https://www.astro.unige.ch/mmoda';
const SESAME_BASE_URL = 'https://cds.unistra.fr/cgi-bin/nph-sesame';

export default {

    async resolveObject(object_name, formId) {
        try {
            // -oxp: XML output, positions in decimal degrees
            // SNV : resolution order Simbad > NED > VizieR (matches the old Drupal resolver)
            const url = `${SESAME_BASE_URL}/-oxp/SNV?${encodeURIComponent(object_name)}`;

            const response = await fetch(url); 

            if (!response.ok) {
                throw new Error(`Sesame HTTP ${response.status}`);
            }

            const xmlText = await response.text();
            const xmlDoc = new DOMParser().parseFromString(xmlText, "application/xml");

            if (xmlDoc.querySelector("parsererror")) {
                throw new Error("Invalid XML response received from Sesame");
            }

            const resolver = xmlDoc.querySelector("Resolver");
            if (!resolver) {
                throw new Error(`Object "${object_name}" could not be resolved`);
            }

            const getText = (tag) => resolver.querySelector(tag)?.textContent ?? null;

            const oname = getText("oname");
            const jradeg = getText("jradeg");
            const jdedeg = getText("jdedeg");

            return {
                title: (oname || object_name).trim(),
                alternative_names_long_str: null,
                nid: null,
                source_ra: jradeg !== null ? parseFloat(jradeg) : null,
                source_dec: jdedeg !== null ? parseFloat(jdedeg) : null,
                url: null,
                url_preview: null,
            };
        } catch (error) {
            console.error("Error resolving object:", error);
            throw error;
        }
    }
}