export interface BankAccountEntry {
  currency: string;
  iban: string;
  swift: string;
  bankAddress: string;
}

export interface BankDetailsConfig {
  associationName: string;
  companyId: string;
  bankName: string;
  bankAddress: string;
  swift: string;
  accounts: BankAccountEntry[];
}

export const DEFAULT_BANK_DETAILS: BankDetailsConfig = {
  associationName: "Ark of life, spolek",
  companyId: "302 66 521",
  bankName: "Fio banka, a.s.",
  bankAddress: "Na Florenci 2139/2, 11000 Praha",
  swift: "FIOBCZPPXXX",
  accounts: [
    {
      currency: "CZK",
      iban: "CZ3020100000002203663591",
      swift: "FIOBCZPPXXX",
      bankAddress: "Fio banka, a.s., Na Florenci 2139/2, 11000 Praha",
    },
    {
      currency: "EUR",
      iban: "CZ1120100000002503663593",
      swift: "FIOBCZPPXXX",
      bankAddress: "Fio banka, a.s., Na Florenci 2139/2, 11000 Praha",
    },
    {
      currency: "USD",
      iban: "CZ0220100000002103663594",
      swift: "FIOBCZPPXXX",
      bankAddress: "Fio banka, a.s., Na Florenci 2139/2, 11000 Praha",
    },
  ],
};

export function parseBankDetails(raw?: string | BankDetailsConfig | null): BankDetailsConfig {
  if (!raw) return DEFAULT_BANK_DETAILS;
  try {
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (!parsed || typeof parsed !== "object") return DEFAULT_BANK_DETAILS;
    const accounts = Array.isArray(parsed.accounts) && parsed.accounts.length > 0
      ? parsed.accounts.map((acc: any) => ({
          currency: String(acc?.currency || "EUR").trim(),
          iban: String(acc?.iban || "").trim(),
          swift: String(acc?.swift || parsed.swift || DEFAULT_BANK_DETAILS.swift).trim(),
          bankAddress: String(acc?.bankAddress || parsed.bankAddress || DEFAULT_BANK_DETAILS.bankAddress).trim(),
        }))
      : DEFAULT_BANK_DETAILS.accounts;

    return {
      associationName: String(parsed.associationName || DEFAULT_BANK_DETAILS.associationName).trim(),
      companyId: String(parsed.companyId || DEFAULT_BANK_DETAILS.companyId).trim(),
      bankName: String(parsed.bankName || DEFAULT_BANK_DETAILS.bankName).trim(),
      bankAddress: String(parsed.bankAddress || DEFAULT_BANK_DETAILS.bankAddress).trim(),
      swift: String(parsed.swift || DEFAULT_BANK_DETAILS.swift).trim(),
      accounts,
    };
  } catch {
    return DEFAULT_BANK_DETAILS;
  }
}
