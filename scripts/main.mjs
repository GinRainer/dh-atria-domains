import { registerDomains } from './domains.mjs';
import { registerTranslation, exportTemplate } from './translation.mjs';

const MODULE_ID = 'dh-atria-domains';

registerTranslation(MODULE_ID);

// init системы уже отработал, предметы мира ещё не созданы: домены успевают пройти проверку поля domain.
Hooks.once('init', () => {
    if (game.system.id !== 'daggerheart') return;
    registerDomains(MODULE_ID);
    game.modules.get(MODULE_ID).api = {
        exportTemplate: (collection = `${MODULE_ID}.domain-cards`) => exportTemplate(collection)
    };
});
