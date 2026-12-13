class AddBuiltInToCustomFieldSections < ActiveRecord::Migration[8.1]
  def change
    # Existing sections all keep built_in = false: a stored name matching a
    # seeder-written label does not prove the seeder wrote it (an admin may
    # have deliberately chosen that name), so legacy records are never
    # reclassified. Only sections created by the seeder after this change are
    # marked built_in, and only those render the localized default label.
    add_column :custom_field_sections, :built_in, :boolean, default: false, null: false
  end
end
