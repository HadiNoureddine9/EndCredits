import { createContext, useContext } from 'react';

/** Where the phone column sits in the window: its left edge and width. Measured by the Stage. */
export type ColumnFrame = { x: number; width: number };

export const ColumnFrameContext = createContext<ColumnFrame | null>(null);

/**
 * The column's measured frame, so overlays (sheets) can sit over the column instead of the whole window. Null before
 * the Stage has laid out, or outside it; callers then centre on the window as the column does.
 */
export function useColumnFrame(): ColumnFrame | null {
  return useContext(ColumnFrameContext);
}
