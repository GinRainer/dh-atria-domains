/** Перевод карт через Babele: регистрация папок, конвертеры действий и эффектов, выгрузка заготовки. */

/** Что переводится у карты. Эта же схема попадает в каждый выгруженный файл. */
export const MAPPING = {
    name: 'name',
    description: 'system.description',
    actions: { path: 'system.actions', converter: 'atriaActions' },
    effects: { path: 'effects', converter: 'atriaEffects' }
};

const TEXT_FIELDS = ['name', 'description'];

function patch(target, translation) {
    for (const field of TEXT_FIELDS) if (translation?.[field]) target[field] = translation[field];
}

/** Действия Daggerheart: объект по случайным id. Перевод ищется по id, затем по исходному названию. */
export function atriaActions(actions, translations) {
    if (!actions || !translations) return actions;
    const out = foundry.utils.deepClone(actions);
    for (const [id, action] of Object.entries(out)) patch(action, translations[id] ?? translations[action.name]);
    return out;
}

export function atriaEffects(effects, translations) {
    if (!Array.isArray(effects) || !translations) return effects;
    const out = foundry.utils.deepClone(effects);
    for (const effect of out) patch(effect, translations[effect._id] ?? translations[effect.name]);
    return out;
}

export function registerTranslation(moduleId) {
    let done = false;
    const register = babele => {
        if (done || !babele) return;
        done = true;
        // Для модуля Babele не добавляет язык к пути: он должен быть внутри dir.
        for (const lang of ['ru', 'en']) babele.register({ module: moduleId, lang, dir: `translations/${lang}` });
        babele.registerConverters({ atriaActions, atriaEffects });
    };
    Hooks.once('babele.init', register);
    // Старые версии Babele без хука babele.init.
    Hooks.once('init', () => globalThis.Babele?.get && register(globalThis.Babele.get()));
}

const texts = document => ({ name: document.name, description: document.description ?? '' });
const byId = (list, idKey) => Object.fromEntries(list.map(entry => [entry[idKey], texts(entry)]));

/** Запись перевода из данных карты (toObject). */
export function entryOf(card) {
    const entry = { name: card.name, description: card.system?.description ?? '' };
    const actions = Object.values(card.system?.actions ?? {});
    if (actions.length) entry.actions = byId(actions, '_id');
    if (card.effects?.length) entry.effects = byId(card.effects, '_id');
    return entry;
}

/** Скачивает заготовку перевода для компендиума карт. Файл назван так, как его ждёт Babele. */
export async function exportTemplate(collection) {
    const pack = game.packs.get(collection);
    if (!pack) return ui.notifications.warn(`Компендиум не найден: ${collection}`);
    const cards = (await pack.getDocuments()).filter(item => item.type === 'domainCard');
    const file = {
        label: pack.metadata.label,
        mapping: MAPPING,
        entries: Object.fromEntries(cards.map(card => [card.id, entryOf(card.toObject())]))
    };
    foundry.utils.saveDataToFile(JSON.stringify(file, null, 4), 'text/json', `${collection}.json`);
    return cards.length;
}
