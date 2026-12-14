//-- copyright
// OpenProject is an open source project management software.
// Copyright (C) the OpenProject GmbH
//
// This program is free software; you can redistribute it and/or
// modify it under the terms of the GNU General Public License version 3.
//
// OpenProject is a fork of ChiliProject, which is a fork of Redmine. The copyright follows:
// Copyright (C) 2006-2013 Jean-Philippe Lang
// Copyright (C) 2010-2013 the ChiliProject Team
//
// This program is free software; you can redistribute it and/or
// modify it under the terms of the GNU General Public License
// as published by the Free Software Foundation; either version 2
// of the License, or (at your option) any later version.
//
// This program is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with this program. If not, see <https://www.gnu.org/licenses/>.
//
// See COPYRIGHT and LICENSE files for more details.
//++

import moment from 'moment';
import { I18n } from 'i18n-js';
import { getMetaElement } from './globals/global-helpers';

export function initializeLocale(
  loadLocale = (locale:string) => import(`../../../locales/${locale}.json`),
) {
  const meta = getMetaElement('openproject_initializer');
  const getInitializerValue = (key:string, defaultValue = '') => meta?.dataset[key] ?? defaultValue;
  const userLocale = getInitializerValue('locale', 'en');
  const defaultLocale = getInitializerValue('defaultlocale', 'en');
  const instanceLocale = getInitializerValue('instancelocale', 'en');
  const firstDayOfWeek = parseInt(getInitializerValue('firstdayofweek'), 10); // properties of meta.dataset are exposed in lowercase
  const firstWeekOfYear = parseInt(getInitializerValue('firstweekofyear'), 10); // properties of meta.dataset are exposed in lowercase

  const i18n = new I18n();
  i18n.locale = userLocale;
  i18n.defaultLocale = defaultLocale;

  window.I18n = i18n;

  moment.locale(userLocale);

  // Remove Postformatting numbers in dates, this will ensure we are always using
  // Arabic numbers in dates and durations, regardless of the chosen locale.
  // Using moment.locale() ensures locale like "zh-CN" falls back to "zh-cn"
  moment.updateLocale(moment.locale(), { postformat: (string:string) => string });

  // moment's "ar" locale embeds RIGHT-TO-LEFT MARKs in its short date format ('D/\u200FM/\u200FYYYY').
  // In an RTL page they re-order the numeric segments visually (23/11/2026 renders as 23/2026/11).
  // Drop the direction marks; the surrounding dir=rtl context is enough for numeric dates.
  const localeData = moment.localeData();
  const longDateFormatKeys = ['LT', 'LTS', 'L', 'LL', 'LLL', 'LLLL'] as const;
  const longDateFormats = {} as Record<typeof longDateFormatKeys[number], string>;
  let hasBidiMarks = false;
  for (const key of longDateFormatKeys) {
    const value = localeData.longDateFormat(key);
    longDateFormats[key] = value.replace(/[\u200E\u200F]/g, '');
    hasBidiMarks = hasBidiMarks || longDateFormats[key] !== value;
  }
  if (hasBidiMarks) {
    moment.updateLocale(moment.locale(), { longDateFormat: longDateFormats });
  }

  if (!Number.isNaN(firstDayOfWeek) && !Number.isNaN(firstWeekOfYear)) {
    // ensure locale like "zh-CN" falls back to "zh-cn"
    moment.updateLocale(moment.locale(), {
      week: {
        dow: firstDayOfWeek,
        doy: 7 + firstDayOfWeek - firstWeekOfYear,
      },
    });
  }

  // Override the default pluralization function to allow
  // "other" to be used as a fallback for "one" in languages where one is not set
  // (japanese, for example)
  i18n.pluralization.register(
    'default',
    (_i18n:I18n, count:number) => {
      switch (count) {
        case 0:
          return ['zero', 'other'];
        case 1:
          return ['one', 'other'];
        default:
          return ['other'];
      }
    },
  );

  const arabicPlurals = new Intl.PluralRules('ar');
  i18n.pluralization.register('ar', (_i18n:I18n, count:number) => {
    const form = arabicPlurals.select(count);
    return form === 'other' ? ['other'] : [form, 'other'];
  });

  const localeImports = [...new Set([userLocale, instanceLocale])]
    .map(
      (locale) => loadLocale(locale)
        .then((imported:{ default:object }) => {
          i18n.store(imported.default);
        }),
    );
  return Promise.all(localeImports);
}
