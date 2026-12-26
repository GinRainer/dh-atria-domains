import { extendDomainSchema, mergeDomains, saveDomains } from './domains.mjs';
import { registerElementalLimit } from './limit.mjs';
import { registerTranslation, exportTemplate } from './translation.mjs';

const MODULE_ID = 'dh-atria-domains';
const isDaggerheart = () => game.system.id === 'daggerheart';

registerTranslation(MODULE_ID);

// init системы уже отработал: настройка Homebrew зарегистрирована.
Hooks.once('init', () => {
    if (!isDaggerheart()) return;
    extendDomainSchema();
    registerElementalLimit(MODULE_ID);
    game.modules.get(MODULE_ID).api = {
        exportTemplate: (collection = `${MODULE_ID}.domain-cards`) => exportTemplate(collection),
        resetDomains: () => saveDomains(MODULE_ID, { overwrite: true })
    };
});

// Домены нужны в памяти до создания предметов мира, иначе карты не пройдут проверку поля domain.
Hooks.once('i18nInit', () => {
    if (isDaggerheart()) mergeDomains(MODULE_ID, game.system.settings.homebrew);
});

Hooks.once('ready', () => {
    if (isDaggerheart()) saveDomains(MODULE_ID);
});
