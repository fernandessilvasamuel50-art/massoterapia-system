"use client";

import { X } from "lucide-react";
import { ReactNode } from "react";
import { Button } from "./Button";

type ModalProps = {
  isOpen: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
};

export function Modal({ isOpen, title, children, onClose }: ModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-graphite-900/45 p-4">
      <div className="w-full max-w-2xl rounded-lg bg-white shadow-soft">
        <div className="flex items-center justify-between border-b border-graphite-100 px-5 py-4">
          <h2 className="text-lg font-semibold text-graphite-900">{title}</h2>
          <Button variant="ghost" size="icon" onClick={onClose} icon={<X className="h-4 w-4" />}>
            Fechar
          </Button>
        </div>
        <div className="max-h-[75vh] overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}
