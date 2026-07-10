import type { ReactNode } from 'react';
import type { NextPage } from 'next';

// Extend as new width treatments are needed — adding one here plus one entry
// in components/layout/default.tsx's WIDTH_CLASSES is the whole change.
export type LayoutWidth = 'default' | 'full';

export interface ILayoutProps {
    children: ReactNode;
    width?: LayoutWidth;
}

// A page opts into a non-default layout width by setting this static property
// on its component, instead of _app.tsx maintaining a central list of paths.
export type NextPageWithLayout<P = {}, IP = P> = NextPage<P, IP> & {
    layoutWidth?: LayoutWidth;
};
