import { IEnumValue } from 'openapi-ts-generator/enums';

export function getEnumDisplayText(
  values: IEnumValue[],
  value: string | number,
): string | undefined {
  return values.find((t) => t.name === value || t.key === value)?.displayText;
}
