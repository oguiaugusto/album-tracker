import React, { useEffect, type PropsWithChildren } from 'react';
import { createPortal } from 'react-dom';

type Props = PropsWithChildren & {
  show: boolean;
  onHide: VoidFunction;
};

type RelatedComponentProps = React.HTMLAttributes<HTMLDivElement>;

type RelatedComponents = {
  Header: React.FC<RelatedComponentProps>;
  Body: React.FC<RelatedComponentProps>;
  Footer: React.FC<RelatedComponentProps>;
};

const Dialog: React.FC<Props> & RelatedComponents = ({
  show,
  onHide,
  children,
}) => {
  useEffect(() => {
    if (!show) return;

    const escListener = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onHide();
    };

    document.body.classList.add('overflow-hidden');
    document.addEventListener('keydown', escListener);

    return () => {
      document.body.classList.remove('overflow-hidden');
      document.removeEventListener('keydown', escListener);
    };
  }, [onHide, show]);

  const renderDialog = () =>
    createPortal(
      <div className="fixed inset-0 bg-zinc-900/80 z-50 flex items-center justify-center">
        <div
          className="bg-zinc-800 rounded-xl my-20 px-6 py-5 w-[90%] md:w-170 flex flex-col items-center max-h-[600px]"
          onClick={(e) => e.stopPropagation()}
        >
          {children}
        </div>
      </div>,
      document.body,
    );

  return show ? renderDialog() : null;
};

const DialogHeader: React.FC<RelatedComponentProps> = (props) => {
  return <div {...{ ...props }}>{props.children}</div>;
};

const DialogBody: React.FC<RelatedComponentProps> = (props) => {
  return <div {...{ ...props }}>{props.children}</div>;
};

const DialogFooter: React.FC<RelatedComponentProps> = (props) => {
  return <div {...{ ...props }}>{props.children}</div>;
};

Dialog.Header = DialogHeader;
Dialog.Body = DialogBody;
Dialog.Footer = DialogFooter;

export { Dialog };
