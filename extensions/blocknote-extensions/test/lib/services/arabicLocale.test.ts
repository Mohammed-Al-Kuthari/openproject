import { describe, expect, it } from 'vitest';
import i18n from '../../../lib/services/i18n';

describe('Arabic work package translations', () => {
  it('loads the Arabic commands and form messages without falling back to English', () => {
    const translate = i18n.getFixedT('ar');
    for (const key of ['slashMenu.title', 'createWorkPackage.loadFailed', 'workPackageAttribute.dialog.title']) {
      expect(translate(key)).toMatch(/\p{Script=Arabic}/u);
    }
  });

  it('selects the Arabic plural form for the number of days', () => {
    const translate = i18n.getFixedT('ar');
    const rules = new Intl.PluralRules('ar');

    for (const count of [0, 1, 2, 3, 11, 100]) {
      const key = 'workPackageAttribute.days';
      const form = rules.select(count);
      const template = i18n.getResource('ar', 'translation', key + '_' + form) as string;

      expect(template).toMatch(/\p{Script=Arabic}/u);
      expect(translate(key, { count })).toBe(template.replace('{{count}}', String(count)));
    }
  });
});
