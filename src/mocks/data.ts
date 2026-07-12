import type { Role } from '@/entities/auth/model/auth';
import type { Device } from '@/entities/device/model/device';
import type { LogisticsTask } from '@/entities/logistics/model/task';
import type { Product } from '@/entities/product/model/product';
import type { Transaction } from '@/entities/transaction/model/transaction';
import type { AuditLog, User } from '@/entities/user/model/user';

export const demoAccounts: Record<string, { password: string; name: string; role: Role }> = {
  'admin@pulse.cn': { password: 'admin123', name: '陈序', role: 'admin' },
  'ops@pulse.cn': { password: 'ops12345', name: '林岚', role: 'operations' },
  'finance@pulse.cn': { password: 'money123', name: '周敏', role: 'finance' },
  'maintain@pulse.cn': { password: 'repair123', name: '赵启', role: 'maintenance' },
};

export const devices: Device[] = [
  {
    id: 'VM-SH-042',
    name: '虹桥机场 T2 · A1',
    location: '上海虹桥国际机场 T2 出发层',
    region: '华东',
    status: 'online',
    stockLevel: 86,
    lastHeartbeat: '2026-07-12T14:30:00.000Z',
  },
  {
    id: 'VM-BJ-105',
    name: '中关村站 · B2',
    location: '北京地铁 4 号线中关村站',
    region: '华北',
    status: 'offline',
    stockLevel: 41,
    lastHeartbeat: '2026-07-12T09:12:00.000Z',
  },
  {
    id: 'VM-HZ-018',
    name: '紫金港图书馆 · B1',
    location: '浙江大学紫金港校区图书馆',
    region: '华东',
    status: 'maintenance',
    stockLevel: 0,
    lastHeartbeat: '2026-07-11T23:30:00.000Z',
  },
  {
    id: 'VM-SZ-088',
    name: '科技园 · C3',
    location: '深圳南山科技园 C 区',
    region: '华南',
    status: 'online',
    stockLevel: 92,
    lastHeartbeat: '2026-07-12T14:28:00.000Z',
  },
  {
    id: 'VM-CD-023',
    name: '春熙路 · T2',
    location: '成都春熙路步行街南口',
    region: '西南',
    status: 'online',
    stockLevel: 68,
    lastHeartbeat: '2026-07-12T14:29:00.000Z',
  },
  {
    id: 'VM-GZ-067',
    name: '琶洲会展 · D4',
    location: '广州琶洲国际会展中心',
    region: '华南',
    status: 'online',
    stockLevel: 23,
    lastHeartbeat: '2026-07-12T14:26:00.000Z',
  },
  {
    id: 'VM-WH-031',
    name: '光谷广场 · C1',
    location: '武汉光谷广场地铁站',
    region: '华中',
    status: 'offline',
    stockLevel: 55,
    lastHeartbeat: '2026-07-12T11:02:00.000Z',
  },
  {
    id: 'VM-NJ-054',
    name: '软件谷 · A2',
    location: '南京中国软件谷创新中心',
    region: '华东',
    status: 'online',
    stockLevel: 77,
    lastHeartbeat: '2026-07-12T14:31:00.000Z',
  },
];

export const products: Product[] = [
  {
    sku: 'BEV-1029',
    name: '无糖能量饮料 330ml',
    category: '饮料',
    price: 12,
    stock: 1240,
    maxStock: 1500,
  },
  {
    sku: 'BEV-1030',
    name: '青柠气泡水 500ml',
    category: '饮料',
    price: 5.5,
    stock: 45,
    maxStock: 500,
  },
  { sku: 'SNK-2045', name: '原味薯片 75g', category: '零食', price: 7, stock: 820, maxStock: 1000 },
  { sku: 'SNK-3011', name: '巧克力蛋白棒', category: '零食', price: 9.5, stock: 32, maxStock: 400 },
  {
    sku: 'BEV-1088',
    name: '天然矿泉水 500ml',
    category: '饮料',
    price: 3,
    stock: 2450,
    maxStock: 3000,
  },
  {
    sku: 'BEV-1099',
    name: '冷萃黑咖啡 240ml',
    category: '饮料',
    price: 10,
    stock: 90,
    maxStock: 600,
  },
  {
    sku: 'ELC-9012',
    name: '双口快充数据线',
    category: '电子产品',
    price: 29,
    stock: 120,
    maxStock: 200,
  },
];

const transactionProducts = [
  products[0],
  products[1],
  products[2],
  products[4],
  products[5],
] as const;
export const transactions: Transaction[] = Array.from({ length: 26 }, (_, index) => {
  const product = transactionProducts[index % transactionProducts.length]!;
  const device = devices[index % devices.length]!;
  return {
    id: `TRX-${98260 - index}`,
    createdAt: new Date(
      Date.UTC(2026, 6, 12, 14 - Math.floor(index / 4), 30 - (index % 4) * 7),
    ).toISOString(),
    deviceId: device.id,
    productName: product.name,
    amount: product.price,
    status: index % 11 === 0 ? 'failed' : index % 17 === 0 ? 'refunded' : 'success',
    paymentMethod: index % 3 === 0 ? '支付宝' : index % 3 === 1 ? '微信支付' : '银联卡',
  };
});

export const logisticsTasks: LogisticsTask[] = [
  {
    id: 'TASK-8921',
    deviceId: 'VM-GZ-067',
    deviceName: '琶洲会展 · D4',
    detail: '补充气泡水与矿泉水共 48 件',
    urgency: 'emergency',
    status: 'pending',
    createdAt: '2026-07-12T10:42:00.000Z',
  },
  {
    id: 'TASK-8922',
    deviceId: 'VM-HZ-018',
    deviceName: '紫金港图书馆 · B1',
    detail: '读卡器接口松动，需要现场检修',
    urgency: 'maintenance',
    status: 'assigned',
    assignee: '赵启',
    createdAt: '2026-07-12T09:15:00.000Z',
  },
  {
    id: 'TASK-8923',
    deviceId: 'VM-BJ-105',
    deviceName: '中关村站 · B2',
    detail: '检查离线原因并恢复网络',
    urgency: 'maintenance',
    status: 'pending',
    createdAt: '2026-07-11T16:30:00.000Z',
  },
  {
    id: 'TASK-8924',
    deviceId: 'VM-SH-042',
    deviceName: '虹桥机场 T2 · A1',
    detail: '例行盘点与清洁',
    urgency: 'normal',
    status: 'completed',
    assignee: '孙可',
    createdAt: '2026-07-11T08:20:00.000Z',
  },
];

export const users: User[] = [
  {
    id: 'U001',
    name: '陈序',
    email: 'admin@pulse.cn',
    role: 'admin',
    status: 'active',
    lastLoginAt: '2026-07-12T13:30:00.000Z',
  },
  {
    id: 'U002',
    name: '林岚',
    email: 'ops@pulse.cn',
    role: 'operations',
    status: 'active',
    lastLoginAt: '2026-07-12T12:45:00.000Z',
  },
  {
    id: 'U003',
    name: '周敏',
    email: 'finance@pulse.cn',
    role: 'finance',
    status: 'active',
    lastLoginAt: '2026-07-12T08:20:00.000Z',
  },
  {
    id: 'U004',
    name: '赵启',
    email: 'maintain@pulse.cn',
    role: 'maintenance',
    status: 'active',
    lastLoginAt: '2026-07-12T11:15:00.000Z',
  },
  {
    id: 'U005',
    name: '孙可',
    email: 'sun.ke@pulse.cn',
    role: 'maintenance',
    status: 'disabled',
    lastLoginAt: '2026-07-02T09:05:00.000Z',
  },
];

export const auditLogs: AuditLog[] = [
  {
    id: 'LOG-001',
    operator: '陈序',
    action: '创建补货任务 TASK-8921',
    resource: '补货任务',
    createdAt: '2026-07-12T10:42:00.000Z',
  },
  {
    id: 'LOG-002',
    operator: '赵启',
    action: '接收设备维修任务 TASK-8922',
    resource: '设备运维',
    createdAt: '2026-07-12T09:18:00.000Z',
  },
  {
    id: 'LOG-003',
    operator: '林岚',
    action: '调整商品 BEV-1030 的安全库存',
    resource: '商品库存',
    createdAt: '2026-07-11T17:40:00.000Z',
  },
  {
    id: 'LOG-004',
    operator: '陈序',
    action: '停用用户 U005',
    resource: '访问控制',
    createdAt: '2026-07-11T16:12:00.000Z',
  },
];
