# frozen_string_literal: true

#-- copyright
# OpenProject is an open source project management software.
# Copyright (C) the OpenProject GmbH
#
# This program is free software; you can redistribute it and/or
# modify it under the terms of the GNU General Public License version 3.
#
# This program is distributed in the hope that it will be useful,
# but WITHOUT ANY WARRANTY; without even the implied warranty of
# MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
# GNU General Public License for more details.
#
# You should have received a copy of the GNU General Public License
# along with this program. If not, see <https://www.gnu.org/licenses/>.
#
# See COPYRIGHT and LICENSE files for more details.
#++

require "spec_helper"
require Rails.root.join("db/migrate/20261128120000_add_built_in_to_custom_field_sections")

RSpec.describe AddBuiltInToCustomFieldSections, type: :model do
  let(:conn) { ActiveRecord::Base.connection }

  def insert_legacy_section(name:)
    conn.select_value(<<~SQL.squish)
      INSERT INTO custom_field_sections (type, name, position, display_representation, created_at, updated_at)
      VALUES ('UserCustomFieldSection', '#{name}', 1, '{}', NOW(), NOW())
      RETURNING id
    SQL
  end

  around do |example|
    # Ensure the pre-migration state, run, then migrate up again afterwards.
    conn.remove_column :custom_field_sections, :built_in if conn.column_exists?(:custom_field_sections, :built_in)
    example.run
  ensure
    described_class.new.migrate(:up) unless conn.column_exists?(:custom_field_sections, :built_in)
  end

  it "adds built_in defaulting to false and never reclassifies existing records, even ones named like a seed label" do
    # Rows that exist BEFORE the migration, one named exactly like a seeded default label.
    seed_like = insert_legacy_section(name: I18n.t("settings.user_custom_fields.label_default_section"))
    custom = insert_legacy_section(name: "My own section")

    described_class.new.migrate(:up)

    rows = conn.select_rows("SELECT id, built_in FROM custom_field_sections WHERE id IN (#{seed_like}, #{custom})")
    expect(rows.to_h.values).to all(be(false))
    expect(rows.size).to eq(2)
  end

  it "is reversible" do
    described_class.new.migrate(:up)
    expect(conn.column_exists?(:custom_field_sections, :built_in)).to be(true)
    described_class.new.migrate(:down)
    expect(conn.column_exists?(:custom_field_sections, :built_in)).to be(false)
  end
end
