export type SecuredRow = {
  id: string;
  number: string;
  date: string;
  person: string;
  contractType: string;
  notary: string;
  fee: string;
  remuneration: string;
  property: string;
  notes: string;
  notes2: string;
  workbookRow?: number;
  workbookRowEnd?: number;
  duplicateConfirmed?: boolean;
  touched?: boolean;
  [key: string]: string | number | boolean | undefined;
};

export type SecuredSheet = {
  id: string;
  name: string;
  rows: SecuredRow[];
  slots?: Record<string, number>;
  duplicateNumbers?: number[];
  notes2Available?: boolean;
  sourceZoneIdentifier?: string;
};
