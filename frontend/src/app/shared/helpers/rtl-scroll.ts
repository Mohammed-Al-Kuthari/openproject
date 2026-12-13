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

/**
 * Direction-agnostic horizontal scroll coordinates.
 *
 * In LTR, `element.scrollLeft` is 0 at the left edge and grows towards
 * `scrollWidth - clientWidth`. All browsers OpenProject supports implement
 * the CSSOM-View RTL model: in RTL, `scrollLeft` is 0 at the RIGHT (start)
 * edge and goes NEGATIVE towards the left edge.
 *
 * These helpers convert between the raw value and a left-based logical
 * offset in [0, maxScrollLeft] that means the same thing in both
 * directions, so scroll-boundary checks and scroll-into-view math can be
 * written once. In LTR the conversion is the identity, preserving the
 * existing behavior exactly.
 */

export type TextDirection = 'ltr' | 'rtl';

export function isRtl(element:HTMLElement):boolean {
  return getComputedStyle(element).direction === 'rtl';
}

/** Largest raw left-based scroll offset; 0 when the content does not overflow. */
export function maxScrollLeft(scrollWidth:number, clientWidth:number):number {
  return Math.max(0, scrollWidth - clientWidth);
}

/**
 * Raw scrollLeft -> left-based logical offset.
 * LTR: identity. RTL: 0 maps to maxScroll (right edge visible),
 * -maxScroll maps to 0 (left edge visible).
 */
export function toLogicalScrollLeft(
  rawScrollLeft:number,
  scrollWidth:number,
  clientWidth:number,
  direction:TextDirection,
):number {
  if (direction === 'rtl') {
    return maxScrollLeft(scrollWidth, clientWidth) + rawScrollLeft;
  }
  return rawScrollLeft;
}

/** Left-based logical offset -> raw scrollLeft value to assign. */
export function fromLogicalScrollLeft(
  logicalLeft:number,
  scrollWidth:number,
  clientWidth:number,
  direction:TextDirection,
):number {
  if (direction === 'rtl') {
    return logicalLeft - maxScrollLeft(scrollWidth, clientWidth);
  }
  return logicalLeft;
}

/**
 * Whether the viewport is pinned to the content's left/right edge.
 * `atLeftEdge` means "cannot scroll further left", which is where a
 * physical "scroll left" button should be disabled in either direction.
 */
export function scrollEdgeState(
  rawScrollLeft:number,
  scrollWidth:number,
  clientWidth:number,
  direction:TextDirection,
):{ atLeftEdge:boolean, atRightEdge:boolean } {
  const logical = toLogicalScrollLeft(rawScrollLeft, scrollWidth, clientWidth, direction);
  return {
    atLeftEdge: logical <= 0,
    atRightEdge: logical >= maxScrollLeft(scrollWidth, clientWidth),
  };
}
