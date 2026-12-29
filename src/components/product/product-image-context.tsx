"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

type ImageChoice = { active: number; setActive: (index: number) => void };

const ProductImageContext = createContext<ImageChoice>({ active: 0, setActive: () => {} });

/** Shares the visible picture between the gallery and the option buttons. */
export function ProductImageProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(0);
  return <ProductImageContext value={{ active, setActive }}>{children}</ProductImageContext>;
}

export const useProductImage = () => useContext(ProductImageContext);
