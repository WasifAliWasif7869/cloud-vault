import type { SelectOption } from "@/components/shared/select-menu";

export const BYTE_UNITS = ["MB", "GB", "TB"] as const;
export type ByteUnit = (typeof BYTE_UNITS)[number];

export const BYTE_UNIT_SIZE: Record<ByteUnit, number> = {
  MB: 1024 ** 2,
  GB: 1024 ** 3,
  TB: 1024 ** 4,
};

export const BYTE_UNIT_OPTIONS: SelectOption<ByteUnit>[] = BYTE_UNITS.map(
  (unit) => ({ value: unit, label: unit }),
);

export interface ByteAmount {
  amount: string;
  unit: ByteUnit;
}

export const pickByteUnit = (bytes: number): ByteUnit =>
  [...BYTE_UNITS].reverse().find((unit) => bytes >= BYTE_UNIT_SIZE[unit]) ??
  "MB";

export const formatAmount = (value: number) =>
  String(Math.round(value * 100) / 100);

export const toByteAmount = (
  bytes: number,
  unit: ByteUnit = pickByteUnit(bytes),
): ByteAmount => ({
  amount: formatAmount(bytes / BYTE_UNIT_SIZE[unit]),
  unit,
});

export const fromByteAmount = ({ amount, unit }: ByteAmount) =>
  Math.round(Number(amount) * BYTE_UNIT_SIZE[unit]);
