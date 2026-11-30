import type { AxisDefinition, AxisKey, Product } from '../types/product';

export const CLASSIFICATION_AXES: AxisDefinition[] = [
  {
    key: 'baseCategory',
    label: '按产品品类',
    shortLabel: '品类',
    description: '按核心硬件类别划分：移动电源、充电器、数据线&配件、高速风扇',
    order: ['移动电源', '充电器', '数据线&配件', '高速风扇'],
  },
  {
    key: 'series',
    label: '按品牌系列',
    shortLabel: '系列',
    description: '数字旗舰系列、CP便携生活系列、三体/太空联名、新年限定与电池',
    order: ['数字系列', 'CP系列', '三体/太空联名', '新年限定', '电池'],
  },
  {
    key: 'numberFamily',
    label: '按编号家族',
    shortLabel: '编号家族',
    description: '6号、10号、15号、20号、25号、30号、CP家族、户外储能与通用配件',
    order: ['6号家族', '10号家族', '15号家族', '20号家族', '25号家族', '30号家族', 'CP家族', '户外储能', '通用配件'],
  },
  {
    key: 'powerTier',
    label: '按输出功率段位',
    shortLabel: '功率段位',
    description: '从 300W+ 桌面与储能怪兽到 ≤40W 轻量化快充及 240W 线材',
    order: [
      '300W+ 桌面旗舰/储能',
      '134W–210W 旗舰高功',
      '90W–120W 澎湃高功',
      '45W–77W 主流快充',
      '≤40W 轻量便携',
      '快充线材 (240W)',
      '快充线材 (140W)',
      '快充线材 (100W)',
      '快充线材 (60W)',
      '快充线材 (27W)',
      '风扇/电池/灯具配件',
    ],
  },
  {
    key: 'capacityTier',
    label: '按电池容量',
    shortLabel: '电池容量',
    description: '从 6000mAh 掌心块到 40000mAh 电能仓与 512Wh 磷酸铁锂储能',
    order: [
      '6000–10000mAh 随身',
      '15000mAh 均衡',
      '20000mAh 长续航',
      '25000–40000mAh 巨无霸',
      '512Wh 户外储能',
      '无内置电池',
    ],
  },
  {
    key: 'boarding',
    label: '按航空登机规范',
    shortLabel: '登机合规',
    description: '依据民航局 100Wh / 160Wh 额定能量划分随身携带与报备规则',
    order: [
      '可直接随身登机 (≤100Wh)',
      '需航司报备登机 (100–160Wh)',
      '不可登机 (>160Wh)',
      '无电池 (畅行无阻)',
    ],
  },
  {
    key: 'formFactor',
    label: '按工业外观形态',
    shortLabel: '工业形态',
    description: '柱状电能棒/柱、超薄卡片、桌面基站、充宝二合一、车充与模块风扇',
    order: [
      '柱状电能棒/柱',
      '超薄磁吸卡片',
      '便携电能块',
      '大容量电能仓',
      '户外储能电站',
      '超薄氮化镓卡片',
      'GaN 多口充电头',
      '桌面充电基站',
      '充宝二合一 Fusion',
      '车载充电器',
      '快充/智转数据线',
      '高速便携/模块风扇',
      '随身小配件',
      '碱性/锂电干电池',
    ],
  },
  {
    key: 'portType',
    label: '按接口与自带线形态',
    shortLabel: '接口形态',
    description: '自带线/伸缩线、桌面AC+USB集成、多口2C1A/3C1A、磁吸无线等',
    order: [
      '自带线 / 伸缩线',
      '桌面/储能多口集成',
      '多口快充 (2C1A / 3C1A)',
      '双口输出 (2C / 1C1A)',
      '磁吸无线 + 有线',
      '单口/常规多口',
      'Type-C to Type-C',
      'C to Lightning / MFi',
      'USB-A to C',
      'Power-Pin / Type-C供电',
      '其他配件/电池',
    ],
  },
  {
    key: 'protocols',
    label: '按快充协议生态',
    shortLabel: '快充协议',
    description: '小米澎湃秒充、PD3.1/3.0、PPS、UFCS融合快充、Apple MFi 等',
    multiValue: true,
    order: ['小米澎湃秒充', 'PD3.1', 'PD3.0', 'PPS', 'UFCS', 'QC3.0', 'SCP/FCP', 'AFC', 'Apple MFi'],
  },
  {
    key: 'features',
    label: '按核心技术特性',
    shortLabel: '黑科技',
    description: '万象屏数显、氮化镓GaN、ADC协议转换、硅碳负极、米家智控等',
    multiValue: true,
    order: [
      '万象屏 / 数显',
      '氮化镓 GaN',
      'ADC协议转换/2.0',
      '自带线 / 伸缩线',
      '磁吸无线充',
      '米家APP智控',
      '充宝二合一',
      '硅碳负极电芯',
      'Power-Pin模块化',
      '三体/太空联名',
      '新年限定版',
    ],
  },
  {
    key: 'scenarios',
    label: '按真实使用场景',
    shortLabel: '使用场景',
    description: '轻装通勤、差旅登机、笔记本办公、桌面中枢、车载、户外与收藏',
    multiValue: true,
    order: [
      '笔记本满血办公',
      '差旅登机长续航',
      '轻装通勤随行',
      '桌面多设备中枢',
      '小米澎湃生态',
      '苹果全家桶生态',
      '车载通勤快充',
      '户外露营/消暑',
      '硬核联名收藏',
      '日常全能补能',
    ],
  },
  {
    key: 'edition',
    label: '按版本与联名限定',
    shortLabel: '版本限定',
    description: '标准版与三体联名、太空系列联名、2024–2026 历代新年限定',
    order: ['标准版', '三体联名', '太空系列联名', '2026新年版', '2025新年版', '2024新年版'],
  },
  {
    key: 'launchYear',
    label: '按上市时间',
    shortLabel: '上市时间',
    description: '按酷态科产品初上市年份归档（2026年新品至2023年经典款）',
    order: ['2026年', '2025年', '2024年', '2023年及更早', '待核实'],
  },
  {
    key: 'priceTier',
    label: '按参考价格',
    shortLabel: '参考价格',
    description: '依据官网/首发初上市参考价区间划分',
    order: [
      '≤50元 线材与小配件',
      '51–100元 甜点入门',
      '101–200元 主力快充',
      '201–400元 旗舰大功率',
      '400元以上 顶配/桌面/储能',
      '暂无参考价',
    ],
  },
];

export interface ProductGroup {
  key: string;
  label: string;
  items: Product[];
}

export function groupProductsByAxis(products: Product[], axisKey: AxisKey): ProductGroup[] {
  const axis = CLASSIFICATION_AXES.find((a) => a.key === axisKey)!;
  const buckets = new Map<string, Product[]>();

  for (const p of products) {
    const val = p[axisKey];
    if (Array.isArray(val)) {
      if (val.length === 0) {
        const fallback = '其他 / 基础款';
        if (!buckets.has(fallback)) buckets.set(fallback, []);
        buckets.get(fallback)!.push(p);
      } else {
        for (const tag of val) {
          if (!buckets.has(tag)) buckets.set(tag, []);
          buckets.get(tag)!.push(p);
        }
      }
    } else {
      const key = val || '未分类';
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key)!.push(p);
    }
  }

  const order = axis.order || [];
  const keys = Array.from(buckets.keys()).sort((a, b) => {
    const ia = order.indexOf(a);
    const ib = order.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b, 'zh-CN');
  });

  return keys.map((k) => ({
    key: k,
    label: k,
    items: buckets.get(k)!.slice().sort((a, b) => {
      if (axisKey === 'launchYear') {
        return (b.launchDate || '').localeCompare(a.launchDate || '') || b.maxPowerW - a.maxPowerW;
      }
      if (axisKey === 'priceTier') {
        return (a.refPrice ?? 99999) - (b.refPrice ?? 99999) || b.maxPowerW - a.maxPowerW;
      }
      return b.maxPowerW - a.maxPowerW || b.capacityMah - a.capacityMah;
    }),
  }));
}
