import { FunctionComponent } from "react";
import classNames from "classnames";
import { ILayoutProps, LayoutWidth } from "../../interfaces/layout.interface";

const WIDTH_CLASSES: Record<LayoutWidth, string> = {
  default: 'max-w-7xl mx-auto',
  full: 'w-full',
};

export const Layout: FunctionComponent<ILayoutProps> = ({ children, width = 'default' }) => {
  return (
    <main className={classNames(WIDTH_CLASSES[width], 'px-2 sm:px-6 lg:px-8 pb-8')}>
      {children}
    </main>
  );
};
