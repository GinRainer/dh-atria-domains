/** Элементальные домены: id, цвет и светлая ли подложка. Названия и описания лежат в lang/*.json. */
export const DOMAINS = [
    ['fire', '#d9541e'], ['water', '#2466b3'], ['ice', '#8fd3e8', true], ['air', '#a9c4c9', true],
    ['earth', '#7a5a34'], ['life', '#3d8b40'], ['death', '#3b3f46'], ['flesh', '#a4495a'],
    ['blood', '#8b1116'], ['spirit', '#5f7fbf'], ['light', '#e8c547', true], ['darkness', '#24182f'],
    ['space', '#4b3b8f'], ['time', '#8a7440'], ['cosmos', '#1f2a5c']
];

export function registerDomains(moduleId) {
    const registry = CONFIG.DH?.DOMAIN?.domains;
    if (!registry) return console.error(`${moduleId} | не найден список доменов Daggerheart`);
    for (const [id, color, invertText = false] of DOMAINS) {
        registry[id] = {
            id,
            label: `ATRIA.Domain.${id}.label`,
            description: `ATRIA.Domain.${id}.description`,
            src: `modules/${moduleId}/icons/${id}.svg`,
            color,
            invertText
        };
    }
}
