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

interface EditorLocale {
  dictionary:Record<string, string>;
  getPluralForm:(count:number) => number;
}

export async function loadEditorLocale(locale:string):Promise<EditorLocale> {
  await import(`../../../../../../vendor/ckeditor/translations/${locale}.js`);
  const editorWindow = window as typeof window & { CKEDITOR_TRANSLATIONS:Record<string, EditorLocale> };
  const resource = editorWindow.CKEDITOR_TRANSLATIONS[locale];

  if (locale === 'ar') {
    const { default: translations } = await import('./ckeditor-ar.json');
    Object.assign(resource.dictionary, translations);
  }

  return resource;
}
