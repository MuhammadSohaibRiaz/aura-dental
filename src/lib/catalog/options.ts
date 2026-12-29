import type { Variant } from "./types";

/** Products without option names: sizes are recognised by their label. */
const SIZE_LABEL = /^(small|medium|large)$/i;

export type OptionGroup = { name: string; values: string[] };

/** "16 cm, Curved" → ["16 cm", "Curved"] when the product has two option names. */
export function variantParts(label: string, optionNames: string[]): string[] {
  return optionNames.length > 1 ? label.split(", ") : [label];
}

/**
 * Choices to show on the product page. One option name keeps the whole label
 * ("10-40 Ncm, grooved end"); with several names each label must have as many
 * comma-separated parts, otherwise the variants are shown as one plain list.
 */
export function optionGroups(
  variants: Pick<Variant, "label">[],
  optionNames: string[],
): OptionGroup[] {
  if (!variants.length) return [];
  const split = variants.map((v) => variantParts(v.label, optionNames));
  if (optionNames.length > 1 && split.every((p) => p.length === optionNames.length)) {
    return optionNames.map((name, i) => ({
      name,
      values: [...new Set(split.map((p) => p[i]!))],
    }));
  }
  const fallback = variants.every((v) => SIZE_LABEL.test(v.label)) ? "Size" : "Option";
  return [{ name: optionNames[0] ?? fallback, values: variants.map((v) => v.label) }];
}
