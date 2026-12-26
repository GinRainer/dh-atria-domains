import { isElemental } from './domains.mjs';

/** Ключ в списке флагов Daggerheart: flags.daggerheart.maxElementalDomains у персонажа. */
export const LIMIT_FLAG = 'maxElementalDomains';
const LIMIT_SETTING = 'elementalDomainLimit';

const countElemental = domains => [...new Set(domains)].filter(isElemental).length;

export function registerElementalLimit(moduleId) {
    CONFIG.DH.FLAGS.actorFlags[LIMIT_FLAG] = LIMIT_FLAG;

    game.settings.register(moduleId, LIMIT_SETTING, {
        name: 'ATRIA.Limit.name',
        hint: 'ATRIA.Limit.hint',
        scope: 'world',
        config: true,
        type: Number,
        default: 1
    });

    // Флаг персонажа (его можно менять активным эффектом, режим Override) важнее настройки мира.
    const limitOf = actor => {
        const own = actor.getFlag('daggerheart', LIMIT_FLAG);
        const value = Number(own ?? NaN);
        return Number.isFinite(value) ? value : game.settings.get(moduleId, LIMIT_SETTING);
    };

    Hooks.on('preCreateItem', item => {
        const actor = item.parent;
        if (item.type !== 'class' || actor?.type !== 'character') return;
        const current = actor.system.domains;
        const next = countElemental([...current, ...item.system.domains]);
        const limit = limitOf(actor);
        if (next <= limit || next === countElemental(current)) return;
        ui.notifications.warn(game.i18n.format('ATRIA.Limit.reached', { limit }));
        return false;
    });

    const isBlocked = (actor, domain) =>
        isElemental(domain) &&
        !actor.system.domains.includes(domain) &&
        countElemental(actor.system.domains) >= limitOf(actor);

    Hooks.on('renderMulticlassChoiceDialog', (app, element) => {
        for (const button of element.querySelectorAll('[data-action="selectDomain"]')) {
            if (!isBlocked(app.actor, button.dataset.domain)) continue;
            button.disabled = true;
            button.dataset.tooltip = 'ATRIA.Limit.blocked';
        }
    });

    Hooks.on('renderDhCharacterLevelUp', (app, element) => {
        for (const option of element.querySelectorAll('.levelup-domain-selection-container[data-domain]')) {
            if (!isBlocked(app.actor, option.dataset.domain)) continue;
            option.classList.add('disabled');
            delete option.dataset.action;
            option.dataset.tooltip = 'ATRIA.Limit.blocked';
        }
    });
}
