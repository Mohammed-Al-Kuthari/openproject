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
// along with this program.  If not, see <https://www.gnu.org/licenses/>.
//
// See COPYRIGHT and LICENSE files for more details.
//++

import { describe, expect, it } from 'vitest';
import {
  fromLogicalScrollLeft,
  maxScrollLeft,
  scrollEdgeState,
  toLogicalScrollLeft,
} from './rtl-scroll';

describe('rtl-scroll helpers', () => {
  // Content of 1000px in a 300px viewport throughout.
  const scrollWidth = 1000;
  const clientWidth = 300;
  const max = 700;

  describe('maxScrollLeft', () => {
    it('returns the overflow size', () => {
      expect(maxScrollLeft(scrollWidth, clientWidth)).toBe(max);
    });

    it('clamps to 0 when the content does not overflow', () => {
      expect(maxScrollLeft(200, clientWidth)).toBe(0);
    });
  });

  describe('in LTR', () => {
    it('treats the raw value as the logical offset', () => {
      expect(toLogicalScrollLeft(0, scrollWidth, clientWidth, 'ltr')).toBe(0);
      expect(toLogicalScrollLeft(350, scrollWidth, clientWidth, 'ltr')).toBe(350);
      expect(toLogicalScrollLeft(max, scrollWidth, clientWidth, 'ltr')).toBe(max);
    });

    it('converts back identically', () => {
      expect(fromLogicalScrollLeft(350, scrollWidth, clientWidth, 'ltr')).toBe(350);
    });

    it('reports edges exactly like the previous inline comparisons', () => {
      // hideLeftButton = (pane.scrollLeft <= 0)
      expect(scrollEdgeState(0, scrollWidth, clientWidth, 'ltr').atLeftEdge).toBe(true);
      expect(scrollEdgeState(1, scrollWidth, clientWidth, 'ltr').atLeftEdge).toBe(false);
      // hideRightButton = (pane.scrollWidth - pane.scrollLeft <= container.clientWidth)
      expect(scrollEdgeState(max, scrollWidth, clientWidth, 'ltr').atRightEdge).toBe(true);
      expect(scrollEdgeState(max - 1, scrollWidth, clientWidth, 'ltr').atRightEdge).toBe(false);
    });
  });

  describe('in RTL (negative scrollLeft model of all supported browsers)', () => {
    it('maps raw 0 (right edge) to the maximum logical offset', () => {
      expect(toLogicalScrollLeft(0, scrollWidth, clientWidth, 'rtl')).toBe(max);
    });

    it('maps raw -max (left edge) to logical 0', () => {
      expect(toLogicalScrollLeft(-max, scrollWidth, clientWidth, 'rtl')).toBe(0);
    });

    it('round-trips', () => {
      expect(fromLogicalScrollLeft(toLogicalScrollLeft(-250, scrollWidth, clientWidth, 'rtl'), scrollWidth, clientWidth, 'rtl')).toBe(-250);
    });

    it('reports the left edge only when scrolled all the way left', () => {
      expect(scrollEdgeState(-max, scrollWidth, clientWidth, 'rtl').atLeftEdge).toBe(true);
      expect(scrollEdgeState(0, scrollWidth, clientWidth, 'rtl').atLeftEdge).toBe(false);
    });

    it('reports the right edge only when scrolled all the way right', () => {
      expect(scrollEdgeState(0, scrollWidth, clientWidth, 'rtl').atRightEdge).toBe(true);
      expect(scrollEdgeState(-max, scrollWidth, clientWidth, 'rtl').atRightEdge).toBe(false);
    });
  });
});
