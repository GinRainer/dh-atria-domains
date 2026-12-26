/**
 * Домены Атрии добавляются в Homebrew системы (настройка мира daggerheart.Homebrew).
 * elemental: элементальный домен; aspectOf: домены, аспектом которых он является.
 * id fire, spirit, space, cosmos оставлены прежними, чтобы не сломать уже созданные карты.
 */
const elemental = (icon, color, extra = {}) => ({ icon, color, elemental: true, aspectOf: [], invertText: false, ...extra });
const basic = (icon, color) => ({ icon, color, elemental: false, aspectOf: [], invertText: false });

export const DOMAINS = {
    fire: elemental('flamed-leaf', '#cb5c01'),
    water: elemental('wave-crest', '#30b7d9', { invertText: true }),
    air: elemental('flower-twirl', '#9fbcaf', { invertText: true }),
    earth: elemental('earth-crack', '#623109'),
    cosmos: elemental('star-pupil', '#ff38c0'),
    spirit: elemental('architect-mask', '#ffb3e3', { invertText: true }),
    darkness: elemental('alien-fire', '#302c2e', { aspectOf: ['spirit'] }),
    light: elemental('star-satellites', '#ddcb55', { aspectOf: ['spirit'], invertText: true }),
    life: elemental('bleeding-heart', '#457f1f'),
    space: elemental('star-gate', '#ad4ce1'),
    time: elemental('heavy-timer', '#6a73a0'),
    blood: elemental('droplets', '#a40404', { aspectOf: ['water', 'life'] }),
    flesh: elemental('fleshy-mass', '#760505', { aspectOf: ['life'] }),
    death: elemental('death-note', '#33622d', { aspectOf: ['life', 'darkness'] }),
    ice: elemental('frostfire', '#28d0e6', { aspectOf: ['air', 'water'], invertText: true }),
    tact: basic('caesar', '#9378f2'),
    dusk: basic('hood', '#330c46'),
    dare: basic('dagger-rose', '#861869')
};

const SYSTEM = 'daggerheart';
const SETTING = 'Homebrew';

/** Добавляет в схему homebrew-домена поля elemental и aspectOf, иначе система отбросит их при сохранении. */
export function extendDomainSchema() {
    const element = game.settings.settings.get(`${SYSTEM}.${SETTING}`)?.type?.schema?.fields?.domains?.element;
    if (!element?.fields) return console.error('Atria | не найдена схема homebrew-доменов');
    const { BooleanField, ArrayField, StringField } = foundry.data.fields;
    element.fields.elemental ??= new BooleanField({ initial: false }, { name: 'elemental', parent: element });
    element.fields.aspectOf ??= new ArrayField(new StringField(), {}, { name: 'aspectOf', parent: element });
}

export const isElemental = id =>
    game.system.settings.homebrew.domains[id]?.elemental ?? DOMAINS[id]?.elemental ?? false;

const nameOf = id => game.i18n.localize(`ATRIA.Domain.${id}.label`);

/** Описание с видимой связью: чей это аспект и какие аспекты есть у домена. */
function describe(id) {
    const parents = DOMAINS[id].aspectOf;
    const children = Object.keys(DOMAINS).filter(key => DOMAINS[key].aspectOf.includes(id));
    const lines = [game.i18n.localize(`ATRIA.Domain.${id}.description`)];
    if (parents.length) lines.push(`${game.i18n.localize('ATRIA.AspectOf')}: ${parents.map(nameOf).join(', ')}.`);
    if (children.length) lines.push(`${game.i18n.localize('ATRIA.Aspects')}: ${children.map(nameOf).join(', ')}.`);
    return lines.join('\n\n');
}

function build(moduleId, id) {
    const { icon, color, invertText, elemental, aspectOf } = DOMAINS[id];
    return {
        id,
        label: nameOf(id),
        description: describe(id),
        src: `modules/${moduleId}/icons/${icon}.svg`,
        color,
        invertText,
        elemental,
        aspectOf
    };
}

/**
 * Дополняет настройки Homebrew доменами модуля. Правки мастера (цвет, описание, иконка) сохраняются,
 * если не передан overwrite. Флаги elemental и aspectOf всегда берутся из модуля.
 */
export function mergeDomains(moduleId, settings, { overwrite = false } = {}) {
    let changed = false;
    for (const id of Object.keys(DOMAINS)) {
        const current = settings.domains[id];
        const fresh = build(moduleId, id);
        // Лёд из версии 0.2.0 заменён на Хлад: обновляем уже сохранённый домен.
        const outdated = current?.src === `modules/${moduleId}/icons/ice.svg`;
        const replace = overwrite || outdated;
        const same =
            current &&
            current.elemental === fresh.elemental &&
            foundry.utils.equals(current.aspectOf, fresh.aspectOf);
        if (same && !replace) continue;
        const data =
            current && !replace
                ? { ...current, elemental: fresh.elemental, aspectOf: fresh.aspectOf }
                : fresh;
        settings.updateSource({ [`domains.${id}`]: data });
        changed = true;
    }
    return changed;
}

/** Записывает домены в настройку мира (только мастер). */
export async function saveDomains(moduleId, options) {
    if (!game.user.isGM) return;
    const settings = game.settings.get(SYSTEM, SETTING);
    const stored = game.settings.storage.get('world').getSetting(`${SYSTEM}.${SETTING}`);
    const value = stored?.value ?? '';
    const raw = typeof value === 'string' ? value : JSON.stringify(value);
    const missing = Object.keys(DOMAINS).some(id => !raw.includes(`"${id}":{`));
    const changed = mergeDomains(moduleId, settings, options);
    if (changed || missing) await game.settings.set(SYSTEM, SETTING, settings.toObject());
}
