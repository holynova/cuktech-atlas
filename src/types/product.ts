export interface ProductColor {
  name: string;
  hex: string;
  img: string;
}

export interface ProductParam {
  name: string;
  value: string;
}

export interface Product {
  slug: string;
  name: string;
  tagline: string;
  url: string;
  buyUrl: string;
  img: string;
  colors: ProductColor[];
  mainCategory: string;
  baseCategory: string;
  series: string;
  officialSubcat: string;
  numberFamily: string;
  edition: string;
  maxPowerW: number;
  powerTier: string;
  capacityMah: number;
  capacityWh: number;
  capacityTier: string;
  boarding: string;
  portType: string;
  formFactor: string;
  protocols: string[];
  features: string[];
  scenarios: string[];
  screen: string;
  portsText: string;
  inputPower: string;
  outputPower: string;
  dimensions: string;
  weight: string;
  weightG: number | null;
  refPrice: number | null;
  priceTier: string;
  launchDate: string;
  launchYear: string;
  params: ProductParam[];
}

export type AxisKey =
  | 'baseCategory'
  | 'series'
  | 'numberFamily'
  | 'powerTier'
  | 'capacityTier'
  | 'boarding'
  | 'formFactor'
  | 'portType'
  | 'protocols'
  | 'features'
  | 'scenarios'
  | 'edition'
  | 'launchYear'
  | 'priceTier';

export interface AxisDefinition {
  key: AxisKey;
  label: string;
  shortLabel: string;
  description: string;
  multiValue?: boolean;
  order?: string[];
}
