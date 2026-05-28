import { UserProfile } from "@massoterapia/shared";

type AddressUser = Pick<
  UserProfile,
  | "addressStreet"
  | "addressNumber"
  | "addressComplement"
  | "addressNeighborhood"
  | "addressCity"
  | "addressState"
  | "addressZipCode"
  | "addressReference"
>;

export function formatAddress(user: AddressUser) {
  const line1 = [user.addressStreet, user.addressNumber].filter(Boolean).join(", ");
  const line2 = [user.addressComplement, user.addressNeighborhood].filter(Boolean).join(" - ");
  const line3 = [user.addressCity, user.addressState, user.addressZipCode].filter(Boolean).join(" - ");
  const line4 = user.addressReference ? `Referencia: ${user.addressReference}` : "";

  return [line1, line2, line3, line4].filter(Boolean).join("\n") || "Endereco nao informado";
}
